import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { apiError } from '@/lib/http';
import { getProfile, updateProfile } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

const mediaUrl = z.union([z.httpUrl().max(1000), z.string().regex(/^\/api\/media\/[0-9a-f-]{36}$/i)]);
const schema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  gender: z.enum(['man', 'woman', 'nonbinary']).optional(),
  bio: z.string().max(500).optional(),
  interests: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
  seeking: z.array(z.enum(['man', 'woman', 'nonbinary'])).min(1).max(3).optional(),
  photoUrl: z.union([mediaUrl, z.literal('')]).optional(),
  photos: z.array(mediaUrl).min(1).max(6).optional(),
  prompts: z.array(z.object({ question: z.string().trim().min(1).max(100), answer: z.string().trim().min(10).max(225) })).max(3).optional(),
  age: z.number().int().min(18).max(100).optional(),
  pronouns: z.string().trim().max(40).optional(),
  location: z.string().trim().min(2).max(100).optional(),
  occupation: z.string().trim().max(100).optional(),
  education: z.string().trim().max(120).optional(),
  hometown: z.string().trim().max(100).optional(),
  heightCm: z.number().int().min(120).max(230).optional(),
  datingIntent: z.enum(['long-term', 'long-term-open', 'short-term-open', 'figuring-it-out']).optional(),
  relationshipStyle: z.enum(['monogamy', 'non-monogamy', 'open-to-either']).optional(),
  voicePrompt: z.string().trim().max(120).optional(),
  voiceUrl: z.union([mediaUrl, z.literal('')]).optional(),
  voiceDurationSeconds: z.number().int().min(1).max(30).nullable().optional(),
  visible: z.boolean().optional(),
  ageConfirmed: z.boolean().optional()
});

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Sign in to view your profile' }, { status: 401 });
  return NextResponse.json({ profile: await getProfile(viewer.id) });
}

export async function PATCH(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to edit your profile' }, { status: 401 });
    return NextResponse.json({ profile: await updateProfile(viewer, schema.parse(await request.json())) });
  } catch (error) {
    return apiError(error);
  }
}
