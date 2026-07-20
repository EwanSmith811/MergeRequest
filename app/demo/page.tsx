import { notFound } from 'next/navigation';
import { DemoPicker } from '@/components/DemoPicker';
import { env } from '@/lib/env';
import { listSeedProfiles } from '@/lib/store';

export default async function DemoPage() {
  if (!env.demoLoginEnabled) notFound();
  return <section className="section"><p className="kicker">Safe persona sign-in</p><h1 className="page-title">Pick a side of the demo.</h1><p className="lede">Every identity below is fake and uses an illustrated avatar. Demo cookies are signed, httpOnly, and can only resolve seed accounts.</p><DemoPicker profiles={await listSeedProfiles()}/></section>;
}
