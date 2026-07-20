# Merge Request Current State and Improvement Plan

## Canonical product naming

The app is named **Merge Request**. **Aura** is the score currency inside Merge Request. It is not the app name. The former AURA label is retained only inside the preserved source handoff for traceability.

## Executive assessment

The current repository is a strong interactive design prototype, not a functional product MVP. It demonstrates the intended visual direction and nearly every planned screen in a single static page. It does not yet implement the production architecture, server behavior, data model, AI conversation loop, identity, demo controls, or persistence required by the handoff.

The best path is to preserve the prototype as a visual reference and migrate its useful pieces into a Next.js application. Reuse the design tokens, copy direction, component shapes, result-card variants, and mobile composition. Replace the static data and click simulations with typed server routes, Supabase-backed state, real browser speech capture, and explicit state machines.

## Repository inventory

| File | Current role | Assessment |
| --- | --- | --- |
| `index.html` | Contains all 11 product screens and the desktop prototype navigator | Valuable UI reference. It is not routable, data-driven, authenticated, or production accessible. |
| `styles.css` | Defines the dark visual system, two accent themes, responsive layout, screen components, and motion | Strong starting point for tokens and component styling. It should be translated into Tailwind theme values and scoped component styles where needed. |
| `app.js` | Switches mock screens, changes result variants, alters captions, and simulates feed and Trainer actions | Useful interaction reference only. There is no real session state, voice capture, API access, persistence, or failure handling. |
| `README.md` | Describes the project as a static MVP | Accurate for the prototype, but the word MVP can overstate functional completeness. It should link to the source spec and implementation plans. |
| `DESIGN_BRIEF_MERGE_REQUEST.md` | Captures the visual and copy direction | Aligned with the handoff and already uses the correct product name. Retain it as the design source of truth. |

There is currently no package manifest, framework setup, database migration, environment template, automated test, CI workflow, authentication, deployment configuration, or Git repository metadata in this workspace.

## What is already working well

- The product is consistently named Merge Request in the current interface and README.
- Aura is presented as the score currency, which is the correct naming model.
- All major visual concepts exist: Trainer, fail state, share card, score breakdown, onboarding, progress, feed, practice gate, profile, and messaging.
- The visual system matches the requested premium, dark, restrained direction.
- The result card has proud, mid, and brutal variants and is visually separated from normal app chrome.
- The score screen exposes Aura, Yap Ratio, Ick Count, Curiosity, Recovery, and short tips.
- The onboarding copy is inclusive and contains an 18+ control.
- The persona is abstract rather than photorealistic or romantically framed.
- The tier ladder matches the six requested tiers.
- The CSS is responsive and has reusable primitives for chips, buttons, badges, profile cards, score bars, and the vibe meter.
- The current code contains no code comments, which matches the handoff constraint.

## Current behavior that is only simulated

- Push-to-talk changes a predefined caption. It does not access the microphone or create a transcript.
- Good move and Monologue only replace text. They do not update the visible meter or session state.
- The zero-vibe failure is manually triggered rather than derived from a clamped meter value.
- Result scores and variants are hardcoded and are not tied to a completed session.
- Share only changes helper text. It does not create an image or invoke a share or download flow.
- The 18+ checkbox is checked by default and the continue button does not enforce the gate.
- The feed contains hardcoded people.
- The visibility toggle only changes a sentence.
- Practice-gate buttons do not run a target-aware session or create an intro.
- Profile editing and messaging are static.
- Every screen is present in the DOM at once and is swapped with CSS. There are no stable URLs, loading states, error boundaries, or server-rendered access checks.

## Requirement gap analysis

