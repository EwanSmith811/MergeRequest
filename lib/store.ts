import { demoProfiles, demoScenarios } from '@/lib/demoData';
import { getDataMode, includesByMode } from '@/lib/dataMode';
import { database } from '@/lib/database';
import { dailyChallengeOrder } from '@/lib/dailyChallenge';
import { emptyFeedUsage, feedDateKey } from '@/lib/feedQuota';
import { INTRO_PASS_SCORE, tierForRating } from '@/lib/tiers';
import { DAILY_CHALLENGES_REQUIRED, FOUNDATION_LESSON_IDS, isProfileComplete } from '@/lib/progression';
import type { DatingIntent, FeedActionChoice, FeedUsage, Gender, Intro, JourneyProgress, Match, MatchMessage, Profile, ProfilePrompt, RelationshipStyle, Scenario, SessionScore, TrainerSession, TranscriptTurn, Viewer } from '@/lib/types';

type MemoryStore = {
  sessions: Map<string, TrainerSession>;
  intros: Intro[];
  matches: Match[];
  profileOverrides: Map<string, Partial<Profile>>;
  courseProgress: Map<string, Set<string>>;
  feedActions: Array<{ userId: string; targetUserId: string; action: FeedActionChoice; date: string }>;
  generatedScenarios: Map<string, Scenario>;
};

const globalStore = globalThis as typeof globalThis & { mergeRequestStore?: MemoryStore };

function memory() {
  if (!globalStore.mergeRequestStore) {
    globalStore.mergeRequestStore = { sessions: new Map(), intros: [], matches: [], profileOverrides: new Map(), courseProgress: new Map(), feedActions: [], generatedScenarios: new Map() };
  }
  if (!globalStore.mergeRequestStore.feedActions) globalStore.mergeRequestStore.feedActions = [];
  if (!globalStore.mergeRequestStore.generatedScenarios) globalStore.mergeRequestStore.generatedScenarios = new Map();
  return globalStore.mergeRequestStore;
}

type ProfileRow = {
  user_id: string;
  bio: string;
  interests: string[];
  photo_url: string | null;
  photos?: string[];
  prompts?: ProfilePrompt[];
  age?: number | null;
  pronouns?: string;
  location?: string;
  occupation?: string;
  education?: string;
  hometown?: string;
  height_cm?: number | null;
  dating_intent?: DatingIntent | null;
  relationship_style?: RelationshipStyle | null;
  voice_prompt?: string;
  voice_url?: string | null;
  voice_duration_seconds?: number | null;
  visible: boolean;
  visibility_opt_in: boolean;
  age_verified_at: string | null;
  users: { id: string; display_name: string; gender: Gender; seeking: Gender[]; rating: number; tier: Profile['tier']; is_seed: boolean } | { id: string; display_name: string; gender: Gender; seeking: Gender[]; rating: number; tier: Profile['tier']; is_seed: boolean }[];
};

function mapProfile(row: ProfileRow): Profile {
  const user = Array.isArray(row.users) ? row.users[0] : row.users;
  const fallbackPhoto = row.photo_url ?? `https://api.dicebear.com/9.x/notionists/svg?seed=${user.id}`;
  return {
    id: user.id,
    displayName: user.display_name,
    gender: user.gender,
    seeking: user.seeking,
    rating: user.rating,
    tier: user.tier,
    isSeed: user.is_seed,
    bio: row.bio,
    interests: row.interests ?? [],
    photoUrl: fallbackPhoto,
    photos: row.photos?.length ? row.photos : row.photo_url || user.is_seed ? [fallbackPhoto] : [],
    prompts: row.prompts ?? [],
    age: row.age ?? null,
    pronouns: row.pronouns ?? '',
    location: row.location ?? '',
    occupation: row.occupation ?? '',
    education: row.education ?? '',
    hometown: row.hometown ?? '',
    heightCm: row.height_cm ?? null,
    datingIntent: row.dating_intent ?? null,
    relationshipStyle: row.relationship_style ?? null,
    voicePrompt: row.voice_prompt ?? '',
    voiceUrl: row.voice_url ?? '',
    voiceDurationSeconds: row.voice_duration_seconds ?? null,
    visibilityOptIn: Boolean(row.visibility_opt_in),
    visible: row.visible,
    ageVerified: Boolean(row.age_verified_at)
  };
}

