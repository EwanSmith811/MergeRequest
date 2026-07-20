import { NextResponse } from 'next/server';
import { getDataMode } from '@/lib/dataMode';
import { getViewer } from '@/lib/viewer';

export async function GET() {
  return NextResponse.json({ viewer: await getViewer(), dataMode: await getDataMode() });
}
