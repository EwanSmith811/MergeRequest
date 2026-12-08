import { cache } from 'react';
import { dailyChallengeOrder } from '@/lib/dailyChallenge';
import { demoScenarios } from '@/lib/demoData';
import { listScenarios } from '@/lib/store';

// The shipped lessons and scenes remain readable during a database outage.
// Preview sessions never enter the account store or count toward its unlocks.
export const getPracticeCatalog = cache(async (userId?: string) => {
  try {
    const scenarios = await listScenarios(userId);
    if (scenarios.length) return { scenarios, previewOnly: false };
  } catch (error) {
    console.error('Practice catalog unavailable', error);
  }
  const today = dailyChallengeOrder();
  return {
    scenarios: demoScenarios.map(scene => ({ ...scene, isDaily: scene.kind === 'daily' && scene.dailyOrder === today })),
    previewOnly: true
  };
});
