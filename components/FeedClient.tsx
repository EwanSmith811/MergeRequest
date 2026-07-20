'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, Heart, RotateCcw, Sparkles, X } from 'lucide-react';
import type { FeedActionChoice, FeedUsage, Profile, Viewer } from '@/lib/types';
import { addDemoMatch, clearDemoDatingStorage, syncDemoMatches } from '@/lib/demoMatches';

const SWIPE_EXIT_MS = 460;

function demoStorageKey(viewer: Viewer, usage: FeedUsage) {
  return `merge-request-feed:${viewer.id}:${usage.date}`;
}

function usageFromDemoStorage(viewer: Viewer, initial: FeedUsage, validIds: Set<string>) {
  if (typeof window === 'undefined') return initial;
  try {
    const saved = JSON.parse(localStorage.getItem(demoStorageKey(viewer, initial)) ?? '{}') as Record<string, FeedActionChoice>;
    const entries = Object.entries(saved).filter(([id, action]) => validIds.has(id) && (action === 'pass' || action === 'like'));
    const seenIds = entries.map(([id]) => id);
    return { ...initial, used: seenIds.length, remaining: Math.max(0, initial.allowance - seenIds.length), seenIds, likedIds: entries.filter(([, action]) => action === 'like').map(([id]) => id) };
  } catch {
    return initial;
  }
}

