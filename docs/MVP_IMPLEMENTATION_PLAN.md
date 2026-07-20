# Merge Request MVP Implementation Plan

## Naming rule

The product and app are named **Merge Request**. **Aura** is the in-product score currency. Do not refer to the product as AURA, Aura App, or the Aura app in code, routes, metadata, UI copy, documentation, deployment names, or test descriptions.

## Goal

Turn the current static design prototype into a demo-ready Merge Request MVP that ships both product halves:

1. A standalone push-to-talk Trainer with a live persona, transcript-only scoring, rating, tier, and shareable result.
2. A profile feed built from the ranked user pool, with seed identities, runtime data modes, safe demo persona sign-in, visibility eligibility, a practice-before-message gate, and minimal messaging.

The MVP is complete only when the stage walkthrough works from real routes and server-owned data. Screen mockups alone do not satisfy a ticket.

## Implementation rules

- Do not add comments to TypeScript, SQL, configuration, or other code.
- Do not use em dash characters in generated product copy or new documentation.
- Keep server-only decisions on the server: viewer identity, demo enablement, data mode, feed filtering, target briefing, vibe-delta validation, scoring, rating, tier, and intro pass state.
- Never persist raw audio.
- Score transcript text only. Do not send accent, pace, fluency, stutter, prosody, or audio metadata to the judge.
- Keep a no-cost deterministic mock mode for any integration that may require billing.
- Place ambiguous decisions in the NOTES section of documentation, not in code comments.
- Use illustrated seed avatars generated for the project. Do not use real-person photos.

## Proposed repository structure

```text
app/
  api/
    admin/data-mode/route.ts
    demo/login/route.ts
    demo/logout/route.ts
    feed/route.ts
    intros/route.ts
    matches/[matchId]/messages/route.ts
    score/route.ts
    sessions/route.ts
    transcribe/route.ts
    turn/route.ts
    visibility/route.ts
  admin/page.tsx
  demo/page.tsx
  feed/page.tsx
  intros/page.tsx
  messages/[matchId]/page.tsx
  practice/[targetUserId]/page.tsx
  profile/page.tsx
  progress/page.tsx
  results/[sessionId]/page.tsx
  rubric/page.tsx
  trainer/[sessionId]/page.tsx
  trainer/page.tsx
  layout.tsx
  page.tsx
components/
  feed/
  messaging/
  results/
  trainer/
  ui/
lib/
  ai/
  dataMode.ts
  env.ts
  persona.ts
  resultCard.ts
  scoring.ts
  supabaseBrowser.ts
  supabaseServer.ts
  tiers.ts
  validation.ts
  viewer.ts
scripts/
  seed.ts
supabase/
  migrations/
tests/
  e2e/
  integration/
  unit/
prototype/
docs/
```

The `prototype` directory is a temporary reference snapshot of the current `index.html`, `styles.css`, and `app.js`. Remove it only after every intended screen has a real route or an explicit out-of-scope decision.

## Architecture boundaries

### Browser responsibilities

- Request microphone permission only after age confirmation and a user gesture.
- Capture Web Speech transcripts and display interim text.
- Hold fallback audio in memory only until the transcription response finishes.
- Play persona lines with `speechSynthesis` by default.
- Render meter animation, timer, loading, errors, and share UI.
- Never decide viewer identity, target eligibility, data mode, score, rating, tier, visibility eligibility, or practice pass status.

### Server responsibilities

- Create and load sessions for the resolved viewer.
- Construct prompts from the stored scenario and optional authorized target profile.
- Validate and clamp AI output.
- Persist accepted text turns and structured scores.
- Compute deterministic metrics, final Aura, rolling rating, and tier.
- Resolve demo and real viewers.
- Apply runtime data mode and mutual-seeking rules.
- Authorize intros, matches, and messages.
- Keep admin, demo-cookie, service-role, LLM, and TTS secrets server-only.

### Database responsibilities

- Enforce referential integrity, allowed statuses, bounds, uniqueness, and RLS.
- Store real and seed identities in the same tables with `is_seed` and a stable seed key.
- Store transcripts as text turn objects and scores as versioned structured JSON.
- Keep the single runtime config row authoritative after initial bootstrap.

## API contract summary

