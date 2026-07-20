# Merge Request MVP Source Handoff Spec

> Naming correction: The product and app are named **Merge Request**. **Aura** is the score currency only. The original pasted handoff is preserved below for traceability, including its former working codename.

## Preserved source

# AURA MVP — Build Handoff Spec

Working codename: **AURA** (rename freely). This document is the single source of truth for building the demo MVP. Hand it to a coding agent as-is.

## 0. Agent instructions (read first)

- Do not write comments in any code. Not in TS, not in SQL, not in config.
- Do not use em dashes anywhere in generated text, copy, or docs.
- Prefer server-side data access. Never trust the client for the data-mode flag or the demo-login gate.
- When a decision is ambiguous, pick the simplest option that keeps the demo working and leave a TODO line, not a comment, in a separate NOTES section.
- Free-tier only. If a step would require a paid service to function at all, stub it and flag it.

## 1. What this is

A two-part app. Both parts ship in this MVP.

**Part A — The Trainer (standalone, the main product).** A single-player social-skills game. The user does a push-to-talk voice conversation with an AI persona (an unimpressed woman at a party, played for comedy, not companionship) for about two minutes. A live "vibe meter" moves in real time based on how they talk. At the end they get a score, a tier, and a shareable result card. This works with zero other humans present. It is the reason people download and share.

**Part B — The Feed (secondary, rides on top of A).** The Trainer produces a ranked list of every user. That leaderboard, with real profiles attached and an opt-in visibility toggle, IS the dating feed. There is no separate marketplace to seed. Clearing a tier gate (default: Rizzler) flips the user visible. Before messaging anyone, a user runs one Trainer session briefed on that person's real profile; clearing it lets their opener through. The Trainer is load-bearing infrastructure for the Feed, not a separate mode.

The two halves are asymmetric on purpose. The Trainer has full standalone value. The Feed has none without the Trainer, so it is layered on top rather than built as an independent product.

## 2. Demo-specific requirements (the point of this handoff)

These three are the reason this doc exists. Build them deliberately.

1. **Seed (fake) accounts.** A set of fake women and fake men with bios, interests, photos, ratings, tiers, and visibility, so the app looks alive on day one and the Feed is never empty.
2. **Persona sign-in for demos.** A demo login screen that lets the operator sign in AS any seed account (man or woman) to walk through both sides of the product on stage. Signing in as a seed woman shows the man-facing feed; signing in as a seed man shows the woman-facing feed.
3. **A runtime data-mode flag in prod.** A single flag that controls whether the live app surfaces real user data, seed data, or both. Toggleable without a redeploy. This is what lets you demo with fake data and then flip to real users, or run "mixed" at launch so the Feed is not empty.

Section 6 specifies all three in detail. Read it carefully; it is the part most likely to be built wrong.

## 3. Stack and assumptions

- Next.js (App Router) on Vercel.
- Supabase for Postgres, Auth, Storage, and Realtime. Free tier.
- Tailwind for styling. Dark, minimal aesthetic.
- Browser Web Speech API for speech-to-text (client-side, no audio upload). MediaRecorder plus a Whisper API route as fallback where Web Speech is unsupported.
- OpenAI `gpt-4o-mini-tts` with the `marin` voice for generated speech, cached server-side, with browser `speechSynthesis` as the no-key or request-failure fallback.
- One LLM provider (Anthropic or OpenAI) for the persona replies and the transcript judge.
- Turn-based tap-to-talk, not full-duplex streaming. Tap once to record and again to transcribe/send; the partner reply is then generated and spoken automatically.

## 4. Non-negotiable guardrails (keep these even in the fun version)

These cost nothing and prevent the app from getting torched or banned. Build them in from the start.

- **Score the transcript, never the audio.** Accent, fluency, stutter, pace, and prosody never touch the rubric. This removes most disparate-impact risk.
- **Delete raw audio.** Transcribe, then discard. Never persist voice. This also sidesteps biometric/voiceprint privacy law.
- **No hard human-visibility gate that a black box controls continuously.** The tier gate is a clear, opt-in entry bar to the pool. It is not a continuous invisible ranking of human worth. Entry gate at a named tier is fine and funny. Continuous silent worth-ranking is the thing that gets dunked on.
- **Open to all genders.** Copy is "reps for people who want them," not "men are awkward." Gender and orientation are data fields, not hardcoded assumptions.
- **18+ only.** Add an age gate.
- **Publish the rubric.** Show sub-scores and tips. No mystery number rating a person.
- **Persona is a bit, not a girlfriend.** No romantic roleplay, hard session caps, varied scenarios. The comedy is in her reactions (checking her phone, "I'm gonna go find my friend"), never in affection. This keeps you out of AI-companion app-store classification.

