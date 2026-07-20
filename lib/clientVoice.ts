type VoiceRequest = { kind: 'trainer'; sessionId: string; text: string } | { kind: 'lesson'; lessonId: string };
type VoiceLevelHandler = (level: number) => void;

let activeAudio: HTMLAudioElement | null = null;
let activeUrl = '';
let finishActivePlayback: (() => void) | null = null;
let stopActiveMeter: (() => void) | null = null;

function clearActivePlayback() {
  stopActiveMeter?.();
  stopActiveMeter = null;
  activeAudio?.pause();
  activeAudio = null;
  if (activeUrl) URL.revokeObjectURL(activeUrl);
  activeUrl = '';
  const finish = finishActivePlayback;
  finishActivePlayback = null;
  finish?.();
}

function browserSpeak(text: string, onLevel?: VoiceLevelHandler) {
  return new Promise<void>((resolve) => {
    if (!('speechSynthesis' in window)) { resolve(); return; }
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.06;
    const voices = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('en'));
    const preferred = voices.find((voice) => /natural|enhanced|premium|aria|samantha|google us english/i.test(voice.name)) ?? voices[0];
    if (preferred) utterance.voice = preferred;
    let meter: number | null = null;
    const finish = () => {
      if (meter) window.clearInterval(meter);
      onLevel?.(0);
      resolve();
    };
    utterance.onstart = () => {
      if (onLevel) meter = window.setInterval(() => onLevel(0.3 + Math.random() * 0.58), 90);
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    window.setTimeout(() => speechSynthesis.speak(utterance), 100);
  });
}

function attachAudioMeter(audio: HTMLAudioElement, onLevel?: VoiceLevelHandler) {
  if (!onLevel) return () => undefined;
  let meter: number | null = null;
  let stopped = false;
  const stopMeter = () => {
    if (meter !== null) window.clearInterval(meter);
    meter = null;
    onLevel(0);
  };
  const startMeter = () => {
    if (stopped || meter !== null) return;
    meter = window.setInterval(() => {
      const phase = audio.currentTime * 9.5;
      const level = 0.3 + Math.abs(Math.sin(phase) * 0.34) + Math.abs(Math.sin(phase * 0.43) * 0.18);
      onLevel(Math.min(0.9, level));
    }, 70);
  };
  audio.addEventListener('playing', startMeter);
  audio.addEventListener('pause', stopMeter);
  audio.addEventListener('ended', stopMeter);
  return () => {
    if (stopped) return;
    stopped = true;
    stopMeter();
    audio.removeEventListener('playing', startMeter);
    audio.removeEventListener('pause', stopMeter);
    audio.removeEventListener('ended', stopMeter);
  };
}

function canStreamMp3(response: Response) {
  return Boolean(response.body && 'MediaSource' in window && MediaSource.isTypeSupported('audio/mpeg'));
}

function appendAudio(sourceBuffer: SourceBuffer, value: Uint8Array) {
  return new Promise<void>((resolve, reject) => {
    const done = () => { cleanup(); resolve(); };
    const failed = () => { cleanup(); reject(new Error('The streaming audio buffer failed.')); };
    const cleanup = () => {
      sourceBuffer.removeEventListener('updateend', done);
      sourceBuffer.removeEventListener('error', failed);
    };
    sourceBuffer.addEventListener('updateend', done, { once: true });
    sourceBuffer.addEventListener('error', failed, { once: true });
    const bytes = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength) as ArrayBuffer;
    sourceBuffer.appendBuffer(bytes);
  });
}

async function playStreamingMp3(response: Response, onLevel?: VoiceLevelHandler) {
  if (!response.body) throw new Error('The speech response did not contain audio.');
  const reader = response.body.getReader();
  const mediaSource = new MediaSource();
  const url = URL.createObjectURL(mediaSource);
  const audio = new Audio(url);
  audio.preload = 'auto';
  activeAudio = audio;
  activeUrl = url;
  const stopMeter = attachAudioMeter(audio, onLevel);
  stopActiveMeter = stopMeter;

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      if (activeAudio === audio) {
        activeAudio = null;
        finishActivePlayback = null;
      }
      if (stopActiveMeter === stopMeter) stopActiveMeter = null;
      stopMeter();
      audio.pause();
      URL.revokeObjectURL(url);
      if (activeUrl === url) activeUrl = '';
      if (error) reject(error);
      else resolve();
    };
    finishActivePlayback = () => finish();
    audio.onended = () => finish();
    audio.onerror = () => finish(new Error('The streamed audio could not be played.'));
    mediaSource.addEventListener('sourceopen', () => {
      void (async () => {
        const sourceBuffer = mediaSource.addSourceBuffer('audio/mpeg');
        let started = false;
        let appendedBytes = 0;
        const startAudio = async () => {
          if (started) return;
          started = true;
          audio.currentTime = 0;
          await audio.play();
        };
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value.byteLength) continue;
          await appendAudio(sourceBuffer, value);
          appendedBytes += value.byteLength;
          const bufferedSeconds = sourceBuffer.buffered.length ? sourceBuffer.buffered.end(0) - sourceBuffer.buffered.start(0) : 0;
          if (!started && (bufferedSeconds >= 0.4 || appendedBytes >= 4_096)) await startAudio();
        }
        if (!started && appendedBytes > 0) await startAudio();
        if (!started) throw new Error('The speech stream was empty.');
        if (mediaSource.readyState === 'open') mediaSource.endOfStream();
      })().catch((error) => {
        void reader.cancel();
        finish(error instanceof Error ? error : new Error('Streaming speech failed.'));
      });
    }, { once: true });
  });
}

async function playBufferedMp3(response: Response, onLevel?: VoiceLevelHandler) {
  const url = URL.createObjectURL(await response.blob());
  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.currentTime = 0;
  activeAudio = audio;
  activeUrl = url;
  const stopMeter = attachAudioMeter(audio, onLevel);
  stopActiveMeter = stopMeter;
  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      if (activeAudio === audio) {
        activeAudio = null;
        finishActivePlayback = null;
      }
      if (stopActiveMeter === stopMeter) stopActiveMeter = null;
      stopMeter();
      URL.revokeObjectURL(url);
      if (activeUrl === url) activeUrl = '';
      if (error) reject(error);
      else resolve();
    };
    finishActivePlayback = () => finish();
    audio.onended = () => finish();
    audio.onerror = () => finish(new Error('The audio could not be played.'));
    void audio.play().catch((error) => finish(error instanceof Error ? error : new Error('Audio playback failed.')));
  });
}

export function stopVoicePlayback() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) speechSynthesis.cancel();
  clearActivePlayback();
}

export async function playVoice(request: VoiceRequest, fallbackText: string, onLevel?: VoiceLevelHandler) {
  try {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    clearActivePlayback();
    const response = await fetch('/api/speech', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request) });
    if (!response.ok || response.status === 204) {
      await browserSpeak(fallbackText, onLevel);
      return;
    }
    if (canStreamMp3(response)) await playStreamingMp3(response, onLevel);
    else await playBufferedMp3(response, onLevel);
  } catch {
    clearActivePlayback();
    await browserSpeak(fallbackText, onLevel);
  }
}