| Endpoint | Viewer requirement | Contract |
| --- | --- | --- |
| `POST /api/sessions` | Age-confirmed viewer or signed anonymous first-run flow | Creates a solo or target-aware session from a server-loaded scenario. Rejects unauthorized targets. |
| `POST /api/turn` | Session owner | Accepts the session id and new user transcript turn. Returns validated `{ line, vibeDelta, leaving }` and persists both text turns. |
| `POST /api/transcribe` | Session owner | Accepts a bounded in-memory audio blob from spoken mode. Returns text and retains no audio. |
| `POST /api/score` | Session owner | Finalizes an ended session once, computes metrics, validates judge output, persists scores, and updates rating only for eligible solo sessions. |
| `GET /api/feed` | Viewer | Returns visible, mutually compatible, mode-filtered profiles ordered by rating, excluding the viewer. |
| `POST /api/visibility` | Real or seed viewer | Stores opt-in intent and computes effective visibility from rating eligibility. |
| `POST /api/demo/login` | Logged out, demo enabled | Accepts a seed user id, rechecks enablement, verifies `is_seed`, and sets a signed cookie. |
| `POST /api/demo/logout` | Demo viewer | Clears the demo cookie. |
| `POST /api/admin/data-mode` | Valid admin token | Validates mode, updates the config row, stamps the update, and invalidates the cache. |
| `POST /api/intros` | Viewer with a passing target session | Creates one gated opener from the authorized session and target. The client cannot submit its own pass result. |
| `POST /api/intros/[introId]/accept` | Intro recipient | Accepts an intro and creates or activates one match for the pair. |
| `GET/POST /api/matches/[matchId]/messages` | Match participant | Lists or sends bounded text messages. Realtime is used only to update an already authorized thread. |

Every mutation returns stable error codes in addition to safe user-facing text. Validate bodies and responses with shared schemas.

## Scoring contract

Use one 0 to 2000 Aura scale across session results, ratings, and tier thresholds.

### Deterministic inputs

- User word share of total transcript words.
- Longest user turn share.
- User question count and question-turn ratio.
- Turn count and alternating-turn balance.
- Session completion or leave-at-zero state.

### Judge inputs

- Transcript text with speaker roles and relative timestamps.
- Scenario setting and rubric.
- No audio, speech confidence, browser recognition confidence, or derived voice traits.

### Judge outputs

- Semantic curiosity from 0 to 100.
- Recovery from 0 to 100.
- Visible ick event count from 0 to 10.
- One transcript-backed lowlight with a valid turn timestamp.
- Exactly three short actionable tips.

The server derives the displayed Yap Ratio from code. The server blends deterministic and judge fields into final Aura, validates the lowlight against the transcript, clamps all numbers, derives the tier, and records `scoreVersion`. The first scoring ticket must add fixed transcript fixtures for excellent, balanced, monologue-heavy, low-effort, recovery, and empty-session cases before the blend is finalized.

The public rating is the rounded mean of the latest 10 completed solo-session Aura values. A target-aware practice session never changes rating. Until a first eligible score exists, rating remains 1000. Tier is always derived from rating using `lib/tiers.ts`.

For the initial demo, a practice session passes when it completes without the persona leaving and earns at least 1000 Aura, the Mid threshold. Keep this value in a named shared constant.

## Ticket plan

### Phase 0: Preserve and scaffold

#### MR-001: Preserve the prototype and initialize the application

Work:

- Move a snapshot of the existing static files into `prototype` without changing their visual behavior.
- Scaffold Next.js App Router, TypeScript strict mode, Tailwind, linting, formatting, and package scripts.
- Add `dev`, `build`, `lint`, `typecheck`, `test`, and `test:e2e` commands.
- Add an environment template with no real secrets.

Acceptance:

- The prototype can still be opened as a visual reference.
- The new root app starts and builds.
- Type checking and linting pass from a clean install.
- No secret is committed.

Dependencies: none.

#### MR-002: Migrate design tokens and UI primitives

Work:

- Map the existing background, panel, text, muted, accent, success, warning, danger, radius, shadow, typography, and motion tokens.
- Build Button, Chip, TierBadge, AuraDelta, ScoreBar, ProfileCard, VibeMeter, PushToTalk, and ResultCard components.
- Add component states for idle, listening, thinking, speaking, success, warning, error, disabled, and loading where relevant.
- Add reduced-motion, focus, zoom, and touch-target support.

Acceptance:

- Components visually match the current prototype at phone width.
- Keyboard and screen-reader labels exist.
- Color is never the only signal.
- The component gallery contains all six tiers and all three result-card variants.

Dependencies: MR-001.

#### MR-003: Add environment validation and CI gates

Work:

- Validate public and server-only environment values at startup.
- Add CI for install, type check, lint, unit tests, and production build.
- Add mock defaults for local development without paid provider keys.