export async function listProfiles(userId?: string) {
  const sql = database();
  if (!sql) {
    return demoProfiles.filter(profile => !userId || profile.id === userId).map((profile) => ({ ...profile, ...memory().profileOverrides.get(profile.id) }));
  }
  const rows = await sql<ProfileRow[]>`select p.*, json_build_object(
    'id', u.id, 'display_name', u.display_name, 'gender', u.gender, 'seeking', u.seeking,
    'rating', u.rating, 'tier', u.tier, 'is_seed', u.is_seed
  ) as users from profiles p join users u on u.id = p.user_id
  where ${userId ?? null}::uuid is null or u.id = ${userId ?? null}`;
  return rows.map(mapProfile);
}

export async function getProfile(userId: string) {
  return (await listProfiles(userId))[0] ?? null;
}

export async function listSeedProfiles() {
  return (await listProfiles()).filter((profile) => profile.isSeed);
}

export async function listScenarios(userId?: string | null): Promise<Scenario[]> {
  const sql = database();
  const currentDailyOrder = dailyChallengeOrder();
  if (!sql) return [...demoScenarios, ...Array.from(memory().generatedScenarios.values()).filter(scene => scene.generatedBy === userId)].map((scenario) => ({ ...scenario, isDaily: scenario.kind === 'daily' && scenario.dailyOrder === currentDailyOrder }));
  const data = await sql`select * from scenarios
    where scenario_kind <> 'generated' or generated_by = ${userId ?? null}
    order by daily_order nulls last, created_at, id`;
  return data.map(row => {
    return {
      id: String(row.id),
      slug: String(row.slug),
      title: String(row.title),
      persona: String(row.persona),
      setting: String(row.setting),
      summary: String(row.summary),
      objective: String(row.objective),
      personaBrief: String(row.persona_brief),
      openingLine: String(row.opening_line),
      coachFocus: (row.coach_focus ?? []) as string[],
      difficulty: Number(row.difficulty),
      dailyOrder: row.daily_order === null || row.daily_order === undefined ? null : Number(row.daily_order),
      kind: String(row.scenario_kind ?? 'daily') as Scenario['kind'],
      isDaily: String(row.scenario_kind ?? 'daily') === 'daily' && Number(row.daily_order) === currentDailyOrder,
      generatedBy: row.generated_by ? String(row.generated_by) : null
    };
  });
}

export async function getScenario(id: string, userId?: string | null) {
  return (await listScenarios(userId)).find(scene => scene.id === id) ?? null;
}

export async function saveGeneratedScenario(userId: string, input: Omit<Scenario, 'id' | 'kind' | 'dailyOrder' | 'isDaily' | 'generatedBy'>) {
  const scenario: Scenario = { ...input, id: crypto.randomUUID(), kind: 'generated', dailyOrder: null, isDaily: false, generatedBy: userId };
  const sql = database();
  if (!sql) {
    memory().generatedScenarios.set(scenario.id, scenario);
    return scenario;
  }
  await sql`insert into scenarios
    (id,slug,title,persona,setting,summary,objective,persona_brief,opening_line,coach_focus,difficulty,daily_order,is_daily,scenario_kind,generated_by)
    values (${scenario.id},${scenario.slug},${scenario.title},${scenario.persona},${scenario.setting},${scenario.summary},${scenario.objective},
    ${scenario.personaBrief},${scenario.openingLine},${sql.json(scenario.coachFocus)},${scenario.difficulty},null,false,'generated',${userId})`;
  return scenario;
}

