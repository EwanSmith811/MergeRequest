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
    setError('');
    try {
      const response = await fetch('/api/demo/login', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId })
      });
      if (!response.ok) throw new Error('Could not open this profile. Please try again.');
      router.push('/feed');
      router.refresh();
    } catch {
      setError('Could not open this profile. Please try again.');
      setBusy('');
    }
  }

  return <div className="persona-directory">
    {error && <p className="notice bad" role="alert">{error}</p>}
    {(['woman', 'man'] as const).map(gender => <section key={gender}>
      <h2>{gender === 'woman' ? 'Women' : 'Men'}</h2>
      <ul>{profiles.filter(profile => profile.gender === gender).map(profile => <li key={profile.id}>
        <button type="button" disabled={Boolean(busy)} aria-label={`Continue as ${profile.displayName}`} onClick={() => void login(profile.id)}>
          <img src={profile.photoUrl} alt="" width="60" height="60" loading="lazy"/>
          <span><strong>{profile.displayName}</strong><small>{busy === profile.id ? 'Opening…' : profile.bio}</small></span>
        </button>
      </li>)}</ul>
    </section>)}
  </div>;
}