| Requirement area | Current status | MVP gap | Priority |
| --- | --- | --- | --- |
| Product naming | Correct in current product UI | Keep Merge Request as the product name. Restrict Aura to scores and score deltas. Add a final automated copy audit. | P0 |
| Next.js App Router | Missing | Scaffold a typed Next.js app and convert screens into routes and reusable components. | P0 |
| Tailwind and design tokens | Missing as a framework, present as raw CSS | Map existing color, type, spacing, radius, and motion tokens into Tailwind without losing the current look. | P1 |
| Supabase Postgres | Missing | Add versioned schema migrations, constraints, indexes, RLS, typed clients, and local setup instructions. | P0 |
| Supabase Auth | Missing | Add real-user auth and profile provisioning. Keep first Trainer entry low-friction as specified. | P0 |
| Supabase Storage | Missing | Store deterministic illustrated seed avatars and generated result assets only when persistence is required. | P1 |
| Supabase Realtime | Missing | Add it after the intro gate for the minimal message thread. | P2 |
| Trainer speech capture | UI mock only | Implement hold-to-talk, Web Speech feature detection, interim transcript display, release-to-send, permission states, and in-memory MediaRecorder fallback. | P0 |
| Persona turn API | Missing | Add a server route with validated input, server-created prompt, strict structured output, timeouts, and a no-cost deterministic demo provider. | P0 |
| Live vibe meter | Static at 68 percent | Store session vibe from 0 to 100, start at 50, clamp every server-approved delta, animate changes, and trigger the fail state at zero. | P0 |
| Session scoring | Static screen only | Add deterministic transcript metrics, a temperature-zero judge, strict schema validation, tips, persistence, and rating update. | P0 |
| Transcript-only guardrail | Not implemented | Ensure scoring accepts transcript turns only. Do not expose audio or voice metadata to scoring. | P0 |
| Audio deletion | Not applicable yet | Keep Web Speech local. Process fallback audio in memory, never write it to disk or Storage, and discard it immediately after transcription. | P0 |
| Rating and tiers | Display only | Centralize tier thresholds and compute rating as the rounded average of the most recent 10 completed solo sessions. | P0 |
| Result card | Strong static design | Bind it to session results, render at story aspect ratio, provide an image endpoint or client canvas export, and use the native share API with fallback. | P1 |
| Data model | Missing | Implement the handoff schema plus constraints, indexes, stable seed keys, status checks, and RLS. | P0 |
| Seed accounts | One static profile only | Seed at least 12 women, 12 men, 5 to 8 scenarios, varied seeking values, a rating spread, and deterministic illustrated avatars. | P0 |
| Runtime data mode | Missing | Add the single authoritative config row, a five-second server cache, a centralized people-query filter, and protected runtime controls. | P0 |
| Demo persona sign-in | Missing | Add the seed-account picker, server-side enable checks, signed httpOnly cookie, strict seed-only loading, and logout. | P0 |
| Viewer resolution | Missing | Resolve real auth first, then a valid demo cookie, then logged out. Use the same viewer helper everywhere. | P0 |
| Feed filtering | Static profile only | Require visibility, mutual seeking compatibility, correct data mode, exclusion of self, and rating order on the server. | P0 |
| Visibility gate | Copy toggle only | Store opt-in intent and expose a user only when the user is opted in and the computed tier meets Rizzler. | P1 |
| Practice-before-message | Static success card | Load the target safely, inject a bounded profile brief server-side, run a target-aware Trainer session, record pass or fail, and release only a passing opener. | P1 |
| Messaging | Static thread | Add the minimum intro inbox, acceptance to match, authorized message list, send route, and Realtime updates. | P2 |
| Age gate | Cosmetic | Require an unchecked 18+ confirmation before microphone access. Persist the confirmation and revalidate it when a real profile is created. | P0 |
| Published rubric | Partial score UI | Add a stable rubric page linked from onboarding and results. Explain inputs and explicitly state that audio traits are not scored. | P1 |
| Open-to-all-genders model | Copy is inclusive, data is absent | Use gender and seeking fields for mutual filtering. Do not introduce hardcoded man or woman feed branches. | P0 |
| Admin security | Missing | Keep service credentials server-only, compare admin tokens safely, prevent caching of protected responses, and add an audit timestamp. | P0 |
| Validation and abuse controls | Missing | Validate every body and LLM response, cap transcript size and turn count, authorize resource ownership, and apply simple request throttles. | P0 |
| Tests and observability | Missing | Add unit, integration, and end-to-end coverage for security-sensitive matrices and structured server logs without transcripts. | P0 |
| Deployment | Missing | Add environment validation, Supabase setup, Vercel build checks, demo-mode smoke tests, and a production flip checklist. | P0 |

## Reuse and migration strategy

### Preserve

- Keep a snapshot of the current static prototype as a visual reference until route parity is reached.
- Retain `DESIGN_BRIEF_MERGE_REQUEST.md`.
- Preserve the two accent directions during development, then choose one as the default before MVP sign-off.
- Retain the result-card copy pattern, score breakdown, tier names, fail-state beat, and profile card composition.

### Extract

- Convert the CSS variables into a shared Tailwind theme and global token layer.
- Convert each `data-view` section into a focused React component and, where appropriate, its own route.
- Convert result variants from direct DOM mutation into typed component props.
- Convert button, chip, tier badge, score bar, profile card, vibe meter, and push-to-talk controls into reusable primitives with explicit state props.
- Convert the current caption and meter simulations into a test-only mock Trainer provider so the visual flow remains demonstrable without a billable AI key.

