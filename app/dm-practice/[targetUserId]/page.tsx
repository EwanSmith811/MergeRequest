import { env } from '@/lib/env';
import { notFound, redirect } from 'next/navigation';
import { DmPracticeClient } from '@/components/DmPracticeClient';
import { getProfile, listFeed } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function DmPracticePage({ params }: { params: Promise<{ targetUserId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect(env.demoLoginEnabled ? '/demo' : '/auth');
  const { targetUserId } = await params;
  if (!(await listFeed(viewer)).some((profile) => profile.id === targetUserId)) notFound();
  const target = await getProfile(targetUserId);
  if (!target?.isSeed) notFound();
  return <section className="section"><DmPracticeClient viewer={viewer} target={target}/></section>;
}
