import type { TierName } from '@/lib/types';

export const TIERS: { name: TierName; min: number }[] = [
  { name: 'NPC', min: 0 },
  { name: 'Certified Yapper', min: 800 },
  { name: 'Mid', min: 1000 },
  { name: 'Rizzler', min: 1200 },
  { name: 'Sigma', min: 1400 },
  { name: 'Certified Aura Farmer', min: 1600 }
];

export const VISIBILITY_GATE: TierName = 'Rizzler';
export const INTRO_PASS_SCORE = 1000;

export function tierForRating(rating: number): TierName {
  return [...TIERS].reverse().find((tier) => rating >= tier.min)?.name ?? 'NPC';
}

export function clearsVisibilityGate(rating: number) {
  return rating >= 1200;
}
