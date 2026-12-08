import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { env } from '@/lib/env';
import { transcriptionNeedsReview } from '@/lib/transcription';

const run = promisify(execFile);

type Segment = { text: string; tokens: { text: string; p: number }[] };

export async function transcribeLocally(file: File) {
  const directory = await mkdtemp(join(tmpdir(), 'merge-request-audio-'));
  const wave = join(directory, 'reply.wav');
  const output = join(directory, 'transcript');
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const conversion = run('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-protocol_whitelist', 'pipe',
      '-format_whitelist', 'matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,ogg,wav,mp3,aac',
      '-i', 'pipe:0', '-map', '0:a:0', '-t', '60', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wave
    ], { timeout: 15000 });
    // FFmpeg can close stdin early on invalid files or at the duration limit.
    conversion.child.stdin?.on('error', () => {});
    conversion.child.stdin?.end(bytes);
    await conversion;
    await run(process.env.WHISPER_CLI_PATH || 'whisper-cli', [
      '-m', env.localWhisperModel, '-l', env.transcribeLanguage, '-f', wave,
      '-t', '4', '-np', '-ojf', '-of', output
    ], { timeout: 60000 });
    const { transcription } = JSON.parse(await readFile(output + '.json', 'utf8')) as { transcription: Segment[] };
    const speech = transcription.filter(segment => !/^\s*\[(?:BLANK_AUDIO|silence)\]\s*$/i.test(segment.text));
    const text = speech.map(segment => segment.text.trim()).join(' ').trim();
    const confidence = speech.flatMap(segment => segment.tokens.filter(token => !token.text.startsWith('[_')).map(token => ({
      token: token.text, logprob: Math.log(Math.max(token.p, Number.EPSILON))
    })));
    return { text, needsReview: transcriptionNeedsReview(confidence) };
  } catch (error) {
    const code = error instanceof Error && 'code' in error ? error.code : undefined;
    if (code === 'ENOENT') throw new Error('Local voice setup is incomplete. Check FFmpeg, whisper-cli and the Whisper model.');
    throw new Error('Could not transcribe that recording locally. Try recording your reply again.');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
