import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { env, hasSupabase } from '@/lib/env';
import { ensureAuthProfile } from '@/lib/authProfile';
import { safeAuthNextPath } from '@/lib/auth';

function redirectWithinApp(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path } });
}

export async function GET(request: NextRequest) {
  if (!hasSupabase()) return redirectWithinApp('/auth?error=not-configured');
  const code = request.nextUrl.searchParams.get('code');
  if (!code) return redirectWithinApp('/auth?error=missing-code');
  const cookieStore = await cookies();
  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, { cookies: { getAll: () => cookieStore.getAll(), setAll: (values) => values.forEach(({name,value,options}) => cookieStore.set(name,value,options)) } });
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return redirectWithinApp('/auth?error=exchange-failed');
  const profile = await ensureAuthProfile(data.user);
  if (!profile) return redirectWithinApp('/auth?error=profile-sync');
  const requestedPath = safeAuthNextPath(request.nextUrl.searchParams.get('next'));
  const nextPath = requestedPath ?? (profile.created ? '/onboarding' : '/start');
  return redirectWithinApp(nextPath);
}
