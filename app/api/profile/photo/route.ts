import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/http';
import { hasValidImageSignature, isProfilePhotoType, MAX_PROFILE_PHOTO_BYTES } from '@/lib/profilePhoto';
import { saveProfileMedia } from '@/lib/media';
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
    if (!photo.size || photo.size > MAX_PROFILE_PHOTO_BYTES) return NextResponse.json({ error: 'Profile photos must be smaller than 4 MB.' }, { status: 413 });

    const bytes = new Uint8Array(await photo.arrayBuffer());
    if (!hasValidImageSignature(bytes, photo.type)) return NextResponse.json({ error: 'That file does not appear to be a valid image.' }, { status: 415 });

    const url = await saveProfileMedia(viewer.id, photo.type, bytes);
    return NextResponse.json({ photoUrl: url });
  } catch (error) {
    return apiError(error);
  }
}
