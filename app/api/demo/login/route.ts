import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { apiError } from '@/lib/http';
import { env } from '@/lib/env';
import { listSeedProfiles } from '@/lib/store';
import { createDemoToken, demoCookieName } from '@/lib/viewer';

const schema = z.object({ userId: z.string().uuid() });

export async function POST(request: NextRequest) {
  if (!env.demoLoginEnabled) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const { userId } = schema.parse(await request.json());
    if (!(await listSeedProfiles()).some((profile) => profile.id === userId && profile.isSeed)) return NextResponse.json({ error: 'Seed account not found' }, { status: 404 });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(demoCookieName(), await createDemoToken(userId), { httpOnly: true, sameSite: 'lax', secure: request.nextUrl.protocol === 'https:', maxAge: 28800, path: '/' });
    return response;
  } catch (error) {
    return apiError(error);
  }
}
