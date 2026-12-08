import { demoProfiles, demoScenarios } from '@/lib/demoData';
import { getDataMode, includesByMode } from '@/lib/dataMode';
import { getSupabaseAdmin } from '@/lib/supabaseServer';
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
    photos: row.photos?.length ? row.photos : [fallbackPhoto],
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

export async function listProfiles() {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return demoProfiles.map((profile) => ({ ...profile, ...memory().profileOverrides.get(profile.id) }));
  }
  const fullFields = 'user_id,bio,interests,photo_url,photos,prompts,age,pronouns,location,occupation,education,hometown,height_cm,dating_intent,relationship_style,voice_prompt,voice_url,voice_duration_seconds,visible,visibility_opt_in,age_verified_at,users!inner(id,display_name,gender,seeking,rating,tier,is_seed)';
  const full = await admin.from('profiles').select(fullFields);
  if (!full.error) return (full.data as unknown as ProfileRow[]).map(mapProfile);
  if (!['42703', 'PGRST204'].includes(full.error.code ?? '')) throw full.error;
  const richFields = 'user_id,bio,interests,photo_url,photos,prompts,age,pronouns,location,occupation,education,hometown,height_cm,dating_intent,relationship_style,visible,visibility_opt_in,age_verified_at,users!inner(id,display_name,gender,seeking,rating,tier,is_seed)';
  const rich = await admin.from('profiles').select(richFields);
  if (!rich.error) return (rich.data as unknown as ProfileRow[]).map(mapProfile);
  if (!['42703', 'PGRST204'].includes(rich.error.code ?? '')) throw rich.error;
  const legacy = await admin.from('profiles').select('user_id,bio,interests,photo_url,visible,visibility_opt_in,age_verified_at,users!inner(id,display_name,gender,seeking,rating,tier,is_seed)');
  if (legacy.error) throw legacy.error;
  return (legacy.data as unknown as ProfileRow[]).map(mapProfile);
}

export async function getProfile(userId: string) {
  return (await listProfiles()).find((profile) => profile.id === userId) ?? null;
}

export async function listSeedProfiles() {
  return (await listProfiles()).filter((profile) => profile.isSeed);
}

