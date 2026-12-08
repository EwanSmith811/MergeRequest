import { NextResponse } from 'next/server';
import { ensureAuthProfile } from '@/lib/authProfile';
import { neonAuth } from '@/lib/neonAuth';
import { demoCookieName } from '@/lib/viewer';

export async function POST(request: Request) {
  const session = await neonAuth()?.getSession();
  if (!session?.data?.user) return NextResponse.json({ error: 'Sign in again to continue.' }, { status: 401 });
  const preferences = await request.json().catch(() => ({}));
  const profile = await ensureAuthProfile(session.data.user, preferences);
  const response = NextResponse.json(profile);
  response.cookies.delete(demoCookieName());
  return response;
}
