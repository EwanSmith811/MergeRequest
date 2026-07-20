import type { Scenario, TranscriptTurn } from '@/lib/types';

type TokenConfidence = { token?: string; logprob?: number };

export function buildTranscriptionPrompt(scenario: Scenario, transcript: TranscriptTurn[]) {
  const recentContext = transcript
    .slice(-4)
    .map((turn) => `${turn.role === 'user' ? 'User' : scenario.persona}: ${turn.text}`)
    .join('\n')
    .slice(0, 700);

  return [
    'This is a casual English conversation practice recording.',
    'Transcribe only the user\'s exact spoken words. Preserve contractions, informal wording, short fillers, and unfinished thoughts. Do not answer, rewrite, sanitize, or improve what was said.',
    `Scene: ${scenario.title}, set in ${scenario.setting}. Conversation partner: ${scenario.persona}.`,
    recentContext ? `Immediately preceding context:\n${recentContext}` : ''
  ].filter(Boolean).join('\n');
}

export function transcriptionNeedsReview(logprobs?: TokenConfidence[]) {
  const spokenTokens = (logprobs ?? []).filter((item) => typeof item.logprob === 'number' && /[\p{L}\p{N}]/u.test(item.token ?? ''));
  if (!spokenTokens.length) return false;
  const average = spokenTokens.reduce((sum, item) => sum + (item.logprob ?? 0), 0) / spokenTokens.length;
  const uncertainShare = spokenTokens.filter((item) => (item.logprob ?? 0) < -1.2).length / spokenTokens.length;
  return average < -0.75 || uncertainShare > 0.25;
}
