import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { demoProfiles, demoScenarios } from '../lib/demoData';

loadEnvConfig(process.cwd());

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) throw new Error('Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local');

const supabase = createClient(url, key, { auth: { persistSession: false } });

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function throwSeedError(stage: string, error: { message?: string; code?: string; details?: string; hint?: string }) {
  const context = [error.message, error.code && `code=${error.code}`, error.details, error.hint].filter(Boolean).join(' | ');
  throw new Error(`${stage}: ${context || 'Unknown Supabase error'}`);
}

async function seed() {
  for (const profile of demoProfiles) {
    const { error: userError } = await supabase.from('users').upsert({
      id: profile.id,
      auth_id: null,
      seed_slug: slug(profile.displayName),
      display_name: profile.displayName,
      gender: profile.gender,
      seeking: profile.seeking,
      rating: profile.rating,
      tier: profile.tier,
      is_seed: true
    }, { onConflict: 'id' });
    if (userError) throwSeedError(`Seeding user ${profile.displayName}`, userError);
    const { error: profileError } = await supabase.from('profiles').upsert({
      user_id: profile.id,
      bio: profile.bio,
      interests: profile.interests,
      photo_url: profile.photoUrl,
      photos: profile.photos,
      prompts: profile.prompts,
      age: profile.age,
      pronouns: profile.pronouns,
      location: profile.location,
      occupation: profile.occupation,
      education: profile.education,
      hometown: profile.hometown,
      height_cm: profile.heightCm,
      dating_intent: profile.datingIntent,
      relationship_style: profile.relationshipStyle,
      voice_prompt: profile.voicePrompt,
      voice_url: profile.voiceUrl || null,
      voice_duration_seconds: profile.voiceDurationSeconds,
      visibility_opt_in: profile.rating >= 1200,
      visible: profile.rating >= 1200,
      min_tier: 'Rizzler',
      age_verified_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (profileError) throwSeedError(`Seeding profile ${profile.displayName}`, profileError);
  }
  for (const scenario of demoScenarios) {
    const { error } = await supabase.from('scenarios').upsert({ id: scenario.id, slug: scenario.slug, title: scenario.title, persona: scenario.persona, setting: scenario.setting, summary: scenario.summary, objective: scenario.objective, persona_brief: scenario.personaBrief, opening_line: scenario.openingLine, coach_focus: scenario.coachFocus, difficulty: scenario.difficulty, daily_order: scenario.dailyOrder, scenario_kind: scenario.kind, is_daily: scenario.isDaily }, { onConflict: 'id' });
    if (error) throwSeedError(`Seeding scenario ${scenario.title}`, error);
  }
  const mode = process.env.DEFAULT_DATA_MODE === 'live' || process.env.DEFAULT_DATA_MODE === 'mixed' ? process.env.DEFAULT_DATA_MODE : 'demo';
  const { error: configError } = await supabase.from('app_config').upsert({ id: 1, data_mode: mode, demo_login_enabled: process.env.DEMO_LOGIN_ENABLED !== 'false' }, { onConflict: 'id' });
  if (configError) throwSeedError('Seeding app configuration', configError);
  const dailyCount = demoScenarios.filter((scenario) => scenario.kind === 'daily').length;
  const fixtureCount = demoScenarios.filter((scenario) => scenario.kind === 'fixture').length;
  process.stdout.write(`Seeded ${demoProfiles.length} gender-consistent illustrated profiles, ${dailyCount} daily challenges, and ${fixtureCount} permanent Train scenarios in ${mode} mode.\n`);
}

seed().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
