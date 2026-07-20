import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { apiError } from '@/lib/http';
import { createIntro, listIntros } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

const schema = z.object({ sessionId: z.string().uuid(), opener: z.string().trim().min(1).max(500) });

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Sign in to view intros' }, { status: 401 });
  return NextResponse.json({ intros: await listIntros(viewer.id) });
}

export async function POST(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to send an intro' }, { status: 401 });
    const body = schema.parse(await request.json());
    return NextResponse.json({ intro: await createIntro(viewer, body.sessionId, body.opener) });
  } catch (error) {
    return apiError(error);
  }
}
