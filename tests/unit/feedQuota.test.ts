import { describe, expect, it } from 'vitest';
import { emptyFeedUsage, feedAllowance, feedDateKey } from '@/lib/feedQuota';

describe('rank-based feed allowance', () => {
  it('increases the daily deck as rank increases', () => {
    expect(feedAllowance('NPC')).toBe(5);
    expect(feedAllowance('Mid')).toBe(12);
    expect(feedAllowance('Rizzler')).toBe(18);
    expect(feedAllowance('Sigma')).toBe(25);
    expect(feedAllowance('Certified Aura Farmer')).toBe(40);
  });

  it('starts a fresh allowance on the app-local date', () => {
    expect(feedDateKey(new Date('2026-07-19T18:00:00Z'))).toBe('2026-07-19');
    expect(emptyFeedUsage('Mid', new Date('2026-07-19T18:00:00Z'))).toEqual({
      date: '2026-07-19', allowance: 12, used: 0, remaining: 12, seenIds: [], likedIds: []
    });
  });
});
