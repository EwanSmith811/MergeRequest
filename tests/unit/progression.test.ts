import { describe, expect, it } from 'vitest';
import { demoDailyScenarios, trainingScenarios } from '@/lib/demoData';
import { isProfileComplete } from '@/lib/progression';
import type { Profile } from '@/lib/types';

const profile: Profile = {
  id: '00000000-0000-4000-8000-000000000999',
  displayName: 'Taylor',
  gender: 'nonbinary',
  seeking: ['woman', 'man'],
  rating: 1000,
  tier: 'Mid',
  isSeed: false,
  bio: 'Curious home cook who likes live music and long walks through bookstores.',
  interests: ['cooking', 'music', 'books'],
  photoUrl: 'https://example.com/avatar.png',
  photos: ['https://example.com/avatar.png'],
  prompts: [
    { question: 'Together, we could', answer: 'Find the best dumplings in town.' },
    { question: 'I geek out on', answer: 'Recipes with an unreasonable number of steps.' },
    { question: 'A life goal of mine', answer: 'Host a dinner party people remember.' }
  ],
  age: 28,
  pronouns: 'they/them',
  location: 'Chicago',
  occupation: 'Designer',
  education: 'State University',
  hometown: 'Detroit',
  heightCm: 175,
  datingIntent: 'long-term',
  relationshipStyle: 'monogamy',
  voicePrompt: '',
  voiceUrl: '',
  voiceDurationSeconds: null,
  visibilityOptIn: false,
  visible: false,
  ageVerified: true
};

describe('daily challenge rotation', () => {
  it('contains seven fully curated challenge positions', () => {
    const userLedScenarios = new Set(['bar-opener', 'cold-approach', 'approach-the-group']);
    expect(demoDailyScenarios).toHaveLength(7);
    expect(demoDailyScenarios.map((scenario) => scenario.dailyOrder).sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    for (const scenario of demoDailyScenarios) {
      expect(scenario.title.length).toBeGreaterThan(5);
      expect(scenario.objective.length).toBeGreaterThan(20);
      expect(scenario.personaBrief.length).toBeGreaterThan(40);
      if (userLedScenarios.has(scenario.slug)) expect(scenario.openingLine).toBe('');
      else expect(scenario.openingLine.length).toBeGreaterThan(5);
      expect(scenario.coachFocus.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps ten permanent one-on-one Train fixtures separate from Daily', () => {
    expect(trainingScenarios).toHaveLength(10);
    expect(trainingScenarios.every((scenario) => scenario.kind === 'fixture' && scenario.dailyOrder === null)).toBe(true);
    expect(trainingScenarios.every((scenario) => !/ and |,|group|pair of/i.test(scenario.persona))).toBe(true);
  });
});

describe('profile completion', () => {
  it('requires only the feed-ready profile essentials', () => {
    expect(isProfileComplete(profile)).toBe(true);
    expect(isProfileComplete({ ...profile, ageVerified: false })).toBe(false);
    expect(isProfileComplete({ ...profile, seeking: [] })).toBe(false);
    expect(isProfileComplete({ ...profile, location: '' })).toBe(false);
    expect(isProfileComplete({ ...profile, age: null })).toBe(false);
    expect(isProfileComplete({ ...profile, photos: [] })).toBe(false);
    expect(isProfileComplete({ ...profile, bio: '', interests: [], prompts: [], datingIntent: null, relationshipStyle: null })).toBe(true);
  });
});
