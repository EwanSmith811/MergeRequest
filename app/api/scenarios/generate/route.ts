import { NextResponse } from 'next/server';
import { generateTrainingScenario } from '@/lib/ai';
import { apiError } from '@/lib/http';
import { saveGeneratedScenario } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export async function POST() {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to generate a new training scene.' }, { status: 401 });
    const generated = await generateTrainingScenario();
    const scenario = await saveGeneratedScenario(viewer.id, { ...generated, slug: `generated-${crypto.randomUUID()}` });
    return NextResponse.json({ scenario });
  } catch (error) {
    return apiError(error);
  }
}