export async function listFeed(viewer: Viewer) {
  if (!viewer.isSeed && !(await getJourneyProgress(viewer)).datingUnlocked) return [];
  const mode = await getDataMode();
  return (await listProfiles())
    .filter((profile) => profile.id !== viewer.id)
    .filter(profile => includesByMode(profile.isSeed, mode))
    .filter(profile => !viewer.isSeed || profile.isSeed)
    .filter(profile => profile.visible || (!viewer.isSeed && profile.isSeed))
    .filter((profile) => viewer.seeking.includes(profile.gender) && profile.seeking.includes(viewer.gender))
    .sort((a, b) => b.rating - a.rating);
}

function usageFromActions(viewer: Viewer, actions: Array<{ targetUserId: string; action: FeedActionChoice }>): FeedUsage {
  const usage = emptyFeedUsage(viewer.tier);
  const unique = new Map(actions.map((action) => [action.targetUserId, action.action]));
  usage.seenIds = Array.from(unique.keys());
  usage.likedIds = Array.from(unique.entries()).filter(([, action]) => action === 'like').map(([targetUserId]) => targetUserId);
  usage.used = usage.seenIds.length;
  usage.remaining = Math.max(0, usage.allowance - usage.used);
  return usage;
}

function memoryFeedUsage(viewer: Viewer) {
  const date = feedDateKey();
  const actions = memory().feedActions
    .filter((action) => action.userId === viewer.id && action.date === date)
    .map((action) => ({ targetUserId: action.targetUserId, action: action.action }));
  return usageFromActions(viewer, actions);
}

export async function getFeedUsage(viewer: Viewer): Promise<FeedUsage> {
  if (viewer.isSeed) return emptyFeedUsage(viewer.tier);
  const sql = database();
  if (!sql) return memoryFeedUsage(viewer);
  const data = await sql`select target_user_id, action from feed_actions
    where user_id = ${viewer.id} and action_date = ${feedDateKey()}`;
  return usageFromActions(viewer, (data ?? []).map((row) => ({ targetUserId: String(row.target_user_id), action: String(row.action) as FeedActionChoice })));
}

export async function recordFeedAction(viewer: Viewer, targetUserId: string, action: FeedActionChoice) {
  if (viewer.isSeed) throw new Error('Demo feed actions are stored in this browser.');
  if (!(await listFeed(viewer)).some((profile) => profile.id === targetUserId)) throw new Error('That profile is not available in your feed.');
  const usage = await getFeedUsage(viewer);
  if (usage.seenIds.includes(targetUserId)) return usage;
  if (usage.remaining <= 0) throw new Error('Your daily swipe allowance is used up.');

  const sql = database();
  if (sql) {
    const day = feedDateKey();
    await sql.begin(async tx => {
      await tx`select id from users where id = ${viewer.id} for update`;
      const [current] = await tx`select count(*) as used, bool_or(target_user_id = ${targetUserId}) as seen
        from feed_actions where user_id = ${viewer.id} and action_date = ${day}`;
      if (current.seen) return;
      if (Number(current.used) >= usage.allowance) throw new Error('Your daily swipe allowance is used up.');
      await tx`insert into feed_actions (user_id,target_user_id,action,action_date) values (${viewer.id},${targetUserId},${action},${day})`;
    });
    return getFeedUsage(viewer);
  }

  memory().feedActions.push({ userId: viewer.id, targetUserId, action, date: feedDateKey() });
  return memoryFeedUsage(viewer);
}

