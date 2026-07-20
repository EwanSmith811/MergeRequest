# Design brief for Claude Design - Merge Request

Design a mobile-first app (portrait, iPhone-sized frames). Working name Merge Request. Aura is the score currency, not the app name. Design the screens and a small component system. This is a demo build, so prioritize the hero screens over exhaustive coverage.

Do not use em dashes in any copy you write.

## The one idea that drives the whole look

This app has a split personality on purpose, and the design has to hold both sides without them fighting.

- The app itself is premium, dark, minimal, and calm. Confident, not cluttered. It should feel trustworthy enough that a woman would believe real people use it. Think a high-end product, not a joke app.
- The humor and brainrot live in the copy, the persona's reactions, and one shareable object, the result card. The interface stays clean and lets the words be funny.

This is the Duolingo split: unhinged voice, rigorous product. If the UI itself tries to be chaotic and meme-y, it reads as a throwaway and the credibility collapses. Restraint in the chrome, personality in the words. That is the whole brief in one line.

## What the app is, context not the focus

Two parts. Part A is the main product: a single-player voice game where you practice talking to an AI woman at a party for about two minutes, a live meter shows her interest rising and falling in real time, and you get a score, a tier, and a shareable card at the end. Part B is a secondary dating feed that rides on top: your score ranks you, clearing a tier makes you visible, and you run one practice rep before you can message anyone real.

You are designing the product UI. The marketing can be loud; the app is where trust is earned.

## Mood and visual direction

- Dark, near-black base. Deep neutral, not pure black. Generous negative space. Minimal.
- One vivid accent for Merge Request. Pick an electric, slightly otherworldly signature color, ideally expressed as a gradient that can feel alive. It represents her interest and the user's aura. Green-to-warn-red only for the live meter state; the brand accent is its own thing.
- Two type voices. A clean geometric sans for all UI and body. A more expressive display face reserved for scores, tier names, and the result card, where numbers should feel weighty and satisfying.
- Motion is emotional, not decorative. The vibe meter, the tier-up, and her reactions are where motion carries meaning. Everything else is quiet.
- Game feel without the noise. Progress, tiers, and streaks should feel collectible and satisfying, but rendered with restraint, not RPG clutter.

Explore freely within this. Show a couple of directions for the accent and type if useful.

## Tone of in-app copy

Dry, confident, a little unhinged, never cruel about the real person. The roast is always about the performance, never the user's identity. She checked her phone twice is fair game. Anything that reads as mocking who someone actually is, is off limits. Currency is Aura, shown as +/- deltas, for example +1200 aura, -400 aura. Tier names are the joke: NPC, Certified Yapper, Mid, Rizzler, Sigma, Certified Aura Farmer.

## Screens to design

Design these in priority order. The first four are the hero screens; spend the most craft there.

1. Trainer session, the core screen. She is present, an unimpressed woman at a party, played for comedy, never romantic, represented tastefully, illustrated or abstract rather than a hyperreal render. A big push-to-talk control. Live captions of what the user just said. And the signature element: the vibe meter, a real-time bar or ring showing her interest, rising green on good moves, dropping red on monologuing. This screen has to feel alive and slightly nerve-wracking. It is the heart of the app.
2. The fail state, Emma has left the chat. When the meter hits zero she leaves. This is the meme moment and it should feel like a gut-punch that is also funny. Design the exit beat. Clippable, screenshot-worthy, a little dramatic.
3. Result card, the hero shareable object. This is the single most important thing you design, because it lives outside the app on social feeds and is the entire growth engine. It is allowed to be louder and more expressive than the rest of the app since it is a poster, not a screen. It shows overall Aura, a tier badge, an Ick Count, and a quoted lowlight with a timestamp, for example Peak cringe (0:34): "so anyways I use Arch btw". Optimize it to make someone want to send it to a group chat. Design it at story aspect ratio so it drops straight into a social story. Design 2 to 3 tier variants of the card, a proud one, a mid one, a brutal one.
4. Score / results screen, in-app version. Shows the sub-scores as bars with short tips, not just one mystery number. Dimensions: Aura, Yap Ratio, Ick Count, Curiosity, Recovery. This transparency is a trust requirement, not decoration. Include the share-card call to action and the rating delta.
5. Onboarding / first run. No login before the first session, so the first thing a user sees is an invitation to just start talking. Include a light age gate, 18+. One clean brand moment, then straight into a session. Fast and confident.
6. Progress. Rating history chart, current tier, streak, and a visual tier ladder, NPC up to Certified Aura Farmer, that makes the climb feel earned and collectible.
7. Leaderboard. Clean, premium, ranked. This doubles as the supply for the feed, so it should feel like real people, not a scoreboard.
8. Feed, secondary. The leaderboard with real profiles attached and an opt-in visibility toggle. Dating-app-quality profile cards, dark and premium, with the person's tier shown as a trust signal. Include the locked-feed teaser state for users below the gate: She'll see you when you hit Rizzler. Frame the thin feed as exclusive, not empty.
9. Practice-before-message gate. The flow where, before messaging someone real, the user runs one quick rep against a bot briefed on that person's profile. Design the moment where clearing it unlocks the opener and bombing it politely blocks the send. This is the screen that visibly fuses the two halves, so make the connection feel deliberate and a little triumphant.
10. Profile. The user's own card: photo, bio, interests, tier, Aura, and the visibility toggle.
11. Messaging, barebones. Simple, clean chat. Lowest priority. Just needs to feel consistent.

## Component system to establish

- Vibe meter, rising and falling states, and the she left zero state.
- Tier badge, a set across the six tiers, collectible feel.
- Aura delta chip, +/- with the accent.
- Score bar with inline tip.
- Result card template, story ratio, the shareable one.
- Profile / feed card.
- Push-to-talk control, idle, listening, thinking states.
- Primary and secondary buttons, dark inputs, the age gate.

## Constraints and guardrails that affect design

- Mobile-first, portrait, dark, minimal, premium.
- The persona is a character for comedy, never a girlfriend. Represent her tastefully and a bit abstractly. No romantic or intimate framing anywhere in the UI.
- The score screen must always show sub-scores and tips, never a lone black-box number rating a person.
- Copy is inclusive: reps for people who want them, not for awkward men. Do not gender the onboarding.
- Keep it PG-13 so it can run ads and pass app-store review.

Start with the Trainer session screen and the result card, since those two decide whether this app is worth building. Show me those first, then expand to the rest.
