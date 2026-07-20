import { NextResponse } from 'next/server';
import { apiError } from '@/lib/http';
import { acceptIntro } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export async function POST(_: Request, context: { params: Promise<{ introId: string }> }) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to accept an intro' }, { status: 401 });
    const { introId } = await context.params;
    return NextResponse.json({ match: await acceptIntro(viewer, introId) });
  } catch (error) {
    return apiError(error);
  }
}
