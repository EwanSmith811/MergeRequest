import { readFile, readdir } from 'node:fs/promises';
import postgres from 'postgres';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL before migrating.');
const sql = postgres(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL, { max: 1, prepare: false });
try {
  const folder = new URL('../db/', import.meta.url);
  await sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(hashtext('merge-request:migrate'))`;
    await tx`create table if not exists app_migrations (name text primary key, applied_at timestamptz not null default now())`;
    await tx`alter table app_migrations enable row level security`;
    const applied = await tx`select name from app_migrations`;
    for (const name of (await readdir(folder)).filter(name => name.endsWith('.sql')).sort()) {
      if (applied.some(row => row.name === name)) continue;
      await tx.unsafe(await readFile(new URL(name, folder), 'utf8'));
      await tx`insert into app_migrations (name) values (${name})`;
      console.log('Applied', name);
    }
  });
} finally {
  await sql.end();
}
