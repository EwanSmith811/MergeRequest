import { describe, expect, it } from 'vitest';
import { dailyChallengeOrder } from '@/lib/dailyChallenge';

describe('dailyChallengeOrder', () => {
  it('starts the configured cycle on Day 1 and rotates every seven days', () => {
    expect(dailyChallengeOrder(new Date('2026-07-19T12:00:00-05:00'))).toBe(0);
    expect(dailyChallengeOrder(new Date('2026-07-20T12:00:00-05:00'))).toBe(1);
    expect(dailyChallengeOrder(new Date('2026-07-26T12:00:00-05:00'))).toBe(0);
  });
});