Acceptance:

- A missing required production secret fails with a precise server startup error.
- Server secrets cannot be imported into client components.
- CI runs on every change and passes on the initial scaffold.

Dependencies: MR-001.

### Phase 1: Data and server foundation

#### MR-010: Add schema migrations

Work:

- Implement the handoff tables and enum types in versioned migrations.
- Add `users.seed_slug`, session status, score version, visibility intent, update timestamps, constraints, and indexes described in the gap plan.
- Bootstrap the single `app_config` row from `DEFAULT_DATA_MODE` through a controlled setup step.
- Add a private Storage bucket or public read-only bucket for project-generated avatars as appropriate.

Acceptance:

- Migrations apply from an empty Supabase project in order.
- Reapplying setup does not create duplicate config rows.
- Invalid ratings, vibes, statuses, self-matches, and empty messages are rejected.
- No database field or bucket exists for raw audio.

Dependencies: MR-001.

#### MR-011: Add RLS and server clients

Work:

- Add RLS policies for users, profiles, sessions, intros, matches, and messages.
- Deny browser access to admin config, seed identity mutation, ratings, tiers, and score finalization.
- Separate cookie-aware user clients from service-role server operations.
- Generate database types.

Acceptance:

- Anonymous and signed-in policy tests prove allowed and denied operations.
- One user cannot read private sessions or messages belonging to another.
- No browser bundle contains the service-role key.

Dependencies: MR-010.

#### MR-012: Add tier, viewer, and data-mode modules

Work:

- Add the exact six-tier ladder and Rizzler visibility gate.
- Implement `getViewer()` with real-auth precedence and strict demo fallback.
- Implement authoritative data-mode reads, five-second caching, explicit invalidation, and centralized people filtering.
- Add typed helpers instead of scattering `is_seed` checks.

Acceptance:

- Unit tests cover every tier boundary.
- Viewer tests cover real only, demo only, both present, disabled demo, invalid signature, expired cookie, real-user id in demo cookie, and missing viewer.
- Data-mode tests cover demo, live, mixed, missing config fallback, and cache invalidation.

Dependencies: MR-010, MR-011.

### Phase 2: Standalone Trainer vertical slice

#### MR-020: Build first-run and age gate

Work:

- Migrate the onboarding visual.
- Make 18+ confirmation unchecked by default.
- Store a signed age-confirmation state appropriate to the anonymous first-run flow.
- Run browser capability checks and offer typed input when speech is unavailable.

Acceptance:

- No microphone request occurs before confirmation and a user gesture.
- Under-18 or unconfirmed users cannot create a session.
- No-login first session remains possible.

Dependencies: MR-002, MR-012.

#### MR-021: Create scenarios and session lifecycle

Work:

- Add scenario selection and daily scenario loading.
- Create solo sessions with status, start time, server-loaded prompt inputs, vibe 50, and a two-minute cap.
- Allow a signed anonymous first-run session to be claimed after real account creation without trusting a client user id.

Acceptance:

- A session cannot be created for a missing or unauthorized scenario.
- A completed, expired, or failed session cannot accept new turns.
- Refresh restores the persisted transcript and current state without audio.

Dependencies: MR-010, MR-020.

#### MR-022: Implement push-to-talk and transcription

Work:

- Implement hold, release, cancel, interim caption, permission, and retry behavior.
- Use Web Speech as the primary transcript source.
- Add bounded MediaRecorder capture and `/api/transcribe` adapter.
- Add typed text input as the reliable no-audio fallback.

Acceptance:

- Overlapping recordings and duplicate releases are ignored.
- Fallback audio is processed in memory and discarded on success, error, or timeout.
- The route rejects oversized, unsupported, or unauthenticated uploads.
- A no-provider local demo can complete using typed or mock transcript input.

Dependencies: MR-021.

#### MR-023: Implement persona turns and vibe state

Work:

- Add a provider interface with deterministic mock and one live LLM adapter.
- Build the system prompt from server-stored scenario data.
- Require strict `{ line, vibeDelta, leaving }` output and validate it.
- Persist user and persona text turns, clamp vibe from 0 to 100, and make zero terminal.
- Play returned lines with browser speech synthesis.

Acceptance:

- The client cannot submit its own scenario prompt, vibe delta, leaving flag, or target brief.
- Invalid provider output retries once, then uses a safe deterministic fallback.
- Persona lines are short, non-romantic, and PG-13 in fixed safety fixtures.
- The fail route appears automatically when the meter reaches zero.
- A turn timeout produces a recoverable UI state and does not duplicate transcript turns.

