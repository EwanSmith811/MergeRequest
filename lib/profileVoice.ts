export const MAX_PROFILE_VOICE_BYTES = 4 * 1024 * 1024;
export const MAX_PROFILE_VOICE_SECONDS = 30;

export const PROFILE_VOICE_TYPES = {
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/ogg': 'ogg'
} as const;

export type ProfileVoiceType = keyof typeof PROFILE_VOICE_TYPES;

export function normalizeProfileVoiceType(value: string): ProfileVoiceType | null {
  const normalized = value.toLowerCase().split(';')[0].trim();
  return normalized in PROFILE_VOICE_TYPES ? normalized as ProfileVoiceType : null;
}

function ascii(bytes: Uint8Array, start: number, length: number) {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

export function hasValidAudioSignature(bytes: Uint8Array, type: ProfileVoiceType) {
  if (type === 'audio/webm') return bytes.length >= 4 && [0x1a, 0x45, 0xdf, 0xa3].every((value, index) => bytes[index] === value);
  if (type === 'audio/mp4') return bytes.length >= 12 && ascii(bytes, 4, 4) === 'ftyp';
  if (type === 'audio/mpeg') return bytes.length >= 3 && (ascii(bytes, 0, 3) === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0));
  if (type === 'audio/wav') return bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WAVE';
  return bytes.length >= 4 && ascii(bytes, 0, 4) === 'OggS';
}
