import type { DmPracticeMessage, DmPracticeStatus } from '@/lib/types';

const matchesPrefix = 'merge-request-demo-matches:';
const dmPrefix = 'merge-request-demo-dm:';

export type SavedDmPractice = {
  messages: DmPracticeMessage[];
  momentum: number;
  status: DmPracticeStatus;
  signals: { curiosity: number; humor: number; profileSpecific: number };
  hint: string;
};

export function readDemoMatchIds(viewerId: string) {
  if (typeof window === 'undefined') return [];
  try {
    const value = JSON.parse(localStorage.getItem(`${matchesPrefix}${viewerId}`) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

export function addDemoMatch(viewerId: string, targetId: string) {
  const ids = readDemoMatchIds(viewerId);
  if (!ids.includes(targetId)) localStorage.setItem(`${matchesPrefix}${viewerId}`, JSON.stringify([...ids, targetId]));
}

export function syncDemoMatches(viewerId: string, targetIds: string[]) {
  if (typeof window === 'undefined') return;
  const next = [...new Set(targetIds)];
  const nextSet = new Set(next);
  readDemoMatchIds(viewerId).filter((targetId) => !nextSet.has(targetId)).forEach((targetId) => clearDmPractice(viewerId, targetId));
  if (next.length) localStorage.setItem(`${matchesPrefix}${viewerId}`, JSON.stringify(next));
  else localStorage.removeItem(`${matchesPrefix}${viewerId}`);
}

export function hasDemoMatch(viewerId: string, targetId: string) {
  return readDemoMatchIds(viewerId).includes(targetId);
}

export function readDmPractice(viewerId: string, targetId: string): SavedDmPractice | null {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem(`${dmPrefix}${viewerId}:${targetId}`) ?? 'null') as SavedDmPractice | null; } catch { return null; }
}

export function saveDmPractice(viewerId: string, targetId: string, value: SavedDmPractice) {
  localStorage.setItem(`${dmPrefix}${viewerId}:${targetId}`, JSON.stringify(value));
}

export function clearDmPractice(viewerId: string, targetId: string) {
  localStorage.removeItem(`${dmPrefix}${viewerId}:${targetId}`);
}

export function clearDemoDatingStorage(viewerId: string) {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(`${matchesPrefix}${viewerId}`);
  for (let index = localStorage.length - 1; index >= 0; index -= 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(`${dmPrefix}${viewerId}:`) || key?.startsWith(`merge-request-feed:${viewerId}:`)) localStorage.removeItem(key);
  }
}
