import Link from 'next/link';
import { Check, Circle, LockKeyhole, Unlock } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getJourneyProgress, getProfile } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function StartPage() {
  const viewer = await getViewer();
  if (!viewer) redirect('/auth');
  if (viewer.isSeed) redirect('/feed');
  const [profile, progress] = await Promise.all([getProfile(viewer.id), getJourneyProgress(viewer)]);
  const steps = [
    { complete: progress.profileComplete, title: 'Add your profile essentials', detail: 'One photo, age, location, preferences, and 18+ confirmation.', href: profile ? '/profile' : '/onboarding', action: progress.profileComplete ? 'Enrich profile' : 'Add essentials' },
    { complete: progress.foundationCompleted >= progress.foundationRequired, title: 'Learn the foundations', detail: `${progress.foundationCompleted}/${progress.foundationRequired} required lessons complete.`, href: '/course', action: 'Open course' },
    { complete: progress.dailyChallengesCompleted >= progress.dailyChallengesRequired, title: 'Take a daily challenge', detail: `${progress.dailyChallengesCompleted}/${progress.dailyChallengesRequired} scored challenge complete.`, href: '/challenges', action: 'Take challenge' }
  ];
  return <section className="section"><p className="kicker">&#47;&#47; REQUIRED CHECKS</p><h1 className="page-title">Build the skill.<br/>Then unlock the feed.</h1><p className="lede">Your account keeps course progress and daily challenge results together. Pass the three checks below to unlock your discovery queue.</p><div className="grid three section">{steps.map((step) => <article className="card stack" key={step.title}><div className={`journey-icon ${step.complete ? 'complete' : ''}`}>{step.complete ? <Check size={20}/> : <Circle size={20}/>}</div><div><h2>{step.title}</h2><p className="muted">{step.detail}</p></div><Link className={`button ${step.complete ? '' : 'primary'}`} href={step.href}>{step.action}</Link></article>)}</div><div className={`card unlock-card ${progress.datingUnlocked ? 'unlocked' : ''}`}><div className="journey-icon">{progress.datingUnlocked ? <Unlock size={22}/> : <LockKeyhole size={22}/>}</div><div><span className="eyebrow">Feed status</span><h2>{progress.datingUnlocked ? 'All checks passed. Your feed is open.' : 'Complete all three checks to unlock.'}</h2><p className="muted">Review compatible illustrated profiles, save the people you like, and take a profile-aware practice rep before writing an opener.</p></div>{progress.datingUnlocked ? <Link className="button primary" href="/feed">Open feed</Link> : null}</div></section>;
}
