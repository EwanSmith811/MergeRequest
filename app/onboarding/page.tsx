import { redirect } from 'next/navigation';
import { ProfileActions } from '@/components/ProfileActions';
import { getProfile } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function OnboardingPage() {
  const viewer = await getViewer();
  if (!viewer) redirect('/auth');
  if (viewer.isSeed) redirect('/feed');
  const profile = await getProfile(viewer.id);
  if (!profile) redirect('/auth?error=profile-missing');
  return <section className="section profile-onboarding"><div className="profile-onboarding-intro"><p className="kicker">Profile setup</p><h1 className="page-title">Start with the<br/>important things.</h1><p className="lede">One photo, your age, location, preferences, and 18+ confirmation are enough for this step. Add prompts, interests, and a short voice answer now or come back later.</p><div className="card stack"><h3>Your unlock path</h3><p className="muted">Save the essentials, finish the first two course lessons, and score one daily challenge to unlock the feed.</p></div></div><div className="card profile-editor-card"><h2>Create your profile</h2><ProfileActions profile={profile} onboarding/></div></section>;
}
