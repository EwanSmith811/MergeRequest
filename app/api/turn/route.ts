import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateTurn, streamGeneratedTurn } from '@/lib/ai';
import { apiError } from '@/lib/http';
import { getProfile, getScenario, getSession, saveTurn } from '@/lib/store';
import { canAccessGuestSession, getViewer } from '@/lib/viewer';

const schema = z.object({ sessionId: z.string().uuid(), text: z.string().trim().min(1).max(1000) });

export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());
    const session = await getSession(body.sessionId);
    if (!session || session.status !== 'active') return NextResponse.json({ error: 'Session is not active' }, { status: 409 });
    const viewer = await getViewer();
    if (session.userId ? viewer?.id !== session.userId : !(await canAccessGuestSession(session.id))) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    const scenario = await getScenario(session.scenarioId, session.userId);
    if (!scenario) throw new Error('Scenario not found');
    if (scenario.kind === 'daily' && Date.now() - new Date(session.createdAt).getTime() >= 120_000) return NextResponse.json({ error: 'Time is up for today’s challenge.' }, { status: 409 });
    const target = session.targetUserId ? await getProfile(session.targetUserId) : null;
    const now = Date.now() - new Date(session.createdAt).getTime();
    const userTurn = { role: 'user' as const, text: body.text, at: now };
    if (request.headers.get('accept')?.includes('application/x-ndjson')) {
      const encoder = new TextEncoder();
      let cancelled = false;
      const responseBody = new ReadableStream<Uint8Array>({
        start(controller) {
          const send = (event: Record<string, unknown>) => {
            if (!cancelled) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          };
          void (async () => {
            try {
              const result = await streamGeneratedTurn({ scenario, transcript: [...session.transcript, userTurn], userText: body.text, vibe: session.vibe, target }, (delta) => send({ type: 'delta', delta }));
              const vibe = Math.max(0, Math.min(100, session.vibe + result.vibeDelta));
              const personaTurn = { role: 'persona' as const, text: result.line, at: now + 1 };
              const updated = await saveTurn(session.id, [...session.transcript, userTurn, personaTurn], vibe, result.leaving || vibe === 0);
              send({ type: 'done', line: result.line, vibeDelta: result.vibeDelta, leaving: updated.status === 'left', vibe: updated.vibe, transcript: updated.transcript });
            } catch (error) {
              send({ type: 'error', error: error instanceof Error ? error.message : 'The persona did not respond. Please try again.' });
            } finally {
              if (!cancelled) controller.close();
            }
          })();
        },
        cancel() {
          cancelled = true;
        }
      });
      return new NextResponse(responseBody, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no', 'x-content-type-options': 'nosniff' } });
    }
    const result = await generateTurn({ scenario, transcript: [...session.transcript, userTurn], userText: body.text, vibe: session.vibe, target });
    const vibe = Math.max(0, Math.min(100, session.vibe + result.vibeDelta));
    const personaTurn = { role: 'persona' as const, text: result.line, at: now + 1 };
    const updated = await saveTurn(session.id, [...session.transcript, userTurn, personaTurn], vibe, result.leaving || vibe === 0);
    return NextResponse.json({ line: result.line, vibeDelta: result.vibeDelta, leaving: updated.status === 'left', vibe: updated.vibe, transcript: updated.transcript });
  } catch (error) {
    return apiError(error);
  }
}