export async function resetDatingActivity(viewer: Viewer) {
  const sql = database();
  if (!sql) {
    const store = memory();
    store.feedActions = store.feedActions.filter((item) => item.userId !== viewer.id);
    store.intros = store.intros.filter((intro) => intro.fromUserId !== viewer.id && intro.toUserId !== viewer.id);
    store.matches = store.matches.filter((match) => match.aUserId !== viewer.id && match.bUserId !== viewer.id);
    for (const [sessionId, session] of store.sessions) {
      if (session.userId === viewer.id && session.targetUserId) store.sessions.delete(sessionId);
    }
    return;
  }

  await sql.begin(async tx => {
    await tx`delete from intros where from_user_id = ${viewer.id} or to_user_id = ${viewer.id}`;
    await tx`delete from matches where a_user_id = ${viewer.id} or b_user_id = ${viewer.id}`;
    await tx`delete from sessions where user_id = ${viewer.id} and target_user_id is not null`;
    await tx`delete from feed_actions where user_id = ${viewer.id}`;
  });
}

export async function updateProfile(viewer: Viewer, patch: { displayName?: string; gender?: Gender; bio?: string; interests?: string[]; seeking?: Gender[]; photoUrl?: string; photos?: string[]; prompts?: ProfilePrompt[]; age?: number; pronouns?: string; location?: string; occupation?: string; education?: string; hometown?: string; heightCm?: number; datingIntent?: DatingIntent; relationshipStyle?: RelationshipStyle; voicePrompt?: string; voiceUrl?: string; voiceDurationSeconds?: number | null; visible?: boolean; ageConfirmed?: boolean }) {
  const sql = database();
  const effectiveVisible = Boolean(patch.visible && viewer.rating >= 1200);
  if (!sql) {
    const override: Partial<Profile> = { ...memory().profileOverrides.get(viewer.id) };
    if (patch.displayName !== undefined) override.displayName = patch.displayName;
    if (patch.gender !== undefined) override.gender = patch.gender;
    if (patch.seeking !== undefined) override.seeking = patch.seeking;
    if (patch.bio !== undefined) override.bio = patch.bio;
    if (patch.interests !== undefined) override.interests = patch.interests;
    if (patch.photoUrl !== undefined) override.photoUrl = patch.photoUrl;
    if (patch.photos !== undefined) override.photos = patch.photos;
    if (patch.prompts !== undefined) override.prompts = patch.prompts;
    if (patch.age !== undefined) override.age = patch.age;
    if (patch.pronouns !== undefined) override.pronouns = patch.pronouns;
    if (patch.location !== undefined) override.location = patch.location;
    if (patch.occupation !== undefined) override.occupation = patch.occupation;
    if (patch.education !== undefined) override.education = patch.education;
    if (patch.hometown !== undefined) override.hometown = patch.hometown;
    if (patch.heightCm !== undefined) override.heightCm = patch.heightCm;
    if (patch.datingIntent !== undefined) override.datingIntent = patch.datingIntent;
    if (patch.relationshipStyle !== undefined) override.relationshipStyle = patch.relationshipStyle;
    if (patch.voicePrompt !== undefined) override.voicePrompt = patch.voicePrompt;
    if (patch.voiceUrl !== undefined) override.voiceUrl = patch.voiceUrl;
    if (patch.voiceDurationSeconds !== undefined) override.voiceDurationSeconds = patch.voiceDurationSeconds;
    if (patch.visible !== undefined) {
      override.visible = effectiveVisible;
      override.visibilityOptIn = patch.visible;
    }
    if (patch.ageConfirmed) override.ageVerified = true;
    memory().profileOverrides.set(viewer.id, override);
    return getProfile(viewer.id);
  }
  const userPatch: Record<string, string | number | boolean | null> = {};
  if (patch.displayName !== undefined) userPatch.display_name = patch.displayName;
  if (patch.gender !== undefined) userPatch.gender = patch.gender;
  if (patch.seeking !== undefined) userPatch.seeking = '{'+patch.seeking.join(',')+'}';
  const profilePatch: Record<string, string | number | boolean | null | ReturnType<typeof sql.json>> = {};
  if (patch.bio !== undefined) profilePatch.bio = patch.bio;
  if (patch.interests !== undefined) profilePatch.interests = sql.json(patch.interests);
  if (patch.photoUrl !== undefined) profilePatch.photo_url = patch.photoUrl || null;
  if (patch.photos !== undefined) profilePatch.photos = sql.json(patch.photos);
  if (patch.prompts !== undefined) profilePatch.prompts = sql.json(patch.prompts);
  if (patch.age !== undefined) profilePatch.age = patch.age;
  if (patch.pronouns !== undefined) profilePatch.pronouns = patch.pronouns;
  if (patch.location !== undefined) profilePatch.location = patch.location;
  if (patch.occupation !== undefined) profilePatch.occupation = patch.occupation;
  if (patch.education !== undefined) profilePatch.education = patch.education;
  if (patch.hometown !== undefined) profilePatch.hometown = patch.hometown;
  if (patch.heightCm !== undefined) profilePatch.height_cm = patch.heightCm;
  if (patch.datingIntent !== undefined) profilePatch.dating_intent = patch.datingIntent;
  if (patch.relationshipStyle !== undefined) profilePatch.relationship_style = patch.relationshipStyle;
  if (patch.voicePrompt !== undefined) profilePatch.voice_prompt = patch.voicePrompt;
  if (patch.voiceUrl !== undefined) profilePatch.voice_url = patch.voiceUrl || null;
  if (patch.voiceDurationSeconds !== undefined) profilePatch.voice_duration_seconds = patch.voiceDurationSeconds;
  if (patch.ageConfirmed) profilePatch.age_verified_at = new Date().toISOString();
  if (patch.visible !== undefined) {
    profilePatch.visibility_opt_in = patch.visible;
    profilePatch.visible = effectiveVisible;
  }
  await sql.begin(async tx => {
    if (Object.keys(userPatch).length && !viewer.isSeed) await tx`update users set ${tx(userPatch)} where id = ${viewer.id}`;
    if (Object.keys(profilePatch).length) await tx`update profiles set ${tx(profilePatch)} where user_id = ${viewer.id}`;
  });
  return getProfile(viewer.id);
}

