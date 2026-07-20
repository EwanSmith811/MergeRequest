import { describe, expect, it } from 'vitest';
import { assessCourseLesson } from '@/lib/courseAssessment';
import { courseModules, findCourseLesson } from '@/lib/courseData';

describe('course mastery assessment', () => {
  it('does not award mastery for a correct quiz without a useful practice response', () => {
    const lesson = findCourseLesson('open-human-v2');
    expect(lesson).not.toBeNull();
    const assessment = assessCourseLesson(lesson!, lesson!.quiz.correctIndex, 'Hi');
    expect(assessment.quizCorrect).toBe(true);
    expect(assessment.passed).toBe(false);
  });

  it('awards mastery only after retrieval and rubric practice both pass', () => {
    const lesson = findCourseLesson('open-human-v2');
    expect(lesson).not.toBeNull();
    const assessment = assessCourseLesson(lesson!, lesson!.quiz.correctIndex, 'You’ve checked that record twice—is it great, or are you still deciding?');
    expect(assessment.criteria.every((criterion) => criterion.passed)).toBe(true);
    expect(assessment.passed).toBe(true);
    expect(assessment.score).toBe(100);
  });

  it('rejects a strong practice response when the knowledge check is wrong', () => {
    const lesson = findCourseLesson('clean-exit-v2');
    expect(lesson).not.toBeNull();
    const assessment = assessCourseLesson(lesson!, 0, 'No worries—thanks for being direct. It was nice meeting you.');
    expect(assessment.passed).toBe(false);
  });

  it('ships twelve substantive lessons with a valid worked example for every rubric', () => {
    const lessons = courseModules.flatMap((module) => module.lessons);
    expect(lessons).toHaveLength(12);
    for (const lesson of lessons) {
      expect(lesson.teach.length).toBeGreaterThan(180);
      expect(lesson.psychology.length).toBeGreaterThan(100);
      expect(lesson.steps).toHaveLength(4);
      expect(lesson.examples).toHaveLength(2);
      expect(lesson.practice.criteria.length).toBeGreaterThanOrEqual(4);
      expect(assessCourseLesson(lesson, lesson.quiz.correctIndex, lesson.practice.modelAnswer).passed, lesson.id).toBe(true);
    }
  });
});
