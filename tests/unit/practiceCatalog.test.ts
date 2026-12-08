import { beforeEach, describe, expect, it, vi } from 'vitest';
import { demoScenarios } from '@/lib/demoData';
import { listScenarios } from '@/lib/store';
import { getPracticeCatalog } from '@/lib/practiceCatalog';

vi.mock('@/lib/store', () => ({ listScenarios: vi.fn() }));

describe('practice catalog', () => {
  beforeEach(() => vi.resetAllMocks());

  it('uses the configured catalog and requests scenes for the current account', async () => {
    vi.mocked(listScenarios).mockResolvedValue([demoScenarios[0]]);
    const catalog = await getPracticeCatalog('viewer-id');
    expect(listScenarios).toHaveBeenCalledWith('viewer-id');
    expect(catalog).toEqual({ scenarios: [demoScenarios[0]], previewOnly: false });
  });

  it('offers temporary public practice when the database cannot be reached', async () => {
    vi.mocked(listScenarios).mockRejectedValue(new Error('DNS lookup failed'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const catalog = await getPracticeCatalog();
      expect(catalog.previewOnly).toBe(true);
      expect(catalog.scenarios.filter(scene => scene.isDaily)).toHaveLength(1);
      expect(catalog.scenarios.some(scene => scene.kind === 'generated')).toBe(false);
    } finally {
      log.mockRestore();
    }
  });

  it('offers preview scenes for an empty database', async () => {
    vi.mocked(listScenarios).mockResolvedValue([]);
    expect((await getPracticeCatalog()).previewOnly).toBe(true);
  });
});
