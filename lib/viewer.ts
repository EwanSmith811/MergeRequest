import { randomBytes } from 'node:crypto';
import { cache } from 'react';
import { neonAuth } from '@/lib/neonAuth';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { getProfile } from '@/lib/store';
import { env, hasDatabase } from '@/lib/env';
import { database } from '@/lib/database';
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
  if (process.env.VERCEL || hasDatabase()) throw new Error('Session signing is unavailable. Configure DEMO_COOKIE_SECRET on the server.');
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

export function guestCookieName(sessionId: string) {
  return `${GUEST_COOKIE_NAME}_${sessionId}`;
}

export async function createGuestSessionToken(sessionId: string) {
  return new SignJWT({ sessionId, kind: 'guest-session' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('3h').sign(signingKey());
}

export async function canAccessGuestSession(sessionId: string) {
  const jar = await cookies();
  const token = jar.get(guestCookieName(sessionId))?.value ?? jar.get(GUEST_COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, signingKey());
    return payload.kind === 'guest-session' && payload.sessionId === sessionId;
  } catch {
    return false;
  }
}

async function getRealViewer(): Promise<Viewer | null> {
  const auth = neonAuth();
  const sql = database();
  if (!auth || !sql) return null;
  const session = await auth.getSession();
  if (!session.data?.user) return null;
  const [row] = await sql`select id,display_name,gender,seeking,rating,tier,is_seed from users
    where auth_id = ${session.data.user.id} and not is_seed`;
  if (!row) return null;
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
