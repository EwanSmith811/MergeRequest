import { describe, expect, it } from 'vitest';
import { demoProfiles } from '@/lib/demoData';
import { deterministicMetrics, mockScore } from '@/lib/scoring';
import type { TranscriptTurn } from '@/lib/types';

const balanced: TranscriptTurn[] = [
  { role: 'user', text: 'What brought you to this event?', at: 1000 },
  { role: 'persona', text: 'My friend invited me after work.', at: 2000 },
  { role: 'user', text: 'What does your friend know about this crowd that I do not?', at: 3000 },
  { role: 'persona', text: 'Mostly that the snacks are better upstairs.', at: 4000 }
];

describe('transcript scoring', () => {
  it('computes questions and word balance without audio data', () => {
    const metrics = deterministicMetrics(balanced);
    expect(metrics.questions).toBe(2);
    expect(metrics.yapRatio).toBeGreaterThan(0);
    expect(metrics.yapRatio).toBeLessThan(1);
  });

  it('keeps scores in the shared Aura range', () => {
    const score = mockScore(balanced, 72);
    expect(score.aura).toBeGreaterThanOrEqual(0);
    expect(score.aura).toBeLessThanOrEqual(2000);
    expect(score.tips).toHaveLength(3);
  });
});

describe('demo dataset', () => {
  it('provides both required demo sides with illustrated avatars', () => {
    expect(demoProfiles.filter((profile) => profile.gender === 'woman')).toHaveLength(12);
    expect(demoProfiles.filter((profile) => profile.gender === 'man')).toHaveLength(12);
    expect(demoProfiles.every((profile) => profile.isSeed && profile.photoUrl.includes('dicebear.com'))).toBe(true);
    expect(demoProfiles.filter((profile) => profile.gender === 'woman').every((profile) => profile.photos.every((photo) => photo.includes('facialHairProbability=0')))).toBe(true);
    expect(demoProfiles.filter((profile) => profile.gender === 'man').every((profile) => profile.photos.every((photo) => photo.includes('facialHairProbability=100')))).toBe(true);
  });
});
