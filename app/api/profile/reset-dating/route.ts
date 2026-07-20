import { NextResponse } from 'next/server';
import { apiError } from '@/lib/http';
import { resetDatingActivity } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export async function POST() {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to reset your dating activity.' }, { status: 401 });
    await resetDatingActivity(viewer);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