Dependencies: MR-021, MR-022.

#### MR-024: Implement transcript scoring, rating, and tiers

Work:

- Add deterministic metric functions and fixed transcript fixtures.
- Add a temperature-zero judge through the provider interface.
- Validate, blend, clamp, and persist the score exactly once.
- Update rating from the latest 10 eligible solo sessions and derive tier in the same transaction.
- Add the public rubric page.

Acceptance:

- Repeated finalization returns the stored result and does not update rating twice.
- Practice sessions never affect rating.
- Audio and speech metadata are absent from judge inputs.
- Fixture outputs stay within bounds and produce the expected relative ordering.
- Score UI always includes every dimension and three tips.

Dependencies: MR-023, MR-012.

#### MR-025: Bind and export the result card

Work:

- Bind the existing result-card design to normalized stored results.
- Render a fixed story-size image through an OG image route or proven client canvas path.
- Use native sharing when available, then fall back to saving the generated image or copying a result link.
- Preserve proud, mid, and brutal visual treatment based on score band without changing stored results.

Acceptance:

- The generated card includes Merge Request branding, Aura, tier, Ick Count, and a transcript-backed lowlight.
- Export is visually stable at story dimensions and on high-density screens.
- No private transcript content beyond the selected lowlight is embedded.
- Share cancellation and unsupported browser behavior are handled cleanly.

Dependencies: MR-002, MR-024.

### Phase 3: Demo data, operator controls, and identity

#### MR-030: Build idempotent seed data

Work:

- Add at least 12 women and 12 men with stable slugs, varied ratings, tiers, bios, 3 to 6 interests, seeking arrays, and visibility intent.
- Include several nonbinary or non-default seeking examples if the schema and demo copy support them, without reducing the required woman and man counts.
- Generate deterministic illustrated avatars locally and upload them to Supabase Storage.
- Add 5 to 8 scenarios and exactly one daily scenario.
- Document that no real-person photos are present.

Acceptance:

- Running the seed command twice creates no duplicates.
- Profile and scenario updates converge to the scripted values.
- The data contains visible and gated examples across the tier ladder.
- Every seed user has `is_seed = true`, a stable slug, a profile, and no auth id.

Dependencies: MR-010.

#### MR-031: Build protected data-mode controls

Work:

- Implement the admin API and `/admin` controls for Demo, Live, and Mixed.
- Accept the operator token at action time without embedding or persisting it in the client.
- Invalidate data-mode cache after a successful write.
- Add safe status display and failure feedback.

Acceptance:

- Invalid or missing tokens cannot read or change protected config.
- A valid change affects a new feed request within five seconds without redeploy.
- The client cannot override mode through query parameters, headers, cookies, or request bodies.

Dependencies: MR-012.

#### MR-032: Build demo persona sign-in

Work:

- Render `/demo` from server-loaded seed accounts grouped for quick operator selection.
- Recheck enablement on page load, login mutation, and viewer resolution.
- Sign the demo cookie and add logout.
- Clear or reject demo identity when the feature is disabled.

Acceptance:

- Disabled mode returns 404 from `/demo` and refuses login.
- A valid seed selection changes the whole app viewer.
- A real user id cannot be loaded through any demo-cookie path.
- A real auth session wins if a demo cookie is also present.
- Cookie flags and expiry are verified in an integration test.

Dependencies: MR-012, MR-030.

### Phase 4: Feed and practice-before-message

#### MR-040: Build feed queries

Work:

- Create one server query layer for browsable people.
- Apply data mode, effective visibility, viewer seeking, reciprocal seeking, self exclusion, safe field projection, and rating order.
- Migrate the feed screen from hardcoded data.
- Add gated, empty, and exclusive-count states.

Acceptance:

- A seed woman seeking men sees only visible compatible men who seek women in Demo mode.
- A seed man seeking women gets the reciprocal result through fields, not a hardcoded branch.
- Live mode contains no seed rows, Demo mode contains only seed rows, and Mixed may contain both.
- Private auth ids, internal seed keys, and hidden profiles are not returned.
- Matrix tests cover gender, seeking arrays, visibility, data mode, and self exclusion.

Dependencies: MR-012, MR-030, MR-032.

#### MR-041: Build profile and visibility intent

Work:

