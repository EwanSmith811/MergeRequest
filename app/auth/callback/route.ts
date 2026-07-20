import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { env, hasSupabase } from '@/lib/env';
import { getSupabaseAdmin } from '@/lib/supabaseServer';

export async function GET(request: NextRequest) {
  if (!hasSupabase()) return NextResponse.redirect(new URL('/auth?error=not-configured', request.url));
  const code = request.nextUrl.searchParams.get('code');
  if (!code) return NextResponse.redirect(new URL('/auth?error=missing-code', request.url));
  const cookieStore = await cookies();
  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, { cookies: { getAll: () => cookieStore.getAll(), setAll: (values) => values.forEach(({name,value,options}) => cookieStore.set(name,value,options)) } });
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL('/auth?error=exchange-failed', request.url));
  const admin = getSupabaseAdmin();
  const metadata = data.user.user_metadata;
  let nextPath = '/onboarding';
  if (admin) {
    const { data: existing } = await admin.from('users').select('id').eq('auth_id', data.user.id).maybeSingle();
    if (!existing) {
      const { data: created } = await admin.from('users').insert({ auth_id: data.user.id, display_name: String(metadata.display_name || data.user.email?.split('@')[0] || 'New member'), gender: metadata.gender || 'nonbinary', seeking: metadata.seeking || ['nonbinary'], is_seed: false }).select('id').single();
      if (created) await admin.from('profiles').insert({ user_id: created.id, bio: '', interests: [], visible: false, visibility_opt_in: false });
    } else nextPath = '/start';
  }
  return NextResponse.redirect(new URL(nextPath, request.url));
}