export async function listScenarios(userId?: string | null): Promise<Scenario[]> {
  const admin = getSupabaseAdmin();
  const currentDailyOrder = dailyChallengeOrder();
  if (!admin) return [...demoScenarios, ...Array.from(memory().generatedScenarios.values()).filter(scene => scene.generatedBy === userId)].map((scenario) => ({ ...scenario, isDaily: scenario.kind === 'daily' && scenario.dailyOrder === currentDailyOrder }));
  const query = admin.from('scenarios').select('id,slug,title,persona,setting,summary,objective,persona_brief,opening_line,coach_focus,difficulty,daily_order,is_daily,scenario_kind,generated_by').order('daily_order').retry(false).abortSignal(AbortSignal.timeout(3000));
  const full = await (userId ? query.or(`scenario_kind.neq.generated,generated_by.eq.${userId}`) : query.neq('scenario_kind', 'generated'));
  const legacy = full.error && ['42703', 'PGRST204'].includes(full.error.code ?? '')
    ? await admin.from('scenarios').select('id,slug,title,persona,setting,summary,objective,persona_brief,opening_line,coach_focus,difficulty,daily_order,is_daily').order('daily_order')
    : null;
  const error = full.error && !legacy ? full.error : legacy?.error;
  if (error) throw error;
  const data = full.error ? legacy?.data : full.data;
  return (data ?? []).map((value) => {
    const row = value as Record<string, unknown>;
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
  const admin = getSupabaseAdmin();
  if (!admin) {
    memory().generatedScenarios.set(scenario.id, scenario);
    return scenario;
  }
  const { data, error } = await admin.from('scenarios').insert({
    id: scenario.id, slug: scenario.slug, title: scenario.title, persona: scenario.persona, setting: scenario.setting,
    summary: scenario.summary, objective: scenario.objective, persona_brief: scenario.personaBrief,
    opening_line: scenario.openingLine, coach_focus: scenario.coachFocus, difficulty: scenario.difficulty,
    daily_order: null, is_daily: false, scenario_kind: 'generated', generated_by: userId
  }).select('id').single();
  if (error) throw error;
  return { ...scenario, id: String(data.id) };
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

function feedTableMissing(error: { code?: string; message?: string }) {
  return error.code === '42P01' || error.code === 'PGRST205';
}

export async function getFeedUsage(viewer: Viewer): Promise<FeedUsage> {
  if (viewer.isSeed) return emptyFeedUsage(viewer.tier);
  const admin = getSupabaseAdmin();
  if (!admin) return memoryFeedUsage(viewer);
  const { data, error } = await admin.from('feed_actions').select('target_user_id,action').eq('user_id', viewer.id).eq('action_date', feedDateKey());
  if (error) {
    if (feedTableMissing(error)) return memoryFeedUsage(viewer);
    throw error;
  }
  return usageFromActions(viewer, (data ?? []).map((row) => ({ targetUserId: String(row.target_user_id), action: String(row.action) as FeedActionChoice })));
}

export async function recordFeedAction(viewer: Viewer, targetUserId: string, action: FeedActionChoice) {
  if (viewer.isSeed) throw new Error('Demo feed actions are stored in this browser.');
  if (!(await listFeed(viewer)).some((profile) => profile.id === targetUserId)) throw new Error('That profile is not available in your feed.');
  const usage = await getFeedUsage(viewer);
  if (usage.seenIds.includes(targetUserId)) return usage;
  if (usage.remaining <= 0) throw new Error('Your daily swipe allowance is used up.');

  const admin = getSupabaseAdmin();
  if (admin) {
    const { error } = await admin.from('feed_actions').insert({ user_id: viewer.id, target_user_id: targetUserId, action, action_date: feedDateKey() });
    if (!error || error.code === '23505') return getFeedUsage(viewer);
    if (!feedTableMissing(error)) throw error;
  }

  memory().feedActions.push({ userId: viewer.id, targetUserId, action, date: feedDateKey() });
  return memoryFeedUsage(viewer);
}

export async function resetDatingActivity(viewer: Viewer) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    const store = memory();
    store.feedActions = store.feedActions.filter((item) => item.userId !== viewer.id);
    store.intros = store.intros.filter((intro) => intro.fromUserId !== viewer.id && intro.toUserId !== viewer.id);
    store.matches = store.matches.filter((match) => match.aUserId !== viewer.id && match.bUserId !== viewer.id);
    for (const [sessionId, session] of store.sessions) {
      if (session.userId === viewer.id && session.targetUserId) store.sessions.delete(sessionId);
    }
    return;
  }

  const { error: introError } = await admin.from('intros').delete().or(`from_user_id.eq.${viewer.id},to_user_id.eq.${viewer.id}`);
  if (introError) throw introError;
  const { error: matchError } = await admin.from('matches').delete().or(`a_user_id.eq.${viewer.id},b_user_id.eq.${viewer.id}`);
  if (matchError) throw matchError;
  const { error: sessionError } = await admin.from('sessions').delete().eq('user_id', viewer.id).not('target_user_id', 'is', null);
  if (sessionError) throw sessionError;
  const { error: feedError } = await admin.from('feed_actions').delete().eq('user_id', viewer.id);
  if (feedError && !feedTableMissing(feedError)) throw feedError;
}

export async function updateProfile(viewer: Viewer, patch: { displayName?: string; gender?: Gender; bio?: string; interests?: string[]; seeking?: Gender[]; photoUrl?: string; photos?: string[]; prompts?: ProfilePrompt[]; age?: number; pronouns?: string; location?: string; occupation?: string; education?: string; hometown?: string; heightCm?: number; datingIntent?: DatingIntent; relationshipStyle?: RelationshipStyle; voicePrompt?: string; voiceUrl?: string; voiceDurationSeconds?: number | null; visible?: boolean; ageConfirmed?: boolean }) {
  const admin = getSupabaseAdmin();
  const effectiveVisible = Boolean(patch.visible && viewer.rating >= 1200);
  if (!admin) {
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
  const userPatch: Record<string, unknown> = {};
  if (patch.displayName !== undefined) userPatch.display_name = patch.displayName;
  if (patch.gender !== undefined) userPatch.gender = patch.gender;
  if (patch.seeking !== undefined) userPatch.seeking = patch.seeking;
  if (Object.keys(userPatch).length) {
    const { error } = await admin.from('users').update(userPatch).eq('id', viewer.id).eq('is_seed', false);
    if (error) throw error;
  }
  const profilePatch: Record<string, unknown> = {};
  if (patch.bio !== undefined) profilePatch.bio = patch.bio;
  if (patch.interests !== undefined) profilePatch.interests = patch.interests;
  if (patch.photoUrl !== undefined) profilePatch.photo_url = patch.photoUrl || null;
  if (patch.photos !== undefined) profilePatch.photos = patch.photos;
  if (patch.prompts !== undefined) profilePatch.prompts = patch.prompts;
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
  if (Object.keys(profilePatch).length) {
    const { error } = await admin.from('profiles').update(profilePatch).eq('user_id', viewer.id);
    if (error) throw error;
  }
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
  const admin = getSupabaseAdmin();
  const transcript: TranscriptTurn[] = scenario.openingLine ? [{ role: 'persona', text: scenario.openingLine, at: 0 }] : [];
  if (!admin) {
    const session: TrainerSession = { id: crypto.randomUUID(), userId, scenarioId, targetUserId, transcript, vibe: 50, status: 'active', score: null, createdAt: new Date().toISOString() };
    memory().sessions.set(session.id, session);
    return session;
  }
  const { data, error } = await admin.from('sessions').insert({ user_id: userId, scenario_id: scenarioId, target_user_id: targetUserId, transcript, scores: {}, vibe_final: 50, status: 'active', score_version: '1.0.0' }).select('*').single();
  if (error) throw error;
  return mapSession(data as Record<string, unknown>);
}

export async function getSession(id: string) {
  const admin = getSupabaseAdmin();
  if (!admin) return memory().sessions.get(id) ?? null;
  const { data, error } = await admin.from('sessions').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? mapSession(data as Record<string, unknown>) : null;
}

export async function saveTurn(id: string, transcript: TranscriptTurn[], vibe: number, leaving: boolean) {
  const session = await getSession(id);
  if (!session || session.status !== 'active') throw new Error('Session is not active');
  const status: TrainerSession['status'] = leaving || vibe <= 0 ? 'left' : 'active';
  const admin = getSupabaseAdmin();
  if (!admin) {
    const next = { ...session, transcript, vibe, status };
    memory().sessions.set(id, next);
    return next;
  }
  const { data, error } = await admin.from('sessions').update({ transcript, vibe_final: vibe, status }).eq('id', id).eq('status', 'active').select('*').single();
  if (error) throw error;
  return mapSession(data as Record<string, unknown>);
}

export async function finalizeSession(id: string, score: SessionScore) {
  const session = await getSession(id);
  if (!session) throw new Error('Session not found');
  if (session.score) return session;
  const admin = getSupabaseAdmin();
  if (!admin) {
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
  const { data, error } = await admin.from('sessions').update({ scores: score, status: 'scored', score_version: score.scoreVersion }).eq('id', id).select('*').single();
  if (error) throw error;
  if (session.userId && !session.targetUserId) {
    const { data: recent } = await admin.from('sessions').select('scores').eq('user_id', session.userId).is('target_user_id', null).eq('status', 'scored').order('created_at', { ascending: false }).limit(10);
    const values = (recent ?? []).map((row) => Number((row.scores as Record<string, unknown>)?.aura)).filter(Number.isFinite);
    if (values.length) {
      const rating = Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
      await admin.from('users').update({ rating, tier: tierForRating(rating) }).eq('id', session.userId);
      await admin.from('profiles').update({ visible: rating >= 1200 }).eq('user_id', session.userId).eq('visibility_opt_in', true);
    }
  }
  return mapSession(data as Record<string, unknown>);
}

export async function createIntro(viewer: Viewer, sessionId: string, opener: string) {
  const session = await getSession(sessionId);
  if (!session || session.userId !== viewer.id || !session.targetUserId || !session.score || session.score.aura < INTRO_PASS_SCORE || session.status !== 'scored') throw new Error('A passing practice session is required');
  const target = await getProfile(session.targetUserId);
  if (!target || viewer.isSeed !== target.isSeed) throw new Error('Demo and live identities cannot be mixed');
  const admin = getSupabaseAdmin();
  if (!admin) {
    const existing = memory().intros.find((intro) => intro.practiceSessionId === sessionId);
    if (existing) return existing;
    const intro: Intro = { id: crypto.randomUUID(), fromUserId: viewer.id, toUserId: target.id, practiceSessionId: sessionId, opener, status: 'pending', createdAt: new Date().toISOString() };
    memory().intros.push(intro);
    return intro;
  }
  const { data, error } = await admin.from('intros').upsert({ from_user_id: viewer.id, to_user_id: target.id, practice_session_id: sessionId, opener, status: 'pending' }, { onConflict: 'practice_session_id' }).select('*').single();
  if (error) throw error;
  return { id: String(data.id), fromUserId: String(data.from_user_id), toUserId: String(data.to_user_id), practiceSessionId: String(data.practice_session_id), opener: String(data.opener), status: data.status as Intro['status'], createdAt: String(data.created_at) };
}

export async function listIntros(viewerId: string) {
  const admin = getSupabaseAdmin();
  if (!admin) return memory().intros.filter((intro) => intro.fromUserId === viewerId || intro.toUserId === viewerId);
  const { data, error } = await admin.from('intros').select('*').or(`from_user_id.eq.${viewerId},to_user_id.eq.${viewerId}`).order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.id), fromUserId: String(row.from_user_id), toUserId: String(row.to_user_id), practiceSessionId: String(row.practice_session_id), opener: String(row.opener), status: row.status as Intro['status'], createdAt: String(row.created_at) }));
}