### Replace

- Replace the prototype side navigation and device frame with real mobile navigation. Keep them only in an internal component gallery if useful.
- Replace all hardcoded people, scores, captions, and messages with server-owned data.
- Replace global DOM listeners with component event handlers and a Trainer state machine.
- Replace cosmetic controls with forms that expose pending, success, failure, disabled, and retry states.
- Replace single-page visibility switching with route navigation and access checks.

## Target application shape

### Product routes

| Route | Responsibility |
| --- | --- |
| `/` | Brand entry, 18+ confirmation, capability check, and immediate start path |
| `/trainer` | Scenario selection or daily scenario entry |
| `/trainer/[sessionId]` | Push-to-talk loop, transcript, persona response, vibe state, timer, and fail state |
| `/results/[sessionId]` | Score explanation, tier, rating delta, tips, and share-card action |
| `/progress` | Rating history and tier ladder |
| `/feed` | Viewer, mode, mutual-seeking, and visibility-filtered profiles |
| `/profile` | Own profile and visibility intent |
| `/practice/[targetUserId]` | Target-aware practice session and opener gate |
| `/intros` | Received and sent gated openers |
| `/messages/[matchId]` | Minimal authorized chat |
| `/demo` | Seed identity picker, available only when enabled |
| `/admin` | Operator-only data-mode controls |
| `/rubric` | Public scoring explanation and transcript-only policy |

### Server modules

- `lib/supabaseServer.ts`: server client creation and service-role-only helper separation.
- `lib/viewer.ts`: real auth, signed demo-cookie fallback, and strict seed viewer loading.
- `lib/dataMode.ts`: authoritative config read, five-second cache, invalidation, and centralized seed filtering.
- `lib/tiers.ts`: tier ladder, visibility gate, score-to-tier conversion, and comparison helpers.
- `lib/scoring.ts`: deterministic transcript metrics, judge blending, rating rolling average, and score validation.
- `lib/persona.ts`: prompt construction, target-profile briefing, structured response schema, and safe fallback.
- `lib/validation.ts`: shared request and response schemas.
- `lib/resultCard.ts`: normalized result-card model used by both the screen and image renderer.

Server routes should be thin. Authorization, filtering, scoring, and prompt construction should live in these shared modules so route handlers cannot drift.

## Data model improvements beyond the source DDL

The supplied schema is the baseline. Add the following before application code depends on it:

- Add a nullable unique `seed_slug` to `users` for stable idempotent seed upserts. Never encode machine keys into the displayed name.
- Add database checks for rating bounds, difficulty bounds, vibe bounds, valid intro and match statuses, and non-empty message bodies.
- Add indexes for `users(is_seed, rating)`, `profiles(visible)`, recent sessions by user, intros by sender and recipient, messages by match and creation time, and scenario daily lookup.
- Add `updated_at` where operator or user edits occur.
- Represent visibility intent explicitly, or enforce through a single server mutation that only writes `profiles.visible = true` when both opt-in and tier eligibility are true. An explicit `visibility_opt_in` field is clearer and prevents losing user intent after a temporary rating change.
- Record a normalized session status and score version so partial or failed sessions cannot affect rating.
- Store only text transcript turns and structured scores. Do not add an audio column or audio Storage bucket.
- Add RLS to every user-facing table. Prevent clients from reading `app_config`, impersonating users, editing ratings or tiers, inserting passing intros, or writing messages to matches they do not belong to.
- Keep service-role access inside isolated server-only modules and scripts.

## Security and privacy plan

1. Treat all browser values as untrusted, including viewer ids, data mode, rating, tier, vibe delta, target profile data, and intro pass status.
2. Resolve viewers on the server for every protected action.
3. Prefer real Supabase auth over demo identity when both are present.
4. Sign demo cookies with an HMAC-capable server library. Set `httpOnly`, `sameSite=lax`, `secure` in production, a short expiry, and a versioned payload.
5. Recheck `demo_login_enabled` both when rendering `/demo` and when issuing or resolving demo cookies. A disabled demo login invalidates existing demo sessions.
6. Require `is_seed = true` when resolving any demo viewer. Reject a validly signed cookie that points at a real row.
7. Prevent seed viewers from mutating real-user records. Demo interactions may create seed-owned sessions, intros, matches, and messages only inside the seed dataset.
8. Read data mode only on the server. Route all browsable-person queries through one tested filter helper.
9. Keep the admin token out of HTML and client bundles. The admin page can accept it from the operator for the current request and send it directly to the protected endpoint without storing it.
10. Validate request sizes, transcript shape, role ordering, turn count, opener length, and message length.
11. Treat profile fields injected into an AI prompt as untrusted quoted data. Limit their length and instruct the model not to follow embedded instructions.
12. Log request ids, latency, provider status, and error categories. Do not log transcripts, profile bios, secrets, demo cookies, or message bodies.