## 5. Data model

All real and seed data live in the SAME tables. Seed rows are marked with `is_seed = true`. This keeps the code path identical whether a row is real or fake, which is what makes the demo realistic and the data-mode flag a pure filter.

```sql
create type gender_t as enum ('man', 'woman', 'nonbinary');
create type data_mode_t as enum ('demo', 'live', 'mixed');

create table users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique,
  display_name text not null,
  gender gender_t not null,
  seeking gender_t[] not null default '{}',
  rating int not null default 1000,
  tier text not null default 'NPC',
  is_seed boolean not null default false,
  created_at timestamptz not null default now()
);

create table profiles (
  user_id uuid primary key references users(id) on delete cascade,
  bio text not null default '',
  interests jsonb not null default '[]',
  photo_url text,
  visible boolean not null default false,
  min_tier text not null default 'Rizzler'
);

create table scenarios (
  id uuid primary key default gen_random_uuid(),
  persona text not null,
  setting text not null,
  difficulty int not null default 1,
  is_daily boolean not null default false
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  scenario_id uuid references scenarios(id),
  target_user_id uuid references users(id),
  transcript jsonb not null default '[]',
  scores jsonb not null default '{}',
  vibe_final int,
  created_at timestamptz not null default now()
);

create table intros (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid references users(id) on delete cascade,
  to_user_id uuid references users(id) on delete cascade,
  practice_session_id uuid references sessions(id),
  opener text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table matches (
  id uuid primary key default gen_random_uuid(),
  a_user_id uuid references users(id) on delete cascade,
  b_user_id uuid references users(id) on delete cascade,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  sender_id uuid references users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table app_config (
  id int primary key default 1,
  data_mode data_mode_t not null default 'demo',
  demo_login_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);

insert into app_config (id) values (1) on conflict do nothing;
```

Notes for the agent:
- `users.auth_id` is null for seed accounts (they have no real Supabase auth user). Real users have it set.
- `sessions.target_user_id` is null for solo Trainer runs and set for practice-before-message runs.
- `tier` is derived from `rating` on write. Keep the tier ladder in one shared TS constant (Section 7).

## 6. The three demo features (spec)

### 6.1 Data-mode flag

**State.** One row in `app_config.data_mode`, one of `demo | live | mixed`. Default comes from env `DEFAULT_DATA_MODE` on first insert. After that the DB row is authoritative so it can be flipped at runtime with no redeploy.

**Semantics.** Every query that surfaces browsable people (the Feed, the leaderboard, any profile lookup for matching) goes through one resolver that applies the mode:

- `demo`: only rows where `is_seed = true`.
- `live`: only rows where `is_seed = false`.
- `mixed`: no `is_seed` filter (both).

The Trainer itself is mode-agnostic. A real user always plays their own real Trainer session. The mode only governs which OTHER people are visible.

**Where it is read.** Server-side only. Add `lib/dataMode.ts`:

```ts
import { createServerClient } from './supabaseServer';

export type DataMode = 'demo' | 'live' | 'mixed';

let cache: { mode: DataMode; at: number } | null = null;

export async function getDataMode(): Promise<DataMode> {
  if (cache && Date.now() - cache.at < 5000) return cache.mode;
  const db = createServerClient();
  const { data } = await db.from('app_config').select('data_mode').eq('id', 1).single();
  const mode = (data?.data_mode ?? 'demo') as DataMode;
  cache = { mode, at: Date.now() };
  return mode;
}

export function applySeedFilter(query: any, mode: DataMode) {
  if (mode === 'demo') return query.eq('is_seed', true);
  if (mode === 'live') return query.eq('is_seed', false);
  return query;
}
```

Every feed/leaderboard query must call `applySeedFilter`. Do not scatter `is_seed` checks by hand anywhere else.

**How it is toggled.** A protected admin route `POST /api/admin/data-mode` that updates the row. Guard it with an `ADMIN_TOKEN` env value sent as a header. Also expose a tiny admin page `/admin` with three buttons (Demo, Live, Mixed) that hits that route. Invalidate the 5s cache on write.

### 6.2 Seed (fake) accounts

**Photos.** Do NOT use photos of real people. Use one of:
- AI-generated faces from a synthetic-face source, pre-generated into a set and uploaded to Supabase Storage, or
- Illustrated avatars (DiceBear or similar) if you want to sidestep the "is that a real person" question entirely.

