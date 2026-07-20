'use client';

import { useState, type FormEvent } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { ArrowRight, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { friendlyAuthError } from '@/lib/auth';

export function ResetPasswordClient({ url, anonKey }: { url: string; anonKey: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) return setNote('Use a password with at least 8 characters.');
    if (password !== confirmation) return setNote('Those passwords do not match yet.');
    if (!url || !anonKey) return setNote('Supabase authentication is not configured.');
    setBusy(true);
    setNote('');
    const supabase = createBrowserClient(url, anonKey);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setNote(friendlyAuthError(error.message));
      setBusy(false);
      return;
    }
    router.replace('/start');
    router.refresh();
  }

  return <form className="card auth-card reset-card" onSubmit={submit}>
    <header className="auth-card-heading"><span className="auth-icon"><KeyRound size={19}/></span><div><p className="eyebrow">SECURE ACCOUNT</p><h2>Choose a new password.</h2><p>Use at least 8 characters and avoid reusing one from another account.</p></div></header>
    <label><span>New password</span><span className="auth-input-wrap"><KeyRound size={17}/><input className="field" type={shown ? 'text' : 'password'} value={password} autoComplete="new-password" minLength={8} required onChange={(event) => setPassword(event.target.value)}/><button className="password-toggle" type="button" onClick={() => setShown((value) => !value)} aria-label={shown ? 'Hide password' : 'Show password'}>{shown ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
    <label><span>Confirm password</span><span className="auth-input-wrap"><KeyRound size={17}/><input className="field" type={shown ? 'text' : 'password'} value={confirmation} autoComplete="new-password" minLength={8} required onChange={(event) => setConfirmation(event.target.value)}/></span></label>
    <button className="button primary auth-submit" disabled={busy} type="submit">{busy ? 'Updating...' : 'Update password'} {!busy && <ArrowRight size={17}/>}</button>
    {note && <p className="notice bad" role="status">{note}</p>}
  </form>;
}
