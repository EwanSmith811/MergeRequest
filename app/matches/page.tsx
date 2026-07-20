import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MatchesClient } from '@/components/MatchesClient';
import { DemoMatchesClient } from '@/components/DemoMatchesClient';
import { listMatches, listProfiles } from '@/lib/store';
import { getViewer } from '@/lib/viewer';
import { env } from '@/lib/env';

export default async function MatchesPage() {
  const viewer = await getViewer();
  if (!viewer) redirect('/demo');
  const profiles = await listProfiles();
  if (viewer.isSeed) return <section className="section"><div className="section-head"><div><p className="kicker">&#47;&#47; DEMO INBOX</p><h1 className="page-title">Practice the part<br/>after the match.</h1><p className="lede">Build chemistry in the DMs, reference the actual profile, and earn the number without sounding like a generated opener.</p></div></div><DemoMatchesClient viewer={viewer} profiles={profiles}/></section>;
  const matches = await listMatches(viewer.id);
  return <>
    <section className="section"><div className="section-head"><div><p className="kicker">&#47;&#47; DEMO INBOX</p><h1 className="page-title">Practice the part<br/>after the match.</h1><p className="lede">Every demo profile you like lands here. Build chemistry in the DMs and earn the number.</p></div><Link className="button" href="/feed">Review profiles</Link></div><DemoMatchesClient viewer={viewer} profiles={profiles}/></section>
    {matches.length > 0 && <section className="section"><div className="section-head"><div><p className="kicker">&#47;&#47; LIVE INBOX</p><h2>Keep the same energy.</h2></div><Link className="button" href="/intros">View intros</Link></div><MatchesClient matches={matches} viewer={viewer} profiles={profiles} supabaseUrl={env.supabaseUrl} supabaseAnonKey={env.supabaseAnonKey}/></section>}
  </>;
}
