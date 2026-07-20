'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { readDemoMatchIds, readDmPractice } from '@/lib/demoMatches';
import type { Profile, Viewer } from '@/lib/types';

export function DemoMatchesClient({ viewer, profiles }: { viewer: Viewer; profiles: Profile[] }) {
  const [ids, setIds] = useState<string[] | null>(null);
  useEffect(() => {
    const timeout = window.setTimeout(() => setIds(readDemoMatchIds(viewer.id)), 0);
    return () => window.clearTimeout(timeout);
  }, [viewer.id]);
  if (ids === null) return <div className="empty card">Loading demo matches...</div>;
  const matches = ids.map((id) => profiles.find((profile) => profile.id === id)).filter((profile): profile is Profile => Boolean(profile));
  if (!matches.length) return <div className="empty card"><MessageCircle size={30}/><h2>No demo matches yet.</h2><p>Like someone in the feed. Demo likes become matches so you can practice the conversation.</p><Link className="button primary" href="/feed">Find a match</Link></div>;
  return <div className="demo-match-grid">{matches.map((profile) => { const practice = readDmPractice(viewer.id, profile.id); return <article className="card demo-match-card" key={profile.id}><img src={profile.photoUrl} alt=""/><div><span className="eyebrow">{practice?.status === 'number-shared' ? 'Number earned' : practice?.messages.length ? 'Conversation in progress' : 'New match'}</span><h2>{profile.displayName}{profile.age ? `, ${profile.age}` : ''}</h2><p>{profile.bio}</p><div className="tags">{profile.interests.slice(0, 3).map((interest) => <span className="chip" key={interest}>{interest}</span>)}</div><Link className="button primary" href={`/dm-practice/${profile.id}`}>{practice?.messages.length ? 'Continue DM practice' : 'Start DM practice'}</Link></div></article>; })}</div>;
}
