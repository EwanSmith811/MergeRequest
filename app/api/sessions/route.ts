import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { env } from '@/lib/env';
import { apiError } from '@/lib/http';
import { createSession, getProfile, getSession, listFeed } from '@/lib/store';
import { canAccessGuestSession, createGuestSessionToken, getViewer, guestCookieName } from '@/lib/viewer';

const createSchema = z.object({ scenarioId: z.string().uuid(), targetUserId: z.string().uuid().nullable().optional() });

export async function GET(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) throw new Error('Session id is required');
    const session = await getSession(id);
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    const viewer = await getViewer();
    if (session.userId ? viewer?.id !== session.userId : !(await canAccessGuestSession(id))) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    return NextResponse.json({ session });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = createSchema.parse(await request.json());
    const viewer = await getViewer();
    if (viewer && !(await getProfile(viewer.id))?.ageVerified) return NextResponse.json({ error: 'Confirm your age once in Profile before starting practice.' }, { status: 403 });
    if (body.targetUserId) {
      if (!viewer) return NextResponse.json({ error: 'Sign in before practicing for a profile' }, { status: 401 });
      const allowed = await listFeed(viewer);
      if (!allowed.some((profile) => profile.id === body.targetUserId)) return NextResponse.json({ error: 'Target is not available in your feed' }, { status: 403 });
    }
    const session = await createSession(viewer?.id ?? null, body.scenarioId, body.targetUserId ?? null);
    const response = NextResponse.json({ session });
    if (!viewer) response.cookies.set(guestCookieName(), await createGuestSessionToken(session.id), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && !env.appUrl.startsWith('http://localhost'), maxAge: 10800, path: '/' });
    return response;
  } catch (error) {
    return apiError(error);
  }
}
