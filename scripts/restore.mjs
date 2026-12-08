import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { once } from 'node:events';
import postgres from 'postgres';

// Only these application COPY blocks may enter the target, in foreign-key order.
const tables = ['users', 'profiles', 'scenarios', 'sessions', 'intros', 'matches', 'messages', 'course_progress', 'feed_actions', 'app_config'];
const filename = process.argv[2];
if (!filename || !process.env.DATABASE_URL) throw new Error('Set DATABASE_URL and supply the path to the compressed backup.');
const blocks = new Map();
let block;
for (const line of gunzipSync(await readFile(filename)).toString('utf8').split('\n')) {
  if (line === '\\.') { block = undefined; continue; }
  if (block) {
    if (line.split('\t').length !== block.columns.length) throw new Error('Invalid COPY row.');
    block.rows.push(line);
    continue;
  }
  const match = /^COPY (public\.[a-z_]+|auth\.users|auth\.mfa_factors) \(([a-z_, ]+)\) FROM stdin;$/.exec(line);
  if (!match || !(tables.map(name => 'public.' + name).includes(match[1]) || match[1].startsWith('auth.'))) continue;
  if (blocks.has(match[1])) throw new Error('Duplicate COPY block.');
  block = { columns: match[2].split(', '), rows: [] };
  blocks.set(match[1], block);
}
if (block || !blocks.has('auth.users') || tables.some(table => !blocks.has('public.' + table))) throw new Error('Incomplete backup.');
if (blocks.get('auth.mfa_factors')?.rows.length) throw new Error('This backup requires an MFA migration.');
const sql = postgres(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL, { max: 1, prepare: false });
try {
  await sql.begin(async tx => {
    for (const name of tables) {
      const table = tx(name);
      await tx`lock table ${table} in access exclusive mode`;
      const [existing] = await tx`select exists(select 1 from ${table}) as populated`;
      if (existing.populated) throw new Error('Restore requires an empty target. Found existing rows in ' + name);
      const { columns, rows } = blocks.get('public.' + name);
      const known = await tx`select column_name from information_schema.columns where table_schema = 'public' and table_name = ${name}`;
      if (columns.some(c => !known.some(k => k.column_name === c))) throw new Error('Unexpected columns in ' + name);
      if (rows.length) {
        const stream = await tx`copy ${table} (${tx(columns)}) from stdin`.writable();
        const finished = once(stream, 'finish');
        stream.end(rows.join('\n') + '\n');
        await finished;
      }
      const [result] = await tx`select count(*)::int as count from ${table}`;
      if (result.count !== rows.length) throw new Error('Row count mismatch in ' + name);
    }
    const auth = blocks.get('auth.users');
    for (const line of auth.rows) {
      const raw = line.split('\t');
      const field = key => raw[auth.columns.indexOf(key)];
      if (!field('id') || !field('email') || field('email_confirmed_at') === '\\N' ||
          field('is_anonymous') !== 'f' || field('is_sso_user') !== 'f' ||
          field('deleted_at') !== '\\N' || field('banned_until') !== '\\N') {
        throw new Error('A source identity needs individual review.');
      }
      // Reserve the original verified email and UUID. Recovery runs through Neon.
      // No passwords, provider sessions, refresh tokens, OTPs or MFA secrets are copied.
      const [profile] = await tx`select display_name from users where auth_id = ${field('id')} and not is_seed`;
      if (!profile) throw new Error('Account is missing its original profile.');
      await tx`insert into neon_auth."user" (id,email,name,"emailVerified","createdAt","updatedAt") values (${field('id')},${field('email')},${profile.display_name},true,${field('created_at')},now())`;
      await tx`insert into neon_auth.account ("userId","accountId","providerId","updatedAt") values (${field('id')},${field('id')},'credential',now())`;
    }
  });
  console.log('Restored', tables.map(t => t + '=' + blocks.get('public.' + t).rows.length).join(', '));
  console.log('Restored account identities:', blocks.get('auth.users').rows.length);
} catch (error) {
  // Postgres error details can include entire rows from a private dump.
  throw new Error(error.code ? 'Restore rolled back (' + error.code + ')' : error.message);
} finally { await sql.end(); }
