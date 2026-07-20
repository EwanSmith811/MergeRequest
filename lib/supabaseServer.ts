import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, hasSupabase } from '@/lib/env';

type LooseRow = Record<string, unknown>;
type LooseTable = { Row: LooseRow; Insert: LooseRow; Update: LooseRow; Relationships: [] };
type Database = { public: { Tables: { users: LooseTable; profiles: LooseTable; scenarios: LooseTable; sessions: LooseTable; intros: LooseTable; matches: LooseTable; messages: LooseTable; course_progress: LooseTable; feed_actions: LooseTable; app_config: LooseTable }; Views: Record<string, never>; Functions: Record<string, never>; Enums: Record<string, string>; CompositeTypes: Record<string, never> } };

let adminClient: SupabaseClient<Database> | null = null;

export function getSupabaseAdmin() {
  if (!hasSupabase()) return null;
  if (!adminClient) {
    adminClient = createClient<Database>(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  }
  return adminClient;
}
