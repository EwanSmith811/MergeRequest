'use client';

import { useEffect, useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { createBrowserClient } from '@supabase/ssr';
import type { Match, MatchMessage, Profile, Viewer } from '@/lib/types';

export function MatchesClient({ matches, viewer, profiles, supabaseUrl, supabaseAnonKey }: { matches: Match[]; viewer: Viewer; profiles: Profile[]; supabaseUrl: string; supabaseAnonKey: string }) {
  const [activeId, setActiveId] = useState(matches[0]?.id ?? '');
  const [messages, setMessages] = useState<MatchMessage[]>([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const active = matches.find((match) => match.id === activeId);
  const other = useMemo(() => active ? profiles.find((profile) => profile.id === (active.aUserId === viewer.id ? active.bUserId : active.aUserId)) : null, [active, profiles, viewer.id]);
  const realtime = useMemo(() => supabaseUrl && supabaseAnonKey ? createBrowserClient(supabaseUrl, supabaseAnonKey) : null, [supabaseUrl, supabaseAnonKey]);
  useEffect(() => {
    if (!activeId) return;
    let mounted = true;
    async function load() {
      const response = await fetch(`/api/matches/${activeId}/messages`);
      const data = await response.json();
      if (mounted && response.ok) setMessages(data.messages);
    }
    void load();
    const poll = window.setInterval(load, 3000);
    return () => { mounted = false; window.clearInterval(poll); };
  }, [activeId]);
  useEffect(() => {
    if (!activeId || !realtime || viewer.isSeed) return;
    const channel = realtime.channel(`match:${activeId}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${activeId}` }, (event) => {
      const row = event.new as { id: string; match_id: string; sender_id: string; body: string; created_at: string };
      setMessages((items) => items.some((item) => item.id === row.id) ? items : [...items, { id: row.id, matchId: row.match_id, senderId: row.sender_id, body: row.body, createdAt: row.created_at }]);
    }).subscribe();
    return () => { void realtime.removeChannel(channel); };
  }, [activeId, realtime, viewer.isSeed]);
  async function send() {
    const response = await fetch(`/api/matches/${activeId}/messages`, { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({ body }) });
    const data = await response.json();
    if (!response.ok) setError(data.error || 'Could not send');
    else { setMessages((items) => [...items,data.message]); setBody(''); setError(''); }
  }
  if (!matches.length) return <div className="empty card">No active matches yet. Check <a href="/intros">your intros</a>.</div>;
  return <div className="grid two"><aside className="card stack">{matches.map((match) => { const person = profiles.find((profile) => profile.id === (match.aUserId === viewer.id ? match.bUserId : match.aUserId)); return <button className={`module-button ${match.id === activeId ? 'active' : ''}`} onClick={() => setActiveId(match.id)} key={match.id}><strong>{person?.displayName ?? 'Match'}</strong><span className="muted">Active match</span></button>; })}</aside><section className="card"><div className="section-head"><div><span className="eyebrow">Matched after intro</span><h2>{other?.displayName}</h2></div></div><div className="transcript">{messages.map((message) => <div className={`turn ${message.senderId === viewer.id ? 'user' : 'persona'}`} key={message.id}>{message.body}</div>)}{!messages.length && <div className="empty">The opener cleared. Continue the conversation.</div>}</div><div className="composer"><textarea rows={2} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a message"/><button className="button primary" disabled={!body.trim()} onClick={send}><Send size={18}/></button></div>{error && <p className="notice bad">{error}</p>}</section></div>;
}
