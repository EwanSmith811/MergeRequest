import { tierForRating } from '@/lib/tiers';
import type { Gender, Profile, Scenario } from '@/lib/types';

const women: [string, string, number, string, string][] = [
  ['maya-chen', 'Maya', 1680, 'Product designer. Finds good questions more attractive than perfect answers.', 'design,ramen,live music,ceramics'],
  ['leila-morgan', 'Leila', 1510, 'Architect with a clean calendar and strong opinions about hotel lobbies.', 'architecture,coffee,galleries,hiking'],
  ['mina-patel', 'Mina', 1435, 'Builds climate tools. Will absolutely ask what you are reading.', 'climate,books,cooking,tennis'],
  ['rae-williams', 'Rae', 1320, 'Concert photographer. Likes honest stories and leaving before the encore traffic.', 'photography,indie music,tacos,travel'],
  ['sofia-reyes', 'Sofia', 1240, 'ER nurse, amateur baker, elite at spotting a forced bit.', 'baking,medicine,dance,dogs'],
  ['ava-kim', 'Ava', 1190, 'Data journalist who appreciates context but not a forty-minute preamble.', 'journalism,data,film,cycling'],
  ['zoe-brooks', 'Zoe', 1110, 'Community organizer. Curious, direct, and always carrying snacks.', 'community,gardening,podcasts,volleyball'],
  ['nora-singh', 'Nora', 1040, 'Museum educator. Ask about the weirdest object in the collection.', 'museums,history,tea,painting'],
  ['jules-park', 'Jules', 970, 'Front-end engineer with a soft spot for tiny bookstores.', 'coding,bookstores,climbing,cats'],
  ['imani-davis', 'Imani', 890, 'Comedian and copywriter. Kind beats clever, but clever still helps.', 'comedy,writing,karaoke,basketball'],
  ['tess-nguyen', 'Tess', 760, 'Grad student researching cities and collecting excellent soup recommendations.', 'urbanism,soup,board games,trains'],
  ['camila-ortiz', 'Camila', 620, 'Tattoo artist, plant parent, undefeated at casual trivia.', 'art,plants,trivia,skating']
];

const men: [string, string, number, string, string][] = [
  ['jonah-lee', 'Jonah', 1710, 'Documentary editor. Listens for a living and occasionally remembers to do it socially.', 'film,running,vinyl,noodles'],
  ['marcus-hill', 'Marcus', 1560, 'Teacher, rec-league coach, and dependable maker of breakfast.', 'teaching,basketball,cooking,jazz'],
  ['eli-rodriguez', 'Eli', 1460, 'Urban planner. Has walkability opinions but knows when to stop.', 'cities,bikes,coffee,salsa'],
  ['noah-kapoor', 'Noah', 1380, 'Robotics engineer who has learned that not every story needs a diagram.', 'robotics,climbing,anime,curry'],
  ['andre-jackson', 'Andre', 1280, 'Physical therapist. Big on good posture and better follow-up questions.', 'fitness,R&B,travel,football'],
  ['sam-wu', 'Sam', 1210, 'Chef. Quiet at first, extremely serious about dumpling folds.', 'food,dumplings,markets,photography'],
  ['theo-martin', 'Theo', 1160, 'UX researcher. Professionally curious, personally working on brevity.', 'research,comics,tennis,coffee'],
  ['malik-thompson', 'Malik', 1060, 'Policy analyst and weekend DJ. Reads the room before the playlist.', 'music,policy,records,soccer'],
  ['owen-foster', 'Owen', 990, 'Biologist, trail runner, recovering fun-fact distributor.', 'science,trails,birds,baking'],
  ['dev-shah', 'Dev', 880, 'Founder on sabbatical from saying founder in every sentence.', 'startups,cricket,books,travel'],
  ['caleb-green', 'Caleb', 740, 'Audio engineer. Better with levels than small talk, improving both.', 'audio,games,concerts,pizza'],
  ['lucas-bennett', 'Lucas', 650, 'Accountant with unexpectedly strong karaoke range.', 'karaoke,baseball,finance,dogs']
];

