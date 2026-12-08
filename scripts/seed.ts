import { loadEnvConfig } from '@next/env';
import postgres from 'postgres';
import { demoProfiles, demoScenarios } from '../lib/demoData';

loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL before seeding.');
const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false });

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function seed() {
  await sql.begin(async tx => {
    for (const profile of demoProfiles) {
      await tx`insert into users ${tx({
        id: profile.id,
        auth_id: null,
        seed_slug: slug(profile.displayName),
        display_name: profile.displayName,
        gender: profile.gender,
        seeking: '{' + profile.seeking.join(',') + '}',
        rating: profile.rating,
        tier: profile.tier,
        is_seed: true
      })} on conflict (id) do nothing`;
      await tx`insert into profiles ${tx({
        user_id: profile.id,
        bio: profile.bio,
        interests: tx.json(profile.interests),
        photo_url: profile.photoUrl,
        photos: tx.json(profile.photos),
        prompts: tx.json(profile.prompts),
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
      })} on conflict (user_id) do nothing`;
    }
    for (const scenario of demoScenarios) {
      await tx`insert into scenarios ${tx({ id: scenario.id, slug: scenario.slug, title: scenario.title, persona: scenario.persona, setting: scenario.setting, summary: scenario.summary, objective: scenario.objective, persona_brief: scenario.personaBrief, opening_line: scenario.openingLine, coach_focus: tx.json(scenario.coachFocus), difficulty: scenario.difficulty, daily_order: scenario.dailyOrder, scenario_kind: scenario.kind, is_daily: scenario.isDaily })} on conflict (id) do nothing`;
    }
    const mode = process.env.DEFAULT_DATA_MODE === 'live' || process.env.DEFAULT_DATA_MODE === 'mixed' ? process.env.DEFAULT_DATA_MODE : 'demo';
    await tx`insert into app_config (id,data_mode) values (1,${mode}) on conflict do nothing`;
  });
}
seed().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(() => sql.end());
