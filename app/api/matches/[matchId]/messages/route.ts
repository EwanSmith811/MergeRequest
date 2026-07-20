import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { apiError } from '@/lib/http';
import { listMessages, sendMessage } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

const schema = z.object({ body: z.string().trim().min(1).max(2000) });

export async function GET(_: NextRequest, context: { params: Promise<{ matchId: string }> }) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to view messages' }, { status: 401 });
    return NextResponse.json({ messages: await listMessages(viewer, (await context.params).matchId) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest, context: { params: Promise<{ matchId: string }> }) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to send messages' }, { status: 401 });
    const { body } = schema.parse(await request.json());
    return NextResponse.json({ message: await sendMessage(viewer, (await context.params).matchId, body) });
  } catch (error) {
    return apiError(error);
  }
}