export async function acceptIntro(viewer: Viewer, introId: string) {
  const intros = await listIntros(viewer.id);
  const intro = intros.find((item) => item.id === introId && item.toUserId === viewer.id);
  if (!intro) throw new Error('Intro not found');
  const admin = getSupabaseAdmin();
  if (!admin) {
    intro.status = 'accepted';
    const existing = memory().matches.find((match) => [match.aUserId, match.bUserId].includes(intro.fromUserId) && [match.aUserId, match.bUserId].includes(intro.toUserId));
    if (existing) return existing;
    const match: Match = { id: crypto.randomUUID(), aUserId: intro.fromUserId, bUserId: intro.toUserId, status: 'active', messages: [] };
    memory().matches.push(match);
    return match;
  }
  await admin.from('intros').update({ status: 'accepted' }).eq('id', intro.id).eq('to_user_id', viewer.id);
  const pairKey = [intro.fromUserId, intro.toUserId].sort().join(':');
  const { data, error } = await admin.from('matches').upsert({ a_user_id: intro.fromUserId, b_user_id: intro.toUserId, pair_key: pairKey, status: 'active' }, { onConflict: 'pair_key' }).select('*').single();
  if (error) throw error;
  return { id: String(data.id), aUserId: String(data.a_user_id), bUserId: String(data.b_user_id), status: 'active' as const, messages: [] };
}

