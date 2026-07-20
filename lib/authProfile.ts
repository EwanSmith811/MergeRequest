import { normalizeAuthMetadata } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseServer';

type AuthUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
};

export async function ensureAuthProfile(user: AuthUser) {
  const admin = getSupabaseAdmin();
  if (!admin) return null;

  const { data: existing } = await admin.from('users').select('id').eq('auth_id', user.id).maybeSingle();
  if (existing) return { id: String(existing.id), created: false };

  const metadata = normalizeAuthMetadata(user.user_metadata, user.email);
  const { data: created, error } = await admin.from('users').insert({
    auth_id: user.id,
    display_name: metadata.displayName,
    gender: metadata.gender,
    seeking: metadata.seeking,
    is_seed: false
  }).select('id').single();

  if (error || !created) {
    const { data: raced } = await admin.from('users').select('id').eq('auth_id', user.id).maybeSingle();
    return raced ? { id: String(raced.id), created: false } : null;
  }

  await admin.from('profiles').upsert({
    user_id: created.id,
    bio: '',
    interests: [],
    visible: false,
    visibility_opt_in: false
  }, { onConflict: 'user_id', ignoreDuplicates: true });

  return { id: String(created.id), created: true };
}
