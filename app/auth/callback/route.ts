import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { env, hasSupabase } from '@/lib/env';
import { ensureAuthProfile } from '@/lib/authProfile';
import { safeAuthNextPath } from '@/lib/auth';

export async function GET(request: NextRequest) {
  if (!hasSupabase()) return NextResponse.redirect(new URL('/auth?error=not-configured', request.url));
  const code = request.nextUrl.searchParams.get('code');
  if (!code) return NextResponse.redirect(new URL('/auth?error=missing-code', request.url));
  const cookieStore = await cookies();
  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, { cookies: { getAll: () => cookieStore.getAll(), setAll: (values) => values.forEach(({name,value,options}) => cookieStore.set(name,value,options)) } });
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL('/auth?error=exchange-failed', request.url));
  const profile = await ensureAuthProfile(data.user);
  if (!profile) return NextResponse.redirect(new URL('/auth?error=profile-sync', request.url));
  const requestedPath = safeAuthNextPath(request.nextUrl.searchParams.get('next'));
  const nextPath = requestedPath ?? (profile.created ? '/onboarding' : '/start');
  return NextResponse.redirect(new URL(nextPath, request.url));
}
