import { NextResponse } from 'next/server';
import { demoCookieName } from '@/lib/viewer';

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(demoCookieName(), '', { httpOnly: true, expires: new Date(0), path: '/' });
  return response;
}
