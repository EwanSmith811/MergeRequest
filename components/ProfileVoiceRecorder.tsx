'use client';

import { Mic, Square, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MAX_PROFILE_VOICE_SECONDS } from '@/lib/profileVoice';

const funnyQuestions = [
  'What is a hill you will die on that absolutely does not matter?',
  'What is your most controversial food opinion?',
  'What is the weirdest thing you are irrationally good at?',
  'What is the pettiest reason you have ever disliked something?',
  'Which fictional character would be your worst roommate?',
  'What is a completely useless fact you know by heart?'
];

async function errorMessage(response: Response) {
  const data = await response.json().catch(() => null) as { error?: string } | null;
  return data?.error || 'Could not upload that recording.';
}

export function ProfileVoiceRecorder({ prompt, url, duration, disabled, onChange, onBusyChange }: {
  prompt: string;
  url: string;
  duration: number | null;
  disabled?: boolean;
  onChange: (value: { prompt: string; url: string; duration: number | null }) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const selectedPrompt = prompt || funnyQuestions[0];

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.onstop = null;
      recorderRef.current.stop();
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function stopTracks() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }

  async function upload(blob: Blob, seconds: number) {
    setUploading(true);
    onBusyChange?.(true);
    setError('');
    try {
      const form = new FormData();
      form.set('recording', new File([blob], 'voice-prompt', { type: blob.type }));
      const response = await fetch('/api/profile/voice', { method: 'POST', body: form });
      if (!response.ok) throw new Error(await errorMessage(response));
      const data = await response.json() as { voiceUrl: string };
      onChange({ prompt: selectedPrompt, url: data.voiceUrl, duration: seconds });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not upload that recording.');
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  }

  async function start() {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setError('Voice recording is not supported in this browser.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      streamRef.current = stream;
      const preferred = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = preferred ? new MediaRecorder(stream, { mimeType: preferred }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const seconds = Math.max(1, Math.min(MAX_PROFILE_VOICE_SECONDS, Math.round((Date.now() - startedAtRef.current) / 1000)));
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || preferred || 'audio/webm' });
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        const localUrl = URL.createObjectURL(blob);
        setPreviewUrl(localUrl);
        setRecording(false);
        stopTracks();
        void upload(blob, seconds);
      };
      recorder.start(250);
      setElapsed(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        const seconds = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsed(seconds);
        if (seconds >= MAX_PROFILE_VOICE_SECONDS && recorder.state === 'recording') recorder.stop();
      }, 250);
    } catch {
      stopTracks();
      setError('Microphone access was blocked. Allow it in your browser and try again.');
    }
  }

  function remove() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    onChange({ prompt: selectedPrompt, url: '', duration: null });
  }

  return <div className="voice-prompt-recorder">
    <label><span className="eyebrow">Pick a funny question</span><select className="field" value={selectedPrompt} onChange={(event) => onChange({ prompt: event.target.value, url, duration })} disabled={disabled}>{funnyQuestions.map((question) => <option key={question}>{question}</option>)}</select></label>
    <div className={`voice-record-panel ${recording ? 'recording' : ''}`}><div className="voice-record-icon"><Volume2 size={22}/></div><div><strong>{recording ? `Recording · ${elapsed}s` : uploading ? 'Saving your answer...' : url || previewUrl ? 'Your voice answer' : 'Answer in your own voice'}</strong><span>{recording ? `Stops automatically at ${MAX_PROFILE_VOICE_SECONDS} seconds.` : 'Optional · up to 30 seconds · appears publicly on your profile'}</span></div>{recording ? <button className="button primary" type="button" onClick={() => recorderRef.current?.stop()}><Square size={16}/> Stop</button> : <button className="button" type="button" onClick={() => void start()} disabled={disabled || uploading}><Mic size={17}/> {url || previewUrl ? 'Record again' : 'Record answer'}</button>}</div>
    {(previewUrl || url) && !recording && <div className="voice-playback"><audio controls preload="metadata" src={previewUrl || url}/><button type="button" onClick={remove} aria-label="Remove voice answer"><Trash2 size={17}/></button></div>}
    {error && <p className="notice bad" role="alert">{error}</p>}
  </div>;
}
