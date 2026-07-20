import { describe, expect, it } from 'vitest';
import { demoScenarios } from '@/lib/demoData';
import { buildTranscriptionPrompt, transcriptionNeedsReview } from '@/lib/transcription';

describe('conversation transcription', () => {
  it('provides the scene and recent turn context without asking the model to rewrite speech', () => {
    const prompt = buildTranscriptionPrompt(demoScenarios[0], [
      { role: 'persona', text: 'Are you here for the music?', at: 0 },
      { role: 'user', text: 'Yeah, my friend recommended this place.', at: 1 }
    ]);
    expect(prompt).toContain('Transcribe only');
    expect(prompt).toContain(demoScenarios[0].persona);
    expect(prompt).toContain('my friend recommended this place');
  });

  it('flags materially uncertain words while allowing confident transcripts through', () => {
    expect(transcriptionNeedsReview([{ token: 'hello', logprob: -0.05 }, { token: 'there', logprob: -0.1 }])).toBe(false);
    expect(transcriptionNeedsReview([{ token: 'hello', logprob: -0.1 }, { token: 'mumble', logprob: -2.2 }])).toBe(true);
  });
});
