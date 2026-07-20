import type { DmPracticeMessage, Profile } from '@/lib/types';

const humorPattern = /\b(haha|lol|plot twist|bold|chaos|unhinged|criminal|suspicious|tragic|legendary|apparently|respectfully)\b|😂|😭/i;
const offAppPattern = /\b(numbers?|phone|text (me|you)|over text|off (the|this) app|grab (a )?(drink|coffee)|meet up|hang out|go out)\b/i;

function profileTerms(profile: Profile) {
  const text = [...profile.interests, profile.bio, ...profile.prompts.flatMap((prompt) => [prompt.question, prompt.answer])].join(' ').toLowerCase();
  return Array.from(new Set(text.match(/[a-z][a-z&'-]{3,}/g) ?? [])).filter((term) => !['with', 'that', 'this', 'from', 'your', 'about', 'could', 'would', 'have', 'their'].includes(term));
}

export function assessDmConversation(messages: DmPracticeMessage[], profile: Profile) {
  const userMessages = messages.filter((message) => message.role === 'user');
  const terms = profileTerms(profile);
  let momentum = 25;
  let questionCount = 0;
  let profileSpecificCount = 0;
  let humorCount = 0;
  let longMessages = 0;
  for (const message of userMessages) {
    const clean = message.text.trim();
    const words = clean.split(/\s+/).filter(Boolean).length;
    const questions = (clean.match(/\?/g) ?? []).length;
    const lower = clean.toLowerCase();
    momentum += words >= 4 && words <= 35 ? 4 : words > 55 ? -10 : -2;
    if (questions > 0) { questionCount += questions; momentum += 5; }
    if (questions > 1) momentum -= 6;
    if (terms.some((term) => lower.includes(term))) { profileSpecificCount += 1; momentum += 8; }
    if (humorPattern.test(clean)) { humorCount += 1; momentum += 6; }
    if (words > 55) longMessages += 1;
  }
  const latest = userMessages.at(-1)?.text ?? '';
  const offAppRequest = offAppPattern.test(latest);
  if (offAppRequest) momentum += 3;
  momentum = Math.max(0, Math.min(100, momentum));
  const qualified = userMessages.length >= 4 && momentum >= 58 && questionCount > 0 && (profileSpecificCount > 0 || humorCount > 0) && offAppRequest;
  const shouldEnd = userMessages.length >= 5 && momentum <= 12;
  return { momentum, userTurns: userMessages.length, questionCount, profileSpecificCount, humorCount, longMessages, offAppRequest, qualified, shouldEnd };
}

export function dmNextHint(assessment: ReturnType<typeof assessDmConversation>) {
  if (assessment.userTurns < 2) return 'Build one real thread before asking to leave the app.';
  if (!assessment.questionCount) return 'Show curiosity with one question that follows the conversation.';
  if (!assessment.profileSpecificCount && !assessment.humorCount) return 'Use a profile detail or add a little playful personality.';
  if (assessment.userTurns < 4) return 'Let the exchange breathe for another turn.';
  if (!assessment.offAppRequest) return 'The conversation has traction. Make a clear, low-pressure move off-app.';
  return 'Stay specific and make the invitation easy to accept or decline.';
}
