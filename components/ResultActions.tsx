'use client';

import Link from 'next/link';
import { Share2, Send } from 'lucide-react';
import { useState } from 'react';
import type { SessionScore } from '@/lib/types';

export function ResultActions({ sessionId, score, targetUserId, simulatedTarget = false }: { sessionId: string; score: SessionScore; targetUserId: string | null; simulatedTarget?: boolean }) {
  const [opener, setOpener] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  async function share() {
    const text = `I scored ${score.aura} Aura and hit ${score.tier} on Merge Request. Peak cringe (${score.lowlight.at}): "${score.lowlight.quote}"`;
    try {
      if (navigator.share) await navigator.share({ title: 'My Merge Request result', text, url: window.location.href });
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        setNote('Result copied to clipboard.');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setNote('Copy the page address to share this result.');
    }
  }
  async function sendIntro() {
    if (sending || sent) return;
    setSending(true);
    try {
      const response = await fetch('/api/intros', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId, opener }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send your intro.');
      setSent(true);
      setNote('Intro sent. You can find it in your intros.');
    } catch (error) {
      setNote(error instanceof Error ? error.message : 'Could not send your intro.');
    } finally { setSending(false); }
  }
  return <div className="stack"><button className="button primary" onClick={share}><Share2 size={18}/> Share result</button><a className="button" href={`/api/results/${sessionId}/image`} target="_blank" rel="noreferrer">Open story image</a>{!targetUserId && <Link className="button" href="/start">Continue my path</Link>}{targetUserId && simulatedTarget && <div className="card"><span className="eyebrow">Demo practice complete</span><h3>You cleared a profile-aware rep.</h3><p className="muted">This profile is an illustrated simulation, so no real message will be sent. Use the result and coach notes to sharpen the opener you would write.</p><Link className="button primary" href="/feed">Practice with another profile</Link></div>}{targetUserId && !simulatedTarget && score.aura >= 1000 && <div className="card"><span className="eyebrow">Practice cleared</span><h3>Release your opener</h3><textarea className="field" rows={3} maxLength={500} value={opener} onChange={(event) => setOpener(event.target.value)} placeholder="Write one calm, specific opener"/><button className="button primary" disabled={!opener.trim() || sending || sent} onClick={sendIntro}><Send size={18}/> {sent ? 'Sent' : sending ? 'Sending…' : 'Send intro'}</button></div>}{targetUserId && !simulatedTarget && score.aura < 1000 && <div className="notice bad">This rep did not clear Mid. Run another practice session before sending an opener.</div>}{note && <p className="notice">{note}</p>}</div>;
}
