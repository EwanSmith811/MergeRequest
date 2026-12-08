import { database } from '@/lib/database';

export async function saveProfileMedia(userId: string, type: string, bytes: Uint8Array) {
  const sql = database();
  if (!sql) throw new Error('Profile uploads require a database connection.');
  const [row] = await sql`insert into profile_media (user_id, content_type, bytes)
    values (${userId}, ${type}, ${Buffer.from(bytes)}) returning id`;
  return `/api/media/${row.id}`;
}
