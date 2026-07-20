import Link from 'next/link';
import { Check, Terminal } from 'lucide-react';
import { AuthClient } from '@/components/AuthClient';
import { authPageError, type AuthMode } from '@/lib/auth';
import { env } from '@/lib/env';

export default async function AuthPage({ searchParams }: { searchParams: Promise<{ mode?: string; error?: string }> }) {
  const params = await searchParams;
  const initialMode: AuthMode = params.mode === 'signup' ? 'signup' : 'signin';
  return <section className="section auth-page">
    <div className="auth-intro">
      <p className="kicker">&#47;&#47; ACCOUNT ACCESS</p>
      <h1 className="page-title">Your progress.<br/>Still in scope.</h1>
      <p className="lede">Sign back in to continue the build, or create an account and start with the essentials. Coursework, daily reps, and matches stay attached to one profile.</p>
      <div className="auth-checks" aria-label="Account benefits">
        <span><Check size={15}/> Resume lessons and scored challenges</span>
        <span><Check size={15}/> Keep your profile and feed progress</span>
        <span><Check size={15}/> Sync across devices</span>
      </div>
      <div className="auth-demo-callout"><Terminal size={18}/><div><strong>Want to inspect the product first?</strong><p>Enter a fictional environment without creating an account.</p></div><Link className="button small" href="/demo">Open demo</Link></div>
    </div>
    <AuthClient url={env.supabaseUrl} anonKey={env.supabaseAnonKey} appUrl={env.appUrl} initialMode={initialMode} initialNotice={authPageError(params.error)}/>
  </section>;
}
