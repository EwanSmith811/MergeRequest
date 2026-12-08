import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { judgeSession } from '@/lib/ai';
import { apiError } from '@/lib/http';
import { finalizeSession, getScenario, getSession } from '@/lib/store';
import { canAccessGuestSession, getViewer } from '@/lib/viewer';

const schema = z.object({ sessionId: z.string().uuid() });

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = schema.parse(await request.json());
    const session = await getSession(sessionId);
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    const viewer = await getViewer();
    if (session.userId ? viewer?.id !== session.userId : !(await canAccessGuestSession(session.id))) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    if (session.score) return NextResponse.json({ session });
    if (!session.transcript.some((turn) => turn.role === 'user')) return NextResponse.json({ error: 'Complete at least one turn before scoring' }, { status: 409 });
    const scenario = await getScenario(session.scenarioId, session.userId);
    if (!scenario) return NextResponse.json({ error: 'Scenario not found' }, { status: 404 });
    const score = await judgeSession(session.transcript, session.vibe, scenario);
    return NextResponse.json({ session: await finalizeSession(session.id, score) });
  } catch (error) {
    return apiError(error);
  }
}
