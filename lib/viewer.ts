import { randomBytes } from 'node:crypto';
import { cache } from 'react';
import { createServerClient } from '@supabase/ssr';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { getProfile } from '@/lib/store';
import { env, hasSupabase } from '@/lib/env';
import { getSupabaseAdmin } from '@/lib/supabaseServer';
import { tierForRating } from '@/lib/tiers';
import type { Gender, TierName, Viewer } from '@/lib/types';

const COOKIE_NAME = 'merge_request_demo';
const GUEST_COOKIE_NAME = 'merge_request_guest_session';
// Local in-memory sessions live for the lifetime of this Node process.
const state = globalThis as typeof globalThis & { mergeRequestSigningKey?: Uint8Array };
function signingKey() {
  if (env.demoCookieSecret && !env.demoCookieSecret.startsWith('replace-with-')) {
    return new TextEncoder().encode(env.demoCookieSecret);
  }
  if (process.env.VERCEL || hasSupabase()) throw new Error('Session signing is unavailable. Configure DEMO_COOKIE_SECRET on the server.');
  return state.mergeRequestSigningKey ??= randomBytes(32);
}

export async function createDemoToken(userId: string) {
  return new SignJWT({ userId, kind: 'seed' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(signingKey());
}

export async function readDemoUserId() {
  if (!env.demoLoginEnabled) return null;
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, signingKey());
    return payload.kind === 'seed' && typeof payload.userId === 'string' ? payload.userId : null;
  } catch {
    return null;
  }
}

export function demoCookieName() {
  return COOKIE_NAME;
}

export function guestCookieName() {
  return GUEST_COOKIE_NAME;
}

export async function createGuestSessionToken(sessionId: string) {
  return new SignJWT({ sessionId, kind: 'guest-session' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('3h').sign(signingKey());
}

export async function canAccessGuestSession(sessionId: string) {
  const token = (await cookies()).get(GUEST_COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, signingKey());
    return payload.kind === 'guest-session' && payload.sessionId === sessionId;
  } catch {
    return false;
  }
}

async function getRealViewer(): Promise<Viewer | null> {
  if (!hasSupabase()) return null;
  const cookieStore = await cookies();
  const client = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          return;
        }
      }
    }
  });
  const { data } = await client.auth.getUser();
  if (!data.user) return null;
  const admin = getSupabaseAdmin();
  if (!admin) return null;
  const { data: row } = await admin.from('users').select('id,display_name,gender,seeking,rating,tier,is_seed').eq('auth_id', data.user.id).maybeSingle();
  if (!row || row.is_seed) return null;
  return {
    id: String(row.id),
    displayName: String(row.display_name),
    gender: row.gender as Gender,
    seeking: (row.seeking ?? []) as Gender[],
    rating: Number(row.rating),
    tier: row.tier as TierName,
    isSeed: false
  };
}

async function getSeedViewer(userId: string): Promise<Viewer | null> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data: row } = await admin.from('users').select('id,display_name,gender,seeking,rating,tier,is_seed').eq('id', userId).eq('is_seed', true).maybeSingle();
    if (!row) return null;
    return {
      id: String(row.id),
      displayName: String(row.display_name),
      gender: row.gender as Gender,
      seeking: (row.seeking ?? []) as Gender[],
      rating: Number(row.rating),
      tier: row.tier as TierName,
      isSeed: true
    };
  }
  const profile = await getProfile(userId);
  if (!profile?.isSeed) return null;
  return { id: profile.id, displayName: profile.displayName, gender: profile.gender, seeking: profile.seeking, rating: profile.rating, tier: tierForRating(profile.rating), isSeed: true };
}

export const getViewer = cache(async () => {
  const real = await getRealViewer();
  if (real) return real;
  const demoId = await readDemoUserId();
  return demoId ? getSeedViewer(demoId) : null;
});
