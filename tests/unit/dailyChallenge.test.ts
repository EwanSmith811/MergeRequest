import { describe, expect, it } from 'vitest';
import { dailyChallengeOrder } from '@/lib/dailyChallenge';

describe('daily challenge calendar', () => {
  it('anchors July 19, 2026 to Day 1 and advances once per local day', () => {
    expect(dailyChallengeOrder(new Date('2026-07-19T18:00:00Z'))).toBe(0);
    expect(dailyChallengeOrder(new Date('2026-07-20T18:00:00Z'))).toBe(1);
    expect(dailyChallengeOrder(new Date('2026-07-25T18:00:00Z'))).toBe(6);
    expect(dailyChallengeOrder(new Date('2026-07-26T18:00:00Z'))).toBe(0);
  });
});
