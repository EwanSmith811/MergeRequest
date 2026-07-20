export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  openaiKey: process.env.OPENAI_API_KEY ?? '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-5-mini',
  transcribeModel: process.env.OPENAI_TRANSCRIBE_MODEL || 'gpt-4o-transcribe',
  transcribeLanguage: process.env.OPENAI_TRANSCRIBE_LANGUAGE || 'en',
  openaiTtsModel: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
  openaiTtsVoice: process.env.OPENAI_TTS_VOICE || 'marin',
  openaiTtsInstructions: process.env.OPENAI_TTS_INSTRUCTIONS || 'Speak in a natural, warm, distinctly feminine adult voice with relaxed confidence, clear conversational pacing, and subtle emotional expression. Avoid sounding theatrical, breathy, flirtatious, or exaggerated.',
  llmMode: process.env.LLM_MODE === 'live' ? 'live' : 'mock',
  defaultDataMode: (process.env.DEFAULT_DATA_MODE === 'live' || process.env.DEFAULT_DATA_MODE === 'mixed' ? process.env.DEFAULT_DATA_MODE : 'demo') as 'demo' | 'live' | 'mixed',
  demoLoginEnabled: process.env.DEMO_LOGIN_ENABLED !== 'false',
  demoCookieSecret: process.env.DEMO_COOKIE_SECRET || 'local-demo-cookie-secret-replace-before-production',
  adminToken: process.env.ADMIN_TOKEN || 'local-admin-token-replace-before-production',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  dailyChallengeStartDate: process.env.DAILY_CHALLENGE_START_DATE || '2026-07-19',
  dailyChallengeTimeZone: process.env.DAILY_CHALLENGE_TIME_ZONE || 'America/Chicago'
};

export function hasSupabase() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceKey);
}

export function hasLiveAI() {
  return env.llmMode === 'live' && Boolean(env.openaiKey);
}
