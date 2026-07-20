import { NextResponse } from 'next/server';
import { listMatches } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Sign in to view matches' }, { status: 401 });
  return NextResponse.json({ matches: await listMatches(viewer.id) });
}
