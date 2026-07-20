import { notFound, redirect } from 'next/navigation';
import { ProfileDetail } from '@/components/ProfileDetail';
import { getProfile, listFeed } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function DetailedProfilePage({ params }: { params: Promise<{ profileId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect('/auth');
  const { profileId } = await params;
  const own = profileId === viewer.id;
  if (!own && !(await listFeed(viewer)).some((profile) => profile.id === profileId)) notFound();
  const profile = await getProfile(profileId);
  if (!profile) notFound();
  return <section className="section"><ProfileDetail profile={profile} backHref={own ? '/profile' : '/feed'} own={own} demoMode={profile.isSeed}/></section>;
}
