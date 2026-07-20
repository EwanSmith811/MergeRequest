import type { Profile } from '@/lib/types';

export const FOUNDATION_LESSON_IDS = ['open-human-v2', 'one-beat-v2'] as const;
export const DAILY_CHALLENGES_REQUIRED = 1;

export function isProfileComplete(profile: Profile | null) {
  return Boolean(
    profile
    && profile.ageVerified
    && profile.seeking.length > 0
    && profile.age
    && profile.location.trim().length >= 2
    && profile.photos.length > 0
  );
}
