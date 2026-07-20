import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { assessCourseLesson } from '@/lib/courseAssessment';
import { findCourseLesson } from '@/lib/courseData';
import { apiError } from '@/lib/http';
import { completeCourseLesson, getCourseProgress, resetCourseProgress } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

const schema = z.object({
  lessonId: z.string().min(1).max(80),
  quizChoice: z.number().int().min(0).max(8),
  answer: z.string().trim().min(1).max(1500),
  mode: z.enum(['write', 'speak'])
});

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ completed: [] });
  return NextResponse.json({ completed: await getCourseProgress(viewer.id) });
}

export async function POST(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to sync course progress' }, { status: 401 });
    const input = schema.parse(await request.json());
    const lesson = findCourseLesson(input.lessonId);
    if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
    const assessment = assessCourseLesson(lesson, input.quizChoice, input.answer);
    const completed = assessment.passed ? await completeCourseLesson(viewer.id, input.lessonId) : await getCourseProgress(viewer.id);
    return NextResponse.json({ assessment, completed });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ completed: [] });
  return NextResponse.json({ completed: await resetCourseProgress(viewer.id) });
}
