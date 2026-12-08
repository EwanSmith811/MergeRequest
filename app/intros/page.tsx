import { env } from '@/lib/env';
import { redirect } from 'next/navigation';
import { IntrosClient } from '@/components/IntrosClient';
import { listIntros, listProfiles } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function IntrosPage() {
  const viewer = await getViewer();
  if (!viewer) redirect(env.demoLoginEnabled ? '/demo' : '/auth');
  const intros = await listIntros(viewer.id);
  const people = new Set(intros.flatMap(intro => [intro.fromUserId, intro.toUserId]));
  const names = (await listProfiles()).filter(person => people.has(person.id)).map(({ id, displayName }) => ({ id, displayName }));
  return <section className="section"><h1 className="page-title">Introductions</h1><IntrosClient initial={intros} viewer={viewer} profiles={names}/></section>;
}
