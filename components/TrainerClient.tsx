'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock3, Keyboard, LoaderCircle, MapPin, MessageCircle, Mic, Send, Sparkles, Square, Target, UserRound, Volume2 } from 'lucide-react';
import { mockScore } from '@/lib/scoring';
import { mockTurn } from '@/lib/mockTurn';
import { playVoice, stopVoicePlayback } from '@/lib/clientVoice';
import { needsBufferedTurnResponse } from '@/lib/turnTransport';
import type { Profile, Scenario, TrainerSession, TranscriptTurn } from '@/lib/types';

type VoiceState = 'idle' | 'requesting' | 'recording' | 'transcribing';
type TurnStreamEvent =
  | { type: 'delta'; delta: string }
  | { type: 'done'; line: string; vibe: number; leaving: boolean; transcript: TranscriptTurn[] }
  | { type: 'error'; error: string };

type CompletedTurn = Extract<TurnStreamEvent, { type: 'done' }>;

function recordingType() {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'].find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}

function recordingExtension(type: string) {
  if (type.includes('mp4')) return 'm4a';
  if (type.includes('ogg')) return 'ogg';
  return 'webm';
}

export function TrainerClient({ scenarios, target, allowGenerate = false, previewOnly = false, voiceEnabled = false, guest = false }: { scenarios: Scenario[]; target?: Profile | null; allowGenerate?: boolean; previewOnly?: boolean; voiceEnabled?: boolean; guest?: boolean }) {
  const router = useRouter();
  const [availableScenarios, setAvailableScenarios] = useState(scenarios);
  const [scenarioId, setScenarioId] = useState(scenarios.find((scenario) => scenario.isDaily)?.id ?? scenarios[0]?.id ?? '');
  const [session, setSession] = useState<TrainerSession | null>(null);
  const [mode, setMode] = useState<'text' | 'voice'>(voiceEnabled ? 'voice' : 'text');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [personaSpeaking, setPersonaSpeaking] = useState(false);
  const [streamedReply, setStreamedReply] = useState('');
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [voiceNote, setVoiceNote] = useState('');
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(120);
  const [timeExpired, setTimeExpired] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingTimeoutRef = useRef<number | null>(null);
  const timeExpiredRef = useRef(false);
  const autoScoreStartedRef = useRef(false);
  const finishRef = useRef<() => Promise<void>>(async () => undefined);

  const selected = availableScenarios.find((scenario) => scenario.id === scenarioId);
  const isDaily = selected?.kind === 'daily';
  const interactionLocked = timeExpired || busy || personaSpeaking || voiceState === 'requesting' || voiceState === 'transcribing';

  useEffect(() => {
    if (!session || session.status !== 'active') return;
    if (timeExpired) return;
    const updateClock = () => {
      const elapsed = Math.floor((Date.now() - Date.parse(session.createdAt)) / 1000);
      setSeconds(isDaily ? Math.max(0, 120 - elapsed) : elapsed);
      if (isDaily && elapsed >= 120) {
        timeExpiredRef.current = true;
        setTimeExpired(true);
      }
    };
    const timer = window.setInterval(updateClock, 250);
    return () => window.clearInterval(timer);
  }, [isDaily, session, timeExpired]);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: 'smooth' });
  }, [session?.transcript, streamedReply, busy]);

  useEffect(() => () => {
    stopVoicePlayback();
    if (recordingTimeoutRef.current) window.clearTimeout(recordingTimeoutRef.current);
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.onstop = null;
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function speakPersona(activeSession: TrainerSession, text: string) {
    setPersonaSpeaking(true);
    try {
      await playVoice({ kind: 'trainer', sessionId: activeSession.id, text }, text);
    } finally {
      setPersonaSpeaking(false);
    }
  }

  async function startSession() {
    setBusy(true);
    setError('');
    setVoiceNote('');
    try {
      if (!selected || (guest && !ageConfirmed)) return null;
      let created: TrainerSession;
      if (previewOnly) {
        created = {
          id: crypto.randomUUID(), userId: null, scenarioId, targetUserId: null,
          createdAt: new Date().toISOString(), status: 'active', score: null, vibe: 50,
          transcript: selected.openingLine ? [{ role: 'persona', text: selected.openingLine, at: 0 }] : []
        };
      } else {
        const response = await fetch('/api/sessions', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ scenarioId, ageConfirmed, targetUserId: target?.id ?? null })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not start session');
        created = data.session;
      }
      setSession(created);
      setSeconds(isDaily ? 120 : 0);
      setTimeExpired(false);
      timeExpiredRef.current = false;
      autoScoreStartedRef.current = false;
      const opening = created.transcript.find((turn) => turn.role === 'persona');
      if (opening && mode === 'voice') void speakPersona(created, opening.text);
      return created;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not start session');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function generateScenario() {
    if (generating || session) return;
    setGenerating(true);
    setError('');
    try {
      const response = await fetch('/api/scenarios/generate', { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not generate a new scene.');
      const scenario = data.scenario as Scenario;
      setAvailableScenarios((current) => current.some((item) => item.id === scenario.id) ? current : [...current, scenario]);
      setScenarioId(scenario.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not generate a new scene.');
    } finally {
      setGenerating(false);
    }
  }

  async function sendTurn(text?: string) {
    const clean = (text ?? draft).trim();
    if (!clean || busy || personaSpeaking || timeExpiredRef.current) return;
    setVoiceNote('');
    let active = session;
    if (!active) active = await startSession();
    if (!active) return;
    setBusy(true);
    setDraft('');
    setError('');
    setStreamedReply('');
    const optimistic: TranscriptTurn = { role: 'user', text: clean, at: Date.now() - Date.parse(active.createdAt) };
    if (previewOnly) {
      const turn = mockTurn(clean, active.vibe);
      const transcript: TranscriptTurn[] = [...active.transcript, optimistic, { role: 'persona', text: turn.line, at: optimistic.at + 1 }];
      setSession({ ...active, transcript, vibe: Math.max(0, Math.min(100, active.vibe + turn.vibeDelta)), status: turn.leaving ? 'left' : 'active' });
      setBusy(false);
      return;
    }
    setSession({ ...active, transcript: [...active.transcript, optimistic] });
    const controller = new AbortController();
    const turnTimeout = window.setTimeout(() => controller.abort(), 35_000);
    try {
      const bufferedResponse = needsBufferedTurnResponse({ userAgent: navigator.userAgent, platform: navigator.platform, maxTouchPoints: navigator.maxTouchPoints, streamingAvailable: typeof ReadableStream !== 'undefined' });
      const response = await fetch('/api/turn', {
        method: 'POST',
        credentials: 'same-origin',
        signal: controller.signal,
        headers: { accept: bufferedResponse ? 'application/json' : 'application/x-ndjson', 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: active.id, text: clean })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'The persona did not respond');
      }
      let completed: CompletedTurn | null = null;
      if (bufferedResponse || !response.body) {
        const data = await response.json() as Omit<CompletedTurn, 'type'>;
        if (!data.line || !Array.isArray(data.transcript)) throw new Error('The conversation reply was incomplete. Please try again.');
        completed = { type: 'done', ...data };
      } else {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        const consumeLine = (line: string) => {
          if (!line.trim()) return;
          const event = JSON.parse(line) as TurnStreamEvent;
          if (event.type === 'delta') setStreamedReply((current) => current + event.delta);
          else if (event.type === 'error') throw new Error(event.error);
          else completed = event;
        };
        while (true) {
          const { done, value } = await reader.read();
          buffer += decoder.decode(value, { stream: !done });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) consumeLine(line);
          if (done) break;
        }
        consumeLine(buffer);
      }
      if (!completed) throw new Error('The streamed response ended before the turn was saved. Please try again.');
      const finalTurn = completed as CompletedTurn;
      const updated = { ...active, transcript: finalTurn.transcript, vibe: finalTurn.vibe, status: finalTurn.leaving ? 'left' as const : 'active' as const };
      setSession(updated);
      setStreamedReply('');
      if (mode === 'voice' && !timeExpiredRef.current) void speakPersona(updated, finalTurn.line);
    } catch (reason) {
      setSession(active);
      setDraft(clean);
      setStreamedReply('');
      const timedOut = reason instanceof DOMException && reason.name === 'AbortError';
      setError(timedOut ? 'The reply took too long. Check your connection and try that line again.' : reason instanceof Error ? reason.message : 'The turn failed');
    } finally {
      window.clearTimeout(turnTimeout);
      setBusy(false);
    }
  }

  function releaseMicrophone() {
    if (recordingTimeoutRef.current) window.clearTimeout(recordingTimeoutRef.current);
    recordingTimeoutRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }

  async function transcribeRecording(blob: Blob, type: string) {
    releaseMicrophone();
    if (blob.size < 200) {
      setVoiceState('idle');
      setError('I did not catch any audio. Tap the microphone, speak, then tap again to send.');
      return;
    }
    setVoiceState('transcribing');
    setError('');
    try {
      const form = new FormData();
      form.append('audio', blob, `reply.${recordingExtension(type)}`);
      form.append('sessionId', session?.id ?? '');
      const response = await fetch('/api/transcribe', { method: 'POST', credentials: 'same-origin', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not transcribe your reply');
      if (timeExpiredRef.current) {
        setVoiceState('idle');
        return;
      }
      const text = String(data.text ?? '').trim();
      if (!text) throw new Error('I did not catch any words. Try speaking a little closer to the microphone.');
      setVoiceState('idle');
      if (data.needsReview) {
        setDraft(text);
        setMode('text');
        setVoiceNote('I may have misheard part of that. Check the transcript, make any correction, then send it.');
        return;
      }
      await sendTurn(text);
    } catch (reason) {
      setVoiceState('idle');
      setError(reason instanceof Error ? reason.message : 'Could not transcribe your reply');
    }
  }

  async function startRecording() {
    if (!session || interactionLocked || session.status === 'left' || timeExpiredRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is unavailable in this browser. Text mode still works.');
      return;
    }
    setVoiceState('requesting');
    setError('');
    setVoiceNote('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: { ideal: 1 }, sampleRate: { ideal: 48_000 }, sampleSize: { ideal: 16 } } });
      if (timeExpiredRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        setVoiceState('idle');
        return;
      }
      const type = recordingType();
      const recorder = type ? new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 128_000 }) : new MediaRecorder(stream, { audioBitsPerSecond: 128_000 });
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onerror = () => {
        releaseMicrophone();
        setVoiceState('idle');
        setError('The microphone stopped unexpectedly. Please try again or use text mode.');
      };
      recorder.onstop = () => {
        const actualType = recorder.mimeType || type || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: actualType });
        chunksRef.current = [];
        void transcribeRecording(blob, actualType);
      };
      recorder.start(250);
      setVoiceState('recording');
      recordingTimeoutRef.current = window.setTimeout(() => stopRecording(), 30_000);
    } catch (reason) {
      releaseMicrophone();
      setVoiceState('idle');
      const denied = reason instanceof DOMException && (reason.name === 'NotAllowedError' || reason.name === 'PermissionDeniedError');
      setError(denied ? 'Microphone access was blocked. Allow microphone access for this site, then try again.' : 'The microphone could not start. Text mode still works.');
    }
  }

  function stopRecording() {
    if (recordingTimeoutRef.current) window.clearTimeout(recordingTimeoutRef.current);
    recordingTimeoutRef.current = null;
    const recorder = recorderRef.current;
    if (recorder?.state === 'recording') {
      setVoiceState('transcribing');
      recorder.stop();
    }
  }

  function toggleRecording() {
    if (voiceState === 'recording') stopRecording();
    else void startRecording();
  }

  async function finish() {
    if (!session || voiceState !== 'idle') return;
    if (previewOnly) {
      setSession({ ...session, status: 'scored', score: mockScore(session.transcript, session.vibe) });
      return;
    }
    setBusy(true);
    setScoring(true);
    setError('');
    try {
      const response = await fetch('/api/score', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId: session.id }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Your report card could not be generated. Please try again.');
      router.replace(`/results/${session.id}`, { scroll: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Your report card could not be generated. Please try again.');
    } finally {
      setScoring(false);
      setBusy(false);
    }
  }

  finishRef.current = finish;

  useEffect(() => {
    if (!timeExpired || !isDaily || !session || session.score) return;
    if (voiceState !== 'idle') {
      if (recordingTimeoutRef.current) window.clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
      const recorder = recorderRef.current;
      if (recorder?.state === 'recording') {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.stop();
      }
      chunksRef.current = [];
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      recorderRef.current = null;
      window.setTimeout(() => setVoiceState('idle'), 0);
      return;
    }
    if (busy || personaSpeaking || scoring || autoScoreStartedRef.current) return;
    if (!session.transcript.some((turn) => turn.role === 'user')) {
      window.setTimeout(() => setError('Time is up. Start the challenge again and complete at least one turn to receive a report card.'), 0);
      return;
    }
    autoScoreStartedRef.current = true;
    void finishRef.current();
  }, [busy, isDaily, personaSpeaking, scoring, session, timeExpired, voiceState]);

  const conversationStatus = timeExpired && isDaily ? scoring || busy ? 'Building your report card' : 'Time is up' : voiceState === 'recording' ? 'Listening to you' : voiceState === 'transcribing' ? 'Transcribing your reply' : voiceState === 'requesting' ? 'Waiting for microphone access' : scoring ? 'Building your report card' : busy ? `${selected?.persona ?? 'Your partner'} is thinking` : personaSpeaking ? `${selected?.persona ?? 'Your partner'} is speaking` : 'Your turn';

  if (session?.score && previewOnly) return <section className="card preview-result">
    <h2>Your practice review</h2><p>{session.score.aura} Aura · {session.score.tier}</p>
    <ul>{session.score.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>
    <p className="muted">This practice stayed in this tab.</p>
    <button className="button primary" onClick={() => setSession(null)}>Practice again</button>
  </section>;

  if (!selected) return <p className="empty">There are no practice scenes available.</p>;
  if (!session) return <div className="trainer-shell compact">
    <section className="card trainer-briefing" aria-label="Conversation briefing" >
      <header className="briefing-header">
        <div><h2>{target ? `Practice for ${target.displayName}` : selected?.title}</h2></div>
        <div className="scenario-actions">{availableScenarios.length > 1 && <select aria-label="Practice scene" className="field scenario-select" value={scenarioId} onChange={(event) => setScenarioId(event.target.value)}>{availableScenarios.map((scenario) => <option value={scenario.id} key={scenario.id}>{scenario.kind === 'generated' ? `My scene · ${scenario.title}` : scenario.title}</option>)}</select>}{allowGenerate && <button className="button small generate-scene" type="button" onClick={() => void generateScenario()} disabled={generating || busy}>{generating ? <LoaderCircle className="spin" size={16}/> : <Sparkles size={16}/>} {generating ? 'Generating...' : 'Generate scene'}</button>}</div>
      </header>
      {previewOnly && <p className="notice" role="status">Account services are unavailable. You can practice here with scripted replies. This session stays in this tab.</p>}
      <p className="briefing-summary">{target ? `You are rehearsing before approaching ${target.displayName}. ${selected?.summary}` : selected?.summary}</p>
      <div className="briefing-facts">
        <div><MapPin size={18}/><span>Setting</span><strong>{selected?.setting}</strong></div>
        <div><UserRound size={18}/><span>Partner</span><strong>{selected?.persona}</strong></div>
        <div><Target size={18}/><span>Focus</span><strong>{selected?.objective}</strong></div>
      </div>
      {selected?.openingLine ? <div className="briefing-opening"><MessageCircle size={18}/><p><span>They open with</span>&ldquo;{selected.openingLine}&rdquo;</p></div> : <div className="briefing-opening user-start"><MessageCircle size={18}/><p><span>You start this one</span>Open naturally from the shared setting. They will react to your first line.</p></div>}
      {guest && <label className="guest-age"><input type="checkbox" checked={ageConfirmed} onChange={event => setAgeConfirmed(event.target.checked)}/> I am 18 or older.</label>}
      <footer className="briefing-footer"><p>{isDaily ? 'Two minutes. Feedback follows your last turn.' : 'Practice at your own pace. Finish when you’re ready for feedback.'}</p><button className="button primary briefing-start" disabled={busy || (guest && !ageConfirmed)} onClick={() => void startSession()}>{busy ? <LoaderCircle className="spin" size={18}/> : null}{busy ? 'Opening scene…' : 'Start conversation'}</button></footer>
      {error && <p className="notice bad" role="alert">{error}</p>}
    </section>
  </div>;

  return <div className="trainer-shell active">
    <section className="card live-trainer" >
      <header className="live-trainer-header">
        <div className="live-trainer-title"><h2>{session.status === 'left' ? `${selected?.persona} ended the conversation` : selected?.persona}</h2><span className="chip">{selected?.title}</span></div>
        <div className={`trainer-clock ${timeExpired && isDaily ? 'expired' : ''}`}><Clock3 size={18}/><div><span>{timeExpired && isDaily ? 'Challenge ended' : isDaily ? 'Time left' : 'Time elapsed'}</span><strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</strong></div></div>
      </header>

      <div className="orb-stage">
        <div className="conversation-state"><span className={voiceState === 'recording' ? 'status-dot recording' : 'status-dot'}/><strong>{conversationStatus}</strong></div>
      </div>

      <div className="vibe-strip"><span>Vibe</span><div className="meter" role="meter" aria-label="Conversation vibe" aria-valuemin={0} aria-valuemax={100} aria-valuenow={session.vibe}><div className="meter-fill" style={{ width: `${session.vibe}%` }}/></div><strong>{session.vibe}</strong></div>

      <div className="transcript focused" ref={transcriptRef} aria-live="polite">
        {!session.transcript.length && !busy && <div className="first-move-cue"><MessageCircle size={22}/><strong>You have the first line.</strong><span>Start from what is happening around you. Keep it simple and give them room to respond.</span></div>}
        {session.transcript.map((turn, index) => <div className={`turn ${turn.role}`} key={`${turn.at}-${index}`}><strong>{turn.role === 'user' ? 'You' : selected?.persona}</strong><p>{turn.text}</p></div>)}
        {streamedReply && <div className="turn persona streaming"><strong>{selected?.persona}</strong><p>{streamedReply}<span className="stream-cursor" aria-hidden="true"/></p></div>}
        {busy && !scoring && !streamedReply && <div className="typing-indicator" aria-label={`${selected?.persona} is thinking`}><span/><span/><span/></div>}
      </div>

      {timeExpired && !session.transcript.some(turn => turn.role === 'user') && <button className="button" onClick={() => setSession(null)}>Restart challenge</button>}
      <div className="conversation-controls">
        {voiceEnabled ? <div className="mode-tabs" aria-label="Reply mode"><button className={mode === 'voice' ? 'active' : ''} onClick={() => setMode('voice')} disabled={voiceState !== 'idle'}><Volume2 size={15}/> Spoken</button><button className={mode === 'text' ? 'active' : ''} onClick={() => setMode('text')} disabled={voiceState !== 'idle'}><Keyboard size={15}/> Text</button></div> : <span className="muted">Text practice</span>}
        <button className="button small finish-rep" onClick={finish} disabled={busy || personaSpeaking || voiceState !== 'idle' || !session.transcript.some((turn) => turn.role === 'user')}>{scoring ? <LoaderCircle className="spin" size={15}/> : <Square size={15}/>} {scoring ? 'Building report…' : 'Finish & review'}</button>
      </div>

      {timeExpired && isDaily && <p className="notice" role="status">Two minutes are up. New replies are closed{personaSpeaking ? '; the current response will finish before scoring.' : session.transcript.some((turn) => turn.role === 'user') ? ' and your report card is being prepared.' : '.'}</p>}

      {mode === 'text' ? <div className="composer"><textarea rows={2} aria-label="Your reply" maxLength={1000} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendTurn(); } }} placeholder={selected?.openingLine ? `Reply to ${selected.persona}` : 'Say your opening line'} disabled={interactionLocked || session.status === 'left'}/><button className="button primary" aria-label="Send reply" onClick={() => void sendTurn()} disabled={!draft.trim() || interactionLocked || session.status === 'left'}><Send size={18}/></button></div> : <div className="voice-composer"><button type="button" className={`ptt ${voiceState === 'recording' ? 'listening' : ''}`} onClick={toggleRecording} disabled={interactionLocked || session.status === 'left'} aria-pressed={voiceState === 'recording'}>{voiceState === 'requesting' || voiceState === 'transcribing' ? <LoaderCircle className="spin" size={23}/> : voiceState === 'recording' ? <Square size={22}/> : <Mic size={23}/>}<span><strong>{voiceState === 'recording' ? 'Listening… tap to send' : voiceState === 'transcribing' ? 'Turning speech into text…' : voiceState === 'requesting' ? 'Allow microphone access…' : personaSpeaking ? `${selected?.persona} is speaking…` : 'Tap to talk'}</strong><small>{voiceState === 'recording' ? 'Speak naturally. Recording stops after 30 seconds.' : selected?.openingLine ? 'Tap once, speak, then tap again to send.' : 'You have the first line. Tap once, speak, then tap again.'}</small></span></button><p className="voice-privacy">Audio is transcribed and discarded. Scoring uses only the transcript.</p></div>}

      {voiceNote && <p className="notice" role="status">{voiceNote}</p>}
      {error && <p className="notice bad" role="alert">{error}</p>}
      {session.status === 'left' && <div className="notice bad ended-session"><strong>The conversation ended.</strong><p>Score the rep, read the feedback, and try it again.</p><button className="button" onClick={finish}>Score this rep</button></div>}
    </section>
  </div>;
}
