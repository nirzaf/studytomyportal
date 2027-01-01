import { test, expect } from 'bun:test';
import { describe as topics } from '../../src/server/topics.server';
import { activities, findActivities, parseQuery } from '../discover';
import { decodeMasteryState } from '../progress/unified';
import { inferGradeLevel } from './catalogue';
import { fileLearningRepository } from './files';
import { gamePages } from './game-pages';
import { buildLearningNavigation, resolveLessonAddress } from './navigation';

test('Grade 12 routes, Sri Lankan syllabus aliases, library search and mastery agree', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const pages = gamePages(catalogue).filter((page) => page.gradeLevel === 12);
  expect(pages).toHaveLength(10);
  expect(inferGradeLevel(undefined, 'lk-grade-12')).toBe(12);
  expect(
    buildLearningNavigation(catalogue, '', { grade: '12' })?.cards.map(
      (c) => c.path,
    ),
  ).toEqual(['lk-grade-12']);
  expect(parseQuery('Grade 12 vectors').year).toBe('Year 12');
  const rows = activities(topics(catalogue));
  for (const page of pages) {
    expect(page.boards).toEqual(['sri-lanka-national']);
    const alias = page.path.replace(
      'lk-grade-12',
      'sri-lanka-national/grade-12',
    );
    const lessonId = page.path.split('/').at(-1)!;
    expect(resolveLessonAddress(catalogue, alias)?.lessonId).toBe(lessonId);
    expect(resolveLessonAddress(catalogue, page.path)?.lessonId).toBe(lessonId);
    expect(
      findActivities(rows, { q: 'grade 12 ' + page.title }).map((r) => r.url),
    ).toContain('/games/' + page.gameId + '#play');
    const state = decodeMasteryState({
      schemaVersion: 1,
      records: {
        [lessonId]: {
          lessonId,
          board: page.board,
          gradeLevel: 12,
          state: 'completed',
          updatedAt: '2026-12-30T00:00:00.000Z',
        },
      },
    });
    expect(Object.values(state.records)[0]?.gradeLevel).toBe(12);
  }
});
