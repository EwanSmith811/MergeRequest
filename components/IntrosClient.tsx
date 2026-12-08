'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Intro, Profile, Viewer } from '@/lib/types';

export function IntrosClient({ initial, viewer, profiles }: { initial: Intro[]; viewer: Viewer; profiles: Pick<Profile, 'id' | 'displayName'>[] }) {
  const router = useRouter();
  const [intros, setIntros] = useState(initial);
  const [note, setNote] = useState('');
  const name = (id: string) => profiles.find((profile) => profile.id === id)?.displayName ?? 'Someone';
  async function accept(id: string) {
    const response = await fetch(`/api/intros/${id}/accept`, { method: 'POST' });
    const data = await response.json();
    if (!response.ok) setNote(data.error || 'Could not accept intro');
    else { setIntros((items) => items.map((item) => item.id === id ? {...item,status:'accepted'} : item)); setNote('Matched. The chat is ready.'); router.refresh(); }
  }
  return <div className="grid two"><section className="card stack"><h2>Received</h2>{intros.filter((intro) => intro.toUserId === viewer.id).map((intro) => <article className="notice" key={intro.id}><strong>{name(intro.fromUserId)}</strong><p>“{intro.opener}”</p><span className="chip">{intro.status}</span>{intro.status === 'pending' && <button className="button primary small" onClick={() => accept(intro.id)}>Accept intro</button>}</article>)}{!intros.some((intro) => intro.toUserId === viewer.id) && <p className="muted">No received intros yet.</p>}</section><section className="card stack"><h2>Sent</h2>{intros.filter((intro) => intro.fromUserId === viewer.id).map((intro) => <article className="notice" key={intro.id}><strong>To {name(intro.toUserId)}</strong><p>“{intro.opener}”</p><span className="chip">{intro.status}</span></article>)}{!intros.some((intro) => intro.fromUserId === viewer.id) && <p className="muted">Clear a profile practice rep to send one.</p>}</section>{note && <p className="notice">{note}</p>}</div>;
}