export async function listMatches(viewerId: string) {
  const admin = getSupabaseAdmin();
  if (!admin) return memory().matches.filter((match) => match.aUserId === viewerId || match.bUserId === viewerId);
  const { data, error } = await admin.from('matches').select('*').or(`a_user_id.eq.${viewerId},b_user_id.eq.${viewerId}`).eq('status', 'active');
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.id), aUserId: String(row.a_user_id), bUserId: String(row.b_user_id), status: 'active' as const, messages: [] }));
}

export async function listMessages(viewer: Viewer, matchId: string) {
  const match = (await listMatches(viewer.id)).find((item) => item.id === matchId);
  if (!match) throw new Error('Match not found');
  const admin = getSupabaseAdmin();
  if (!admin) return memory().matches.find((item) => item.id === matchId)?.messages ?? [];
  const { data, error } = await admin.from('messages').select('*').eq('match_id', matchId).order('created_at');
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.id), matchId: String(row.match_id), senderId: String(row.sender_id), body: String(row.body), createdAt: String(row.created_at) }));
}

export async function sendMessage(viewer: Viewer, matchId: string, body: string) {
  await listMessages(viewer, matchId);
  const admin = getSupabaseAdmin();
  if (!admin) {
    const message: MatchMessage = { id: crypto.randomUUID(), matchId, senderId: viewer.id, body, createdAt: new Date().toISOString() };
    const match = memory().matches.find((item) => item.id === matchId);
    match?.messages.push(message);
    return message;
  }
  const { data, error } = await admin.from('messages').insert({ match_id: matchId, sender_id: viewer.id, body }).select('*').single();
  if (error) throw error;
  return { id: String(data.id), matchId: String(data.match_id), senderId: String(data.sender_id), body: String(data.body), createdAt: String(data.created_at) };
}

