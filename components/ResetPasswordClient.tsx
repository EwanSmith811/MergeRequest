'use client';

import { useState, type FormEvent } from 'react';
import { authClient } from '@/lib/authClient';
import { ArrowRight, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { friendlyAuthError } from '@/lib/auth';

export function ResetPasswordClient() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [requested, setRequested] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNote('');
    try {
      if (!requested) {
        const { error } = await authClient.emailOtp.requestPasswordReset({ email: email.trim() });
        if (error) throw new Error(error.message);
        setRequested(true);
        return;
      }
      if (password.length < 8) return setNote('Use a password with at least 8 characters.');
      if (password !== confirmation) return setNote('Those passwords do not match yet.');
      const { error } = await authClient.emailOtp.resetPassword({ email: email.trim(), otp: otp.trim(), password });
      if (error) throw new Error(error.message);
      router.replace('/auth?reset=done');
    } catch (error) {
      setNote(friendlyAuthError(error instanceof Error ? error.message : 'Account services could not be reached.'));
    } finally {
      setBusy(false);
    }
  }

  return <form className="card auth-card reset-card" onSubmit={submit}>
    <label><span>Account email</span><input className="field" type="email" autoComplete="email" required readOnly={requested} value={email} onChange={e => setEmail(e.target.value)}/></label>
    {requested && <>
    <p>Enter the code sent to your account email.</p>
    <label><span>Verification code</span><input className="field" autoComplete="one-time-code" inputMode="numeric" required value={otp} onChange={e => setOtp(e.target.value)}/></label>
    <label><span>New password</span><span className="auth-input-wrap"><KeyRound size={17}/><input className="field" type={shown ? 'text' : 'password'} value={password} autoComplete="new-password" minLength={8} required onChange={(event) => setPassword(event.target.value)}/><button className="password-toggle" type="button" onClick={() => setShown((value) => !value)} aria-label={shown ? 'Hide password' : 'Show password'}>{shown ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
    <label><span>Confirm password</span><span className="auth-input-wrap"><KeyRound size={17}/><input className="field" type={shown ? 'text' : 'password'} value={confirmation} autoComplete="new-password" minLength={8} required onChange={(event) => setConfirmation(event.target.value)}/></span></label>
    </>}
    {requested && <button type="button" className="text-action" onClick={() => { setRequested(false); setOtp(''); }}>Request another code</button>}
    <button className="button primary auth-submit" disabled={busy} type="submit">{busy ? 'Please wait…' : requested ? 'Update password' : 'Send reset code'} {!busy && <ArrowRight size={17}/>}</button>
    {note && <p className="notice bad" role="status">{note}</p>}
  </form>;
}
