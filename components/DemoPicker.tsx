'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Profile } from '@/lib/types';

export function DemoPicker({ profiles }: { profiles: Profile[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  async function login(userId: string) {
    setBusy(userId);
    const response = await fetch('/api/demo/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || 'Could not sign in'); setBusy(''); return; }
    router.push('/feed');
    router.refresh();
  }
  return <div className="stack">{(['woman','man'] as const).map((gender) => <section key={gender}><div className="section-head"><div><span className="eyebrow">{gender === 'woman' ? 'Woman demo accounts' : 'Man demo accounts'}</span><h2>See the {gender === 'woman' ? 'men' : 'women'}-facing feed</h2></div></div><div className="profiles">{profiles.filter((profile) => profile.gender === gender).map((profile) => <article className="card profile-card" key={profile.id}><img className="profile-image" src={profile.photoUrl} alt="Illustrated demo avatar"/><div className="profile-body"><div className="profile-name"><h3>{profile.displayName}</h3><span className="tier">{profile.tier}</span></div><p className="muted">{profile.bio}</p><button className="button primary" disabled={Boolean(busy)} onClick={() => login(profile.id)}>{busy === profile.id ? 'Entering...' : `Continue as ${profile.displayName}`}</button></div></article>)}</div></section>)}{error && <p className="notice bad">{error}</p>}</div>;
}
