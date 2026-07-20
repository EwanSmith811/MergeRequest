import { env } from '@/lib/env';

const DAY_MS = 86_400_000;

function dateParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: env.dailyChallengeTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const value = (type: 'year' | 'month' | 'day') => Number(parts.find((part) => part.type === type)?.value);
  return { year: value('year'), month: value('month'), day: value('day') };
}

function parseDateKey(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return Date.UTC(2026, 6, 19);
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function dailyChallengeOrder(date = new Date()) {
  const local = dateParts(date);
  const currentDay = Date.UTC(local.year, local.month - 1, local.day);
  const elapsedDays = Math.floor((currentDay - parseDateKey(env.dailyChallengeStartDate)) / DAY_MS);
  return ((elapsedDays % 7) + 7) % 7;
}