function mapSession(row: Record<string, unknown>): TrainerSession {
  return {
    id: String(row.id),
    userId: row.user_id ? String(row.user_id) : null,
    scenarioId: String(row.scenario_id),
    targetUserId: row.target_user_id ? String(row.target_user_id) : null,
    transcript: (row.transcript ?? []) as TranscriptTurn[],
    vibe: Number(row.vibe_final ?? 50),
    status: String(row.status ?? 'active') as TrainerSession['status'],
    score: row.scores && Object.keys(row.scores as object).length ? row.scores as SessionScore : null,
    createdAt: String(row.created_at)
  };
}

export async function createSession(userId: string | null, scenarioId: string, targetUserId: string | null) {
  const scenario = await getScenario(scenarioId, userId);
  if (!scenario) throw new Error('Scenario not found');
  if (targetUserId && !(await getProfile(targetUserId))) throw new Error('Target profile not found');
  const sql = database();
  const transcript: TranscriptTurn[] = scenario.openingLine ? [{ role: 'persona', text: scenario.openingLine, at: 0 }] : [];
  if (!sql) {
    const session: TrainerSession = { id: crypto.randomUUID(), userId, scenarioId, targetUserId, transcript, vibe: 50, status: 'active', score: null, createdAt: new Date().toISOString() };
    memory().sessions.set(session.id, session);
    return session;
  }
  const [data] = await sql`insert into sessions (user_id, scenario_id, target_user_id, transcript)
    values (${userId}, ${scenarioId}, ${targetUserId}, ${sql.json(transcript)}::jsonb) returning *`;
  return mapSession(data as Record<string, unknown>);
}

export async function getSession(id: string) {
  const sql = database();
  if (!sql) return memory().sessions.get(id) ?? null;
  const [data] = await sql`select * from sessions where id = ${id}`;
  return data ? mapSession(data as Record<string, unknown>) : null;
}

