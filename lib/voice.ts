import { createHash } from 'node:crypto';
import { env } from '@/lib/env';
import { getSupabaseAdmin } from '@/lib/supabaseServer';

type VoiceResult = { audio: Uint8Array; provider: 'openai' };
export type VoiceDelivery = { body: ArrayBuffer | ReadableStream<Uint8Array>; provider: 'openai'; streamed: boolean };
const speechStartInstruction = 'Begin with a brief natural pause of about 150 milliseconds before the first spoken word. Do not vocalize the pause.';
const speechSpeed = 1.06;

const globalVoice = globalThis as typeof globalThis & { mergeRequestVoiceCache?: Map<string, VoiceResult> };

function memoryCache() {
  if (!globalVoice.mergeRequestVoiceCache) globalVoice.mergeRequestVoiceCache = new Map();
  return globalVoice.mergeRequestVoiceCache;
}

function voiceKey(text: string) {
  const model = `v3:${env.openaiTtsVoice}:${env.openaiTtsModel}:${env.openaiTtsInstructions}:${speechStartInstruction}:${speechSpeed}`;
  return createHash('sha256').update(`openai:${model}:${text}`).digest('hex');
}

async function getCachedSpeech(key: string) {
  const cached = memoryCache().get(key);
  if (cached) return cached;
  const admin = getSupabaseAdmin();
  if (!admin) return null;
  const { data } = await admin.storage.from('voice-cache').download(`${key}.mp3`);
  if (!data) return null;
  const result = { audio: new Uint8Array(await data.arrayBuffer()), provider: 'openai' as const };
  memoryCache().set(key, result);
  return result;
}

async function generateOpenAI(text: string) {
  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.openaiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.openaiTtsModel, voice: env.openaiTtsVoice, instructions: `${env.openaiTtsInstructions} ${speechStartInstruction}`, input: text, response_format: 'mp3', speed: speechSpeed }),
    signal: AbortSignal.timeout(20_000)
  });
  if (!response.ok) throw new Error(`OpenAI speech failed with ${response.status}`);
  return response;
}

export async function synthesizeSpeech(text: string): Promise<VoiceResult | null> {
  if (!env.openaiKey) return null;
  const key = voiceKey(text);
  const cached = await getCachedSpeech(key);
  if (cached) return cached;
  const response = await generateOpenAI(text);
  const audio = new Uint8Array(await response.arrayBuffer());
  const result = { audio, provider: 'openai' as const };
  memoryCache().set(key, result);
  const admin = getSupabaseAdmin();
  if (admin) await admin.storage.from('voice-cache').upload(`${key}.mp3`, audio, { contentType: 'audio/mpeg', upsert: false }).catch(() => undefined);
  return result;
}

export async function streamSpeech(text: string): Promise<VoiceDelivery | null> {
  if (!env.openaiKey) return null;
  const key = voiceKey(text);
  const cached = await getCachedSpeech(key);
  if (cached) {
    const body = cached.audio.buffer.slice(cached.audio.byteOffset, cached.audio.byteOffset + cached.audio.byteLength) as ArrayBuffer;
    return { body, provider: cached.provider, streamed: false };
  }

  const response = await generateOpenAI(text);
  if (!response.body) {
    const audio = new Uint8Array(await response.arrayBuffer());
    memoryCache().set(key, { audio, provider: 'openai' });
    return { body: audio.buffer.slice(audio.byteOffset, audio.byteOffset + audio.byteLength) as ArrayBuffer, provider: 'openai', streamed: false };
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (!done && value) {
        chunks.push(value.slice());
        controller.enqueue(value);
        return;
      }
      controller.close();
      const length = chunks.reduce((total, chunk) => total + chunk.byteLength, 0);
      const audio = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) {
        audio.set(chunk, offset);
        offset += chunk.byteLength;
      }
      const result = { audio, provider: 'openai' as const };
      memoryCache().set(key, result);
      const admin = getSupabaseAdmin();
      if (admin) void admin.storage.from('voice-cache').upload(`${key}.mp3`, audio, { contentType: 'audio/mpeg', upsert: false }).then(() => undefined, () => undefined);
    },
    cancel(reason) {
      return reader.cancel(reason);
    }
  });
  return { body, provider: 'openai', streamed: true };
}
