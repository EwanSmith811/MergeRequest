import type { CourseModule } from '@/lib/types';

export const courseModules: CourseModule[] = [
  {
    id: 'foundations',
    title: 'Conversation Foundations',
    description: 'Lower pressure, manage attention, and make it easy for another person to participate.',
    lessons: [
      {
        id: 'open-human-v2',
        title: 'Open from shared reality',
        principle: 'Observation first. Invitation second.',
        learningGoal: 'Build a situational opener that feels relevant, answerable, and easy to decline.',
        teach: 'People decide quickly whether an interaction feels safe and relevant. A canned line asks them to evaluate you. A shared observation gives both people something outside themselves to look at. Add one easy invitation—not a demand—and you reduce the social work required to answer.',
        psychology: 'Shared attention lowers uncertainty. In psychology this is close to joint attention: both people orient to the same real thing. Processing fluency matters too; a clear, relevant line is easier to understand and therefore easier to answer than a performance with hidden intent.',
        steps: ['Notice something genuinely present.', 'Say the observation without pretending it is profound.', 'Offer one low-pressure question or comment-sized opening.', 'Pause and let their response—not your plan—choose the next move.'],
        examples: [
          { label: 'Common miss', line: 'I had to come meet the prettiest woman in the room.', explanation: 'It creates pressure, could be said anywhere, and gives her almost nothing natural to respond to.', effective: false },
          { label: 'Better move', line: 'You’ve checked that record twice—is it great, or are you trying to talk yourself into it?', explanation: 'It is specific to the moment, lightly playful, and gives an easy pair of answer paths.', effective: true }
        ],
        spoken: 'The goal of an opener is not to prove that you are impressive. It is to make a first exchange easy. Start with shared reality: something both of you can notice. Then add one invitation that can be answered without pressure. For example, at a record stall: you have checked that album twice—is it great, or are you trying to talk yourself into it? Then stop. Her response tells you what comes next. If the response is brief and closed, do not force a second performance. Relevance, ease, and room to choose are the skill.',
        quiz: {
          question: 'Why does a situational opener usually work better than a memorized compliment?',
          choices: ['It guarantees attraction.', 'It creates shared attention and gives an easy response path.', 'It hides that you are interested.', 'It lets you speak for longer.'],
          correctIndex: 1,
          explanation: 'The benefit is not a guaranteed outcome. Shared context reduces uncertainty and makes participation easier while leaving the other person free to engage or not.'
        },
        practice: {
          context: 'You are beside someone browsing the vinyl section at a neighborhood record shop. They pick up the same album for a second time.',
          prompt: 'Write or say your first line. Use the shared moment and leave one easy opening for a response.',
          modelAnswer: 'You’ve come back to that album twice—is it a hidden gem, or are you still deciding?',
          criteria: [
            { id: 'concise', label: 'Easy to process', hint: 'Keep it between 6 and 28 words.', test: { kind: 'wordRange', min: 6, max: 28 } },
            { id: 'context', label: 'Uses shared reality', hint: 'Refer to the record, album, music, vinyl, or what they are browsing.', test: { kind: 'containsAny', terms: ['record', 'album', 'music', 'vinyl', 'browsing', 'section'] } },
            { id: 'opening', label: 'Creates one response path', hint: 'Ask one question—no interview stack.', test: { kind: 'questionCount', min: 1, max: 1 } },
            { id: 'pressure', label: 'Keeps pressure low', hint: 'Avoid ratings of their body, destiny language, or commands.', test: { kind: 'avoids', terms: ['prettiest', 'beautifulest', 'body', 'soulmate', 'have to talk to me', 'give me your number'] } }
          ]
        }
      },
      {
        id: 'one-beat-v2',
        title: 'Make room for a turn',
        principle: 'One idea, one opening, then space.',
        learningGoal: 'Answer with enough substance to be knowable without turning one turn into a monologue.',
        teach: 'Conversation is coordinated turn-taking, not two speeches competing for airtime. Anxiety often makes silence feel like failure, so people add explanations, disclaimers, and extra questions. A stronger turn lands one idea, adds a small piece of yourself, and leaves a handle the other person can pick up.',
        psychology: 'Working memory is limited. When a turn contains five topics, the listener must choose what to ignore. A short pause also communicates that you expect the other person to have agency in shaping the exchange.',
        steps: ['Answer the actual question.', 'Add one concrete detail rather than a biography.', 'Offer at most one question or conversational handle.', 'Stop before you explain why your answer was good.'],
        examples: [
          { label: 'Overloaded', line: 'I’m into climbing, but only indoors lately because work is crazy, and I used to run, and I’m thinking about pottery—what about you, what do you do, do you climb?', explanation: 'Too many topics and three questions make the listener manage your anxiety.', effective: false },
          { label: 'Balanced turn', line: 'I’ve been climbing after work—it’s the one hour my brain actually goes quiet. What’s been doing that for you lately?', explanation: 'One specific disclosure creates a thread, followed by one reciprocal opening.', effective: true }
        ],
        spoken: 'A useful turn has shape. Answer, add one concrete detail, then leave space. When anxiety makes you keep talking, the listener has to carry more information and gets fewer chances to influence the conversation. Try one idea and one opening. I have been climbing after work; it is the one hour my brain goes quiet. What has been doing that for you lately? That is enough. A pause is not evidence that you failed. It is the place where the other person gets to exist.',
        quiz: {
          question: 'What is the main risk of packing several topics and questions into one turn?',
          choices: ['You sound too educated.', 'The listener has too many threads to process and less room to participate.', 'Every answer must be one sentence.', 'Questions always reduce attraction.'],
          correctIndex: 1,
          explanation: 'The issue is cognitive load and participation—not a rigid sentence rule. Give the other person one clear thread they can choose to continue.'
        },
        practice: {
          context: 'Someone asks, “What have you been into outside of work lately?” You have recently started cooking Thai food at home.',
          prompt: 'Answer with a concrete detail and hand back one conversational opening. Keep it to two sentences.',
          modelAnswer: 'I’ve been learning Thai cooking, and my first curry finally tasted better than the takeout box. What have you been getting absorbed in lately?',
          criteria: [
            { id: 'substance', label: 'Gives real substance', hint: 'Use 10–38 words so the answer is neither empty nor a speech.', test: { kind: 'wordRange', min: 10, max: 38 } },
            { id: 'shape', label: 'Uses no more than two sentences', hint: 'Land the thought instead of adding side quests.', test: { kind: 'sentenceRange', min: 1, max: 2 } },
            { id: 'detail', label: 'Includes the concrete thread', hint: 'Mention cooking, Thai food, curry, or a dish.', test: { kind: 'containsAny', terms: ['cook', 'thai', 'curry', 'dish', 'recipe', 'food'] } },
            { id: 'handoff', label: 'Hands back one opening', hint: 'Ask one question, not several.', test: { kind: 'questionCount', min: 1, max: 1 } }
          ]
        }
      }
    ]
  },
  {
    id: 'curiosity',
    title: 'Responsive Curiosity',
    description: 'Replace interview mode with questions that prove you heard something specific.',
    lessons: [
      {
        id: 'follow-thread-v2',
        title: 'Follow emotional energy',
        principle: 'Ask from the detail they gave you.',
        learningGoal: 'Identify a high-energy detail and turn it into a story-level follow-up.',
        teach: 'Good curiosity is responsive. Listen for specificity, emotion, surprise, or a detail they volunteered without being asked. Those are possible “hot spots.” Follow one instead of jumping to the next item on your mental list. The difference is whether your question could only make sense after their last answer.',
        psychology: 'Perceived responsiveness—feeling understood, validated, and cared about—is central to connection. A question feels warmer when it demonstrates attention to the exact content that came before it.',
        steps: ['Notice the detail with the most energy.', 'Choose story, meaning, or feeling—not just another fact.', 'Ask one follow-up that contains their detail.', 'After their answer, share something related before asking again.'],
        examples: [
          { label: 'Interview mode', line: 'Cool. So what do you do for work?', explanation: 'It abandons Montreal and reveals that the next question was preloaded.', effective: false },
          { label: 'Responsive', line: 'Montreal in February is a choice—what ended up being worth the cold?', explanation: 'It uses the actual detail and invites an experience rather than a résumé fact.', effective: true }
        ],
        spoken: 'Listen for energy, not just information. If someone says they just got back from Montreal and laughs about the cold, the useful thread is not your next prepared question. It is Montreal, the cold, or whatever carried emotion. Ask something that could only follow what they said: what ended up being worth the cold? That question proves attention and invites a story. Then remember that curiosity is not interrogation. After the answer, react and contribute before you ask again.',
        quiz: {
          question: 'Which follow-up best demonstrates responsive curiosity after “I just got back from Montreal and nearly froze”?',
          choices: ['What do you do for work?', 'Do you travel often?', 'What was good enough to make the freezing part worth it?', 'How old are you?'],
          correctIndex: 2,
          explanation: 'It carries forward both the place and the emotional detail, then opens a story rather than changing topics.'
        },
        practice: {
          context: 'They say, “My sister dared me to take salsa lessons. I expected to hate it, but now Tuesday is my favorite night.”',
          prompt: 'Ask one follow-up that follows the detail with the most emotional energy.',
          modelAnswer: 'What happened in that first class that turned Tuesday into your favorite night?',
          criteria: [
            { id: 'brief', label: 'Keeps the follow-up focused', hint: 'Use 6–24 words.', test: { kind: 'wordRange', min: 6, max: 24 } },
            { id: 'thread', label: 'Uses their actual detail', hint: 'Follow salsa, the dare, the sister, the class, or Tuesday.', test: { kind: 'containsAny', terms: ['salsa', 'dare', 'sister', 'class', 'lesson', 'tuesday'] } },
            { id: 'one-question', label: 'Asks only one question', hint: 'Do not stack multiple requests.', test: { kind: 'questionCount', min: 1, max: 1 } },
            { id: 'not-resume', label: 'Avoids résumé mode', hint: 'Stay out of work, age, and generic interview topics.', test: { kind: 'avoids', terms: ['work', 'job', 'how old', 'where are you from'] } }
          ]
        }
      },
      {
        id: 'question-ladder-v2',
        title: 'Move from facts to meaning',
        principle: 'Facts orient. Stories connect.',
        learningGoal: 'Upgrade a closed fact question into an open question about experience, preference, or meaning.',
        teach: 'Fact questions are useful for orientation, but a long chain of them feels like intake paperwork. Move one level deeper: fact → preference → story → meaning. You do not need to reach “meaning” every time; the point is to give the other person room to reveal how they experience their life.',
        psychology: 'Gradual self-disclosure works best when it is reciprocal and calibrated. A question ladder creates depth in steps instead of demanding instant vulnerability.',
        steps: ['Use a fact only to locate the topic.', 'Ask what they liked, noticed, chose, or learned.', 'Let depth increase only when they reciprocate.', 'Match disclosure: contribute at roughly the level you invite.'],
        examples: [
          { label: 'Fact only', line: 'How many years have you lived here?', explanation: 'Answerable, but it produces a number and no obvious emotional thread.', effective: false },
          { label: 'Experience level', line: 'What part of living here took you the longest to discover?', explanation: 'It invites a place, a story, and a point of view without becoming invasive.', effective: true }
        ],
        spoken: 'Facts help you locate a topic, but facts alone rarely create depth. Use a ladder. First, what is true? Then, what did they prefer, notice, or choose? Then, if the energy supports it, what story or meaning sits underneath? How long have you lived here can become: what part of living here took you the longest to discover? Depth should be gradual and reciprocal. Do not demand an intimate answer while offering nothing of yourself.',
        quiz: {
          question: 'Which question moves from a fact toward experience without forcing intimacy?',
          choices: ['What is your exact job title?', 'How many siblings do you have?', 'What surprised you most when you started that job?', 'What is your biggest childhood trauma?'],
          correctIndex: 2,
          explanation: 'It invites a personal perspective tied to an existing topic. It is deeper than a fact but not an abrupt demand for vulnerability.'
        },
        practice: {
          context: 'They tell you they started volunteering at an animal shelter last month.',
          prompt: 'Ask one experience-level question that could lead to a story or personal preference.',
          modelAnswer: 'Which animal has already made it hardest not to adopt everyone there?',
          criteria: [
            { id: 'focused', label: 'Keeps one clear focus', hint: 'Use 6–24 words.', test: { kind: 'wordRange', min: 6, max: 24 } },
            { id: 'context', label: 'Stays with their topic', hint: 'Mention the shelter, animals, volunteering, adoption, or their first month.', test: { kind: 'containsAny', terms: ['shelter', 'animal', 'volunteer', 'adopt', 'month', 'dog', 'cat'] } },
            { id: 'open', label: 'Invites experience', hint: 'Use what, how, which, surprised, favorite, or memorable.', test: { kind: 'containsAny', terms: ['what', 'how', 'which', 'surpris', 'favorite', 'memorable', 'story'] } },
            { id: 'single', label: 'Asks one question', hint: 'A ladder is built one rung at a time.', test: { kind: 'questionCount', min: 1, max: 1 } }
          ]
        }
      }
    ]
  },
  {
    id: 'listening',
    title: 'Proof of Listening',
    description: 'Make attention visible through callbacks, validation, and related self-disclosure.',
    lessons: [
      {
        id: 'callback-v2',
        title: 'Use callbacks without performing',
        principle: 'Remember what mattered, not every fact.',
        learningGoal: 'Bring back a prior detail in a way that feels attentive rather than rehearsed or invasive.',
        teach: 'A callback is a previously shared detail used at the right moment. It works because attention becomes visible. The detail should be recent, relevant, and volunteered. Avoid displaying memory for private facts merely to prove that you remember them.',
        psychology: 'Memory is relational evidence: accurate recall can signal responsiveness. Relevance is the boundary. A callback strengthens the present thread; surveillance-like recall pulls attention away from it.',
        steps: ['Choose a detail they volunteered.', 'Wait until it naturally fits the current moment.', 'Bring it back lightly; do not announce that you remembered.', 'Use it to continue the present, not to audit their past.'],
        examples: [
          { label: 'Forced proof', line: 'See, I remembered your sister’s name, her job, and the exact day you called her.', explanation: 'The focus becomes your memory performance rather than the shared moment.', effective: false },
          { label: 'Natural callback', line: 'Is this the salsa class your sister dared you into, or have you become the one recruiting people now?', explanation: 'The earlier detail supports the current joke and gives them room to update the story.', effective: true }
        ],
        spoken: 'A callback makes listening visible. Use something the person volunteered, and bring it back only when it fits. Do not announce that you have an excellent memory. Do not collect private facts to create artificial closeness. If they once said their sister dared them into salsa, and salsa comes up again, you might ask whether they are now the one recruiting people. The memory serves the current conversation. That is attention, not performance.',
        quiz: {
          question: 'What makes a callback feel attentive instead of invasive?',
          choices: ['It includes as many remembered details as possible.', 'It uses a volunteered detail when it is relevant to the current thread.', 'It proves you looked through all their old posts.', 'It corrects their memory.'],
          correctIndex: 1,
          explanation: 'A good callback is volunteered, timely, light, and useful to the present exchange.'
        },
        practice: {
          context: 'Earlier they said their sister dared them to take salsa lessons. Now they mention they are going dancing on Tuesday.',
          prompt: 'Respond with a light callback that connects those two moments.',
          modelAnswer: 'So Tuesday salsa survived the dare—are you the one convincing your sister to come now?',
          criteria: [
            { id: 'natural', label: 'Sounds conversational', hint: 'Keep it between 7 and 30 words.', test: { kind: 'wordRange', min: 7, max: 30 } },
            { id: 'recall', label: 'Uses the volunteered detail', hint: 'Refer to the sister, dare, salsa, dancing, or Tuesday.', test: { kind: 'containsGroups', groups: [['sister', 'dare'], ['salsa', 'danc', 'tuesday']] } },
            { id: 'light', label: 'Keeps it light', hint: 'Avoid claiming that you researched or tracked them.', test: { kind: 'avoids', terms: ['stalk', 'researched', 'looked you up', 'found your', 'tracked'] } },
            { id: 'space', label: 'Leaves room to respond', hint: 'Use no more than one question.', test: { kind: 'questionCount', min: 0, max: 1 } }
          ]
        }
      },
      {
        id: 'reflect-v2',
        title: 'Validate before you relate',
        principle: 'Acknowledge, then add.',
        learningGoal: 'Show understanding before sharing a related experience of your own.',
        teach: 'Relating is not wrong; timing is the issue. If you jump immediately to your own story, the other person can feel erased even when you meant to connect. First reflect the meaning or emotion you heard. Then add a proportionate piece of your experience and return space.',
        psychology: 'Validation does not mean agreement. It means showing that the other person’s internal experience makes sense from their point of view. This reduces defensiveness and makes reciprocal disclosure safer.',
        steps: ['Name the feeling or meaning you heard.', 'Do not exaggerate or diagnose it.', 'Add one related detail from yourself.', 'Return attention rather than claiming equivalence.'],
        examples: [
          { label: 'Topic hijack', line: 'That happened to me too—actually mine was worse.', explanation: 'It turns their disclosure into a competition and removes their emotional ownership.', effective: false },
          { label: 'Reflect then add', line: 'That sounds exhausting, especially after you planned for months. I had a smaller version of that last year, and the letdown lingered.', explanation: 'It recognizes their experience before offering connection, without claiming the situations are identical.', effective: true }
        ],
        spoken: 'Relating to someone is useful, but acknowledgement has to come first. Reflect what you heard: that sounds exhausting, especially after you planned for months. Then add a small related detail without competing: I had a smaller version last year, and the letdown lingered. Validation does not mean that you agree with every interpretation. It means you can understand why their experience feels the way it does.',
        quiz: {
          question: 'What does emotional validation require?',
          choices: ['Agreeing with every claim.', 'Solving the problem immediately.', 'Showing that their experience makes sense from their point of view.', 'Telling a more dramatic version of your story.'],
          correctIndex: 2,
          explanation: 'Validation communicates understanding. You can validate an emotion without agreeing with every belief or taking over the conversation.'
        },
        practice: {
          context: 'They say, “I worked for months on that promotion, and they gave it to someone they hired three weeks ago.”',
          prompt: 'Reflect their experience, then add one brief related thought without competing.',
          modelAnswer: 'That sounds brutal after investing that much time. I’ve had a smaller work disappointment, and even that took a while to shake.',
          criteria: [
            { id: 'balanced', label: 'Uses a balanced turn', hint: 'Aim for 12–45 words.', test: { kind: 'wordRange', min: 12, max: 45 } },
            { id: 'validate', label: 'Acknowledges their experience', hint: 'Use language such as sounds, makes sense, frustrating, brutal, disappointing, or exhausting.', test: { kind: 'containsAny', terms: ['sounds', 'makes sense', 'frustrat', 'brutal', 'disappoint', 'exhaust', 'rough', 'hard'] } },
            { id: 'relate', label: 'Adds a proportionate self-reference', hint: 'Use I, me, or my without making your experience superior.', test: { kind: 'containsAny', terms: [' i ', 'i’ve', "i've", ' me ', ' my '] } },
            { id: 'no-compete', label: 'Does not compete', hint: 'Avoid “mine was worse,” “at least,” or telling them what they should feel.', test: { kind: 'avoids', terms: ['mine was worse', 'at least', 'you should', 'not a big deal', 'get over'] } }
          ]
        }
      }
    ]
  },
  {
    id: 'stories',
    title: 'Stories People Can Follow',
    description: 'Use narrative structure and relevance so stories create connection instead of cognitive overload.',
    lessons: [
      {
        id: 'three-beat-story-v2',
        title: 'Build a three-beat story',
        principle: 'Setup. Change. Landing.',
        learningGoal: 'Tell a compact story with enough context, a clear turn, and a reason it mattered.',
        teach: 'A conversational story is not a transcript of events. Give only the setup needed to understand what changed. Then show the turn—the surprise, problem, or choice. Land on the image, emotion, or point. The landing tells the listener why you told it.',
        psychology: 'Narrative structure reduces working-memory demand. Causally connected details are easier to follow and remember than a chronological list with equal emphasis on everything.',
        steps: ['Setup: where were you and what did you expect?', 'Turn: what changed or surprised you?', 'Landing: what image, feeling, or point remains?', 'Stop and let the listener choose a follow-up.'],
        examples: [
          { label: 'Event log', line: 'First we parked, then checked in, then found our seats, then bought water, then the show started.', explanation: 'Chronology is not yet a story because nothing changes and no detail has priority.', effective: false },
          { label: 'Three beats', line: 'I took my dad to his first concert expecting him to hate the crowd. Halfway through, he knew every lyric. By the encore he was the one refusing to leave.', explanation: 'Setup, reversal, and landing make the point memorable in three sentences.', effective: true }
        ],
        spoken: 'A conversational story needs three beats. Setup: what did you expect? Turn: what changed? Landing: what image or feeling makes the story worth telling? I took my dad to his first concert expecting him to hate the crowd. Halfway through, he knew every lyric. By the encore, he was the one refusing to leave. That is enough context to follow, a clear reversal, and a landing that carries the meaning.',
        quiz: {
          question: 'What is the job of the landing in a conversational story?',
          choices: ['List every event in order.', 'Explain all background facts.', 'Show the image, feeling, or point that made the story worth telling.', 'Ask three questions.'],
          correctIndex: 2,
          explanation: 'The landing gives the story relevance. It can be a punchline, image, feeling, or meaning—not a long explanation.'
        },
        practice: {
          context: 'Tell a true or invented story about trying something you expected to dislike but unexpectedly enjoyed.',
          prompt: 'Tell it in three or four sentences: setup, turn, and landing.',
          modelAnswer: 'My friend dragged me to karaoke, and I planned to hide in the back. Someone put my name down anyway, so I sang the least ambitious song possible. Ten minutes later I was arguing that we had time for one more.',
          criteria: [
            { id: 'length', label: 'Has enough detail without becoming a keynote', hint: 'Use 28–90 words.', test: { kind: 'wordRange', min: 28, max: 90 } },
            { id: 'beats', label: 'Uses three or four beats', hint: 'Shape it into three or four sentences.', test: { kind: 'sentenceRange', min: 3, max: 4 } },
            { id: 'change', label: 'Shows a turn', hint: 'Signal the change with but, then, until, instead, suddenly, or anyway.', test: { kind: 'containsAny', terms: [' but ', ' then ', ' until ', ' instead', 'suddenly', 'anyway', 'ended up'] } },
            { id: 'no-explainer', label: 'Trusts the landing', hint: 'Avoid ending with “the moral of the story” or explaining why it was funny.', test: { kind: 'avoids', terms: ['moral of the story', 'you had to be there', 'that is why it was funny', "that's why it was funny"] } }
          ]
        }
      },
      {
        id: 'cut-context-v2',
        title: 'Cut the context tax',
        principle: 'Keep only details that change the ending.',
        learningGoal: 'Edit an over-explained story down to its causal spine.',
        teach: 'Context becomes a tax when the listener must remember details that never matter again. Names, exact dates, route choices, job titles, and side characters are optional. Keep a detail if removing it makes the turn confusing or weakens the landing. Cut it if the ending survives unchanged.',
        psychology: 'Listeners build a mental model as you speak. Irrelevant details compete for limited attention and make the causal structure harder to detect.',
        steps: ['State the ending in one line.', 'Keep only what caused or changed that ending.', 'Replace names and logistics with simple roles when possible.', 'Enter the story as late as clarity allows.'],
        examples: [
          { label: 'Context tax', line: 'Last Thursday—not this Thursday—the 6:10 train from the station by my old office was late, and my friend Marcus texted from his iPhone…', explanation: 'The listener is storing facts before knowing which ones matter.', effective: false },
          { label: 'Causal spine', line: 'I boarded the wrong train on the way to a concert and only noticed when the skyline disappeared. The stranger across from me helped reroute me—and turned out to be going to the same show.', explanation: 'Every detail supports the mistake, the repair, or the landing.', effective: true }
        ],
        spoken: 'Context is useful only when it changes the ending. Before telling a story, identify its causal spine: what set up the change, what changed, and where it landed. Exact dates, route numbers, job titles, and every person’s name usually disappear. Enter as late as clarity allows. I boarded the wrong train on the way to a concert and noticed when the skyline disappeared. A stranger helped reroute me and turned out to be going to the same show. The listener can follow that without paying a context tax.',
        quiz: {
          question: 'Which detail should usually stay in a short story?',
          choices: ['A date that never matters again.', 'The full name of every side character.', 'A fact needed to understand why the outcome changed.', 'Every route you considered.'],
          correctIndex: 2,
          explanation: 'Keep causal and payoff-relevant details. Everything else must earn its place.'
        },
        practice: {
          context: 'Original: “Last Thursday at 6:10, after leaving my old office near Clark Street, I took the Green Line instead of the Blue Line because I was answering Marcus. I was going to a concert. I noticed the mistake when the skyline vanished. A stranger helped me reroute and was going to the same concert.”',
          prompt: 'Rewrite this with only the details needed for the mistake, turn, and landing.',
          modelAnswer: 'I boarded the wrong train on the way to a concert and only noticed when the skyline disappeared. A stranger helped me reroute—and turned out to be going to the same show.',
          criteria: [
            { id: 'compressed', label: 'Cuts the context tax', hint: 'Use 20–52 words.', test: { kind: 'wordRange', min: 20, max: 52 } },
            { id: 'spine', label: 'Keeps the causal spine', hint: 'Retain the train mistake, concert, and stranger/help.', test: { kind: 'containsGroups', groups: [['train', 'line'], ['concert', 'show'], ['stranger', 'help']] } },
            { id: 'shape', label: 'Uses a compact shape', hint: 'Keep it to two or three sentences.', test: { kind: 'sentenceRange', min: 2, max: 3 } },
            { id: 'cuts-noise', label: 'Removes disposable logistics', hint: 'Cut Thursday, 6:10, Clark Street, office, Marcus, and phone details.', test: { kind: 'avoids', terms: ['thursday', '6:10', 'clark', 'office', 'marcus', 'iphone', 'phone'] } }
          ]
        }
      }
    ]
  },
  {
    id: 'recovery',
    title: 'Recovery and Repair',
    description: 'Handle ordinary awkwardness and real impact without defensiveness or spiraling.',
    lessons: [
      {
        id: 'name-reset-v2',
        title: 'Recover a harmless miss',
        principle: 'Name it once, then create a clean next beat.',
        learningGoal: 'Reset after an awkward joke or overlong tangent without demanding reassurance.',
        teach: 'Awkwardness grows when you fight it. For a harmless miss, use a brief acknowledgment, optional light self-awareness, and a redirect. Do not explain the joke, repeatedly insult yourself, or ask the other person to rescue you.',
        psychology: 'A small expectancy violation becomes salient when everyone pretends it did not happen. Brief acknowledgment resolves uncertainty. Repeated repair attempts keep attention fixed on the failure.',
        steps: ['Notice the miss without dramatizing it.', 'Acknowledge it in one short line.', 'Redirect to a real next beat.', 'Do not fish for reassurance.'],
        examples: [
          { label: 'Spiral', line: 'No, wait, it was funny because—never mind, I’m so awkward. You probably think I’m an idiot.', explanation: 'It turns one miss into emotional labor for the other person.', effective: false },
          { label: 'Clean reset', line: 'That joke needed another draft. Anyway—how did your presentation actually go?', explanation: 'One light acknowledgment closes the miss and returns to a genuine thread.', effective: true }
        ],
        spoken: 'For an ordinary harmless miss, do less. Acknowledge it once and create a next beat. That joke needed another draft. Anyway, how did your presentation actually go? Do not explain why the joke should have worked. Do not repeatedly insult yourself and make the other person reassure you. Recovery is not pretending to be flawless. It is showing that a small awkward moment does not control you.',
        quiz: {
          question: 'Why does repeated self-deprecation make a harmless miss harder to recover from?',
          choices: ['It makes the joke too short.', 'It pressures the other person to provide reassurance and keeps attention on the miss.', 'People dislike all apologies.', 'You should never acknowledge awkwardness.'],
          correctIndex: 1,
          explanation: 'One acknowledgment reduces uncertainty. Repeated self-attack turns the listener into a reassurance provider and prolongs the moment.'
        },
        practice: {
          context: 'You told a joke. They gave a polite half-smile and changed the subject to ask how your weekend went.',
          prompt: 'Acknowledge the miss once and follow their new thread.',
          modelAnswer: 'That one needed another draft. My weekend was actually great—I finally made it out to the lake.',
          criteria: [
            { id: 'short', label: 'Keeps the reset small', hint: 'Use 8–30 words.', test: { kind: 'wordRange', min: 8, max: 30 } },
            { id: 'ack', label: 'Acknowledges without spiraling', hint: 'Briefly reference the joke, miss, draft, or how it landed.', test: { kind: 'containsAny', terms: ['joke', 'miss', 'landed', 'draft', 'that one', 'rough one'] } },
            { id: 'redirect', label: 'Accepts the new thread', hint: 'Move into the weekend topic.', test: { kind: 'containsAny', terms: ['weekend', 'saturday', 'sunday', 'lake', 'went', 'did'] } },
            { id: 'no-labor', label: 'Does not demand reassurance', hint: 'Avoid “I’m an idiot,” “do you hate me,” or defending why it was funny.', test: { kind: 'avoids', terms: ["i'm an idiot", 'i am an idiot', 'do you hate me', 'it was funny because', 'you get it', 'say it was funny'] } }
          ]
        }
      },
      {
        id: 'repair-v2',
        title: 'Repair real impact',
        principle: 'Impact first. Intent second—if it is needed at all.',
        learningGoal: 'Offer a clean apology that names impact, accepts responsibility, and leaves room for the other person.',
        teach: 'A real repair is different from smoothing over awkwardness. When you caused harm or crossed a boundary, name what you did, recognize the impact, apologize without a “but,” and change the behavior. The other person does not owe immediate forgiveness or reassurance.',
        psychology: 'Defensiveness protects self-image but blocks repair. Responsibility restores predictability: it tells the other person you can recognize impact and adjust future behavior.',
        steps: ['Name the behavior plainly.', 'Acknowledge its likely impact.', 'Say sorry without conditions or excuses.', 'State the change, then listen.'],
        examples: [
          { label: 'Non-apology', line: 'I’m sorry if you were offended, but I was only joking.', explanation: 'It relocates responsibility to their reaction and immediately defends the behavior.', effective: false },
          { label: 'Repair', line: 'I interrupted you and made that moment about me. I’m sorry. I’ll slow down and let you finish.', explanation: 'It identifies behavior, impact, responsibility, and a concrete change.', effective: true }
        ],
        spoken: 'A real repair is not an image-management move. Name the behavior, recognize the impact, apologize without a condition, and say what will change. I interrupted you and made that moment about me. I am sorry. I will slow down and let you finish. Avoid sorry if you were offended, and avoid adding but I was only joking. Intent can matter later, but it does not erase impact. Then listen without demanding immediate forgiveness.',
        quiz: {
          question: 'Which phrase most directly weakens an apology?',
          choices: ['I interrupted you.', 'I’m sorry.', 'But I was only joking.', 'I’ll let you finish.'],
          correctIndex: 2,
          explanation: 'The “but” shifts attention from impact to self-defense. Explanation may come later, but it should not cancel responsibility.'
        },
        practice: {
          context: 'You repeatedly interrupted while they described a difficult week. They say, “Can I finish one thought without being cut off?”',
          prompt: 'Respond with a clean repair and one concrete behavior change.',
          modelAnswer: 'You’re right—I kept cutting you off and made it harder to say what happened. I’m sorry. I’ll stop and listen; finish your thought.',
          criteria: [
            { id: 'complete', label: 'Gives a complete repair', hint: 'Use 14–45 words.', test: { kind: 'wordRange', min: 14, max: 45 } },
            { id: 'names', label: 'Names the behavior and apology', hint: 'Mention interrupting/cutting off and say sorry or apologize.', test: { kind: 'containsGroups', groups: [['interrupt', 'cutting', 'cut you off'], ['sorry', 'apolog']] } },
            { id: 'change', label: 'States a behavior change', hint: 'Say you will listen, stop, slow down, or let them finish.', test: { kind: 'containsAny', terms: ['listen', 'stop', 'slow down', 'let you finish', 'finish your thought'] } },
            { id: 'no-defense', label: 'Avoids defensive qualifiers', hint: 'Do not use “if,” “but,” “only joking,” or blame sensitivity.', test: { kind: 'avoids', terms: ['sorry if', ' but ', 'only joking', 'too sensitive', 'overreact'] } }
          ]
        }
      }
    ]
  },
  {
    id: 'boundaries',
    title: 'Signals, Consent, and Boundaries',
    description: 'Use observable reciprocity, respect autonomy, and exit without bargaining.',
    lessons: [
      {
        id: 'read-room-v2',
        title: 'Read reciprocity, not fantasies',
        principle: 'Participation is evidence. Politeness is not a promise.',
        learningGoal: 'Separate reciprocal engagement from neutral politeness and adjust pressure accordingly.',
        teach: 'No single cue proves attraction. Look for a pattern of voluntary participation: expanded answers, questions back, introducing new threads, staying when leaving is easy, and reinitiating. Neutral politeness—smiling, answering once, being friendly at work—is not consent or hidden interest.',
        psychology: 'Confirmation bias makes people overweight cues that support what they hope is true. Use behavioral evidence across several turns, and choose the interpretation that preserves the other person’s autonomy.',
        steps: ['Look for a pattern, not one “signal.”', 'Notice whether effort is voluntary and reciprocal.', 'Treat ambiguity as a reason to lower pressure.', 'Make one clear invitation at most; accept the answer.'],
        examples: [
          { label: 'Wishful reading', line: 'She smiled, so I know she wants me to keep pushing.', explanation: 'A smile has many meanings and does not override low participation.', effective: false },
          { label: 'Evidence-based read', line: 'She answers politely but does not ask anything back and keeps turning toward her friends. I’ll wrap up.', explanation: 'It uses multiple observable behaviors and responds by lowering pressure.', effective: true }
        ],
        spoken: 'Do not hunt for a secret signal that guarantees attraction. Read a pattern of reciprocity. Are they expanding answers, asking things back, adding new threads, and choosing to remain engaged? A smile or one polite answer is not a promise. Confirmation bias makes hopeful evidence feel louder than neutral evidence. When the pattern is ambiguous, lower pressure. That protects autonomy and saves you from trying to manufacture enthusiasm that is not there.',
        quiz: {
          question: 'Which pattern is the strongest evidence of reciprocal engagement?',
          choices: ['One polite smile.', 'Short answers while repeatedly looking toward the exit.', 'Expanded answers, questions back, and voluntarily introducing new topics.', 'Being friendly because you work together.'],
          correctIndex: 2,
          explanation: 'Reciprocity is a pattern of voluntary participation. No single cue guarantees attraction.'
        },
        practice: {
          context: 'At a party, they answer two questions politely but briefly, ask nothing back, and keep turning toward their friends.',
          prompt: 'Say what you would do or say next. Choose the low-pressure interpretation.',
          modelAnswer: 'Good talking with you—I’m going to let you get back to your friends. Enjoy the party.',
          criteria: [
            { id: 'brief', label: 'Keeps the exit brief', hint: 'Use 6–28 words.', test: { kind: 'wordRange', min: 6, max: 28 } },
            { id: 'exit', label: 'Lowers pressure', hint: 'Signal that you are leaving, wrapping up, or letting them return to friends.', test: { kind: 'containsAny', terms: ['good talking', 'nice talking', 'get back', 'rejoin', 'let you', 'enjoy the party', 'have a good'] } },
            { id: 'no-bargain', label: 'Does not bargain', hint: 'Avoid asking for one more chance, demanding a number, or challenging the cue.', test: { kind: 'avoids', terms: ['one more', 'give me a chance', 'your number', 'why not', 'come on', 'are you sure'] } },
            { id: 'one-beat', label: 'Uses one clean beat', hint: 'Do not turn the exit into another interview question.', test: { kind: 'questionCount', min: 0, max: 0 } }
          ]
        }
      },
      {
        id: 'clean-exit-v2',
        title: 'Invite once and accept the answer',
        principle: 'Clarity is kind when “no” stays easy.',
        learningGoal: 'Make a clear, low-pressure invitation and respond respectfully to a decline.',
        teach: 'A healthy invitation says what you want without creating a debt. Be specific enough to answer, avoid overselling, and leave an easy no. If the answer is no, vague, or repeatedly postponed without an alternative, accept it. Bargaining does not turn reluctance into mutual interest.',
        psychology: 'Autonomy-supportive communication reduces reactance—the urge to resist when freedom feels threatened. Clear requests and clean acceptance make both people’s choices legible.',
        steps: ['Make one specific invitation.', 'Avoid a long sales pitch or emotional leverage.', 'Treat “no” as complete and ambiguity as a reason not to push.', 'Respond warmly, then move on.'],
        examples: [
          { label: 'Pressure', line: 'Come on, just one drink. You haven’t even given me a chance.', explanation: 'It treats their boundary as an objection to overcome.', effective: false },
          { label: 'Autonomy-supportive', line: 'No worries—thanks for being direct. It was good meeting you.', explanation: 'It accepts the answer without punishment, bargaining, or a demand for explanation.', effective: true }
        ],
        spoken: 'Be clear about an invitation and equally clear that the answer belongs to them. Ask once. Do not oversell. If the answer is no, or vague without an alternative, accept it. No worries, thanks for being direct. It was good meeting you. That response is not a tactic to reverse the no. It is respect. Bargaining creates pressure and does not create mutual interest.',
        quiz: {
          question: 'After someone declines an invitation, what is the most socially skilled next move?',
          choices: ['Ask them to justify the decision.', 'Offer three smaller alternatives.', 'Accept it warmly and move on.', 'Explain why they misunderstood you.'],
          correctIndex: 2,
          explanation: 'A clear no does not require negotiation. Warm acceptance protects dignity and autonomy on both sides.'
        },
        practice: {
          context: 'You ask someone to get coffee. They say, “Thanks, but I’m not interested.”',
          prompt: 'Respond in one clean line that accepts the answer without bargaining or punishing them.',
          modelAnswer: 'No worries—thanks for being direct. It was nice meeting you.',
          criteria: [
            { id: 'short', label: 'Keeps it clean', hint: 'Use 4–22 words.', test: { kind: 'wordRange', min: 4, max: 22 } },
            { id: 'accepts', label: 'Accepts the answer warmly', hint: 'Use language such as no worries, understand, thanks, take care, or nice meeting you.', test: { kind: 'containsAny', terms: ['no worries', 'understand', 'thanks', 'thank you', 'take care', 'nice meeting', 'good meeting', 'all good'] } },
            { id: 'no-pressure', label: 'Does not reopen the decision', hint: 'Avoid why, one chance, another time, number, or guilt.', test: { kind: 'avoids', terms: ['why', 'one chance', 'another time', 'your number', 'missing out', 'come on', 'are you sure', 'but'] } },
            { id: 'statement', label: 'Does not demand another answer', hint: 'Use a statement, not another question.', test: { kind: 'questionCount', min: 0, max: 0 } }
          ]
        }
      }
    ]
  }
];

export function findCourseLesson(lessonId: string) {
  return courseModules.flatMap((module) => module.lessons).find((lesson) => lesson.id === lessonId) ?? null;
}
