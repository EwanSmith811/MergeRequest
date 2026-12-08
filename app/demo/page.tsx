import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoPicker } from '@/components/DemoPicker';
import { env } from '@/lib/env';
import { listSeedProfiles } from '@/lib/store';

export default async function DemoPage() {
  if (!env.demoLoginEnabled) notFound();
  const profiles = await listSeedProfiles().catch(error => {
    console.error('Demo profiles unavailable', error);
    return [];
  });
  return <section className="section demo-page"><h1 className="page-title">Choose a demo profile</h1>
    {profiles.length ? <><p className="lede">Explore the feed and practice messaging as one of these fictional people.</p>
      <DemoPicker profiles={profiles}/></> : <><p className="lede">Demo profiles are unavailable. You can still try a conversation scene.</p>
      <Link className="button primary" href="/trainer">Choose a scene</Link></>}
  </section>;
}
