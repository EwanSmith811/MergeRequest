import { describe, expect, it } from 'vitest';
import { hasValidAudioSignature, normalizeProfileVoiceType } from '@/lib/profileVoice';

describe('profile voice validation', () => {
  it('normalizes recorder mime types with codecs', () => {
    expect(normalizeProfileVoiceType('audio/webm;codecs=opus')).toBe('audio/webm');
    expect(normalizeProfileVoiceType('text/plain')).toBeNull();
  });

  it('checks container signatures', () => {
    expect(hasValidAudioSignature(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]), 'audio/webm')).toBe(true);
    expect(hasValidAudioSignature(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45]), 'audio/wav')).toBe(true);
    expect(hasValidAudioSignature(new Uint8Array([1, 2, 3, 4]), 'audio/webm')).toBe(false);
  });
});
