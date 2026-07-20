import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { apiError } from '@/lib/http';
import { getFeedUsage, getJourneyProgress, recordFeedAction } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

const schema = z.object({ targetUserId: z.string().uuid(), action: z.enum(['pass', 'like']) });

export async function POST(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to use the feed.' }, { status: 401 });
    if (viewer.isSeed) return NextResponse.json({ error: 'Demo swipes are saved in this browser.' }, { status: 400 });
    if (!(await getJourneyProgress(viewer)).datingUnlocked) return NextResponse.json({ error: 'Complete your setup path to unlock the feed.' }, { status: 403 });
    const input = schema.parse(await request.json());
    const usage = await getFeedUsage(viewer);
    if (!usage.seenIds.includes(input.targetUserId) && usage.remaining <= 0) return NextResponse.json({ error: 'Your daily swipe allowance is used up.' }, { status: 429 });
    return NextResponse.json({ usage: await recordFeedAction(viewer, input.targetUserId, input.action) });
  } catch (error) {
    return apiError(error);
  }
}