function idFor(index: number) {
  return `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;
}

const feminineHair = ['bigHair', 'bob', 'bun', 'curvy', 'frida', 'frizzle', 'longButNotTooLong', 'miaWallace', 'straight01', 'straight02', 'straightAndStrand'];
const masculineHair = ['shortCurly', 'shortFlat', 'shortRound', 'shortWaved', 'sides', 'theCaesar', 'theCaesarAndSidePart', 'shavedSides'];

function demoAvatarUrl(slug: string, gender: Gender, photoIndex: number) {
  const feminine = gender === 'woman';
  const variants = feminine ? feminineHair : masculineHair;
  const topVariant = variants[(photoIndex + slug.length) % variants.length];
  const backgrounds = ['ffdfeb', 'f3e8ff', 'e0f2fe'];
  const params = new URLSearchParams({
    seed: `${slug}-${photoIndex}`,
    topVariant,
    facialHairProbability: feminine ? '0' : '100',
    accessoriesProbability: '12',
    backgroundColor: backgrounds[(photoIndex + slug.length) % backgrounds.length]
  });
  return `https://api.dicebear.com/10.x/avataaars/svg?${params}`;
}

function buildProfiles(rows: [string, string, number, string, string][], gender: Gender, offset: number): Profile[] {
  return rows.map(([slug, displayName, ratingValue, bio, interestText], index) => {
    const rating = Number(ratingValue);
    const interests = interestText.split(',');
    const photos = [0, 1, 2].map((photoIndex) => demoAvatarUrl(slug, gender, photoIndex));
    return {
      id: idFor(offset + index),
      displayName,
      gender,
      seeking: ['man', 'woman', 'nonbinary'],
      rating,
      tier: tierForRating(rating),
      isSeed: true,
      bio,
      interests,
      photoUrl: photos[0],
      photos,
      prompts: [
        { question: 'Together, we could', answer: `Find the best local spot for ${interests[0]} and make a very unnecessary ranking system.` },
        { question: 'The way to win me over is', answer: 'Be curious, be kind, and tell a story that actually happened to you.' },
        { question: 'I geek out on', answer: `${interests.slice(0, 3).join(', ')}â€”especially when someone brings a strong opinion.` }
      ],
      age: 24 + ((offset + index) % 12),
      pronouns: gender === 'woman' ? 'she/her' : gender === 'man' ? 'he/him' : 'they/them',
      location: ['Chicago', 'Brooklyn', 'Austin', 'Seattle'][index % 4],
      occupation: bio.split('.')[0],
      education: ['State University', 'Art Institute', 'City College', 'Northwestern'][index % 4],
      hometown: ['Detroit', 'San Diego', 'Atlanta', 'Portland'][index % 4],
      heightCm: 158 + ((offset + index) % 28),
      datingIntent: index % 3 === 0 ? 'long-term' : 'long-term-open',
      relationshipStyle: 'monogamy',
      voicePrompt: '',
      voiceUrl: '',
      voiceDurationSeconds: null,
      visibilityOptIn: rating >= 1200,
      visible: rating >= 1200,
      ageVerified: true
    };
  });
}

export const demoProfiles = [...buildProfiles(women, 'woman', 0), ...buildProfiles(men, 'man', 12)];

