import { env } from '@/lib/env';
import type { FeedUsage, TierName } from '@/lib/types';

export const FEED_ALLOWANCE_BY_TIER: Record<TierName, number> = {
  NPC: 5,
  'Certified Yapper': 8,
  Mid: 12,
  Rizzler: 18,
  Sigma: 25,
  'Certified Aura Farmer': 40
};

export function feedAllowance(tier: TierName) {
  return FEED_ALLOWANCE_BY_TIER[tier];
}

export function feedDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: env.dailyChallengeTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const part = (type: 'year' | 'month' | 'day') => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function emptyFeedUsage(tier: TierName, date = new Date()): FeedUsage {
  const allowance = feedAllowance(tier);
  return { date: feedDateKey(date), allowance, used: 0, remaining: allowance, seenIds: [], likedIds: [] };
}