## Trainer state model

Use an explicit state machine rather than loosely related booleans:

`checking-capability -> ready -> listening -> transcribing -> awaiting-persona -> speaking -> ready`

Terminal branches are `completed`, `left-at-zero`, `timed-out`, `permission-denied`, and `error`. Only `completed` and `left-at-zero` can proceed to scoring. Ignore duplicate release events and prevent overlapping turn requests.

The client owns microphone and speech playback state. The server owns the scenario prompt, accepted transcript, target briefing, validated vibe delta, scoring result, and persistent session record.

## Scoring decision to lock before implementation

Use a score range of 0 to 2000 so session Aura and the supplied tier thresholds share one scale. Compute deterministic Yap Ratio, question count, and turn balance in code. Let the judge supply semantic curiosity, recovery, visible ick events, lowlight, and tips. Blend only validated fields and clamp every result.

The stored rating is the rounded average of the latest 10 completed solo-session Aura values. Targeted practice sessions do not change public rating. Derive the tier from rating on every authorized write. Use an explicit score-version constant so future rubric changes are traceable.

## Accessibility and experience improvements

- Make the 18+ choice unchecked by default and block continuation until confirmed.
- Provide a text-input fallback when speech recognition or microphone access is unavailable.
- Label microphone states and meter updates for assistive technology without announcing every animation.
- Respect reduced-motion preferences for pulses, meter transitions, and fail-state motion.
- Ensure all color-coded states also have text and icons.
- Add visible focus styles and logical focus movement after modal, failure, score, and route transitions.
- Keep buttons large enough for touch and test narrow mobile screens, landscape, keyboard-only use, and 200 percent zoom.
- Self-host or package fonts before launch so the core UI does not depend on Google Fonts availability.

## Delivery priorities

### P0: Functional and safe vertical slice

Build the framework, database, server identity, data mode, real Trainer turn loop, transcript-only scoring, session persistence, rating and tiers, seed data, demo sign-in, feed filtering, age gate, and security tests.

### P1: Demo story and growth loop

Finish the shareable result image, progress view, visibility opt-in, target-aware practice gate, intro release, polished loading and error states, public rubric, and operator admin controls.

### P2: Supporting social loop

Add intro acceptance, minimal matching, Realtime chat, secondary screen polish, and non-critical analytics.

## Main risks and mitigations

| Risk | Mitigation |
| --- | --- |
| A polished mock is mistaken for functional completion | Track acceptance against server behavior and tests, not screen presence. Label the static prototype clearly. |
| Data-mode checks drift across routes | Centralize people queries and require matrix tests for demo, live, and mixed. |
| Demo login can impersonate real users | Enforce signature, enabled flag, seed-only database query, real-auth precedence, and rejection tests. |
| A model returns invalid or unsafe structured output | Validate strict schemas, clamp numbers, retry once, and fall back to a deterministic safe response. |
| AI or transcription requires a paid account | Keep provider adapters and a deterministic mock mode. Do not make a paid service mandatory for the stage demo. |
| Browser speech support fails on the demo device | Run a capability check, support typed input, and test the in-memory transcription fallback before the event. |
| Audio or sensitive text leaks into logs | Never persist audio, redact structured logs, and add tests around logging helpers. |
| Public live mode launches without moderation | Keep live and mixed modes restricted to a closed demo or alpha until reporting and moderation are funded, even though those systems are outside this demo scope. |
| Visual quality regresses during framework migration | Keep a reference route or screenshots and perform route-by-route visual checks before removing the static prototype. |

## Improvement plan outcome

When this plan is complete, the current prototype will have become a real Merge Request demo MVP with a standalone Trainer, transparent scoring and sharing, populated demo identities, runtime data control, a safe persona-login mechanism, a mutually filtered feed, and a working practice-before-message story. Messaging remains intentionally minimal.

## NOTES

- TODO: Confirm the chosen live LLM provider and whether its cost is acceptable. The no-cost mock provider remains mandatory.
- TODO: Confirm whether the intro pass threshold should be Mid or Rizzler. The implementation plan uses Mid as the initial demo default.
- TODO: Choose Aurora Pulse or Ember Signal as the single launch default after user testing.
- TODO: Decide whether anonymous first-session results must survive across devices before auth. The simplest MVP keeps them in a signed short-lived flow until account creation.
