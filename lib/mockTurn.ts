export function mockTurn(text: string, vibe: number) {
  const question = /\?|^(what|how|why|where|when|who|do|did|are|is|would|could)\b/i.test(text.trim());
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const vibeDelta = question ? 8 : wordCount > 45 ? -14 : wordCount < 3 ? -7 : 2;
  const nextVibe = Math.max(0, Math.min(100, vibe + vibeDelta));
  const line = nextVibe === 0 ? 'Yeah, I’m gonna go find my friend. Have a good one.' : question ? 'Wait, okay. What made you think of that?' : wordCount > 45 ? 'Okay, that was the director’s cut. What’s the short version?' : wordCount < 3 ? 'Wait, give me a little more than that.' : 'Okay, fair. But what’s the interesting part?';
  return { line, vibeDelta, leaving: nextVibe === 0 };
}