export async function saveTurn(id: string, transcript: TranscriptTurn[], vibe: number, leaving: boolean) {
  const session = await getSession(id);
  if (!session || session.status !== 'active') throw new Error('Session is not active');
  const status: TrainerSession['status'] = leaving || vibe <= 0 ? 'left' : 'active';
  const sql = database();
  if (!sql) {
    const next = { ...session, transcript, vibe, status };
    memory().sessions.set(id, next);
    return next;
  }
  const [data] = await sql`update sessions set transcript = ${sql.json(transcript)}::jsonb, vibe_final = ${vibe}, status = ${status}
    where id = ${id} and status = 'active' and transcript = ${sql.json(transcript.slice(0, -2))}::jsonb returning *`;
  if (!data) throw new Error('This conversation changed. Refresh to continue.');
  return mapSession(data as Record<string, unknown>);
}

export async function finalizeSession(id: string, score: SessionScore) {
  const session = await getSession(id);
  if (!session) throw new Error('Session not found');
  if (session.score) return session;
  const sql = database();
  if (!sql) {
    const next = { ...session, score, status: 'scored' as const };
    const store = memory();
    store.sessions.set(id, next);
    if (session.userId && !session.targetUserId) {
      const recent = Array.from(store.sessions.values()).filter(item => item.userId === session.userId && !item.targetUserId && item.score)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
      const rating = Math.round(recent.reduce((sum, item) => sum + item.score!.aura, 0) / recent.length);
      const profile = await getProfile(session.userId);
      store.profileOverrides.set(session.userId, { ...store.profileOverrides.get(session.userId), rating, tier: tierForRating(rating), visible: Boolean(profile?.visibilityOptIn) && rating >= 1200 });
    }
    return next;
  }
  return sql.begin(async tx => {
    if (session.userId) await tx`select id from users where id = ${session.userId} for update`;
    const [saved] = await tx`update sessions set scores = ${tx.json(score)}::jsonb, status = 'scored', score_version = ${score.scoreVersion}
      where id = ${id} and status <> 'scored' returning *`;
    if (!saved) {
      const [existing] = await tx`select * from sessions where id = ${id}`;
      return mapSession(existing);
    }
    if (session.userId && !session.targetUserId) {
      const [average] = await tx`select round(avg(aura))::int as rating from (
        select (scores->>'aura')::int as aura from sessions where user_id = ${session.userId} and target_user_id is null
        and status = 'scored' order by created_at desc limit 10) recent`;
      await tx`update users set rating = ${average.rating}, tier = ${tierForRating(average.rating)} where id = ${session.userId}`;
    }
    return mapSession(saved);
  });
}

export async function createIntro(viewer: Viewer, sessionId: string, opener: string) {
  const session = await getSession(sessionId);
  if (!session || session.userId !== viewer.id || !session.targetUserId || !session.score || session.score.aura < INTRO_PASS_SCORE || session.status !== 'scored') throw new Error('A passing practice session is required');
  const target = await getProfile(session.targetUserId);
  if (!target || viewer.isSeed !== target.isSeed) throw new Error('Demo and live identities cannot be mixed');
  const sql = database();
  if (!sql) {
    const existing = memory().intros.find((intro) => intro.practiceSessionId === sessionId);
    if (existing) return existing;
    const intro: Intro = { id: crypto.randomUUID(), fromUserId: viewer.id, toUserId: target.id, practiceSessionId: sessionId, opener, status: 'pending', createdAt: new Date().toISOString() };
    memory().intros.push(intro);
    return intro;
  }
  const [data] = await sql`insert into intros (from_user_id,to_user_id,practice_session_id,opener)
    values (${viewer.id},${target.id},${sessionId},${opener}) on conflict (practice_session_id)
    do update set practice_session_id = excluded.practice_session_id returning *`;
  return { id: String(data.id), fromUserId: String(data.from_user_id), toUserId: String(data.to_user_id), practiceSessionId: String(data.practice_session_id), opener: String(data.opener), status: data.status as Intro['status'], createdAt: String(data.created_at) };
}

