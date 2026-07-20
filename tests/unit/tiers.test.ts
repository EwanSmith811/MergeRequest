import { describe, expect, it } from 'vitest';
import { clearsVisibilityGate, tierForRating } from '@/lib/tiers';

describe('tier ladder', () => {
  it('maps every boundary', () => {
    expect(tierForRating(0)).toBe('NPC');
    expect(tierForRating(800)).toBe('Certified Yapper');
    expect(tierForRating(1000)).toBe('Mid');
    expect(tierForRating(1200)).toBe('Rizzler');
    expect(tierForRating(1400)).toBe('Sigma');
    expect(tierForRating(1600)).toBe('Certified Aura Farmer');
  });

  it('enforces the Rizzler gate', () => {
    expect(clearsVisibilityGate(1199)).toBe(false);
    expect(clearsVisibilityGate(1200)).toBe(true);
  });
});
