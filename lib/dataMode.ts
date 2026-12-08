import { env } from '@/lib/env';
import { database } from '@/lib/database';
import type { DataMode } from '@/lib/types';

let cache: { mode: DataMode; at: number } | null = null;
let localMode: DataMode = env.defaultDataMode;

export async function getDataMode(): Promise<DataMode> {
  if (cache && Date.now() - cache.at < 5000) return cache.mode;
  const sql = database();
  if (!sql) return localMode;
  const [data] = await sql`select data_mode from app_config where id = 1`;
  const mode = (data?.data_mode ?? env.defaultDataMode) as DataMode;
  cache = { mode, at: Date.now() };
  return mode;
}

export async function setDataMode(mode: DataMode) {
  const sql = database();
  if (sql) {
    await sql`insert into app_config (id,data_mode) values (1,${mode})
      on conflict (id) do update set data_mode = excluded.data_mode, updated_at = now()`;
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
