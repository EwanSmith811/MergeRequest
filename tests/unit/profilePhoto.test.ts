import { describe, expect, it } from 'vitest';
import { hasValidImageSignature, isProfilePhotoType } from '@/lib/profilePhoto';

describe('profile photo validation', () => {
  it('only accepts browser-safe profile image formats', () => {
    expect(isProfilePhotoType('image/jpeg')).toBe(true);
    expect(isProfilePhotoType('image/png')).toBe(true);
    expect(isProfilePhotoType('image/webp')).toBe(true);
    expect(isProfilePhotoType('image/svg+xml')).toBe(false);
  });

  it('checks that uploaded bytes match the declared format', () => {
    expect(hasValidImageSignature(new Uint8Array([0xff, 0xd8, 0xff]), 'image/jpeg')).toBe(true);
    expect(hasValidImageSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'image/png')).toBe(true);
    expect(hasValidImageSignature(new TextEncoder().encode('RIFF1234WEBP'), 'image/webp')).toBe(true);
    expect(hasValidImageSignature(new TextEncoder().encode('<svg></svg>'), 'image/png')).toBe(false);
  });
});
