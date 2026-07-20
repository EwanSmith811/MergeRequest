import { describe, expect, it } from 'vitest';
import { authPageError, friendlyAuthError, normalizeAuthMetadata, safeAuthNextPath } from '@/lib/auth';

describe('authentication helpers', () => {
  it('normalizes new account metadata without trusting invalid values', () => {
    expect(normalizeAuthMetadata({ display_name: '  Maya  ', gender: 'woman', seeking: ['man', 'invalid'] }, 'maya@example.com')).toEqual({
      displayName: 'Maya',
      gender: 'woman',
      seeking: ['man']
    });
    expect(normalizeAuthMetadata({}, 'fallback@example.com')).toEqual({
      displayName: 'fallback',
      gender: 'nonbinary',
      seeking: ['nonbinary']
    });
  });

  it('turns common provider errors into useful account guidance', () => {
    expect(friendlyAuthError('Invalid login credentials')).toContain('do not match');
    expect(friendlyAuthError('Email not confirmed')).toContain('Confirm your email');
    expect(authPageError('exchange-failed')).toContain('invalid or expired');
  });

  it('only permits the intended post-auth recovery destination', () => {
    expect(safeAuthNextPath('/auth/reset')).toBe('/auth/reset');
    expect(safeAuthNextPath('https://malicious.example')).toBeNull();
    expect(safeAuthNextPath('/feed')).toBeNull();
  });
});
