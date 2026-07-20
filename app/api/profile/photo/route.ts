import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/http';
import { hasValidImageSignature, isProfilePhotoType, MAX_PROFILE_PHOTO_BYTES, PROFILE_PHOTO_TYPES } from '@/lib/profilePhoto';
import { getSupabaseAdmin } from '@/lib/supabaseServer';
import { getViewer } from '@/lib/viewer';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const viewer = await getViewer();
    if (!viewer) return NextResponse.json({ error: 'Sign in to upload a profile photo.' }, { status: 401 });
    if (viewer.isSeed) return NextResponse.json({ error: 'Demo profile illustrations cannot be changed.' }, { status: 403 });

    const form = await request.formData();
    const photo = form.get('photo');
    if (!(photo instanceof File)) return NextResponse.json({ error: 'Choose a photo to upload.' }, { status: 400 });
    if (!isProfilePhotoType(photo.type)) return NextResponse.json({ error: 'Use a JPG, PNG, or WebP image.' }, { status: 415 });
    if (!photo.size || photo.size > MAX_PROFILE_PHOTO_BYTES) return NextResponse.json({ error: 'Profile photos must be smaller than 5 MB.' }, { status: 413 });

    const bytes = new Uint8Array(await photo.arrayBuffer());
    if (!hasValidImageSignature(bytes, photo.type)) return NextResponse.json({ error: 'That file does not appear to be a valid image.' }, { status: 415 });

    const admin = getSupabaseAdmin();
    if (!admin) return NextResponse.json({ error: 'Photo storage is not configured. Add the Supabase credentials and try again.' }, { status: 503 });

    const path = `${viewer.id}/${randomUUID()}.${PROFILE_PHOTO_TYPES[photo.type]}`;
    const { error } = await admin.storage.from('avatars').upload(path, bytes, {
      cacheControl: '3600',
      contentType: photo.type,
      upsert: false
    });
    if (error) throw error;

    const { data } = admin.storage.from('avatars').getPublicUrl(path);
    return NextResponse.json({ photoUrl: data.publicUrl });
  } catch (error) {
    return apiError(error);
  }
}
