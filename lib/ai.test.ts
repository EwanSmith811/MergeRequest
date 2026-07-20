import { describe, expect, it } from 'vitest';
import { normalizeJudgeScore } from '@/lib/ai';

describe('normalizeJudgeScore', () => {
  it('shortens overlong judge feedback without rejecting the report card', () => {
    const result = normalizeJudgeScore({
      aura: 1200,
      ickCount: 1,
      curiosity: 72,
      recovery: 81,
      lowlight: { at: '0:15', quote: 'quote '.repeat(40) },
      tips: ['first tip '.repeat(30), 'second tip '.repeat(30), 'third tip '.repeat(30)]
    });

    expect(result.lowlight.quote.length).toBeLessThanOrEqual(160);
    expect(result.tips).toHaveLength(3);
    expect(result.tips.every((tip) => tip.length <= 140)).toBe(true);
  });
});