export async function listIntros(viewerId: string) {
  const sql = database();
  if (!sql) return memory().intros.filter((intro) => intro.fromUserId === viewerId || intro.toUserId === viewerId);
  const data = await sql`select * from intros where from_user_id = ${viewerId} or to_user_id = ${viewerId} order by created_at desc`;
  return (data ?? []).map((row) => ({ id: String(row.id), fromUserId: String(row.from_user_id), toUserId: String(row.to_user_id), practiceSessionId: String(row.practice_session_id), opener: String(row.opener), status: row.status as Intro['status'], createdAt: String(row.created_at) }));
}

export async function acceptIntro(viewer: Viewer, introId: string) {
  const intros = await listIntros(viewer.id);
  const intro = intros.find((item) => item.id === introId && item.toUserId === viewer.id);
  if (!intro) throw new Error('Intro not found');
  const sql = database();
  if (!sql) {
    intro.status = 'accepted';
    const existing = memory().matches.find((match) => [match.aUserId, match.bUserId].includes(intro.fromUserId) && [match.aUserId, match.bUserId].includes(intro.toUserId));
    if (existing) return existing;
    const match: Match = { id: crypto.randomUUID(), aUserId: intro.fromUserId, bUserId: intro.toUserId, status: 'active', messages: [] };
    memory().matches.push(match);
    return match;
  }
  const pairKey = [intro.fromUserId, intro.toUserId].sort().join(':');
  const data = await sql.begin(async tx => {
    const [accepted] = await tx`update intros set status = 'accepted' where id = ${introId} and to_user_id = ${viewer.id}
      and status in ('pending','accepted') returning id`;
    if (!accepted) throw new Error('Intro is unavailable');
    const [match] = await tx`insert into matches (a_user_id,b_user_id,pair_key) values (${intro.fromUserId},${intro.toUserId},${pairKey})
      on conflict (pair_key) do update set pair_key = excluded.pair_key where matches.status = 'active' returning *`;
    if (!match) throw new Error('Match is unavailable');
    return match;
  });
  return { id: String(data.id), aUserId: String(data.a_user_id), bUserId: String(data.b_user_id), status: 'active' as const, messages: [] };
}

export async function listMatches(viewerId: string) {
  const sql = database();
  if (!sql) return memory().matches.filter((match) => match.aUserId === viewerId || match.bUserId === viewerId);
  const data = await sql`select * from matches where (a_user_id = ${viewerId} or b_user_id = ${viewerId}) and status = 'active'`;
  return (data ?? []).map((row) => ({ id: String(row.id), aUserId: String(row.a_user_id), bUserId: String(row.b_user_id), status: 'active' as const, messages: [] }));
}

export async function listMessages(viewer: Viewer, matchId: string) {
  const match = (await listMatches(viewer.id)).find((item) => item.id === matchId);
  if (!match) throw new Error('Match not found');
  const sql = database();
  if (!sql) return memory().matches.find((item) => item.id === matchId)?.messages ?? [];
  const data = await sql`select * from messages where match_id = ${matchId} order by created_at, id`;
  return (data ?? []).map((row) => ({ id: String(row.id), matchId: String(row.match_id), senderId: String(row.sender_id), body: String(row.body), createdAt: String(row.created_at) }));
}

export async function sendMessage(viewer: Viewer, matchId: string, body: string) {
  await listMessages(viewer, matchId);
  const sql = database();
  if (!sql) {
    const message: MatchMessage = { id: crypto.randomUUID(), matchId, senderId: viewer.id, body, createdAt: new Date().toISOString() };
    const match = memory().matches.find((item) => item.id === matchId);
    match?.messages.push(message);
    return message;
  }
  const [data] = await sql`insert into messages (match_id,sender_id,body)
    select id,${viewer.id},${body} from matches where id = ${matchId} and status = 'active' and ${viewer.id} in (a_user_id,b_user_id) returning *`;
  if (!data) throw new Error('Match is unavailable');
  return { id: String(data.id), matchId: String(data.match_id), senderId: String(data.sender_id), body: String(data.body), createdAt: String(data.created_at) };
}