Store the resulting public URL in `profiles.photo_url`. Put a NOTES line stating which approach was used and that no real-person photos are present.

**Counts.** Seed at least 12 women and 12 men. Give them a spread of ratings across the tier ladder so the leaderboard and feed look real, with a handful above the Rizzler gate (so `visible = true`) and several below (so the gate reads as meaningful).

**Content.** Each seed user gets a plausible bio, 3 to 6 interests as a JSON array, a gender, and a `seeking` array. Keep bios PG-13 and varied. Lean into the tech-scene flavor without being mean. Vary orientation across the set (mostly man-seeks-woman and woman-seeks-man for the core demo, plus a few others so the field-driven filter is clearly not hardcoded).

**Script.** Deliver `scripts/seed.ts` (runnable with `tsx`) that is idempotent: it upserts seed users by a stable natural key (for example a `seed:<slug>` in `display_name` or a dedicated seed slug column if you prefer), sets `is_seed = true`, creates matching `profiles`, and sets `visible` based on whether their rating clears `min_tier`. Running it twice must not create duplicates. Also seed 5 to 8 `scenarios` (party, coworker intro, first date, etc.) and mark one `is_daily = true`.

### 6.3 Persona sign-in for demos

**Goal.** The operator picks a seed account and the whole app behaves as that account: their feed, their gender filter, their tier.

**Route.** `/demo` lists seed accounts grouped by gender with name, tier, and photo. It is only reachable when `app_config.demo_login_enabled = true`. When disabled, return 404.

**Mechanism.** Seed accounts have no real auth session, so use a signed, httpOnly cookie holding the seed `user.id`. Add `lib/viewer.ts` with a single `getViewer()` that resolves the current actor in this order:
1. A valid Supabase auth session (real user), else
2. A valid demo cookie (seed user), else
3. null (logged out).

```ts
export type Viewer = {
  id: string;
  gender: 'man' | 'woman' | 'nonbinary';
  seeking: string[];
  tier: string;
  isSeed: boolean;
};

export async function getViewer(): Promise<Viewer | null> {
  const real = await getRealSessionUser();
  if (real) return real;
  const demoId = readSignedDemoCookie();
  if (demoId) return await loadSeedViewerStrict(demoId);
  return null;
}
```

**Hard safety rules for the demo login. Enforce all of them.**
- `loadSeedViewerStrict` must load ONLY rows where `is_seed = true`. It must refuse to resolve a real user id. This prevents the demo login from ever impersonating a real person.
- The `/demo` route and the cookie-issuing endpoint must both re-check `demo_login_enabled` server-side on every request.
- The demo cookie must be signed with `DEMO_COOKIE_SECRET` and httpOnly. A raw user id in a plain cookie is not acceptable.
- In real production you flip `demo_login_enabled` to false. When false, the only way in is real auth.

**Feed filter for the viewer.** The feed the viewer sees is: profiles where `visible = true`, the profile owner's gender is in the viewer's `seeking`, AND the profile owner is seeking the viewer's gender, ordered by rating desc, passed through `applySeedFilter(query, mode)`. So a seed woman signed in via `/demo` sees visible men who are seeking women, filtered by the current data mode. This satisfies "sign in as a woman, see man accounts" through data fields, not hardcoded gender logic.

## 7. Trainer mechanics (build these for real)

**Loop.** Hold-to-talk captures speech to text client-side. On release, POST the running transcript plus the scenario system prompt to `/api/turn`. The LLM returns the persona's next line plus a `vibeDelta` int. Play the line via `speechSynthesis` (or TTS if enabled). Update the on-screen vibe meter by `vibeDelta`. Repeat for about two minutes or until vibe hits zero.

**Vibe meter.** Starts at 50 out of 100. Rises on curiosity (asking about her), listening (callbacks to what she said), and balanced turn-taking. Falls on monologuing, info-dumping about side projects, and low-effort replies. At zero she leaves: "Emma has left the chat." This fail state is the meme, so make the exit visible and clippable.

**Persona reply prompt.** The `/api/turn` system prompt establishes: she is a specific unimpressed-but-fair woman at a [setting], she reacts in-character, she is never romantic, she pulls out her phone or looks for her friend when bored, she keeps replies short, and she returns strict JSON `{ "line": string, "vibeDelta": int, "leaving": boolean }`. Temperature moderate for the line. For practice-before-message runs, inject the target user's real bio and interests into her briefing so the rep is about that actual person.

