import Link from 'next/link';
import { AuthClient } from '@/components/AuthClient';
import { env } from '@/lib/env';

export default function AuthPage() {
  return <section className="section grid two"><div><p className="kicker">&#47;&#47; INITIALIZE ACCOUNT</p><h1 className="page-title">Keep your progress.</h1><p className="lede">Sign in, create the essentials, then complete your first lessons and scored challenge. Your coursework, daily builds, and feed stay on the same branch.</p><Link className="button" href="/demo">Preview a demo environment</Link></div><AuthClient url={env.supabaseUrl} anonKey={env.supabaseAnonKey} appUrl={env.appUrl}/></section>;
}
