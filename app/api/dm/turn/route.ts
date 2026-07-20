import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateDmReply } from '@/lib/ai';
import { assessDmConversation, dmNextHint } from '@/lib/dmPractice';
import { apiError } from '@/lib/http';
import { getProfile, listFeed } from '@/lib/store';
import { getViewer } from '@/lib/viewer';
import type { DmPracticeMessage, DmPracticeStatus } from '@/lib/types';

const schema = z.object({
  targetUserId: z.string().uuid(),
  messages: z.array(z.object({ role: z.enum(['user', 'profile']), text: z.string().trim().min(1).max(500), at: z.number() })).min(1).max(30)
});

export async function POST(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to practice DMs.' }, { status: 401 });
    const body = schema.parse(await request.json());
    const allowed = await listFeed(viewer);
    if (!allowed.some((profile) => profile.id === body.targetUserId)) return NextResponse.json({ error: 'That profile is not available to this account.' }, { status: 403 });
    const target = await getProfile(body.targetUserId);
    if (!target?.isSeed) return NextResponse.json({ error: 'DM practice is available for demo matches only.' }, { status: 403 });
    const messages = body.messages as DmPracticeMessage[];
    const assessment = assessDmConversation(messages, target);
    const status: DmPracticeStatus = assessment.qualified ? 'number-shared' : assessment.shouldEnd ? 'ended' : 'chatting';
    const line = await generateDmReply({ profile: target, messages, status, momentum: assessment.momentum });
    return NextResponse.json({ line, status, momentum: assessment.momentum, signals: { curiosity: assessment.questionCount, humor: assessment.humorCount, profileSpecific: assessment.profileSpecificCount }, hint: status === 'chatting' ? dmNextHint(assessment) : '' });
  } catch (error) {
    return apiError(error);
  }
}