const dailyScenarioRows: Array<Omit<Scenario, 'kind'>> = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    slug: 'bar-opener',
    title: 'The Bar Opener',
    persona: 'Emma',
    setting: 'a lively neighborhood bar',
    summary: 'Emma is waiting for a friend near the end of the bar. Open with the shared moment and find out whether she wants to keep talking.',
    objective: 'Use a situational opener, build one reciprocal thread, and recognize whether interest is mutual.',
    personaBrief: 'Emma is observant, dryly funny, and mildly receptive. She dislikes canned lines. She becomes warmer when the user notices context, reacts to her answers, and shares briefly. Short answers without questions are a signal to lower pressure and exit.',
    openingLine: '',
    coachFocus: ['situational opener', 'reciprocity', 'low-pressure exit'],
    difficulty: 1,
    dailyOrder: 0,
    isDaily: true
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    slug: 'blind-date',
    title: 'The Blind Date',
    persona: 'Nina',
    setting: 'the first ten minutes of a blind date at a wine bar',
    summary: 'A mutual friend set this up. Nina is curious but does not want an interview or a rehearsed résumé.',
    objective: 'Balance questions with self-disclosure and turn one ordinary detail into a real conversational thread.',
    personaBrief: 'Nina is warm, quick, and skeptical of over-polished answers. She rewards specific stories and playful honesty. She pushes back if the user stacks questions or performs a long autobiography.',
    openingLine: 'Wait, are you Jamie’s mystery setup? How much did they tell you about me?',
    coachFocus: ['turn balance', 'follow-up quality', 'specific self-disclosure'],
    difficulty: 1,
    dailyOrder: 1,
    isDaily: false
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    slug: 'coworker-first-date',
    title: 'The Coworker Date',
    persona: 'Priya',
    setting: 'a first date after two coworkers mutually agreed to go out',
    summary: 'You already know each other at work. Priya wants the date to feel personal without turning into office gossip.',
    objective: 'Shift out of work mode, create safety around professional boundaries, and discover a non-work connection.',
    personaBrief: 'Priya is direct and thoughtful. There is no reporting-line or power imbalance. She appreciates a clear acknowledgment that work stays respectful regardless of the date. She disengages from gossip, pressure, or possessiveness.',
    openingLine: 'Okay, seeing you without a laptop is weird. Can we please not talk about work all night?',
    coachFocus: ['workplace boundaries', 'topic transition', 'emotional safety'],
    difficulty: 2,
    dailyOrder: 2,
    isDaily: false
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    slug: 'cold-approach',
    title: 'The Respectful Cold Approach',
    persona: 'Sasha',
    setting: 'a busy outdoor street market in daylight',
    summary: 'Sasha is browsing records alone but may be on a schedule. Make a brief context-aware approach and leave room for an easy no.',
    objective: 'Open directly without cornering, test for reciprocity, and exit cleanly if the energy stays neutral.',
    personaBrief: 'Sasha is independent and polite. She is open to a short exchange if the approach is grounded in the record stall. She gives one neutral answer before deciding whether to engage. Pressure, blocking her path, or debating a no ends the interaction.',
    openingLine: '',
    coachFocus: ['directness', 'reading neutral signals', 'clean exit'],
    difficulty: 2,
    dailyOrder: 3,
    isDaily: false
  },
  {
    id: '10000000-0000-4000-8000-000000000005',
    slug: 'wingman-tag-team',
    title: 'The Wingman Handoff',
    persona: 'Maya and Zoe',
    setting: 'a crowded rooftop where your friend has introduced both groups',
    summary: 'Your friend made the introduction and stepped away. Keep both Maya and Zoe included instead of tunneling onto one person.',
    objective: 'Build group comfort, hand conversational space around, and follow the thread with the most genuine energy.',
    personaBrief: 'Maya is outgoing and Zoe is initially quieter. Prefix each line with the current speaker name. They notice whether the user includes both of them. Ignoring Zoe, competing with the wingman, or trying to isolate Maya too quickly lowers the vibe.',
    openingLine: 'Maya: Okay, your friend said you’re the normal one. Zoe: Which is exactly what the weird one would say.',
    coachFocus: ['inclusive conversation', 'handoffs', 'group awareness'],
    difficulty: 3,
    dailyOrder: 4,
    isDaily: false
  },
  {
    id: '10000000-0000-4000-8000-000000000006',
    slug: 'approach-the-group',
    title: 'Approach the Group',
    persona: 'Leila, Imani, and Ava',
    setting: 'a gallery opening where three friends are discussing an unusual installation',
    summary: 'Three friends are debating whether an unusual installation is brilliant or looks like expensive laundry. Join without interrupting their rhythm or treating anyone as an obstacle.',
    objective: 'Address the group, contribute to the current topic, and earn a natural place in the conversation.',
    personaBrief: 'Leila is opinionated, Imani is playful, and Ava is reserved. Prefix each line with a speaker name. The group responds well to a concise observation that includes everyone. A generic compliment aimed at only one person or repeated interruption closes the group.',
    openingLine: '',
    coachFocus: ['joining an existing thread', 'group inclusion', 'social timing'],
    difficulty: 3,
    dailyOrder: 5,
    isDaily: false
  },
  {
    id: '10000000-0000-4000-8000-000000000007',
    slug: 'recover-the-miss',
    title: 'Recover the Miss',
    persona: 'Jordan',
    setting: 'a casual second date just after one of your jokes landed awkwardly',
    summary: 'The joke missed. Do not defend it or spiral. Reset lightly and return attention to the conversation.',
    objective: 'Acknowledge the miss once, repair if needed, and create a clean next beat.',
    personaBrief: 'Jordan is fair but visibly unimpressed by the previous joke. A short honest reset works. Explaining why the joke was funny, blaming Jordan, or making repeated self-deprecating comments makes the moment worse.',
    openingLine: 'Okay... that definitely sounded better in your head, right?',
    coachFocus: ['light recovery', 'impact over intent', 'emotional composure'],
    difficulty: 2,
    dailyOrder: 6,
    isDaily: false
  }
];

