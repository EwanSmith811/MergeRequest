import { createNeonAuth } from '@neon/auth/next/server';
import { accountsEnabled } from '@/lib/env';

export function neonAuth() {
  if (!accountsEnabled()) return null;
  return createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! }
  });
}
