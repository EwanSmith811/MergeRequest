'use client';

import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import type { Gender } from '@/lib/types';

export function AuthClient({ url, anonKey, appUrl }: { url: string; anonKey: string; appUrl: string }) {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<Gender>('nonbinary');
  const [seeking, setSeeking] = useState<Gender>('nonbinary');
  const [note, setNote] = useState('');
  async function submit() {
    if (!url || !anonKey) { setNote('Add the Supabase URL and anon key to .env.local first.'); return; }
    const supabase = createBrowserClient(url, anonKey);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${appUrl}/auth/callback`, data: { display_name: displayName, gender, seeking: [seeking] } } });
    setNote(error ? error.message : 'Check your email for the sign-in link.');
  }
  return <div className="card stack"><label><span className="eyebrow">Display name</span><input className="field" value={displayName} onChange={(event) => setDisplayName(event.target.value)}/></label><label><span className="eyebrow">Email</span><input className="field" type="email" value={email} onChange={(event) => setEmail(event.target.value)}/></label><div className="grid two"><label><span className="eyebrow">I am</span><select className="field" value={gender} onChange={(event) => setGender(event.target.value as Gender)}><option value="woman">Woman</option><option value="man">Man</option><option value="nonbinary">Nonbinary</option></select></label><label><span className="eyebrow">Seeking</span><select className="field" value={seeking} onChange={(event) => setSeeking(event.target.value as Gender)}><option value="woman">Women</option><option value="man">Men</option><option value="nonbinary">Nonbinary people</option></select></label></div><button className="button primary" disabled={!email || !displayName} onClick={submit}>Email me a sign-in link</button>{note && <p className="notice">{note}</p>}</div>;
}
