import { test, expect } from 'bun:test';
import { describe as topics } from '../../src/server/topics.server';
import { activities, findActivities, parseQuery } from '../discover';
import { decodeMasteryState } from '../progress/unified';
import { fileLearningRepository } from './files';
import { gamePages } from './game-pages';
import { resolveLessonAddress, buildLearningNavigation } from './navigation';

test('Grade 13 appears in separate Sri Lankan routes, search, and progress without claiming verified whole-curriculum alignment', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const pages = gamePages(catalogue).filter((p) => p.gradeLevel === 13);
  expect(pages).toHaveLength(1);
  const page = pages[0];
  expect(page.gameId).toBe('meridian-relay');
  expect(page.boards).toEqual(['sri-lanka-national']);
  expect(parseQuery('Grade 13 straight lines').year).toBe('Year 13');
  expect(
    findActivities(activities(topics(catalogue)), {
      q: 'Grade 13 Meridian Relay',
    }).map((r) => r.url),
  ).toContain('/games/meridian-relay#play');
  expect(
    buildLearningNavigation(catalogue, '', { grade: '13' })?.cards.map(
      (c) => c.path,
    ),
  ).toEqual(['lk-grade-13']);
  expect(
    resolveLessonAddress(
      catalogue,
      'sri-lanka-national/grade-13/maths/straight-lines/lk13-meridian-relay',
    )?.lessonId,
  ).toBe('lk13-meridian-relay');
  const lesson = catalogue
    .allLessons()
    .find((x) => x.lesson.id === 'lk13-meridian-relay')!.lesson;
  expect(lesson.mapping).toBe('needs_review');
  expect(lesson.objectiveCodes).toEqual(['18.1', '18.2', '18.4']);
  expect(lesson.curriculumRef?.sourceLocator).toContain('pp. 5 and 26');
  const state = decodeMasteryState({
    schemaVersion: 1,
    records: {
      [lesson.id]: {
        lessonId: lesson.id,
        board: page.board,
        gradeLevel: 13,
        state: 'completed',
        updatedAt: '2026-12-30T00:00:00.000Z',
      },
    },
  });
  expect(Object.values(state.records)[0]?.gradeLevel).toBe(13);
});
