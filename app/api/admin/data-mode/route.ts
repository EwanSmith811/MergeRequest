import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDataMode, setDataMode } from '@/lib/dataMode';
import { env } from '@/lib/env';
import { apiError } from '@/lib/http';

const schema = z.object({ mode: z.enum(['demo', 'live', 'mixed']) });

function authorized(request: NextRequest) {
  return Boolean(env.adminToken) && request.headers.get('x-admin-token') === env.adminToken;
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: 'Not authorized' }, { status: 401 });
  return NextResponse.json({ mode: await getDataMode() });
}

export async function POST(request: NextRequest) {
  try {
    if (!authorized(request)) return NextResponse.json({ error: 'Not authorized' }, { status: 401 });
    const { mode } = schema.parse(await request.json());
    return NextResponse.json({ mode: await setDataMode(mode) });
  } catch (error) {
    return apiError(error);
  }
}
