import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { apiError } from '@/lib/http';

describe('API errors', () => {
  it('turns profile validation failures into a readable message', async () => {
    let thrown: unknown;
    try {
      z.object({ interests: z.array(z.string()).min(3) }).parse({ interests: [] });
    } catch (error) {
      thrown = error;
    }

    const response = apiError(thrown);
    expect(await response.json()).toEqual({ error: 'Add no more than eight interests.' });
  });
});
