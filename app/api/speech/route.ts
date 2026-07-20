import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { findCourseLesson } from '@/lib/courseData';
import { streamSpeech } from '@/lib/voice';
import { getSession } from '@/lib/store';
import { canAccessGuestSession, getViewer } from '@/lib/viewer';

const schema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('lesson'), lessonId: z.string().min(1).max(80) }),
  z.object({ kind: z.literal('trainer'), sessionId: z.string().uuid(), text: z.string().min(1).max(300) })
]);

const globalSpeech = globalThis as typeof globalThis & { mergeRequestSpeechCounts?: Map<string, number> };

function speechCounts() {
  if (!globalSpeech.mergeRequestSpeechCounts) globalSpeech.mergeRequestSpeechCounts = new Map();
  return globalSpeech.mergeRequestSpeechCounts;
}

export async function POST(request: NextRequest) {
  try {
    const input = schema.parse(await request.json());
    let text = '';
    if (input.kind === 'lesson') {
      const lesson = findCourseLesson(input.lessonId);
      if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
      text = lesson.spoken;
    } else {
      const count = speechCounts().get(input.sessionId) ?? 0;
      if (count >= 12) return new NextResponse(null, { status: 204 });
      const session = await getSession(input.sessionId);
      if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      const viewer = await getViewer();
      if (session.userId ? viewer?.id !== session.userId : !(await canAccessGuestSession(session.id))) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
      if (!session.transcript.some((turn) => turn.role === 'persona' && turn.text === input.text)) return NextResponse.json({ error: 'Speech text is not part of this session' }, { status: 403 });
      text = input.text;
      speechCounts().set(input.sessionId, count + 1);
    }
    const result = await streamSpeech(text);
    if (!result) return new NextResponse(null, { status: 204 });
    return new NextResponse(result.body, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'private, max-age=86400', 'x-voice-provider': result.provider, 'x-audio-streamed': String(result.streamed), 'x-accel-buffering': 'no', 'x-content-type-options': 'nosniff' } });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
