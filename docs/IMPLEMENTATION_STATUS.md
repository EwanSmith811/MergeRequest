# Merge Request Implementation Status

## Status

The planned demo MVP is implemented as a Next.js 16 application. Merge Request is the app name. Aura is the score currency.

## Delivered

- Six course modules and twelve lessons
- Text teaching, spoken browser coaching, drills, local guest progress, and Supabase progress sync
- Typed and push-to-talk Trainer input
- MediaRecorder capture with OpenAI transcription and OpenAI/browser speech playback
- Optional OpenAI audio transcription fallback
- Structured live OpenAI persona and scoring adapters
- Deterministic no-key Trainer and scoring mode
- Transcript-only rubric, session scoring, tips, tiers, rolling ratings, and result images
- Automatic zero-vibe fail state
- Twenty-four illustrated seed profiles split across woman and man demo accounts
- Signed seed-only persona cookies and signed anonymous Trainer session cookies
- Demo, Live, and Mixed runtime modes
- Protected admin mode switching
- Mutual-seeking, visibility, mode, and self-exclusion feed filters
- Profile editing and Rizzler visibility enforcement
- Target-profile practice sessions that do not affect public rating
- Server-verified practice pass before opener release
- Intro acceptance, match creation, message authorization, polling fallback, and Supabase Realtime subscription
- Supabase magic-link auth and real-profile provisioning
- Versioned SQL migration, RLS, indexes, constraints, Storage bucket, Realtime publication, and idempotent seed script

## Verification completed

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm test`: 2 files and 5 tests passed
- `npm run build`: passed with 31 application routes
- Woman demo persona: passed, compatible feed contained men only
- Man demo persona: passed, compatible feed contained women only
- Guest Trainer create, turn, and score: passed
- Admin runtime mode change: passed
- Target practice, gated intro, recipient acceptance, match, and message delivery: passed

## Required user setup

1. Add the Neon connection, auth settings, and optional OpenAI key to `.env.local`.
2. Run `npm run db:migrate` following the [Neon setup](NEON_SETUP.md).
3. For a new installation, run `npm run seed`. For restoration, import the backup into empty tables first.
4. Change `LLM_MODE=live` only when `OPENAI_API_KEY` is present.
5. Run `npm run dev`.

## Runtime notes

- Mock mode requires no provider keys and is suitable for rehearsals.
- Without Supabase keys, server data uses an in-memory store and resets when the server restarts.
- Microphone recording requires browser permission and a secure origin outside localhost. Text mode always remains available.
- Production must replace the local demo-cookie secret and admin token.
- Set `DEMO_LOGIN_ENABLED=false` to disable all demo persona resolution.
