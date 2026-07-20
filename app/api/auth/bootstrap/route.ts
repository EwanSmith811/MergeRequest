import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ensureAuthProfile } from '@/lib/authProfile';
import { env, hasSupabase } from '@/lib/env';
import { demoCookieName } from '@/lib/viewer';

export async function POST() {
  if (!hasSupabase()) return NextResponse.json({ error: 'Authentication is not configured.' }, { status: 503 });
  const cookieStore = await cookies();
  const client = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
    }
  });
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return NextResponse.json({ error: 'Sign in again to continue.' }, { status: 401 });
  const profile = await ensureAuthProfile(data.user);
  if (!profile) return NextResponse.json({ error: 'Your profile could not be prepared.' }, { status: 500 });
  const response = NextResponse.json(profile);
  response.cookies.delete(demoCookieName());
  return response;
}
