import { database } from '@/lib/database';
import { z } from 'zod';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sql = database();
  if (!sql || !z.uuid().safeParse(id).success) return new Response(null, { status: 404 });
  const [media] = await sql`select content_type, bytes from profile_media where id = ${id}`;
  if (!media) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(media.bytes), { headers: {
    'Content-Type': media.content_type, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff'
  } });
}
