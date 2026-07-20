export const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;

export const PROFILE_PHOTO_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
} as const;

export type ProfilePhotoType = keyof typeof PROFILE_PHOTO_TYPES;

export function isProfilePhotoType(value: string): value is ProfilePhotoType {
  return value in PROFILE_PHOTO_TYPES;
}

export function hasValidImageSignature(bytes: Uint8Array, type: ProfilePhotoType) {
  if (type === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === 'image/png') return bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value);
  return bytes.length >= 12
    && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF'
    && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
}
