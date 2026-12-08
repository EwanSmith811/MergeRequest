import { NextRequest, NextResponse } from 'next/server';
import { transcribeAudio } from '@/lib/ai';
import { apiError } from '@/lib/http';
import { getScenario, getSession } from '@/lib/store';
import { buildTranscriptionPrompt } from '@/lib/transcription';
import { canAccessGuestSession, getViewer } from '@/lib/viewer';

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get('audio');
    const sessionId = String(form.get('sessionId') ?? '');
    if (!(file instanceof File)) throw new Error('Audio file is required');
    const session = sessionId ? await getSession(sessionId) : null;
    if (!session || session.status !== 'active') return NextResponse.json({ error: 'An active session is required' }, { status: 409 });
    const viewer = await getViewer();
    if (session.userId ? viewer?.id !== session.userId : !(await canAccessGuestSession(session.id))) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    if (!file.size) throw new Error('The audio recording is empty');
    if (file.size > 8_000_000) return NextResponse.json({ error: 'Audio must be smaller than 8 MB' }, { status: 413 });
    if (file.type && !file.type.startsWith('audio/')) return NextResponse.json({ error: 'The upload must be an audio recording' }, { status: 415 });
    const scenario = await getScenario(session.scenarioId, session.userId);
    if (!scenario) return NextResponse.json({ error: 'The conversation scenario could not be found' }, { status: 404 });
    return NextResponse.json(await transcribeAudio(file, buildTranscriptionPrompt(scenario, session.transcript)));
  } catch (error) {
    return apiError(error);
  }
}
