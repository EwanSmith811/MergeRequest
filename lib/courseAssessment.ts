import type { CourseLesson, CoursePracticeCriterion } from '@/lib/types';

export type CourseAssessment = {
  passed: boolean;
  score: number;
  quizCorrect: boolean;
  criteria: Array<{ id: string; label: string; hint: string; passed: boolean }>;
};

function normalized(value: string) {
  return ` ${value.toLocaleLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim()} `;
}

function wordCount(value: string) {
  return value.trim().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

function sentenceCount(value: string) {
  const clean = value.trim();
  if (!clean) return 0;
  return clean.split(/(?:[.!?]+|\n+)/).filter((part) => part.trim()).length;
}

function questionCount(value: string) {
  return value.match(/\?/g)?.length ?? 0;
}

function contains(value: string, term: string) {
  return normalized(value).includes(term.toLocaleLowerCase().replace(/[’]/g, "'"));
}

function passesCriterion(answer: string, criterion: CoursePracticeCriterion) {
  const { test } = criterion;
  if (test.kind === 'wordRange') {
    const count = wordCount(answer);
    return count >= test.min && count <= test.max;
  }
  if (test.kind === 'sentenceRange') {
    const count = sentenceCount(answer);
    return count >= test.min && count <= test.max;
  }
  if (test.kind === 'questionCount') {
    const count = questionCount(answer);
    return count >= test.min && count <= test.max;
  }
  if (test.kind === 'containsAny') return test.terms.some((term) => contains(answer, term));
  if (test.kind === 'containsGroups') return test.groups.every((group) => group.some((term) => contains(answer, term)));
  return test.terms.every((term) => !contains(answer, term));
}

export function assessCourseLesson(lesson: CourseLesson, quizChoice: number, answer: string): CourseAssessment {
  const criteria = lesson.practice.criteria.map((criterion) => ({
    id: criterion.id,
    label: criterion.label,
    hint: criterion.hint,
    passed: passesCriterion(answer, criterion)
  }));
  const practiceScore = Math.round((criteria.filter((criterion) => criterion.passed).length / Math.max(1, criteria.length)) * 100);
  const quizCorrect = quizChoice === lesson.quiz.correctIndex;
  const score = Math.round(practiceScore * 0.6 + (quizCorrect ? 40 : 0));
  return { passed: quizCorrect && practiceScore >= 75, score, quizCorrect, criteria };
}
