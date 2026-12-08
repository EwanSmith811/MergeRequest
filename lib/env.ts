export const env = {
  openaiKey: process.env.OPENAI_API_KEY ?? '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-5-mini',
  localWhisperModel: process.env.VERCEL ? '' : process.env.WHISPER_MODEL_PATH?.trim() || '',
  transcribeModel: process.env.OPENAI_TRANSCRIBE_MODEL || 'gpt-4o-transcribe',
  transcribeLanguage: process.env.OPENAI_TRANSCRIBE_LANGUAGE || 'en',
  openaiTtsModel: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
  openaiTtsVoice: process.env.OPENAI_TTS_VOICE || 'marin',
  openaiTtsInstructions: process.env.OPENAI_TTS_INSTRUCTIONS || 'Speak in a natural, warm, distinctly feminine adult voice with relaxed confidence, clear conversational pacing, and subtle emotional expression. Avoid sounding theatrical, breathy, flirtatious, or exaggerated.',
  llmMode: process.env.LLM_MODE === 'live' ? 'live' : 'mock',
  defaultDataMode: (process.env.DEFAULT_DATA_MODE === 'live' || process.env.DEFAULT_DATA_MODE === 'mixed' ? process.env.DEFAULT_DATA_MODE : 'demo') as 'demo' | 'live' | 'mixed',
  demoLoginEnabled: process.env.DEMO_LOGIN_ENABLED !== 'false',
  demoCookieSecret: process.env.DEMO_COOKIE_SECRET?.trim() || '',
  adminToken: process.env.ADMIN_TOKEN?.trim() || '',
  dailyChallengeStartDate: process.env.DAILY_CHALLENGE_START_DATE || '2026-07-19',
  dailyChallengeTimeZone: process.env.DAILY_CHALLENGE_TIME_ZONE || 'America/Chicago'
};

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export function accountsEnabled() {
  return hasDatabase() && Boolean(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET);
}

export function hasTranscription() {
  return Boolean(env.openaiKey || env.localWhisperModel);
}

export function hasLiveAI() {
  return env.llmMode === 'live' && Boolean(env.openaiKey);
}
