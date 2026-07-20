const screenTitle = document.getElementById('screen-title');
const screens = Array.from(document.querySelectorAll('.screen'));
const navItems = Array.from(document.querySelectorAll('.nav-item'));
const accentSwatches = Array.from(document.querySelectorAll('.accent-swatch'));
const variantButtons = Array.from(document.querySelectorAll('[data-result-variant]'));
const storyCard = document.querySelector('.story-card');
const variantNote = document.getElementById('variant-note');
const variantLabel = document.querySelector('[data-variant-label]');
const captionText = document.getElementById('caption-text');
const pttState = document.getElementById('ptt-state');
const feedNote = document.getElementById('feed-note');
const screenOrder = new Map([
  ['trainer', 'Trainer session'],
  ['fail', 'Fail state'],
  ['result', 'Result card'],
  ['scores', 'Score screen'],
  ['onboarding', 'Onboarding'],
  ['progress', 'Progress'],
  ['feed', 'Feed'],
  ['practice', 'Practice gate'],
  ['profile', 'Profile'],
  ['messages', 'Messages'],
]);

const captions = [
  'I brought a deck of questions, and none of them are about my job.',
  'No one asked, but I can explain the room in three bullet points.',
  'I am choosing curiosity over performance. Barely.',
  'My timing is excellent, apparently in a way that still feels suspicious.',
];

const resultVariants = {
  proud: {
    title: 'Proud run',
    note: 'High score, sharp layout, group-chat friendly.',
    className: 'story-proud',
    label: 'Rizzler',
    aura: '+1,820 Aura',
    quote: 'Peak cringe (0:34): "so anyway I use Arch btw"',
  },
  mid: {
    title: 'Mid run',
    note: 'Clean enough to share. Just enough embarrassment to be funny.',
    className: 'story-mid',
    label: 'Mid',
    aura: '+640 Aura',
    quote: 'Lowlight (0:19): "I actually have a notes app for this"',
  },
  brutal: {
    title: 'Brutal run',
    note: 'The kind of card that gets sent with three crying emojis.',
    className: 'story-brutal',
    label: 'NPC',
    aura: '-400 Aura',
    quote: 'Peak cringe (0:12): "Let me just tell you my origin story"',
  },
};

const state = {
  screen: 'trainer',
  theme: 'aurora',
  captionIndex: 0,
  feedUnlocked: false,
  resultVariant: 'proud',
};

function setScreen(screenName) {
  state.screen = screenName;
  screens.forEach((screen) => screen.classList.toggle('active', screen.dataset.view === screenName));
  navItems.forEach((item) => item.classList.toggle('active', item.dataset.screen === screenName));
  screenTitle.textContent = screenOrder.get(screenName) || 'Merge Request';
}

function setTheme(themeName) {
  state.theme = themeName;
  document.documentElement.dataset.theme = themeName;
  accentSwatches.forEach((swatch) => swatch.classList.toggle('active', swatch.dataset.theme === themeName));
}

function setResultVariant(variantName) {
  const variant = resultVariants[variantName];
  if (!variant) {
    return;
  }

  state.resultVariant = variantName;
  storyCard.classList.remove('story-proud', 'story-mid', 'story-brutal');
  storyCard.classList.add(variant.className);
  variantButtons.forEach((button) => button.classList.toggle('active', button.dataset.resultVariant === variantName));
  variantNote.textContent = variant.note;
  variantLabel.textContent = variant.title;
  storyCard.querySelector('.story-tier').textContent = variant.label;
  storyCard.querySelector('.story-aura h3').textContent = variant.aura;
  storyCard.querySelector('blockquote').textContent = variant.quote;
}

function rerollCaption() {
  state.captionIndex = (state.captionIndex + 1) % captions.length;
  captionText.textContent = captions[state.captionIndex];
  const pttMessages = [
    'Listening. That was surprisingly coherent.',
    'Thinking. She has seen worse, but not much.',
    'Capturing. The room is recovering.',
  ];
  pttState.textContent = pttMessages[state.captionIndex % pttMessages.length];
}

function goodMove() {
  pttState.textContent = 'Good move. The meter climbed without panic.';
  captionText.textContent = 'You asked a real question and then shut up long enough to hear the answer.';
}

function badMove() {
  pttState.textContent = 'Monologue detected. The aura tax was immediate.';
  captionText.textContent = 'That was a speech. Nobody consented to a keynote.';
}

function triggerFail() {
  setScreen('fail');
}

function restartSession() {
  setScreen('trainer');
  pttState.textContent = 'Reset. Try again, but with fewer detours.';
  captionText.textContent = 'Fresh rep loaded. She has not forgiven you, but the slate is clean.';
}

function toggleFeed() {
  state.feedUnlocked = !state.feedUnlocked;
  feedNote.textContent = state.feedUnlocked
    ? 'Feed unlocked. You are visible now. Be normal about it.'
    : "She'll see you when you hit Rizzler.";
}

navItems.forEach((button) => {
  button.addEventListener('click', () => setScreen(button.dataset.screen));
});

accentSwatches.forEach((swatch) => {
  swatch.addEventListener('click', () => setTheme(swatch.dataset.theme));
});

variantButtons.forEach((button) => {
  button.addEventListener('click', () => setResultVariant(button.dataset.resultVariant));
});

document.addEventListener('click', (event) => {
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) {
    return;
  }

  const action = actionButton.dataset.action;

  if (action === 'reroll') {
    rerollCaption();
  }

  if (action === 'talk') {
    rerollCaption();
  }

  if (action === 'good') {
    goodMove();
  }

  if (action === 'bad') {
    badMove();
  }

  if (action === 'fail') {
    triggerFail();
  }

  if (action === 'restart') {
    restartSession();
  }

  if (action === 'share') {
    variantNote.textContent = 'Share placeholder copied. Hook this to the native share sheet later.';
  }

  if (action === 'toggle-feed') {
    toggleFeed();
  }

  if (action === 'switch') {
    setScreen(actionButton.dataset.target);
  }
});

setScreen('trainer');
setTheme('aurora');
setResultVariant('proud');
