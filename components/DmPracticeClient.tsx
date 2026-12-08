'use client';

import Link from 'next/link';
import { ArrowLeft, Check, Lightbulb, RotateCcw, Send, Sparkles, Target } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { clearDmPractice, hasDemoMatch, readDmPractice, saveDmPractice } from '@/lib/demoMatches';
import type { DmPracticeMessage, DmPracticeStatus, Profile, Viewer } from '@/lib/types';

type Signals = { curiosity: number; humor: number; profileSpecific: number };

export function DmPracticeClient({ viewer, target }: { viewer: Viewer; target: Profile }) {
  const [matched, setMatched] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<DmPracticeMessage[]>([]);
  const [momentum, setMomentum] = useState(25);
  const [status, setStatus] = useState<DmPracticeStatus>('chatting');
  const [signals, setSignals] = useState<Signals>({ curiosity: 0, humor: 0, profileSpecific: 0 });
  const [hint, setHint] = useState('Start from something specific in their profile.');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setMatched(hasDemoMatch(viewer.id, target.id));
      const saved = readDmPractice(viewer.id, target.id);
      if (saved) { setMessages(saved.messages); setMomentum(saved.momentum); setStatus(saved.status); setSignals(saved.signals); setHint(saved.hint); }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [target.id, viewer.id]);

  useEffect(() => { threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, busy]);

  async function send() {
    const clean = body.trim();
    if (!clean || busy || status !== 'chatting') return;
    const before = messages;
    const userMessage: DmPracticeMessage = { role: 'user', text: clean, at: Date.now() };
    const next = [...messages, userMessage];
    setMessages(next);
    setBody('');
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/dm/turn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ targetUserId: target.id, messages: next }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'The DM simulation did not respond.');
      const profileMessage: DmPracticeMessage = { role: 'profile', text: String(data.line), at: Date.now() + 1 };
      const completed = [...next, profileMessage];
      const saved = { messages: completed, momentum: Number(data.momentum), status: data.status as DmPracticeStatus, signals: data.signals as Signals, hint: String(data.hint ?? '') };
      setMessages(completed); setMomentum(saved.momentum); setStatus(saved.status); setSignals(saved.signals); setHint(saved.hint);
      saveDmPractice(viewer.id, target.id, saved);
    } catch (reason) {
      setMessages(before);
      setBody(clean);
      setError(reason instanceof Error ? reason.message : 'The DM simulation did not respond.');
    } finally { setBusy(false); }
  }

  function reset() {
    clearDmPractice(viewer.id, target.id);
    setMessages([]); setMomentum(25); setStatus('chatting'); setSignals({ curiosity: 0, humor: 0, profileSpecific: 0 }); setHint('Start from something specific in their profile.'); setError('');
  }

  if (matched === null) return <div className="empty card">Loading your match...</div>;
  if (!matched) return <div className="empty card"><h2>Match first, then practice.</h2><p>Like this profile in the demo feed to unlock the DM simulation.</p><Link className="button primary" href="/feed">Open feed</Link></div>;

  return <div className="dm-practice-layout">
    <aside className="card dm-goal-card"><Link href="/matches" className="text-link"><ArrowLeft size={15}/> All matches</Link><img src={target.photoUrl} alt=""/><div><span className="eyebrow">Your match</span><h1>{target.displayName}{target.age ? `, ${target.age}` : ''}</h1><p>{target.bio}</p></div><div className="dm-goal"><Target size={20}/><div><strong>Goal: get the number</strong><span>Build real momentum, then make a clear low-pressure move off the app.</span></div></div><div className="dm-signal-list"><span className={signals.humor ? 'earned' : ''}>{signals.humor ? <Check/> : <Sparkles/>} Humor</span><span className={signals.curiosity ? 'earned' : ''}>{signals.curiosity ? <Check/> : <Sparkles/>} Curiosity</span><span className={signals.profileSpecific ? 'earned' : ''}>{signals.profileSpecific ? <Check/> : <Sparkles/>} Profile callback</span></div><div className="dm-momentum"><div><span>Connection</span><strong>{momentum}</strong></div><div className="meter"><div className="meter-fill" style={{ width: `${momentum}%` }}/></div></div></aside>
    <section className="card dm-chat-card"><header><div><span className="eyebrow">Demo DM practice</span><h2>Chat with {target.displayName}</h2></div><button className="button small" onClick={reset}><RotateCcw size={15}/> Reset</button></header><div className="dm-thread" ref={threadRef}>{!messages.length && <div className="dm-empty"><strong>You matched.</strong><span>Send the first message. A generic “hey” probably will not carry this.</span></div>}{messages.map((message, index) => <div className={`dm-message ${message.role}`} key={`${message.at}-${index}`}><span>{message.role === 'user' ? 'You' : target.displayName}</span><p>{message.text}</p></div>)}{busy && <div className="typing-indicator"><span/><span/><span/></div>}</div>{status === 'number-shared' ? <div className="dm-outcome success"><Check size={24}/><div><strong>You moved it off the app.</strong><span>You built enough connection and made the ask at the right time.</span></div><button className="button" onClick={reset}>Try again</button></div> : status === 'ended' ? <div className="dm-outcome ended"><div><strong>The conversation ended.</strong><span>Reset and try a more specific, reciprocal approach.</span></div><button className="button" onClick={reset}>Try again</button></div> : <><div className="dm-hint"><Lightbulb size={16}/><span>{hint}</span></div><div className="composer"><textarea aria-label="Your message" rows={2} maxLength={500} value={body} onChange={(event) => setBody(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder={`Message ${target.displayName}`} disabled={busy}/><button aria-label="Send message" className="button primary" onClick={() => void send()} disabled={busy || !body.trim()}><Send size={18}/></button></div></>}{error && <p className="notice bad">{error}</p>}</section>
  </div>;
}
