import { env } from '@/lib/env';
import { getSupabaseAdmin } from '@/lib/supabaseServer';
import type { DataMode } from '@/lib/types';

let cache: { mode: DataMode; at: number } | null = null;
let localMode: DataMode = env.defaultDataMode;

export async function getDataMode(): Promise<DataMode> {
  if (cache && Date.now() - cache.at < 5000) return cache.mode;
  const admin = getSupabaseAdmin();
  if (!admin) return localMode;
  const { data } = await admin.from('app_config').select('data_mode').eq('id', 1).maybeSingle();
  const mode = (data?.data_mode ?? env.defaultDataMode) as DataMode;
  cache = { mode, at: Date.now() };
  return mode;
}

export async function setDataMode(mode: DataMode) {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { error } = await admin.from('app_config').update({ data_mode: mode, updated_at: new Date().toISOString() }).eq('id', 1);
    if (error) throw error;
  } else {
    localMode = mode;
  }
  cache = null;
  return mode;
}

export function includesByMode(isSeed: boolean, mode: DataMode) {
  if (mode === 'demo') return isSeed;
  if (mode === 'live') return !isSeed;
  return true;
}
