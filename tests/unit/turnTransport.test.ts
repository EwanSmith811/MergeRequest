import { describe, expect, it } from 'vitest';
import { needsBufferedTurnResponse } from '@/lib/turnTransport';

describe('turn response transport', () => {
  it('uses complete JSON replies on iPhone Safari', () => {
    expect(needsBufferedTurnResponse({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1'
    })).toBe(true);
  });

  it('also handles iPad desktop-mode user agents', () => {
    expect(needsBufferedTurnResponse({ userAgent: 'Mozilla/5.0 AppleWebKit/605.1.15 Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true);
  });

  it('keeps streaming enabled on desktop Chromium', () => {
    expect(needsBufferedTurnResponse({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/136.0.0.0 Safari/537.36'
    })).toBe(false);
  });

  it('uses JSON when response streaming is unavailable', () => {
    expect(needsBufferedTurnResponse({ userAgent: 'Unknown browser', streamingAvailable: false })).toBe(true);
  });
});