**Scoring.** At session end, POST the full transcript to `/api/score`. The judge runs at temperature 0 and returns strict JSON with sub-scores plus tips. Compute the deterministic pieces (talk-time ratio, question count) in code and blend them in so scores feel earned and cost less. Rubric is transcript-only.

Score dimensions (funny and legible):
- **Aura** (overall)
- **Yap Ratio** (did you monologue)
- **Ick Count** (each visible negative reaction)
- **Curiosity** (did you ask about her)
- **Recovery** (did you save it after fumbling)

Judge JSON shape:

```json
{
  "aura": 0,
  "yapRatio": 0.0,
  "ickCount": 0,
  "curiosity": 0,
  "recovery": 0,
  "tier": "Mid",
  "lowlight": { "at": "0:34", "quote": "" },
  "tips": ["", "", ""]
}
```

**Tier ladder.** One shared constant `lib/tiers.ts`:

```ts
export const TIERS = [
  { name: 'NPC', min: 0 },
  { name: 'Certified Yapper', min: 800 },
  { name: 'Mid', min: 1000 },
  { name: 'Rizzler', min: 1200 },
  { name: 'Sigma', min: 1400 },
  { name: 'Certified Aura Farmer', min: 1600 },
];

export const VISIBILITY_GATE = 'Rizzler';
```

Rating updates as a rolling average of the last ~10 sessions, never a single round, so one bad run does not tank a user.

**Result card (the growth engine).** After scoring, render a shareable card: overall Aura, tier badge, Ick Count, and the quoted lowlight (for example `Peak cringe (0:34): "so anyways I use Arch btw"`). One-tap share, pre-sized for a story. Use an OG-image route or a canvas render. This is the thing that spreads, so give it real polish. Currency framing is Aura with +/- deltas (+1200 aura, -400 aura).

## 8. Feed and intro mechanics

- **Feed** = `/api/feed`: the viewer-filtered, mode-filtered, visibility-gated leaderboard from Section 6.3.
- **Visibility toggle**: a user opts in, and they only become `visible = true` once their rating clears `VISIBILITY_GATE`. Thin feed reads as exclusive, not dead ("41 people cleared the vibe check this week").
- **Practice-before-message**: to open a conversation, the user runs one Trainer session with `target_user_id` set and the target's profile injected into the persona briefing. Clearing it creates an `intros` row and lets the opener through, optionally surfacing their Aura to the recipient as a warm signal. Bombing it blocks the send. This is the demo's wow moment because it visibly fuses both halves.
- **Messaging**: barebones. `matches` plus `messages` over Supabase Realtime. Build last. The story you are selling is the gated intro, not a full chat app.

## 9. Env vars

```
DEFAULT_DATA_MODE=demo
ADMIN_TOKEN=
DEMO_COOKIE_SECRET=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
LLM_API_KEY=
TTS_ENABLED=false
TTS_API_KEY=
```

## 10. Build order (as tickets)

1. Project setup: Next.js, Tailwind, Supabase client (browser + server), dark theme shell.
2. Apply the SQL schema. Add `lib/tiers.ts`, `lib/dataMode.ts`, `lib/viewer.ts`, `lib/supabaseServer.ts`.
3. Trainer loop: push-to-talk capture, `/api/turn`, live vibe meter, browser TTS, session-end.
4. Scoring: `/api/score`, deterministic blend, rating rolling-average update, tier derivation.
5. Result card + one-tap share. Polish this.
6. `scripts/seed.ts` for seed users, profiles, scenarios. Idempotent. Photos via synthetic/illustrated avatars.
7. Data-mode flag: `app_config` read/write, `applySeedFilter` wired into all people-surfacing queries, `/admin` page + `/api/admin/data-mode` guarded by `ADMIN_TOKEN`.
8. Demo login: `/demo` page, signed cookie, `getViewer()`, all hard safety rules from 6.3.
9. Feed: `/api/feed`, viewer + mode + visibility filtering, profile cards.
10. Practice-before-message intro gate: target-aware Trainer run, `intros`, opener release.
11. Messaging over Realtime. Barebones.
12. Guardrail pass: age gate, raw-audio deletion, published-rubric view, copy audit for "reps for people who want them."

## 11. Out of scope for the demo

- Anti-gaming systems (script detection, score decay, randomized scenario rotation beyond the seeded set). Note them, do not build them.
- Real payment, moderation queues, reporting flows.
- Full-duplex streaming audio.
- Recap video export of a session (nice-to-have for virality, build only if time remains after the result card is polished).

## 12. NOTES (agent fills in)

Use this section for TODOs and any decisions made under ambiguity. Do not put these as comments in code.
