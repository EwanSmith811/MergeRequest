import { redirect } from 'next/navigation';
import { IntrosClient } from '@/components/IntrosClient';
import { listIntros, listProfiles } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function IntrosPage() {
  const viewer = await getViewer();
  if (!viewer) redirect('/demo');
  return <section className="section"><p className="kicker">Gated intros</p><h1 className="page-title">The opener earned its way here.</h1><IntrosClient initial={await listIntros(viewer.id)} viewer={viewer} profiles={await listProfiles()}/></section>;
}