export async function getCourseProgress(userId: string) {
  const admin = getSupabaseAdmin();
  if (!admin) return Array.from(memory().courseProgress.get(userId) ?? []);
  const { data, error } = await admin.from('course_progress').select('lesson_id').eq('user_id', userId);
  if (error) throw error;
  return (data ?? []).map((row) => String(row.lesson_id));
}

export async function completeCourseLesson(userId: string, lessonId: string) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    const progress = memory().courseProgress.get(userId) ?? new Set<string>();
    progress.add(lessonId);
    memory().courseProgress.set(userId, progress);
    return Array.from(progress);
  }
  const { error } = await admin.from('course_progress').upsert({ user_id: userId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id' });
  if (error) throw error;
  return getCourseProgress(userId);
}

export async function resetCourseProgress(userId: string) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    memory().courseProgress.delete(userId);
    return [];
  }
  const { error } = await admin.from('course_progress').delete().eq('user_id', userId);
  if (error) throw error;
  return [];
}

export async function getJourneyProgress(viewer: Viewer): Promise<JourneyProgress> {
  if (viewer.isSeed) return { profileComplete: true, foundationCompleted: FOUNDATION_LESSON_IDS.length, foundationRequired: FOUNDATION_LESSON_IDS.length, dailyChallengesCompleted: DAILY_CHALLENGES_REQUIRED, dailyChallengesRequired: DAILY_CHALLENGES_REQUIRED, datingUnlocked: true };
  const [profile, completedLessons, scenarios] = await Promise.all([getProfile(viewer.id), getCourseProgress(viewer.id), listScenarios()]);
  const dailyScenarioIds = new Set(scenarios.filter((scenario) => scenario.kind === 'daily').map((scenario) => scenario.id));
  const admin = getSupabaseAdmin();
  let dailyChallengesCompleted = 0;
  if (!admin) {
    const dailyOrders = new Map(scenarios.filter((scenario) => scenario.kind === 'daily').map((scenario) => [scenario.id, scenario.dailyOrder]));
    dailyChallengesCompleted = Array.from(memory().sessions.values()).filter((session) => {
      if (session.userId !== viewer.id || session.status !== 'scored' || session.targetUserId || !dailyScenarioIds.has(session.scenarioId)) return false;
      const expected = dailyChallengeOrder(new Date(session.createdAt));
      return dailyOrders.get(session.scenarioId) === expected;
    }).length;
  } else {
    const { data, error } = await admin.from('sessions').select('scenario_id,created_at').eq('user_id', viewer.id).eq('status', 'scored').is('target_user_id', null);
    if (error) throw error;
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
