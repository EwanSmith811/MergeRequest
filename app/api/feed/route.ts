import { NextResponse } from 'next/server';
import { getFeedUsage, getJourneyProgress, listFeed } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Sign in to view the feed' }, { status: 401 });
  if (!viewer.isSeed && !(await getJourneyProgress(viewer)).datingUnlocked) return NextResponse.json({ error: 'Complete your profile, two foundation lessons, and one daily challenge first' }, { status: 403 });
  const [profiles, usage] = await Promise.all([listFeed(viewer), getFeedUsage(viewer)]);
  return NextResponse.json({ profiles, usage });
}
