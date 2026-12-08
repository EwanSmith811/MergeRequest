import Link from 'next/link';
import { AuthClient } from '@/components/AuthClient';
import { authPageError } from '@/lib/auth';
import { env, accountsEnabled } from '@/lib/env';

export default async function AuthPage({ searchParams }: { searchParams: Promise<{ mode?: string; error?: string; reset?: string }> }) {
  const params = await searchParams;
  if (!accountsEnabled()) return <section className="section">
    <h1 className="page-title">Try Merge Request</h1>
    <p className="lede">Account sign-in is unavailable in this installation. Practice a scene as a guest{env.demoLoginEnabled ? ' or explore the feed with a fictional profile' : ''}.</p>
    <div className="actions"><Link className="button primary" href="/trainer">Choose a scene</Link>{env.demoLoginEnabled && <Link className="button" href="/demo">Choose a demo profile</Link>}</div>
  </section>;
  return <section className="section auth-page"><div className="auth-intro">
    <h1 className="page-title">Your practice account</h1>
    <p className="lede">Save lessons, review past scores, and pick up where you left off on another device.</p>
    {env.demoLoginEnabled && <Link className="inline-link" href="/demo">Explore with a demo profile</Link>}
  </div><div>{params.reset === 'done' && <p className="notice good" role="status">Your password has been updated. Sign in with your new password.</p>}<AuthClient initialMode={params.mode === 'signup' ? 'signup' : 'signin'} initialNotice={authPageError(params.error)}/></div></section>;
}
