import postgres from 'postgres';

const state = globalThis as typeof globalThis & { mergeRequestSql?: ReturnType<typeof postgres> };

export function database() {
  if (!process.env.DATABASE_URL) return null;
  return state.mergeRequestSql ??= postgres(process.env.DATABASE_URL, {
    max: 3, prepare: false, idle_timeout: 15, connect_timeout: 5,
    types: { timestampText: { to: 1184, from: [1184], serialize: String, parse: (value: string) => new Date(value).toISOString() } }
  });
}
