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

  const metadata = normalizeAuthMetadata(user.user_metadata, user.email);
  const { data: inserted, error } = await admin.from('users').upsert({
    auth_id: user.id, display_name: metadata.displayName, gender: metadata.gender,
    seeking: metadata.seeking, is_seed: false
  }, { onConflict: 'auth_id', ignoreDuplicates: true }).select('id').maybeSingle();
  if (error) return null;
  const row = inserted ?? (await admin.from('users').select('id').eq('auth_id', user.id).maybeSingle()).data;
  if (!row) return null;

  const { error: profileError } = await admin.from('profiles').upsert({
    user_id: row.id,
    bio: '',
    interests: [],
    visible: false,
    visibility_opt_in: false
  }, { onConflict: 'user_id', ignoreDuplicates: true });

  return profileError ? null : { id: String(row.id), created: Boolean(inserted) };
}
