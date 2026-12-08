# Merge Request

Merge Request is a full-stack social-skills course, text and spoken AI Trainer, transparent Aura scoring system, and practice-gated dating feed. Aura is the score currency. It is not the app name.

The app runs immediately in deterministic mock mode. Add Neon and OpenAI environment values to activate persistence, real auth, live AI persona turns, AI scoring, and audio transcription fallback.

## Quick start

1. Use Node.js 24. Run `npm ci` and `npm run dev`.
2. Open `http://localhost:3000`. Lessons, typed practice, and demo profiles work without keys.

For persistent accounts, connect Vercel’s Neon integration with managed auth enabled. Follow the [database setup](docs/NEON_SETUP.md) to migrate a new database, restore an existing backup, or load demo fixtures. Set a private `DEMO_COOKIE_SECRET` for hosted practice and an `ADMIN_TOKEN` for administrative writes.

The local demo stores sessions in the running Node process. When a configured scenario database is unavailable, public practice offers a scripted, text-only session in the browser tab. Its score is temporary and does not update account progress.

For local voice practice without an API key, install FFmpeg and whisper.cpp, download an English GGML Whisper model, and set `WHISPER_MODEL_PATH` to its absolute path in `.env.local`. Set `WHISPER_CLI_PATH` if `whisper-cli` is outside your PATH. Restart the server and allow microphone access when prompted. This setup transcribes recordings on your computer. Hosted voice uses the server’s OpenAI key.

## Environment values

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server-only Neon Postgres connection string |
| `NEON_AUTH_BASE_URL` | Managed Neon Auth endpoint |
| `NEON_AUTH_COOKIE_SECRET` | Independent random session-signing secret of at least 32 characters |
| `OPENAI_API_KEY` | Server-only live Trainer and transcription key |
| `OPENAI_MODEL` | Structured persona and judge model, default `gpt-5-mini` |
| `OPENAI_TRANSCRIBE_MODEL` | Spoken-reply transcription model, default `gpt-4o-mini-transcribe` |
| `OPENAI_TTS_MODEL` | OpenAI speech model, default `gpt-4o-mini-tts` |
| `OPENAI_TTS_VOICE` | OpenAI speech voice, default `marin` |
| `OPENAI_TTS_INSTRUCTIONS` | Delivery direction applied to every generated lesson and Trainer voice |
| `LLM_MODE` | `mock` or `live` |
| `DEFAULT_DATA_MODE` | `demo`, `live`, or `mixed` |
| `DEMO_LOGIN_ENABLED` | Enables or disables the seed persona picker |
| `DEMO_COOKIE_SECRET` | Signs httpOnly seed and guest-session cookies |
| `ADMIN_TOKEN` | Protects runtime data-mode changes |

## Implemented product areas

- Six-module social course with readable teaching, spoken coaching, drills, and local progress
- Two-minute Trainer with typed replies and tap-to-record OpenAI transcription
- Seven curated daily challenges with objectives, persona briefs, opening lines, and automatic UTC rotation
- Ten permanent one-on-one Train scenarios plus an on-demand AI scenario generator
- OpenAI spoken replies using the `marin` voice, instruction-controlled delivery, cached audio, and automatic browser fallback
- Optional in-memory audio transcription route using OpenAI
- Structured OpenAI persona turns and transcript judge with deterministic no-key fallback
- Live 0 to 100 vibe meter and automatic leave-at-zero state
- Transcript-only Aura, Yap Ratio, Ick Count, Curiosity, Recovery, tips, and lowlight
- Rolling rating, six-tier ladder, Rizzler visibility gate, and progress screen
- Shareable story-style result card
- 12 illustrated woman demo accounts and 12 illustrated man demo accounts
- Signed seed-only persona login with woman-facing and man-facing feed paths
- Profile-aware demo DM practice where likes become matches and the user must earn a safe fake-number handoff
- Server-owned Demo, Live, and Mixed runtime modes with protected admin controls
- Mutual-seeking, visibility, mode, and self-exclusion feed filtering
- Real-account onboarding with the same complete profile editor used after signup
- Progress path requiring profile setup, two foundation lessons, and one scored daily challenge before the demo dating lab opens
- Profile editing and visibility opt-in
- Target-profile practice gate before an opener can be released
- Intro acceptance, match creation, and authorized messaging
- Neon Auth email and password accounts with email-code recovery
- SQL schema, constraints, RLS, participant-only message polling, migration, and idempotent seed command
- Public scoring rubric and 18+ gate before a first Trainer rep

## Important routes

- `/course`: social course with text and spoken teaching
- `/challenges`: current challenge and seven-day rotation
- `/start`: real-user onboarding and dating-lab unlock path
- `/onboarding`: first-time profile creation
- `/trainer`: standalone Trainer
- `/demo`: safe woman and man seed persona picker
- `/feed`: filtered dating feed
- `/intros`: gated openers
- `/matches`: messaging
- `/progress`: personal rating and skill progress
- `/profile`: profile and visibility controls
- `/rubric`: published transcript-only scoring rubric
- `/admin`: runtime data mode
- `/auth`: Neon account sign-in

## Verification

```text
npm run typecheck
npm run lint
npm test
npm run build
```

## Documentation

- [Neon database and account setup](docs/NEON_SETUP.md)
- [Implementation status and verification](docs/IMPLEMENTATION_STATUS.md)
- [Preserved source handoff](docs/MERGE_REQUEST_SOURCE_HANDOFF_SPEC.md)
- [Current-state comparison](docs/CURRENT_STATE_AND_IMPROVEMENT_PLAN.md)
- [MVP implementation plan](docs/MVP_IMPLEMENTATION_PLAN.md)
- [Design brief](DESIGN_BRIEF_MERGE_REQUEST.md)

The original static design prototype remains in `index.html`, `styles.css`, and `app.js` as a visual reference.
