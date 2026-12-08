import { notFound, redirect } from 'next/navigation';
import { hasTranscription } from '@/lib/env';
import { TrainerClient } from '@/components/TrainerClient';
import { getProfile, listFeed, listScenarios } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function PracticePage({ params }: { params: Promise<{ targetUserId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect('/auth');
  const { targetUserId } = await params;
  if (!(await listFeed(viewer)).some((profile) => profile.id === targetUserId)) notFound();
  const target = await getProfile(targetUserId);
  if (!target) notFound();
  return <section className="section"><div className="section-head"><div><p className="kicker">{target.isSeed && !viewer.isSeed ? 'Demo profile practice' : 'Practice before message'}</p><h1 className="page-title">One rep for {target.displayName}.</h1><p className="lede">{target.isSeed && !viewer.isSeed ? 'Use the profile details naturally. This is a simulation and will not send a message to a real person.' : 'Clear Mid without hitting zero. Then your opener can go through.'}</p></div></div><TrainerClient scenarios={await listScenarios(viewer.id)} target={target} voiceEnabled={hasTranscription()}/></section>;
}