export function FeedClient({ viewer, profiles, initialUsage }: { viewer: Viewer; profiles: Profile[]; initialUsage: FeedUsage }) {
  const router = useRouter();
  const validIds = useMemo(() => new Set(profiles.map((profile) => profile.id)), [profiles]);
  const [usage, setUsage] = useState(initialUsage);
  const [dragX, setDragX] = useState(0);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [acting, setActing] = useState(false);
  const [exitDirection, setExitDirection] = useState<FeedActionChoice | null>(null);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!viewer.isSeed) return;
    const timeout = window.setTimeout(() => {
      const storedUsage = usageFromDemoStorage(viewer, initialUsage, validIds);
      storedUsage.likedIds.forEach((targetId) => addDemoMatch(viewer.id, targetId));
      setUsage(storedUsage);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [initialUsage, validIds, viewer]);

  useEffect(() => {
    const demoLikedIds = usage.likedIds.filter((targetId) => profiles.some((profile) => profile.id === targetId && profile.isSeed));
    if (viewer.isSeed) demoLikedIds.forEach((targetId) => addDemoMatch(viewer.id, targetId));
    else syncDemoMatches(viewer.id, demoLikedIds);
  }, [profiles, usage.likedIds, viewer.id, viewer.isSeed]);

  const candidates = profiles.filter((profile) => !usage.seenIds.includes(profile.id));
  const current = candidates[0];
  const next = candidates[1];
  const currentPreview = current ? current.bio || current.prompts[0]?.answer || current.occupation || 'Tap to see the full profile.' : '';
  const liked = usage.likedIds.map((id) => profiles.find((profile) => profile.id === id)).filter((profile): profile is Profile => Boolean(profile));
  const dragStrength = Math.min(1, Math.abs(dragX) / 120);
  const cardStyle = current ? {
    '--swipe-x': `${dragX}px`,
    '--swipe-rotation': `${dragX / 26}deg`,
    '--like-opacity': String(dragX > 0 ? dragStrength : 0),
    '--pass-opacity': String(dragX < 0 ? dragStrength : 0)
  } as CSSProperties : undefined;

  function saveDemoAction(targetUserId: string, action: FeedActionChoice) {
    const key = demoStorageKey(viewer, initialUsage);
    let saved: Record<string, FeedActionChoice> = {};
    try { saved = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, FeedActionChoice>; } catch { saved = {}; }
    saved[targetUserId] = action;
    localStorage.setItem(key, JSON.stringify(saved));
    if (action === 'like') addDemoMatch(viewer.id, targetUserId);
    setUsage(usageFromDemoStorage(viewer, initialUsage, validIds));
  }

  function applyAction(currentUsage: FeedUsage, targetUserId: string, action: FeedActionChoice) {
    if (currentUsage.seenIds.includes(targetUserId)) return currentUsage;
    const seenIds = [...currentUsage.seenIds, targetUserId];
    const likedIds = action === 'like' ? [...currentUsage.likedIds, targetUserId] : currentUsage.likedIds;
    return { ...currentUsage, seenIds, likedIds, used: seenIds.length, remaining: Math.max(0, currentUsage.allowance - seenIds.length) };
  }

  async function persistRealAction(targetUserId: string, action: FeedActionChoice) {
    try {
      const response = await fetch('/api/feed/action', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ targetUserId, action }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save that swipe.');
      if (action === 'like' && profiles.some((profile) => profile.id === targetUserId && profile.isSeed)) addDemoMatch(viewer.id, targetUserId);
    } catch (reason) {
      setUsage((currentUsage) => {
        const seenIds = currentUsage.seenIds.filter((id) => id !== targetUserId);
        const likedIds = currentUsage.likedIds.filter((id) => id !== targetUserId);
        return { ...currentUsage, seenIds, likedIds, used: seenIds.length, remaining: Math.max(0, currentUsage.allowance - seenIds.length) };
      });
      setError(reason instanceof Error ? `${reason.message} The profile was returned to your deck.` : 'Could not save that swipe. The profile was returned to your deck.');
    }
  }

  function act(action: FeedActionChoice) {
    if (!current || acting || usage.remaining <= 0) return;
    const targetUserId = current.id;
    setActing(true);
    setError('');
    setExitDirection(action);
    window.setTimeout(() => {
      if (viewer.isSeed) {
        saveDemoAction(targetUserId, action);
      } else {
        setUsage((currentUsage) => applyAction(currentUsage, targetUserId, action));
        void persistRealAction(targetUserId, action);
      }
      setDragX(0);
      setDragStart(null);
      setExitDirection(null);
      setActing(false);
    }, SWIPE_EXIT_MS);
  }

  function pointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (acting) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragStart(event.clientX - dragX);
  }

  function pointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (dragStart === null || acting) return;
    setDragX(Math.max(-160, Math.min(160, event.clientX - dragStart)));
  }

  function pointerUp() {
    if (Math.abs(dragX) >= 80) act(dragX > 0 ? 'like' : 'pass');
    else setDragX(0);
    setDragStart(null);
  }

  async function resetDatingActivity() {
    if (resetting || !window.confirm('Reset your swipes, matches, intros, and saved demo DM conversations? Your course progress and profile will stay intact.')) return;
    setResetting(true);
    setError('');
    try {
      const response = await fetch('/api/profile/reset-dating', { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not reset your dating activity.');
      clearDemoDatingStorage(viewer.id);
      window.location.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not reset your dating activity.');
      setResetting(false);
    }
  }

  return <div className="swipe-feed">
    <header className="feed-status card">
      <div><span className="eyebrow">Daily swipe allowance</span><h2>{usage.remaining} of {usage.allowance} left</h2><p>Your <strong>{viewer.tier}</strong> rank sets today’s limit.</p></div>
      <div className="swipe-budget" role="meter" aria-valuemin={0} aria-valuemax={usage.allowance} aria-valuenow={usage.remaining}><div style={{ width: `${(usage.remaining / usage.allowance) * 100}%` }}/></div>
    </header>

    <div className="deck-area">
      {next && <article className="swipe-card card next-card" aria-hidden="true"><img src={next.photoUrl} alt=""/></article>}
      {current ? <article
        className={`swipe-card card active-card ${dragStart !== null ? 'dragging' : ''} ${exitDirection ? `exiting ${exitDirection}` : ''}`}
        style={cardStyle}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onClick={() => { if (!acting && Math.abs(dragX) < 8) router.push(`/profiles/${current.id}`); }}
        onKeyDown={(event) => { if (event.key === 'ArrowLeft') act('pass'); if (event.key === 'ArrowRight') act('like'); if (event.key === 'Enter') router.push(`/profiles/${current.id}`); }}
        tabIndex={0}
        aria-label={`${current.displayName}'s profile. Swipe left to pass or right to like.`}
      >
        <img src={current.photoUrl} alt={`Profile for ${current.displayName}`} draggable={false}/>
        <div className="swipe-stamp like">LIKE</div><div className="swipe-stamp pass">PASS</div>
        <div className="swipe-profile-overlay">
          <div className="swipe-name"><h2>{current.displayName}{current.age ? `, ${current.age}` : ''}</h2><span>{current.rating} Aura</span></div>
          {current.location && <span className="swipe-location">{current.location}</span>}
          <p>{currentPreview}</p>
          <div className="swipe-interests">{current.interests.slice(0, 4).map((interest) => <span key={interest}>{interest}</span>)}</div>
          {current.isSeed && <small><Sparkles size={13}/> Illustrated demo profile</small>}
        </div>
      </article> : <section className="card deck-empty">
        {usage.remaining <= 0 ? <><Heart size={34}/><h2>That’s today’s deck.</h2><p>Your {viewer.tier} rank gives you {usage.allowance} swipes per day. Train and raise your Aura to unlock a larger deck.</p></> : <><RotateCcw size={34}/><h2>You’ve seen everyone compatible today.</h2><p>Adjust your profile preferences or return when the pool refreshes.</p></>}
        {usage.used > 0 && <button className="button" onClick={() => void resetDatingActivity()} disabled={resetting}><RotateCcw size={16}/> {resetting ? 'Resetting...' : 'Reset my dating activity'}</button>}
      </section>}
    </div>

    {current && <div className="swipe-actions"><button className="pass-action" onClick={() => act('pass')} disabled={acting} aria-label="Pass"><X size={27}/></button><span><ArrowLeft size={14}/> tap for profile · swipe to choose</span><button className="like-action" onClick={() => act('like')} disabled={acting} aria-label="Like"><Heart size={25}/></button></div>}
    {error && <p className="notice bad" role="alert">{error}</p>}

    {liked.length > 0 && <section className="liked-shortlist"><div><span className="eyebrow">Demo matches</span><h2>Practice the DMs</h2><p className="muted">Your demo likes become matches. Build a natural conversation and earn the move off-app.</p><button className="button small" onClick={() => void resetDatingActivity()} disabled={resetting}><RotateCcw size={15}/> {resetting ? 'Resetting...' : 'Start over'}</button></div><div className="liked-rail">{liked.map((profile) => <article className="card" key={profile.id}><Link href={`/profiles/${profile.id}`}><img src={profile.photoUrl} alt=""/></Link><div><Link href={`/profiles/${profile.id}`}><strong>{profile.displayName}</strong></Link><span>{profile.tier}</span></div><Link className="button primary small" href={profile.isSeed ? `/dm-practice/${profile.id}` : `/practice/${profile.id}`}>{profile.isSeed ? 'Practice DMs' : 'Practice opener'}</Link></article>)}</div></section>}
  </div>;
}
