import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { demoCookieName } from '@/lib/viewer';

export async function POST() {
  const cookieStore = await cookies();
  if (env.supabaseUrl && env.supabaseAnonKey) {
    const client = createServerClient(env.supabaseUrl, env.supabaseAnonKey, { cookies: { getAll: () => cookieStore.getAll(), setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } });
    await client.auth.signOut();
  }
  const response = new NextResponse(null, { status: 303, headers: { Location: '/' } });
  response.cookies.delete(demoCookieName());
  return response;
}
