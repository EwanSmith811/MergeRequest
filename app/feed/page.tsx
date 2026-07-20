import { redirect } from 'next/navigation';
import { FeedClient } from '@/components/FeedClient';
import { getFeedUsage, getJourneyProgress, listFeed } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function FeedPage() {
  const viewer = await getViewer();
  if (!viewer) redirect('/auth');
  if (!viewer.isSeed && !(await getJourneyProgress(viewer)).datingUnlocked) redirect('/start?locked=dating');
  const [profiles, usage] = await Promise.all([listFeed(viewer), getFeedUsage(viewer)]);
  return <section className="section feed-page">
    <div className="feed-heading"><div><p className="kicker">&#47;&#47; DISCOVERY QUEUE</p><h1 className="page-title">Find someone worth<br/>starting well with.</h1></div><p>Review one profile at a time. Swipe left to pass and right to like; your tier sets the daily request limit.</p></div>
    {profiles.length ? <FeedClient viewer={viewer} profiles={profiles} initialUsage={usage}/> : <div className="empty card">No compatible profiles match your preferences yet. Update your profile preferences to see another side of the pool.</div>}
  </section>;
}
