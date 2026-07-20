import { describe, expect, it } from 'vitest';
import { extractPartialJsonString } from '@/lib/streaming';

describe('extractPartialJsonString', () => {
  it('extracts an unfinished line without exposing JSON metadata', () => {
    expect(extractPartialJsonString('{"line":"Maya: That is act', 'line')).toBe('Maya: That is act');
  });

  it('decodes split-safe JSON escapes', () => {
    expect(extractPartialJsonString('{"line":"She said \\"yes\\" and\nleft","vibeDelta":2}', 'line')).toBe('She said "yes" and\nleft');
    expect(extractPartialJsonString('{"line":"Wait\\u2014that', 'line')).toBe('Wait—that');
    expect(extractPartialJsonString('{"line":"Wait\\u20', 'line')).toBe('Wait');
  });
});
