import { tierForRating } from '@/lib/tiers';
import type { SessionScore, TranscriptTurn } from '@/lib/types';

function words(text: string) {
  return text.trim().split(/\s+/).filter(Boolean);
}

export function deterministicMetrics(transcript: TranscriptTurn[]) {
  const userTurns = transcript.filter((turn) => turn.role === 'user');
  const personaTurns = transcript.filter((turn) => turn.role === 'persona');
  const userWords = userTurns.reduce((total, turn) => total + words(turn.text).length, 0);
  const personaWords = personaTurns.reduce((total, turn) => total + words(turn.text).length, 0);
  const total = userWords + personaWords;
  const yapRatio = total ? userWords / total : 0;
  const questions = userTurns.filter((turn) => /\?\s*$/.test(turn.text.trim()) || /^(what|how|why|where|when|who|do|did|are|is|was|would|could|have)\b/i.test(turn.text.trim())).length;
  const curiosity = userTurns.length ? Math.min(100, Math.round((questions / userTurns.length) * 100)) : 0;
  const balance = Math.max(0, 100 - Math.round(Math.abs(yapRatio - 0.5) * 180));
  return { userWords, personaWords, yapRatio, questions, curiosity, balance };
}

export function mockScore(transcript: TranscriptTurn[], vibe: number): SessionScore {
  const metrics = deterministicMetrics(transcript);
  const userTurns = transcript.filter((turn) => turn.role === 'user');
  const longTurns = userTurns.filter((turn) => words(turn.text).length > 45).length;
  const ickCount = Math.min(10, longTurns + (metrics.yapRatio > 0.72 ? 2 : 0));
  const recovery = Math.max(0, Math.min(100, Math.round(vibe * 0.7 + metrics.balance * 0.3)));
  const aura = Math.max(0, Math.min(2000, Math.round(vibe * 10 + metrics.curiosity * 5 + metrics.balance * 5 - ickCount * 60)));
  const lowlightTurn = [...userTurns].sort((a, b) => words(b.text).length - words(a.text).length)[0];
  const seconds = Math.max(0, Math.floor((lowlightTurn?.at ?? 0) / 1000));
  const at = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return {
    aura,
    yapRatio: Number(metrics.yapRatio.toFixed(2)),
    ickCount,
    curiosity: metrics.curiosity,
    recovery,
    tier: tierForRating(aura),
    lowlight: { at, quote: lowlightTurn?.text.slice(0, 120) || 'No lowlight. You kept it clean.' },
    tips: [
      metrics.curiosity < 50 ? 'Ask one follow-up about their last detail.' : 'Keep following the details that have energy.',
      metrics.yapRatio > 0.65 ? 'Land one idea, then leave room for a response.' : 'Your turn balance was solid. Keep the pauses.',
      recovery < 60 ? 'Name a miss lightly and reset without defending it.' : 'You recovered without turning it into a second problem.'
    ],
    scoreVersion: '1.0.0'
  };
}