- Migrate the profile screen and allow safe bio, interests, avatar, gender, and seeking updates.
- Store visibility opt-in separately from eligibility.
- Compute effective visibility from opt-in plus the Rizzler rating threshold.
- Explain the gate and preserve opt-in intent when rating is below threshold.

Acceptance:

- A below-gate user cannot become browseable by calling the API directly.
- An eligible opted-in user appears in compatible mode-filtered queries.
- Turning opt-in off removes the profile immediately.
- Seed demo changes cannot mutate real profiles.

Dependencies: MR-040.

#### MR-042: Build target-aware practice sessions

Work:

- Start practice only for a target the viewer is authorized to browse.
- Load and bound the target bio and interests on the server.
- Mark target profile content as untrusted context inside the persona prompt.
- Prevent target-aware sessions from changing public rating.
- Show both pass and fail outcomes.

Acceptance:

- Changing `targetUserId` in a client request cannot expose a hidden or incompatible profile.
- Prompt-injection text inside a profile cannot replace persona or safety instructions in fixed tests.
- The session stores its target and score but never updates rating.
- Pass is computed on the server from the finalized session.

Dependencies: MR-023, MR-024, MR-040.

#### MR-043: Release gated intros

Work:

- Accept an opener only from a passing, finalized, viewer-owned practice session for the same target.
- Create an intro with a uniqueness strategy that prevents accidental duplicates.
- Show sent, received, accepted, and blocked states.
- Allow the recipient to accept and create one active match.

Acceptance:

- A failed, incomplete, reused-for-another-target, or other-user session cannot release an opener.
- Repeated requests are idempotent.
- Seed actors cannot send intros to real users.
- Acceptance creates at most one active match for the pair.

Dependencies: MR-042.

### Phase 5: Minimal messaging and hardening

#### MR-050: Build minimal messaging

Work:

- Migrate the message screen.
- Add authorized history, bounded sends, stable ordering, optimistic pending state, and Realtime subscription.
- Subscribe only after the server confirms match membership.

Acceptance:

- Only match members can read, insert, or subscribe to messages.
- Duplicate sends are avoided or visibly reconciled.
- Reconnect restores canonical server ordering.
- Seed viewers cannot enter a real-user match.

Dependencies: MR-043, MR-011.

#### MR-051: Complete guardrail and copy pass

Work:

- Audit all copy for inclusive framing, PG-13 tone, and persona boundaries.
- Audit product naming and allow Aura only as score currency.
- Verify transcript-only scoring, audio disposal, 18+ gating, rubric visibility, and session caps.
- Add privacy, demo-data, and synthetic-avatar notices appropriate to the demo.

Acceptance:

- A repository search finds no incorrect product naming outside the explicitly preserved source document.
- No raw audio persistence path exists.
- Rubric and transcript-only explanation are reachable from onboarding and results.
- Persona safety fixtures pass.

Dependencies: MR-020 through MR-050.

#### MR-052: End-to-end demo and failure testing

Work:

- Add Playwright coverage for the complete operator walkthrough.
- Test denied microphone, unsupported speech, LLM timeout, malformed LLM JSON, transcription failure, zero-vibe exit, scoring retry, empty feed, disabled demo login, invalid admin token, and Realtime reconnect.
- Test phone widths, keyboard use, reduced motion, and basic accessibility rules.

Acceptance:

- The happy-path walkthrough passes against deterministic providers.
- Security-sensitive matrix tests pass against Supabase policies and server routes.
- A provider outage still permits a deterministic stage demo and shows honest UI state.
- Production build, type check, lint, unit, integration, and end-to-end suites pass.

Dependencies: all functional tickets.

#### MR-053: Deployment and runbook

Work:

- Configure Vercel and Supabase projects using validated environment values.
- Apply migrations and seed data through repeatable commands.
- Write operator steps for data mode, demo login, scenario selection, provider mode, and rollback.
- Add a pre-demo smoke command and a production-disable checklist.

Acceptance:

- A clean environment can be deployed from documentation.
- The stage operator can switch modes without redeploying.
- The demo can run with deterministic providers if paid or network providers fail.
- Flipping `demo_login_enabled` off immediately blocks page, login, and existing demo-cookie resolution.
- Live or Mixed mode is not enabled for a public audience until the owner explicitly accepts the moderation gap.

Dependencies: MR-052.

## Required test matrix

### Viewer and demo identity

