'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Brain, Check, Headphones, Keyboard, Lightbulb, LoaderCircle, Mic, RotateCcw, Sparkles, Square, X } from 'lucide-react';
import { assessCourseLesson, type CourseAssessment } from '@/lib/courseAssessment';
import { playVoice } from '@/lib/clientVoice';
import type { CourseModule } from '@/lib/types';

type LessonStage = 'learn' | 'check' | 'practice';
type PracticeMode = 'write' | 'speak';
type VoiceState = 'idle' | 'recording' | 'transcribing';

function recordingType() {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'].find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}

function recordingExtension(type: string) {
  if (type.includes('mp4')) return 'm4a';
  if (type.includes('ogg')) return 'ogg';
  return 'webm';
}

function savedGuestProgress(validIds: Set<string>) {
  if (typeof window === 'undefined') return [];
  try {
    const saved = JSON.parse(localStorage.getItem('merge-request-course-progress-v2') ?? '[]') as unknown;
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string' && validIds.has(id)) : [];
  } catch {
    return [];
  }
}

function firstTwoSentences(value: string) {
  return value.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.slice(0, 2).join(' ').trim() ?? value;
}

export function CourseClient({ modules, initialCompleted = [], syncEnabled = false, voiceEnabled = false }: { modules: CourseModule[]; initialCompleted?: string[]; syncEnabled?: boolean; voiceEnabled?: boolean }) {
  const allLessons = useMemo(() => modules.flatMap((module) => module.lessons), [modules]);
  const validIds = useMemo(() => new Set(allLessons.map((lesson) => lesson.id)), [allLessons]);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [moduleIndex, setModuleIndex] = useState(0);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [completed, setCompleted] = useState<string[]>(() => initialCompleted.filter((id) => validIds.has(id)));
  const [stage, setStage] = useState<LessonStage>('learn');
  const [learnBeat, setLearnBeat] = useState(0);
  const [exampleChoice, setExampleChoice] = useState<number | null>(null);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('write');
  const [answer, setAnswer] = useState('');
  const [assessment, setAssessment] = useState<CourseAssessment | null>(null);
  const [busy, setBusy] = useState(false);
  const [coachSpeaking, setCoachSpeaking] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [note, setNote] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timeoutRef = useRef<number | null>(null);

  const activeModule = modules[moduleIndex];
  const lesson = activeModule.lessons[lessonIndex];
  const currentCompleted = completed.filter((id) => validIds.has(id));
  const progress = Math.round((currentCompleted.length / allLessons.length) * 100);
  const quizCorrect = quizChoice === lesson.quiz.correctIndex;
  const effectiveExampleIndex = lesson.examples.findIndex((example) => example.effective);
  const exampleCorrect = exampleChoice === effectiveExampleIndex;
  const lessonNumber = allLessons.findIndex((item) => item.id === lesson.id) + 1;

  useEffect(() => {
    if (syncEnabled) return;
    const restore = window.setTimeout(() => setCompleted(savedGuestProgress(validIds)), 0);
    return () => window.clearTimeout(restore);
  }, [syncEnabled, validIds]);

  useEffect(() => () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  function resetLessonState(nextStage: LessonStage = 'learn') {
    setStage(nextStage);
    setLearnBeat(0);
    setExampleChoice(null);
    setQuizChoice(null);
    setQuizChecked(false);
    setPracticeMode('write');
    setAnswer('');
    setAssessment(null);
    setNote('');
    setVoiceState('idle');
  }

  function selectModule(index: number) {
    setModuleIndex(index);
    setLessonIndex(0);
    resetLessonState();
  }

  function selectLesson(index: number) {
    setContentsOpen(false);
    setLessonIndex(index);
    resetLessonState();
  }

  function nextLesson() {
    if (lessonIndex < activeModule.lessons.length - 1) {
      setLessonIndex((index) => index + 1);
    } else if (moduleIndex < modules.length - 1) {
      setModuleIndex((index) => index + 1);
      setLessonIndex(0);
    }
    resetLessonState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function speakLesson() {
    setCoachSpeaking(true);
    setNote('');
    try {
      await playVoice({ kind: 'lesson', lessonId: lesson.id }, lesson.spoken);
    } finally {
      setCoachSpeaking(false);
    }
  }

  function releaseMicrophone() {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }

  async function transcribePractice(blob: Blob, type: string) {
    releaseMicrophone();
    if (blob.size < 200) {
      setVoiceState('idle');
      setNote('I did not catch enough audio. Try again and speak a little closer to the microphone.');
      return;
    }
    setVoiceState('transcribing');
    setNote('');
    try {
      const form = new FormData();
      form.set('audio', blob, `lesson-response.${recordingExtension(type)}`);
      form.set('lessonId', lesson.id);
      const response = await fetch('/api/course/transcribe', { method: 'POST', body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not transcribe the response.');
      const text = String(data.text ?? '').trim();
      if (!text) throw new Error('I did not catch any words. Try the recording again or switch to writing.');
      setAnswer(text);
      setAssessment(null);
      if (data.needsReview) setNote('The audio was not completely clear. Review the transcript and correct anything I misheard before checking your rep.');
    } catch (error) {
      setNote(error instanceof Error ? error.message : 'Could not transcribe the response.');
    } finally {
      setVoiceState('idle');
    }
  }

  async function startRecording() {
    setAssessment(null);
    setNote('');
    if (!syncEnabled) {
      setNote('Choose a demo account or sign in to use spoken practice. Writing mode works without an account.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNote('Microphone recording is unavailable in this browser. Use writing mode instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: { ideal: 1 }, sampleRate: { ideal: 48_000 } } });
      const type = recordingType();
      const recorder = type ? new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 128_000 }) : new MediaRecorder(stream, { audioBitsPerSecond: 128_000 });
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onerror = () => {
        releaseMicrophone();
        setVoiceState('idle');
        setNote('The microphone stopped unexpectedly. Try again or use writing mode.');
      };
      recorder.onstop = () => {
        const actualType = recorder.mimeType || type || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: actualType });
        chunksRef.current = [];
        void transcribePractice(blob, actualType);
      };
      recorder.start(250);
      setVoiceState('recording');
      timeoutRef.current = window.setTimeout(stopRecording, 45_000);
    } catch (error) {
      releaseMicrophone();
      setVoiceState('idle');
      const denied = error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError');
      setNote(denied ? 'Microphone access was blocked. Allow it for this site or use writing mode.' : 'The microphone could not start. Use writing mode instead.');
    }
  }

  function stopRecording() {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    if (recorderRef.current?.state === 'recording') {
      setVoiceState('transcribing');
      recorderRef.current.stop();
    }
  }

  async function checkPractice() {
    if (quizChoice === null || !answer.trim()) return;
    setBusy(true);
    setNote('');
    try {
      let result = assessCourseLesson(lesson, quizChoice, answer);
      let nextCompleted = completed;
      if (syncEnabled) {
        const response = await fetch('/api/course-progress', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ lessonId: lesson.id, quizChoice, answer: answer.trim(), mode: practiceMode })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not check this practice rep.');
        result = data.assessment as CourseAssessment;
        nextCompleted = (data.completed as string[]).filter((id) => validIds.has(id));
      } else if (result.passed) {
        nextCompleted = Array.from(new Set([...completed, lesson.id]));
        localStorage.setItem('merge-request-course-progress-v2', JSON.stringify(nextCompleted));
      }
      setAssessment(result);
      setCompleted(nextCompleted);
    } catch (error) {
      setNote(error instanceof Error ? error.message : 'Could not check this practice rep.');
    } finally {
      setBusy(false);
    }
  }

  async function resetCourse() {
    if (!window.confirm('Reset all completed lessons?')) return;
    setBusy(true);
    try {
      if (syncEnabled) {
        const response = await fetch('/api/course-progress', { method: 'DELETE' });
        if (!response.ok) throw new Error();
      } else {
        localStorage.removeItem('merge-request-course-progress-v2');
        localStorage.removeItem('merge-request-course-progress');
      }
      setCompleted([]);
      selectModule(0);
    } catch {
      setNote('Could not reset your progress. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const hasNextLesson = lessonIndex < activeModule.lessons.length - 1 || moduleIndex < modules.length - 1;

  return <div className="course-map mastery-course">
    <aside className="card course-sidebar">
      <button className="contents-toggle" aria-expanded={contentsOpen} aria-controls="course-contents" onClick={() => setContentsOpen(!contentsOpen)}>Lesson contents <span>{currentCompleted.length}/{allLessons.length} complete</span></button>
      <div id="course-contents" className={contentsOpen ? 'contents open' : 'contents'}>
      <div className="section-head"><div><span className="eyebrow">Mastery progress</span><h3>{progress}% mastered</h3></div><button className="button small" disabled={busy} onClick={() => void resetCourse()} aria-label="Reset course"><RotateCcw size={15}/></button></div>
      <div className="progress-track" role="progressbar" aria-label="Course completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="progress-fill" style={{ width: `${progress}%` }}/></div>
      <p className="field-help">A lesson counts only after its knowledge check and practice rubric both pass.</p>
      <div className="module-list section">{modules.map((module, index) => <div className="course-module-group" key={module.id}>
        <button className={`module-button ${index === moduleIndex ? 'active' : ''}`} onClick={() => selectModule(index)}><span className="eyebrow">Module {index + 1}</span><strong>{module.title}</strong><span className="muted">{module.lessons.filter((item) => completed.includes(item.id)).length}/{module.lessons.length} mastered</span></button>
        {index === moduleIndex && <div className="lesson-list">{module.lessons.map((item, itemIndex) => <button className={itemIndex === lessonIndex ? 'active' : ''} key={item.id} onClick={() => selectLesson(itemIndex)}><span className={completed.includes(item.id) ? 'lesson-status complete' : 'lesson-status'}>{completed.includes(item.id) ? <Check size={13}/> : itemIndex + 1}</span><span>{item.title}</span></button>)}</div>}
      </div>)}</div>
      </div>
    </aside>

    <section className="card lesson mastery-lesson">
      <header className="lesson-header"><div><div className="lesson-meta"><span className="chip">Lesson {lessonNumber} of {allLessons.length}</span><span>~3 min</span></div><h2 className="page-title">{lesson.title}</h2></div>{completed.includes(lesson.id) && <span className="mastered-chip"><Check size={15}/> Mastered</span>}</header>
      <div className="lesson-stage-nav" aria-label="Lesson stages">
        <button className={stage === 'learn' ? 'active' : ''} onClick={() => setStage('learn')}><BookOpen size={16}/><span>1. Learn</span></button>
        <button className={stage === 'check' ? 'active' : ''} onClick={() => setStage('check')}><Brain size={16}/><span>2. Retrieve</span></button>
        <button className={stage === 'practice' ? 'active' : ''} onClick={() => { if (quizCorrect && quizChecked) setStage('practice'); else { setStage('check'); setNote('Answer the retrieval check correctly before starting the practice rep.'); } }}><Mic size={16}/><span>3. Practice</span></button>
      </div>

      {stage === 'learn' && <div className="lesson-stage lesson-learn micro-lesson">
        <div className="micro-progress"><div>{['The move', 'Why it works', 'Use it', 'Spot it'].map((label, index) => <button className={index === learnBeat ? 'active' : index < learnBeat ? 'done' : ''} onClick={() => setLearnBeat(index)} key={label} aria-label={`Open ${label}`}><span>{index < learnBeat ? <Check size={12}/> : index + 1}</span><small>{label}</small></button>)}</div><strong>{learnBeat + 1}/4</strong></div>

        {learnBeat === 0 && <section className="micro-card move-card">
          <div className="micro-icon"><Sparkles size={24}/></div>
          <span className="eyebrow">The move</span>
          <h2>{lesson.principle}</h2>
          <p className="micro-lead">{firstTwoSentences(lesson.teach)}</p>
          <div className="micro-takeaway"><Check size={17}/><p><strong>Your target</strong>{lesson.learningGoal}</p></div>
          <details className="deep-dive"><summary>Go a little deeper</summary><p>{lesson.teach}</p></details>
        </section>}

        {learnBeat === 1 && <section className="micro-card why-card">
          <div className="micro-icon"><Brain size={24}/></div>
          <span className="eyebrow">The useful psychology</span>
          <h2>Make the principle memorable</h2>
          <p className="micro-lead">{lesson.psychology}</p>
          <div className="brain-note"><Lightbulb size={18}/><strong>Remember:</strong><span>{lesson.principle}</span></div>
        </section>}

        {learnBeat === 2 && <section className="micro-card steps-card">
          <div className="micro-icon"><BookOpen size={24}/></div>
          <span className="eyebrow">The playbook</span>
          <h2>Try these steps</h2>
          <ol className="lesson-steps compact">{lesson.steps.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
        </section>}

        {learnBeat === 3 && <section className="micro-card spot-card">
          <div className="micro-icon"><Brain size={24}/></div>
          <span className="eyebrow">Quick discrimination rep</span>
          <h2>Which line uses the skill better?</h2>
          <div className="spot-options">{lesson.examples.map((example, index) => <button className={exampleChoice === index ? example.effective ? 'selected correct' : 'selected incorrect' : ''} onClick={() => setExampleChoice(index)} key={example.line}><span>{String.fromCharCode(65 + index)}</span><p>“{example.line}”</p>{exampleChoice === index && (example.effective ? <Check size={18}/> : <X size={18}/>)}</button>)}</div>
          {exampleChoice !== null && <div className={`spot-feedback ${exampleCorrect ? 'good' : 'bad'}`}><strong>{exampleCorrect ? 'That’s the move.' : 'Look for the lower-pressure move.'}</strong><p>{lesson.examples[exampleChoice].explanation}</p></div>}
        </section>}

        <div className="micro-controls"><button className="button" onClick={() => { if (learnBeat > 0) setLearnBeat((beat) => beat - 1); }} disabled={learnBeat === 0}><ArrowLeft size={17}/> Back</button><button className="listen-compact" onClick={() => void speakLesson()} disabled={coachSpeaking} aria-label="Listen to lesson">{coachSpeaking ? <LoaderCircle className="spin" size={18}/> : <Headphones size={18}/>}<span>{coachSpeaking ? 'Playing…' : 'Listen'}</span></button>{learnBeat < 3 ? <button className="button primary" onClick={() => setLearnBeat((beat) => beat + 1)}>Next <ArrowRight size={17}/></button> : <button className="button primary" disabled={!exampleCorrect} onClick={() => { setStage('check'); setNote(''); }}>Lock it in <ArrowRight size={17}/></button>}</div>
      </div>}

      {stage === 'check' && <div className="lesson-stage retrieval-stage">
        <div className="compact-stage-heading"><span className="eyebrow">One-question recall</span><h2>Pull it from memory</h2><p className="muted">No notes. Pick the principle you would actually use.</p></div>
        <fieldset className="quiz-options"><legend>{lesson.quiz.question}</legend>{lesson.quiz.choices.map((choice, index) => <label className={`${quizChecked ? index === lesson.quiz.correctIndex ? 'correct' : quizChoice === index ? 'incorrect' : '' : ''}`} key={choice}><input type="radio" name={`quiz-${lesson.id}`} checked={quizChoice === index} onChange={() => { setQuizChoice(index); setQuizChecked(false); setNote(''); }}/><span>{String.fromCharCode(65 + index)}</span><p>{choice}</p></label>)}</fieldset>
        {!quizChecked ? <button className="button primary" disabled={quizChoice === null} onClick={() => setQuizChecked(true)}>Check my answer</button> : <div className={`retrieval-feedback ${quizCorrect ? 'good' : 'bad'}`}><div>{quizCorrect ? <Check size={19}/> : <X size={19}/>}<strong>{quizCorrect ? 'Correct—now use it.' : 'Not yet—update your mental model.'}</strong></div><p>{lesson.quiz.explanation}</p>{quizCorrect ? <button className="button primary" onClick={() => { setStage('practice'); setNote(''); }}>Start the practice rep <ArrowRight size={18}/></button> : <button className="button" onClick={() => { setQuizChecked(false); setQuizChoice(null); }}>Try the check again</button>}</div>}
      </div>}

      {stage === 'practice' && <div className="lesson-stage practice-stage">
        <div className="compact-stage-heading"><span className="eyebrow">One real rep</span><h2>Say what you would actually say</h2><p className="muted">Write it or speak it. Same skill, same rubric.</p></div>
        <section className="practice-scenario"><span className="eyebrow">Situation</span><p>{lesson.practice.context}</p><strong>{lesson.practice.prompt}</strong></section>
        {voiceEnabled && <div className="mode-tabs course-mode-tabs" aria-label="Practice response mode"><button className={practiceMode === 'write' ? 'active' : ''} onClick={() => setPracticeMode('write')} disabled={voiceState !== 'idle'}><Keyboard size={16}/> Write it</button><button className={practiceMode === 'speak' ? 'active' : ''} onClick={() => setPracticeMode('speak')} disabled={voiceState !== 'idle'}><Mic size={16}/> Say it aloud</button></div>}
        {practiceMode === 'speak' && <div className="course-recording"><button className={`ptt ${voiceState === 'recording' ? 'listening' : ''}`} onClick={voiceState === 'recording' ? stopRecording : () => void startRecording()} disabled={voiceState === 'transcribing'}>{voiceState === 'transcribing' ? <LoaderCircle className="spin" size={22}/> : voiceState === 'recording' ? <Square size={22}/> : <Mic size={22}/>}<span><strong>{voiceState === 'recording' ? 'Listening… tap when finished' : voiceState === 'transcribing' ? 'Transcribing your rep…' : 'Record my response'}</strong><small>Say the line as you would in the real situation. Maximum 45 seconds.</small></span></button></div>}
        <label><span className="eyebrow">{practiceMode === 'speak' ? 'Your transcript—you can correct it' : 'Your response'}</span><textarea className="field" maxLength={1500} rows={5} value={answer} onChange={(event) => { setAnswer(event.target.value); setAssessment(null); }} placeholder={practiceMode === 'speak' ? 'Your spoken response will appear here…' : 'Write what you would actually say…'}/></label>
        <section className="rubric-preview compact"><span className="eyebrow">Hit 3 of 4</span><div className="rubric-chips">{lesson.practice.criteria.map((criterion) => <span key={criterion.id}><span className="criterion-dot"/>{criterion.label}</span>)}</div></section>
        <button className="button primary" disabled={!answer.trim() || busy || voiceState !== 'idle'} onClick={() => void checkPractice()}>{busy ? <LoaderCircle className="spin" size={18}/> : <Brain size={18}/>} {busy ? 'Checking the rep…' : 'Check this rep'}</button>

        {assessment && <section className={`mastery-feedback ${assessment.passed ? 'passed' : 'retry'}`}><header><div><span className="eyebrow">Mastery result</span><h2>{assessment.passed ? 'Skill demonstrated' : 'Try it again'}</h2></div><strong className="mastery-score">{assessment.score}</strong></header><div className="criterion-results">{assessment.criteria.map((criterion) => <div className={criterion.passed ? 'passed' : ''} key={criterion.id}>{criterion.passed ? <Check size={17}/> : <X size={17}/>}<p><strong>{criterion.label}</strong><small>{criterion.passed ? 'Demonstrated' : criterion.hint}</small></p></div>)}</div>{!assessment.passed && <details><summary>Compare with one worked example</summary><blockquote>“{lesson.practice.modelAnswer}”</blockquote><p className="field-help">Do not memorize it. Notice how it satisfies the rubric, then produce your own version.</p></details>}{assessment.passed && <div className="lesson-actions"><span className="notice good">This lesson now counts toward your mastery progress.</span>{hasNextLesson && <button className="button primary" onClick={nextLesson}>Next lesson <ArrowRight size={18}/></button>}</div>}</section>}
      </div>}

      {note && <p className="notice" role="status">{note}</p>}
    </section>
  </div>;
}