export async function getCourseProgress(userId: string) {
  const sql = database();
  if (!sql) return Array.from(memory().courseProgress.get(userId) ?? []);
  const data = await sql`select lesson_id from course_progress where user_id = ${userId}`;
  return (data ?? []).map((row) => String(row.lesson_id));
}

export async function completeCourseLesson(userId: string, lessonId: string) {
  const sql = database();
  if (!sql) {
    const progress = memory().courseProgress.get(userId) ?? new Set<string>();
    progress.add(lessonId);
    memory().courseProgress.set(userId, progress);
    return Array.from(progress);
  }
  await sql`insert into course_progress (user_id,lesson_id) values (${userId},${lessonId}) on conflict do nothing`;
  return getCourseProgress(userId);
}

export async function resetCourseProgress(userId: string) {
  const sql = database();
  if (!sql) {
    memory().courseProgress.delete(userId);
    return [];
  }
  await sql`delete from course_progress where user_id = ${userId}`;
  return [];
}

export async function getJourneyProgress(viewer: Viewer): Promise<JourneyProgress> {
  if (viewer.isSeed) return { profileComplete: true, foundationCompleted: FOUNDATION_LESSON_IDS.length, foundationRequired: FOUNDATION_LESSON_IDS.length, dailyChallengesCompleted: DAILY_CHALLENGES_REQUIRED, dailyChallengesRequired: DAILY_CHALLENGES_REQUIRED, datingUnlocked: true };
  const [profile, completedLessons, scenarios] = await Promise.all([getProfile(viewer.id), getCourseProgress(viewer.id), listScenarios()]);
  const dailyScenarioIds = new Set(scenarios.filter((scenario) => scenario.kind === 'daily').map((scenario) => scenario.id));
  const sql = database();
  let dailyChallengesCompleted = 0;
  if (!sql) {
    const dailyOrders = new Map(scenarios.filter((scenario) => scenario.kind === 'daily').map((scenario) => [scenario.id, scenario.dailyOrder]));
    dailyChallengesCompleted = Array.from(memory().sessions.values()).filter((session) => {
      if (session.userId !== viewer.id || session.status !== 'scored' || session.targetUserId || !dailyScenarioIds.has(session.scenarioId)) return false;
      const expected = dailyChallengeOrder(new Date(session.createdAt));
      return dailyOrders.get(session.scenarioId) === expected;
    }).length;
  } else {
    const data = await sql`select scenario_id, created_at from sessions where user_id = ${viewer.id} and status = 'scored' and target_user_id is null`;
    const dailyOrders = new Map(scenarios.filter((scenario) => scenario.kind === 'daily').map((scenario) => [scenario.id, scenario.dailyOrder]));
    dailyChallengesCompleted = (data ?? []).filter((session) => {
      const order = dailyOrders.get(String(session.scenario_id));
      const expected = dailyChallengeOrder(new Date(String(session.created_at)));
      return order === expected;
    }).length;
  }
  const foundationCompleted = FOUNDATION_LESSON_IDS.filter((lessonId) => completedLessons.includes(lessonId)).length;
  const profileComplete = isProfileComplete(profile);
  return {
    profileComplete,
    foundationCompleted,
    foundationRequired: FOUNDATION_LESSON_IDS.length,
    dailyChallengesCompleted,
    dailyChallengesRequired: DAILY_CHALLENGES_REQUIRED,
    datingUnlocked: profileComplete && foundationCompleted >= FOUNDATION_LESSON_IDS.length && dailyChallengesCompleted >= DAILY_CHALLENGES_REQUIRED
  };
}
