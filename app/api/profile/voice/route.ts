import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/http';
import { hasValidAudioSignature, MAX_PROFILE_VOICE_BYTES, normalizeProfileVoiceType, PROFILE_VOICE_TYPES } from '@/lib/profileVoice';
import { getSupabaseAdmin } from '@/lib/supabaseServer';
import { getViewer } from '@/lib/viewer';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to add a voice prompt.' }, { status: 401 });
    if (viewer.isSeed) return NextResponse.json({ error: 'Demo profile recordings cannot be changed.' }, { status: 403 });
    const form = await request.formData();
    const recording = form.get('recording');
    if (!(recording instanceof File)) return NextResponse.json({ error: 'Record a voice response first.' }, { status: 400 });
    const type = normalizeProfileVoiceType(recording.type);
    if (!type) return NextResponse.json({ error: 'Use a WebM, M4A, MP3, WAV, or OGG recording.' }, { status: 415 });
    if (!recording.size || recording.size > MAX_PROFILE_VOICE_BYTES) return NextResponse.json({ error: 'Voice prompts must be smaller than 4 MB.' }, { status: 413 });
    const bytes = new Uint8Array(await recording.arrayBuffer());
    if (!hasValidAudioSignature(bytes, type)) return NextResponse.json({ error: 'That file does not appear to be valid audio.' }, { status: 415 });
    const admin = getSupabaseAdmin();
    if (!admin) return NextResponse.json({ error: 'Profile voice storage is not configured. Add Supabase credentials and try again.' }, { status: 503 });
    const path = `${viewer.id}/${randomUUID()}.${PROFILE_VOICE_TYPES[type]}`;
    const { error } = await admin.storage.from('profile-voice').upload(path, bytes, { cacheControl: '3600', contentType: type, upsert: false });
    if (error) throw error;
    const { data } = admin.storage.from('profile-voice').getPublicUrl(path);
    return NextResponse.json({ voiceUrl: data.publicUrl });
  } catch (error) {
    return apiError(error);
  }
}