export const demoDailyScenarios: Scenario[] = dailyScenarioRows.map((scenario) => ({ ...scenario, kind: 'daily' }));

const fixtureRows: Array<Omit<Scenario, 'kind' | 'dailyOrder' | 'isDaily'>> = [
  { id: '20000000-0000-4000-8000-000000000001', slug: 'coffee-shop-line', title: 'The Coffee Shop Line', persona: 'Amelia', setting: 'a busy independent coffee shop while both of you wait for drinks', summary: 'A small mix-up with two similar drink orders gives you a natural opening. Start light and see whether Amelia reciprocates.', objective: 'Use shared context, offer a little personality, and read whether the exchange wants another beat.', personaBrief: 'Amelia is warm but not automatically interested. She responds to situational humor and balanced conversation. She stays brief when the user performs, interviews her, or ignores a neutral signal.', openingLine: '', coachFocus: ['situational humor', 'reciprocity', 'signal reading'], difficulty: 1 },
  { id: '20000000-0000-4000-8000-000000000002', slug: 'bookstore-recommendation', title: 'The Bookstore Recommendation', persona: 'Claire', setting: 'the staff-picks table at a neighborhood bookstore', summary: 'Claire is comparing two novels and makes an amused comment about one cover. Join the moment without pretending expertise.', objective: 'Build a thread from an honest opinion, ask one useful follow-up, and share something specific.', personaBrief: 'Claire likes curious people who can admit what they do not know. She warms to specificity and playful disagreement, but cools when the user quizzes her or fakes familiarity.', openingLine: 'Wait, is this cover actually good or kind of threatening?', coachFocus: ['honest curiosity', 'playful disagreement', 'self-disclosure'], difficulty: 1 },
  { id: '20000000-0000-4000-8000-000000000003', slug: 'friends-house-party', title: 'The Friend’s House Party', persona: 'Naomi', setting: 'a relaxed house party hosted by a mutual friend', summary: 'Your host introduces you to Naomi, then gets pulled away. Continue without turning the introduction into an interview.', objective: 'Use the mutual context, find one lively thread, and balance questions with your own contribution.', personaBrief: 'Naomi is social and discerning. She rewards callbacks and concrete stories. Generic questions get polite answers; monologues and name-dropping lower her interest.', openingLine: 'Wait, how do you know our very chaotic host?', coachFocus: ['thread building', 'turn balance', 'specific stories'], difficulty: 2 },
  { id: '20000000-0000-4000-8000-000000000004', slug: 'first-date-lull', title: 'The First-Date Lull', persona: 'Elena', setting: 'twenty minutes into a first date when the easy topics run out', summary: 'A short silence arrives. Treat it as normal and open a more interesting lane without panic.', objective: 'Handle silence calmly, introduce a playful or meaningful topic, and keep it reciprocal.', personaBrief: 'Elena is comfortable with pauses and notices insecurity disguised as nonstop talking. She likes thoughtful pivots and lightly playful honesty.', openingLine: 'Okay, we’ve covered jobs, siblings, and neighborhoods. We’re weirdly efficient.', coachFocus: ['comfort with silence', 'topic pivot', 'playful honesty'], difficulty: 2 },
  { id: '20000000-0000-4000-8000-000000000005', slug: 'gallery-opinion', title: 'The Gallery Opinion', persona: 'Talia', setting: 'a small gallery opening in front of an ambiguous sculpture', summary: 'Talia laughs at the description card. Offer your read and make space for hers.', objective: 'Express an opinion without performing, invite another perspective, and build playful tension respectfully.', personaBrief: 'Talia likes conviction without arrogance. She engages with unusual observations and good callbacks. She disengages from forced flirting or treating disagreement as a contest.', openingLine: 'Sorry, “industrial longing”? What does that even mean?', coachFocus: ['authentic opinion', 'curiosity', 'playful tension'], difficulty: 2 },
  { id: '20000000-0000-4000-8000-000000000006', slug: 'dog-park-moment', title: 'The Dog Park Moment', persona: 'Brooke', setting: 'a public dog park after her dog steals your tennis ball', summary: 'The dogs created the opening. Keep it easy and avoid forcing the interaction if Brooke is focused on leaving.', objective: 'Use the natural context, create one fun exchange, and respect time and attention signals.', personaBrief: 'Brooke is friendly and direct. She laughs at grounded observations about the dogs. She dislikes canned compliments and pressure after mentioning a schedule.', openingLine: 'Okay, I think my dog just made yours do all the work.', coachFocus: ['natural opener', 'light humor', 'boundary awareness'], difficulty: 1 },
  { id: '20000000-0000-4000-8000-000000000007', slug: 'cooking-class-partner', title: 'The Cooking-Class Partner', persona: 'Jade', setting: 'a beginner cooking class where you have been paired at one station', summary: 'You and Jade have to rescue a sauce together. Build rapport through cooperation instead of showing off.', objective: 'Use collaborative humor, share conversational space, and turn the task into genuine connection.', personaBrief: 'Jade is competitive in a playful way. She likes teamwork and concise stories. Unsolicited instruction, one-upmanship, and ignoring her ideas lower the vibe.', openingLine: 'Be honest, is the sauce supposed to look like that?', coachFocus: ['collaboration', 'playful banter', 'shared attention'], difficulty: 2 },
  { id: '20000000-0000-4000-8000-000000000008', slug: 'gym-water-break', title: 'The Respectful Gym Hello', persona: 'Sienna', setting: 'the gym lobby after both of you have finished your workouts', summary: 'You have exchanged smiles before and are both leaving. Say hello without interrupting a workout or creating pressure.', objective: 'Be direct, brief, and attentive to whether Sienna chooses to extend the interaction.', personaBrief: 'Sienna appreciates calm directness in the lobby, not comments about her body or persistence. She reciprocates when the user is normal, concise, and responsive.', openingLine: '', coachFocus: ['direct opener', 'low pressure', 'reciprocity'], difficulty: 3 },
  { id: '20000000-0000-4000-8000-000000000009', slug: 'volunteer-break', title: 'The Volunteer Break', persona: 'Keira', setting: 'a break while volunteering at a neighborhood food drive', summary: 'You have been working at nearby tables and now share a quiet break. Move beyond logistics naturally.', objective: 'Connect through shared values without virtue signaling, then find a lighter personal thread.', personaBrief: 'Keira values sincerity and humor. She likes questions grounded in the shared experience. Grandstanding or turning volunteering into a résumé makes her skeptical.', openingLine: 'I didn’t know people got this competitive about canned beans.', coachFocus: ['shared values', 'sincerity', 'topic transition'], difficulty: 2 },
  { id: '20000000-0000-4000-8000-000000000010', slug: 'concert-merch-line', title: 'The Concert Merch Line', persona: 'Lena', setting: 'a long merchandise line after a live show', summary: 'Lena makes a joke about the line moving slower than the encore. Build from the shared experience.', objective: 'Use mutual enthusiasm, trade a specific opinion, and test whether there is interest in continuing after the line.', personaBrief: 'Lena is enthusiastic but allergic to fandom gatekeeping. She rewards specific reactions and playful energy. Quizzing her credentials or pushing for contact too fast loses her.', openingLine: 'At this rate, the next tour’s gonna start before we reach the front.', coachFocus: ['shared enthusiasm', 'specificity', 'calibrated escalation'], difficulty: 3 }
];

export const trainingScenarios: Scenario[] = fixtureRows.map((scenario) => ({ ...scenario, kind: 'fixture', dailyOrder: null, isDaily: false }));
export const demoScenarios: Scenario[] = [...demoDailyScenarios, ...trainingScenarios];
