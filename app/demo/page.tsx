import { notFound } from 'next/navigation';
import { DemoPicker } from '@/components/DemoPicker';
import { env } from '@/lib/env';
import { listSeedProfiles } from '@/lib/store';

export default async function DemoPage() {
  if (!env.demoLoginEnabled) notFound();
  return <section className="section demo-page"><p className="kicker">&#47;&#47; DEMO ENVIRONMENT</p><h1 className="page-title">Choose a perspective.</h1><p className="lede">Use a fictional account to explore the full product loop. Every person and interaction in this environment is simulated.</p><DemoPicker profiles={await listSeedProfiles()}/></section>;
}
