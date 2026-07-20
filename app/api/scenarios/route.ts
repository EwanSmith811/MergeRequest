import { NextResponse } from 'next/server';
import { listScenarios } from '@/lib/store';

export async function GET() {
  return NextResponse.json({ scenarios: await listScenarios() });
}