| Real auth | Demo cookie | Demo enabled | Cookie target | Expected viewer |
| --- | --- | --- | --- | --- |
| none | none | either | none | logged out |
| valid | none | either | none | real user |
| none | valid | true | seed | seed user |
| valid | valid | true | seed | real user |
| none | valid | false | seed | logged out |
| none | valid | true | real | logged out and cookie rejected |
| none | tampered | true | seed | logged out and cookie rejected |

### Data mode

| Mode | Seed rows | Real rows |
| --- | --- | --- |
| Demo | included | excluded |
| Live | excluded | included |
| Mixed | included | included |

Run this matrix against feed, direct browseable-profile lookup, and practice target lookup. A passing feed test alone is insufficient.

### Feed eligibility

A person is returned only if all conditions are true:

- The person passes the current data-mode filter.
- Effective profile visibility is true.
- The person's gender is in the viewer's seeking list.
- The viewer's gender is in the person's seeking list.
- The person is not the viewer.
- The viewer is allowed to browse the feed.

Test each condition independently, then test representative combinations.

## Demo walkthrough acceptance script

1. Open `/admin`, authenticate as operator, select Demo, and confirm the next browse request uses only seed rows.
2. Open `/demo`, sign in as a seed woman, and show a compatible visible feed of men without any hardcoded gender switch.
3. Log out, sign in as a seed man, and show the reciprocal feed.
4. Start a solo Trainer session, tap to record, tap to send, receive a persona line, hear generated speech, and watch vibe change.
5. Run the zero-vibe branch and show the automatic Emma has left the chat state.
6. Run a successful session, score it, explain every sub-score, show the rating and tier update, and share the generated result card.
7. Opt into visibility at or above Rizzler and show the profile entering the appropriate feed.
8. Select a target, run the profile-briefed practice session, pass it, and send an opener.
9. Switch to the recipient seed identity, accept the intro, and exchange one Realtime message.
10. Return to `/admin`, switch to Mixed, and show seed plus real data behavior if real fixtures exist.
11. Disable demo login and verify `/demo`, login POST, and an existing demo cookie all stop resolving.

## MVP definition of done

### Product

- A new 18+ user can start a Trainer session without an upfront login.
- Voice or typed transcript turns drive real persona responses and meter changes.
- Sessions terminate by time, user action, or zero vibe.
- Results are persisted, explainable, tiered, and shareable.
- Seed identities make the app look populated without real-person photos.
- Demo, Live, and Mixed modes behave consistently without redeploy.
- Demo persona sign-in safely supports both sides of the feed.
- Feed results use visibility and reciprocal preference data.
- A target-aware passing session gates an opener.
- Accepted intros support minimal authorized messaging.

### Security and privacy

- All sensitive decisions are server-owned and tested.
- Demo cookies cannot resolve real identities.
- Seed actors cannot mutate or contact real users.
- Service-role, admin, cookie, and provider secrets remain server-only.
- Raw audio is never persisted and transcripts are not written to logs.
- RLS prevents cross-user access.

### Quality

- Type check, lint, build, unit, integration, and end-to-end checks pass.
- Critical failure states have usable recovery paths.
- Mobile, keyboard, reduced-motion, and basic screen-reader checks pass.
- Existing visual quality is preserved on the hero Trainer, fail, result, and score screens.
- Product naming is Merge Request everywhere except the preserved historical source.

### Operations

- Setup, migrate, seed, deploy, smoke-test, mode-switch, and demo-disable instructions are documented.
- The full walkthrough works with deterministic providers.
- Provider failures do not strand the stage demo.
- The owner understands that a public Live or Mixed launch requires moderation and reporting work beyond this demo scope.

## Explicitly deferred

- Full-duplex streaming voice.
- Persistent raw audio or replay audio.
- Recap video export.
- Payments.
- Advanced anti-gaming and score decay.
- Large-scale moderation queues and automated enforcement.
- Rich chat features such as read receipts, typing indicators, media, reactions, and group messaging.
- A public unrestricted dating launch before reporting and moderation exist.

## NOTES

- TODO: Confirm the live LLM provider. Keep `LLM_MODE=mock` as a supported runtime mode regardless of provider choice.
- TODO: Confirm whether a paid transcription fallback is allowed. Typed input remains the no-cost fallback.
- TODO: Validate the initial practice pass threshold of 1000 Aura with demo users.
- TODO: Select the launch accent after visual comparison. Aurora Pulse is the current default.
- TODO: Decide the real-auth method for the MVP, such as email magic link or one-time password. This does not change demo-cookie precedence or safety rules.
- TODO: Decide whether intro acceptance is required on stage. The data model and plan include it because it creates a defensible match boundary for messaging.
