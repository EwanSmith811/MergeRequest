import { NextRequest, NextResponse } from 'next/server';
import { neonAuth } from '@/lib/neonAuth';
import { demoCookieName } from '@/lib/viewer';

export async function POST(request: NextRequest) {
  await neonAuth()?.signOut();
  const response = new NextResponse(null, { status: 303, headers: { Location: '/' } });
  response.cookies.delete(demoCookieName());
  // Expire both the upstream token and the SDK's locally cached session.
  for (const { name } of request.cookies.getAll()) {
    if (name.startsWith('__Secure-neon-auth.')) {
      response.cookies.set(name, '', { expires: new Date(0), path: '/', secure: true, httpOnly: true, sameSite: 'lax' });
    }
  }
  return response;
}
