import type { Gender } from '@/lib/types';

const genders: Gender[] = ['woman', 'man', 'nonbinary'];

export type AuthMode = 'signin' | 'signup';

export function normalizeAuthMetadata(metadata: Record<string, unknown> | undefined, email?: string) {
  const rawName = typeof metadata?.display_name === 'string' ? metadata.display_name.trim() : '';
  const displayName = (rawName || email?.split('@')[0] || 'New member').slice(0, 80);
  const gender = genders.includes(metadata?.gender as Gender) ? metadata?.gender as Gender : 'nonbinary';
  const rawSeeking = Array.isArray(metadata?.seeking) ? metadata.seeking : [];
  const seeking = rawSeeking.filter((value): value is Gender => genders.includes(value as Gender));
  return { displayName, gender, seeking: seeking.length ? seeking : ['nonbinary'] as Gender[] };
}

export function friendlyAuthError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes('invalid login credentials') || normalized.includes('invalid email or password')) return 'That email and password do not match. Try again or reset your password.';
  if (normalized.includes('email not confirmed')) return 'Confirm your email first, then come back here to sign in.';
  if (normalized.includes('user already registered')) return 'An account already exists for that email. Switch to sign in.';
  if (normalized.includes('password') && normalized.includes('characters')) return 'Use a password with at least 8 characters.';
  if (normalized.includes('rate limit') || normalized.includes('too many requests')) return 'Too many attempts. Give it a minute, then try again.';
  return message || 'Authentication could not be completed. Please try again.';
}

export function authPageError(code?: string) {
  if (code === 'not-configured') return 'Account sign-in is not configured for this environment.';
  if (code === 'missing-code') return 'That email link is incomplete. Request a fresh one and try again.';
  if (code === 'exchange-failed') return 'That email link is invalid or expired. Request a fresh one and try again.';
  if (code === 'profile-sync') return 'You are authenticated, but your Merge Request profile could not be prepared. Try signing in again.';
  return '';
}

export function safeAuthNextPath(value: string | null) {
  return value === '/auth/reset' ? value : null;
}
