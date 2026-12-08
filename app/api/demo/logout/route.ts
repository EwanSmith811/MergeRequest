import { NextResponse } from 'next/server';
import { demoCookieName } from '@/lib/viewer';

export async function POST() {
  const response = new NextResponse(null, { status: 303, headers: { Location: '/' } });
  response.cookies.set(demoCookieName(), '', { httpOnly: true, expires: new Date(0), path: '/' });
  return response;
}
