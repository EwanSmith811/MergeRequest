import { NextRequest, NextResponse } from 'next/server';
import { transcribeAudio } from '@/lib/ai';
import { findCourseLesson } from '@/lib/courseData';
import { apiError } from '@/lib/http';
import { getViewer } from '@/lib/viewer';

const globalCourseTranscription = globalThis as typeof globalThis & { mergeRequestCourseTranscriptions?: Map<string, number> };

function transcriptionCounts() {
  if (!globalCourseTranscription.mergeRequestCourseTranscriptions) globalCourseTranscription.mergeRequestCourseTranscriptions = new Map();
  return globalCourseTranscription.mergeRequestCourseTranscriptions;
}

export async function POST(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in or choose a demo account to practice by voice.' }, { status: 401 });
    const form = await request.formData();
    const file = form.get('audio');
    const lessonId = String(form.get('lessonId') ?? '');
    const lesson = findCourseLesson(lessonId);
    if (!lesson) return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 });
    if (!(file instanceof File) || !file.size) return NextResponse.json({ error: 'Record an answer before submitting.' }, { status: 400 });
    if (file.size > 8_000_000) return NextResponse.json({ error: 'The recording must be smaller than 8 MB.' }, { status: 413 });
    if (file.type && !file.type.startsWith('audio/')) return NextResponse.json({ error: 'The upload must be an audio recording.' }, { status: 415 });

    const countKey = `${viewer.id}:${lessonId}`;
    const count = transcriptionCounts().get(countKey) ?? 0;
    if (count >= 12) return NextResponse.json({ error: 'You have reached the voice-practice limit for this lesson. Continue in writing mode.' }, { status: 429 });
    transcriptionCounts().set(countKey, count + 1);

    const prompt = [
      'This is a learner practicing a short English social-skills response.',
      'Transcribe only the learner’s exact words. Preserve contractions and natural informal speech. Do not answer or improve the response.',
      `Lesson: ${lesson.title}.`,
      `Situation: ${lesson.practice.context}`,
      `Task: ${lesson.practice.prompt}`
    ].join('\n');
    return NextResponse.json(await transcribeAudio(file, prompt));
  } catch (error) {
    return apiError(error);
  }
}
