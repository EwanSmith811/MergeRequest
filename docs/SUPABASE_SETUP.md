# Archived Supabase setup

The current app uses [Neon setup and backup restoration](NEON_SETUP.md). The steps below describe the original deployment.

# Merge Request Supabase Setup

## Canonical name

The application is **Merge Request**. Aura is the score currency.

## Setup

1. Create a Supabase project.
2. Open the SQL Editor.
3. Run the migrations in order: `001_merge_request_schema.sql`, `002_daily_challenges_onboarding.sql`, `003_feed_swipes.sql`, `004_rich_profiles.sql`, `005_profile_voice.sql`, `006_training_scenarios.sql`, then `007_account_access.sql`. On an existing Merge Request database, run only the migrations you have not applied yet.
4. Copy the project URL, anon key, and service-role key into `.env.local`.
5. Run `npm run seed`.
6. Keep `LLM_MODE=mock` for a no-cost deterministic demo, or set it to `live` and add `OPENAI_API_KEY`.
7. Start the app with `npm run dev`.

The schema keeps seed and real identities in the same tables, enables RLS, discards Trainer microphone audio after transcription, enforces the Rizzler visibility threshold, stores rank-limited daily feed actions, rich profiles and optional voice answers, seven Daily challenges, ten permanent Train fixtures, generated scenes, and Realtime messages.

## Migration files

- [001_merge_request_schema.sql](../supabase/migrations/001_merge_request_schema.sql)
- [002_daily_challenges_onboarding.sql](../supabase/migrations/002_daily_challenges_onboarding.sql)
- [003_feed_swipes.sql](../supabase/migrations/003_feed_swipes.sql)
- [004_rich_profiles.sql](../supabase/migrations/004_rich_profiles.sql)
- [005_profile_voice.sql](../supabase/migrations/005_profile_voice.sql)
- [006_training_scenarios.sql](../supabase/migrations/006_training_scenarios.sql)
- [007_account_access.sql](../supabase/migrations/007_account_access.sql)

## Demo identities

The seed command creates at least 12 woman accounts, 12 man accounts, and seven daily challenges. They have no Supabase Auth users and can only be selected through the signed demo-login flow. All avatars are deterministic illustrations from DiceBear. No real-person photos are used.

## Runtime data mode

The `app_config` row controls browseable people:

- `demo`: seed people only
- `live`: real people only
- `mixed`: both

Use `/admin` with the `ADMIN_TOKEN` value from `.env.local` to change it without redeploying.

## Production checklist

- Replace `DEMO_COOKIE_SECRET` and `ADMIN_TOKEN` with long random values.
- Set `DEMO_LOGIN_ENABLED=false` when the persona picker must be unavailable.
- Keep the service-role key server-only.
- Configure the Supabase Auth redirect URL as `https://your-domain.example/auth/callback`.
- Do not enable Live or Mixed publicly before moderation and reporting are added.
