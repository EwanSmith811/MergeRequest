import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export function apiError(error: unknown, status = 400) {
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    const field = String(issue?.path[0] ?? 'request');
    const friendlyMessages: Record<string, string> = {
      interests: 'Add no more than eight interests.',
      seeking: 'Choose at least one type of person you are interested in meeting.',
      bio: 'Keep your bio under 500 characters.',
      displayName: 'Enter a display name between 1 and 80 characters.',
      photoUrl: 'Choose an image file or enter a valid image URL.'
    };
    return NextResponse.json({ error: friendlyMessages[field] ?? `Please check the ${field} field.` }, { status });
  }
  const message = error instanceof Error ? error.message : 'Request failed';
  return NextResponse.json({ error: message }, { status });
}
