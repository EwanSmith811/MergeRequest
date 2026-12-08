import { normalizeAuthMetadata } from '@/lib/auth';
import { database } from '@/lib/database';

export async function ensureAuthProfile(user: { id: string; name: string; email: string }, preferences?: Record<string, unknown>) {
  const sql = database();
  if (!sql) throw new Error('Account storage is unavailable.');
  const metadata = normalizeAuthMetadata({ ...preferences, display_name: user.name }, user.email);
  return sql.begin(async tx => {
    const [inserted] = await tx`insert into users (auth_id, display_name, gender, seeking)
      values (${user.id}, ${metadata.displayName}, ${metadata.gender}, ${'{' + metadata.seeking.join(',') + '}'}::gender_t[])
      on conflict (auth_id) do nothing returning id`;
    const row = inserted ?? (await tx`select id from users where auth_id = ${user.id} and not is_seed`)[0];
    if (!row) throw new Error('Account profile unavailable.');
    await tx`insert into profiles (user_id) values (${row.id}) on conflict do nothing`;
    return { id: String(row.id), created: Boolean(inserted) };
  });
}
