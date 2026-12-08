import { NextResponse } from 'next/server';
import { getPracticeCatalog } from '@/lib/practiceCatalog';
import { getViewer } from '@/lib/viewer';

export async function GET() {
  const viewer = await getViewer();
  return NextResponse.json(await getPracticeCatalog(viewer?.id));
}
