export type Gender = 'man' | 'woman' | 'nonbinary';
export type DataMode = 'demo' | 'live' | 'mixed';
export type TierName = 'NPC' | 'Certified Yapper' | 'Mid' | 'Rizzler' | 'Sigma' | 'Certified Aura Farmer';
export type DatingIntent = 'long-term' | 'long-term-open' | 'short-term-open' | 'figuring-it-out';
export type RelationshipStyle = 'monogamy' | 'non-monogamy' | 'open-to-either';

export type ProfilePrompt = {
  question: string;
  answer: string;
};

export type Viewer = {
  id: string;
  displayName: string;
  gender: Gender;
  seeking: Gender[];
  rating: number;
  tier: TierName;
  isSeed: boolean;
};

export type Profile = Viewer & {
  bio: string;
  interests: string[];
  photoUrl: string;
  photos: string[];
  prompts: ProfilePrompt[];
  age: number | null;
  pronouns: string;
  location: string;
  occupation: string;
  education: string;
  hometown: string;
  heightCm: number | null;
  datingIntent: DatingIntent | null;
  relationshipStyle: RelationshipStyle | null;
  voicePrompt: string;
  voiceUrl: string;
  voiceDurationSeconds: number | null;
  visibilityOptIn: boolean;
  visible: boolean;
  ageVerified: boolean;
};

export type Scenario = {
  id: string;
  slug: string;
  title: string;
  persona: string;
  setting: string;
  summary: string;
  objective: string;
  personaBrief: string;
  openingLine: string;
  coachFocus: string[];
  difficulty: number;
  dailyOrder: number | null;
  kind: 'daily' | 'fixture' | 'generated';
  isDaily: boolean;
  generatedBy?: string | null;
};

export type DmPracticeMessage = {
  role: 'user' | 'profile';
  text: string;
  at: number;
};

export type DmPracticeStatus = 'chatting' | 'number-shared' | 'ended';

export type JourneyProgress = {
  profileComplete: boolean;
  foundationCompleted: number;
  foundationRequired: number;
  dailyChallengesCompleted: number;
  dailyChallengesRequired: number;
  datingUnlocked: boolean;
};

export type FeedActionChoice = 'pass' | 'like';

export type FeedUsage = {
  date: string;
  allowance: number;
  used: number;
  remaining: number;
  seenIds: string[];
  likedIds: string[];
};

export type TranscriptTurn = {
  role: 'user' | 'persona';
  text: string;
  at: number;
};

export type SessionScore = {
  aura: number;
  yapRatio: number;
  ickCount: number;
  curiosity: number;
  recovery: number;
  tier: TierName;
  lowlight: { at: string; quote: string };
  tips: [string, string, string];
  scoreVersion: string;
};

export type TrainerSession = {
  id: string;
  userId: string | null;
  scenarioId: string;
  targetUserId: string | null;
  transcript: TranscriptTurn[];
  vibe: number;
  status: 'active' | 'completed' | 'left' | 'scored';
  score: SessionScore | null;
  createdAt: string;
};

export type Intro = {
  id: string;
  fromUserId: string;
  toUserId: string;
  practiceSessionId: string;
  opener: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
};

export type MatchMessage = {
  id: string;
  matchId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export type Match = {
  id: string;
  aUserId: string;
  bUserId: string;
  status: 'active';
  messages: MatchMessage[];
};

export type CourseLesson = {
  id: string;
  title: string;
  principle: string;
  learningGoal: string;
  teach: string;
  psychology: string;
  steps: string[];
  examples: Array<{
    label: string;
    line: string;
    explanation: string;
    effective: boolean;
  }>;
  spoken: string;
  quiz: {
    question: string;
    choices: string[];
    correctIndex: number;
    explanation: string;
  };
  practice: {
    context: string;
    prompt: string;
    modelAnswer: string;
    criteria: CoursePracticeCriterion[];
  };
};

export type CoursePracticeCriterion = {
  id: string;
  label: string;
  hint: string;
  test:
    | { kind: 'wordRange'; min: number; max: number }
    | { kind: 'sentenceRange'; min: number; max: number }
    | { kind: 'questionCount'; min: number; max: number }
    | { kind: 'containsAny'; terms: string[] }
    | { kind: 'containsGroups'; groups: string[][] }
    | { kind: 'avoids'; terms: string[] };
};

export type CourseModule = {
  id: string;
  title: string;
  description: string;
  lessons: CourseLesson[];
};
