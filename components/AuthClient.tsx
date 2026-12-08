'use client';

import { useState, type FormEvent } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { friendlyAuthError, type AuthMode } from '@/lib/auth';
import type { Gender } from '@/lib/types';

type Notice = { kind: 'good' | 'bad'; text: string } | null;

export function AuthClient({ url, anonKey, appUrl, initialMode = 'signin', initialNotice = '' }: { url: string; anonKey: string; appUrl: string; initialMode?: AuthMode; initialNotice?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<Gender>('nonbinary');
  const [seeking, setSeeking] = useState<Gender>('nonbinary');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<'submit' | 'reset' | ''>('');
  const [notice, setNotice] = useState<Notice>(initialNotice ? { kind: 'bad', text: initialNotice } : null);

  function switchMode(next: AuthMode) {
    setMode(next);
    setPassword('');
    setConfirmPassword('');
    setNotice(null);
  }

  function client() {
    if (!url || !anonKey) {
      setNotice({ kind: 'bad', text: 'Supabase authentication is not configured for this environment.' });
      return null;
    }
    return createBrowserClient(url, anonKey);
  }

  function callbackUrl(next?: string) {
    const origin = typeof window === 'undefined' ? appUrl : window.location.origin;
    const callback = new URL('/auth/callback', origin);
    if (next) callback.searchParams.set('next', next);
    return callback.toString();
  }

  async function bootstrap() {
    const response = await fetch('/api/auth/bootstrap', { method: 'POST' });
    if (response.ok) return true;
    const payload = await response.json().catch(() => ({})) as { error?: string };
    setNotice({ kind: 'bad', text: payload.error || 'Your profile could not be prepared. Please try again.' });
    return false;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    const supabase = client();
    if (!supabase) return;
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) return setNotice({ kind: 'bad', text: 'Enter your email and password.' });
    if (mode === 'signup' && password.length < 8) return setNotice({ kind: 'bad', text: 'Use a password with at least 8 characters.' });
    if (mode === 'signup' && password !== confirmPassword) return setNotice({ kind: 'bad', text: 'Those passwords do not match yet.' });
    if (mode === 'signup' && !displayName.trim()) return setNotice({ kind: 'bad', text: 'Add the name you want shown in Merge Request.' });

    setBusy('submit');
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) {
          setNotice({ kind: 'bad', text: friendlyAuthError(error.message) });
          return;
        }
        if (await bootstrap()) {
          router.replace('/start');
          router.refresh();
        }
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: callbackUrl(),
          data: { display_name: displayName.trim(), gender, seeking: [seeking] }
        }
      });
      if (error) {
        setNotice({ kind: 'bad', text: friendlyAuthError(error.message) });
        return;
      }
      if (data.session) {
        if (await bootstrap()) {
          router.replace('/onboarding');
          router.refresh();
        }
      } else {
        setNotice({ kind: 'good', text: `Confirmation sent to ${cleanEmail}. Open it on this device to finish creating your account.` });
      }
    } catch {
      setNotice({ kind: 'bad', text: 'Account services could not be reached. Please try again.' });
    } finally {
      setBusy('');
    }
  }

  async function resetPassword() {
    const supabase = client();
    if (!supabase) return;
    const cleanEmail = email.trim();
    if (!cleanEmail) return setNotice({ kind: 'bad', text: 'Enter your email first, then request a reset link.' });
    setBusy('reset');
    setNotice(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo: callbackUrl('/auth/reset') });
      setNotice(error
        ? { kind: 'bad', text: friendlyAuthError(error.message) }
        : { kind: 'good', text: `Password reset sent to ${cleanEmail}.` });
    } catch {
      setNotice({ kind: 'bad', text: 'The reset email could not be requested. Please try again.' });
    } finally {
      setBusy('');
    }
  }

  const submitting = busy === 'submit';
  return <div className="card auth-card">
    <div className="auth-mode-tabs" role="tablist" aria-label="Account access">
      <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => switchMode('signin')}>Sign in</button>
      <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Create account</button>
    </div>
    <header className="auth-card-heading">
      <span className="auth-icon">{mode === 'signin' ? <KeyRound size={19}/> : <CheckCircle2 size={19}/>}</span>
      <div><p className="eyebrow">{mode === 'signin' ? 'RETURNING USER' : 'NEW ACCOUNT'}</p><h2>{mode === 'signin' ? 'Welcome back.' : 'Start your path.'}</h2><p>{mode === 'signin' ? 'Pick up exactly where you left off.' : 'Create your login now. Your dating profile comes next.'}</p></div>
    </header>
    <form className="auth-form" onSubmit={submit}>
      {mode === 'signup' && <>
        <label><span>Display name</span><input className="field" value={displayName} autoComplete="nickname" maxLength={80} onChange={(event) => setDisplayName(event.target.value)} placeholder="What should we call you?"/></label>
        <div className="auth-profile-fields">
          <label><span>I am</span><select className="field" value={gender} onChange={(event) => setGender(event.target.value as Gender)}><option value="woman">Woman</option><option value="man">Man</option><option value="nonbinary">Nonbinary</option></select></label>
          <label><span>Interested in</span><select className="field" value={seeking} onChange={(event) => setSeeking(event.target.value as Gender)}><option value="woman">Women</option><option value="man">Men</option><option value="nonbinary">Nonbinary people</option></select></label>
        </div>
      </>}
      <label><span>Email</span><span className="auth-input-wrap"><Mail size={17}/><input className="field" type="email" value={email} autoComplete="email" required onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com"/></span></label>
      <label><span className="auth-label-row"><span>Password</span>{mode === 'signin' && <button type="button" className="text-action" disabled={Boolean(busy)} onClick={resetPassword}>{busy === 'reset' ? 'Sending...' : 'Forgot password?'}</button>}</span><span className="auth-input-wrap"><KeyRound size={17}/><input className="field" type={showPassword ? 'text' : 'password'} value={password} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required minLength={mode === 'signup' ? 8 : undefined} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'signin' ? 'Your password' : 'At least 8 characters'}/><button className="password-toggle" type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
      {mode === 'signup' && <label><span>Confirm password</span><span className="auth-input-wrap"><KeyRound size={17}/><input className="field" type={showPassword ? 'text' : 'password'} value={confirmPassword} autoComplete="new-password" required minLength={8} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Type it again"/></span></label>}
      <button className="button primary auth-submit" disabled={Boolean(busy)} type="submit">{submitting ? (mode === 'signin' ? 'Signing in...' : 'Creating account...') : (mode === 'signin' ? 'Sign in' : 'Create account')} {!submitting && <ArrowRight size={17}/>}</button>
    </form>
    {notice && <p className={`notice ${notice.kind}`} role="status" aria-live="polite">{notice.text}</p>}
    <p className="auth-switch">{mode === 'signin' ? 'New to Merge Request?' : 'Already have an account?'} <button type="button" onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}>{mode === 'signin' ? 'Create one' : 'Sign in'}</button></p>
  </div>;
}
