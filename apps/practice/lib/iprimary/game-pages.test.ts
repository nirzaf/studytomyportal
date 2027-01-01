import { expect, test } from 'bun:test';
import { GAME_IDS } from '../games/ids';
import { fileLearningRepository } from './files';
import {
  filterGamePagesByBoards,
  gameHref,
  gamePageForPath,
  gamePages,
  groupAnchor,
} from './game-pages';

test('every game has one page, grouped by year then subject, Grade 1 first', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const pages = gamePages(catalogue);
  expect(pages.map((page) => page.gameId).sort()).toEqual([...GAME_IDS].sort());
  expect([...new Set(pages.map((page) => page.group))]).toEqual([
    'Year 1 Science',
    'Year 2 Maths',
    'Year 2 Science',
    'Year 3 Maths',
    'Cambridge · Stage 4 Maths',
    'Year 4 English',
    'Year 4 Maths',
    'Year 4 Science',
    'Year 5 Maths',
    'Year 5 Science',
    'Year 6 Science',
    'Sri Lanka · Grade 6 English',
    'Sri Lanka · Grade 6 Maths',
    'Sri Lanka · Grade 6 Science',
    'Sri Lanka · Grade 7 English',
    'Sri Lanka · Grade 7 Maths',
    'Sri Lanka · Grade 7 Science',
    'Sri Lanka · Grade 8 English',
    'Sri Lanka · Grade 8 Maths',
    'Sri Lanka · Grade 8 Science',
    'Sri Lanka · Grade 9 English',
    'Sri Lanka · Grade 9 Maths',
    'Sri Lanka · Grade 9 Science',
    'Sri Lanka · Grade 10 English',
    'Sri Lanka · Grade 10 Maths',
    'Sri Lanka · Grade 10 Science',
    'Sri Lanka · Grade 11 English',
    'Sri Lanka · Grade 11 Maths',
    'Sri Lanka · Grade 11 Science',
    'Sri Lanka · Grade 12 English',
    'Sri Lanka · Grade 12 Maths',
    'Sri Lanka · Grade 12 Science',
    'Sri Lanka · Grade 13 Maths',
  ]);
  expect(
    pages.filter((page) => page.gradeLevel === 1).map((page) => page.title),
  ).toEqual([
    'The Garden of Discovery',
    'The Travelling Workshop',
    'The Lighthouse Letter',
    'Pip’s Moving Toy Parade',
  ]);
  expect(gameHref('toy-parade')).toBe('/games/toy-parade');
  expect(groupAnchor('Year 1 Science')).toBe('year-1-science');
});

test('games can be filtered by Edexcel, Cambridge, and Sri Lankan National Syllabus', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const pages = gamePages(catalogue);
  expect(filterGamePagesByBoards(pages, [])).toHaveLength(GAME_IDS.length);

  const edexcel = filterGamePagesByBoards(pages, ['edexcel-iprimary']);
  const cambridge = filterGamePagesByBoards(pages, ['cambridge-primary']);
  const sriLanka = filterGamePagesByBoards(pages, ['sri-lanka-national']);

  expect(edexcel).toHaveLength(62);
  expect(
    edexcel.find((p) => p.gameId === 'slipstream-station')?.gradeLevel,
  ).toBe(6);
  expect(cambridge.some((p) => p.gameId === 'slipstream-station')).toBe(false);
  expect(sriLanka.some((p) => p.gameId === 'slipstream-station')).toBe(false);
  expect(
    edexcel.find((p) => p.gameId === 'aurora-switchworks')?.gradeLevel,
  ).toBe(6);
  expect(cambridge.some((p) => p.gameId === 'aurora-switchworks')).toBe(false);
  expect(sriLanka.some((p) => p.gameId === 'aurora-switchworks')).toBe(false);
  expect(edexcel.find((p) => p.gameId === 'microbe-commons')?.gradeLevel).toBe(
    6,
  );
  expect(cambridge.some((p) => p.gameId === 'microbe-commons')).toBe(false);
  expect(sriLanka.some((p) => p.gameId === 'microbe-commons')).toBe(false);
  expect(edexcel.some((p) => p.gameId === 'pulse-courier')).toBe(true);
  expect(cambridge.some((p) => p.gameId === 'pulse-courier')).toBe(false);
  expect(sriLanka.some((p) => p.gameId === 'pulse-courier')).toBe(false);
  expect(edexcel.some((p) => p.gameId === 'twin-sample-studio')).toBe(true);
  expect(cambridge.some((p) => p.gameId === 'twin-sample-studio')).toBe(false);
  expect(cambridge).toHaveLength(57);
  expect(cambridge.find((p) => p.gameId === 'digit-lift-depot')?.board).toBe(
    'cambridge-primary',
  );
  expect(edexcel.some((p) => p.gameId === 'digit-lift-depot')).toBe(false);
  expect(sriLanka.some((p) => p.gameId === 'digit-lift-depot')).toBe(false);
  expect(sriLanka).toHaveLength(103);
  expect(cambridge.some((page) => page.gameId === 'life-nursery')).toBe(false);
  expect(sriLanka.some((page) => page.gameId === 'key-keepers')).toBe(false);
  expect(sriLanka.some((page) => page.gameId === 'life-nursery')).toBe(true);
  expect(sriLanka.some((page) => page.gameId === 'mosaic-ferry')).toBe(true);
  expect(sriLanka.some((page) => page.gameId === 'rainline-radio')).toBe(true);

  const combined = filterGamePagesByBoards(pages, [
    'cambridge-primary',
    'sri-lanka-national',
  ]);
  expect(combined).toHaveLength(108);
});

test('the Grade 7 games sit under their own board, apart from other grades', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const grade7 = gamePages(catalogue).filter((page) => page.gradeLevel === 7);
  expect(grade7.map((page) => [page.gameId, page.path])).toEqual([
    [
      'shadow-archive',
      'lk-grade-7/english/wonders-around-us/lk7-shadow-archive',
    ],
    ['kites-of-wind-point', 'lk-grade-7/maths/symmetry/lk7-kites'],
    ['ribbon-loom', 'lk-grade-7/maths/ratios/lk7-ribbon-loom'],
    ['lotus-bend', 'lk-grade-7/science/animal-diversity/lk7-lotus-bend'],
    ['glowstep-crew', 'lk-grade-7/science/force-and-motion/lk7-glowstep-crew'],
  ]);
  expect(new Set(grade7.map((page) => page.board))).toEqual(
    new Set(['sri-lanka-national']),
  );
  expect(groupAnchor('Sri Lanka · Grade 7 Maths')).toBe(
    'sri-lanka-grade-7-maths',
  );
  expect(
    gamePageForPath(
      catalogue,
      'sri-lanka-national/grade-7/maths/ratios/lk7-ribbon-loom',
    )?.gameId,
  ).toBe('ribbon-loom');
  for (const page of grade7) {
    const lesson = catalogue
      .allLessons()
      .find((entry) => page.path.endsWith('/' + entry.lesson.id))?.lesson;
    expect(lesson?.mapping).toBe('needs_review');
    expect(lesson?.requiredChecks).toContain(`${lesson?.id}-check`);
    const block = lesson?.blocks.find((b) => b.kind === 'game');
    expect(block?.title).toBe(page.title);
  }
});

test('the Grade 8 games sit under their own board, apart from other grades', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const grade8 = gamePages(catalogue).filter((page) => page.gradeLevel === 8);
  expect(grade8.map((page) => [page.gameId, page.path])).toEqual([
    [
      'courtyard-press',
      'lk-grade-8/english/plans-and-invitations/lk8-courtyard-press',
    ],
    ['robot-games', 'lk-grade-8/english/passive-voice/lk8-robot-games'],
    ['lantern-arcade', 'lk-grade-8/maths/number-patterns/lk8-lantern-arcade'],
    ['windseed-park', 'lk-grade-8/maths/probability/lk8-windseed-park'],
    [
      'floating-gallery',
      'lk-grade-8/science/properties-of-matter/lk8-floating-gallery',
    ],
    ['moon-dial', 'lk-grade-8/science/moon-phases/lk8-moon-dial'],
  ]);
  expect(new Set(grade8.map((page) => page.board))).toEqual(
    new Set(['sri-lanka-national']),
  );
  expect(groupAnchor('Sri Lanka · Grade 8 Maths')).toBe(
    'sri-lanka-grade-8-maths',
  );
  expect(
    gamePageForPath(
      catalogue,
      'sri-lanka-national/grade-8/maths/number-patterns/lk8-lantern-arcade',
    )?.gameId,
  ).toBe('lantern-arcade');
  for (const page of grade8) {
    const lesson = catalogue
      .allLessons()
      .find((entry) => page.path.endsWith('/' + entry.lesson.id))?.lesson;
    expect(lesson?.mapping).toBe('needs_review');
    expect(lesson?.requiredChecks).toContain(`${lesson?.id}-check`);
    const block = lesson?.blocks.find((b) => b.kind === 'game');
    expect(block?.title).toBe(page.title);
  }
});

test('the Grade 9 games sit under their own board, one lesson each', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const grade9 = gamePages(catalogue).filter((page) => page.gradeLevel === 9);
  expect(grade9.map((page) => [page.gameId, page.path])).toEqual([
    ['paper-rainmakers', 'lk-grade-9/english/adverbials/lk9-paper-rainmakers'],
    [
      'vanishing-carriage',
      'lk-grade-9/english/reported-speech/lk9-vanishing-carriage',
    ],
    ['bitwing-cinema', 'lk-grade-9/maths/binary-numbers/lk9-bitwing-cinema'],
    [
      'rainwhale-atlas',
      'lk-grade-9/maths/loci-and-constructions/lk9-rainwhale-atlas',
    ],
    ['walking-grove', 'lk-grade-9/maths/sets/lk9-walking-grove'],
    ['clayback-parade', 'lk-grade-9/science/pressure/lk9-clayback-parade'],
    ['glass-reef', 'lk-grade-9/science/reflection/lk9-glass-reef'],
  ]);
  expect(new Set(grade9.map((page) => page.board))).toEqual(
    new Set(['sri-lanka-national']),
  );
  expect(
    gamePageForPath(
      catalogue,
      'sri-lanka-national/grade-9/maths/binary-numbers/lk9-bitwing-cinema',
    )?.gameId,
  ).toBe('bitwing-cinema');
  for (const page of grade9) {
    const lesson = catalogue
      .allLessons()
      .find((entry) => page.path.endsWith('/' + entry.lesson.id))?.lesson;
    expect(lesson?.mapping).toBe('needs_review');
    expect(lesson?.requiredChecks).toContain(`${lesson?.id}-check`);
    const block = lesson?.blocks.find((b) => b.kind === 'game');
    expect(block?.title).toBe(page.title);
  }
});

test('the Grade 10 games sit under their own board with alias routes and review checks', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const grade10 = gamePages(catalogue).filter((page) => page.gradeLevel === 10);
  expect(grade10).toHaveLength(8);
  expect(new Set(grade10.map((page) => page.board))).toEqual(
    new Set(['sri-lanka-national']),
  );
  expect(
    gamePageForPath(
      catalogue,
      'sri-lanka-national/grade-10/maths/perimeter/lk10-sugarwing-studio',
    )?.gameId,
  ).toBe('sugarwing-studio');
  for (const page of grade10) {
    const lesson = catalogue
      .allLessons()
      .find((entry) => page.path.endsWith('/' + entry.lesson.id))?.lesson;
    expect(lesson?.mapping).toBe('needs_review');
    expect(lesson?.requiredChecks).toContain(`${lesson?.id}-check`);
    const block = lesson?.blocks.find((b) => b.kind === 'game');
    expect(block?.title).toBe(page.title);
  }
});

test('old library addresses for a game lesson lead to its game page', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  expect(
    gamePageForPath(catalogue, 'year-1/science/pushes-pulls/y1-toy-parade')
      ?.gameId,
  ).toBe('toy-parade');
  expect(
    gamePageForPath(
      catalogue,
      'edexcel-iprimary/grade-1/science/pushes-pulls/y1-toy-parade',
    )?.gameId,
  ).toBe('toy-parade');
  expect(gamePageForPath(catalogue, 'year-4/science')).toBeUndefined();
  expect(
    gamePageForPath(
      catalogue,
      'stage-4/science/skeleton/s4-cambridge-skeleton-muscles',
    ),
  ).toBeUndefined();
});

test('the Grade 11 games sit under Sri Lanka Grade 11, apart from Grade 1', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const grade11 = gamePages(catalogue).filter((page) => page.gradeLevel === 11);
  expect(grade11.map((page) => [page.gameId, page.path])).toEqual([
    ['borrowed-minute', 'lk-grade-11/english/time-idioms/lk11-borrowed-minute'],
    ['tandem-drift', 'lk-grade-11/english/conjunctions/lk11-tandem-drift'],
    ['parcel-zero', 'lk-grade-11/english/modal-deductions/lk11-parcel-zero'],
    ['hollow-sea', 'lk-grade-11/maths/volume-of-solids/lk11-hollow-sea'],
    [
      'afterimage-harbour',
      'lk-grade-11/maths/quadratic-graphs/lk11-afterimage-harbour',
    ],
    ['foldaway-sky', 'lk-grade-11/maths/matrices/lk11-foldaway-sky'],
    ['neon-ravine', 'lk-grade-11/science/waves/lk11-neon-ravine'],
    [
      'hush-line',
      'lk-grade-11/science/electromagnetic-induction/lk11-hush-line',
    ],
    ['last-green-roof', 'lk-grade-11/science/biosphere/lk11-last-green-roof'],
  ]);
  expect(new Set(grade11.map((page) => page.board))).toEqual(
    new Set(['sri-lanka-national']),
  );
  expect(
    gamePageForPath(
      catalogue,
      'sri-lanka-national/grade-11/maths/volume-of-solids/lk11-hollow-sea',
    )?.gameId,
  ).toBe('hollow-sea');
  for (const page of grade11) {
    const lesson = catalogue
      .allLessons()
      .find((entry) => page.path.endsWith('/' + entry.lesson.id))?.lesson;
    expect(lesson?.mapping).toBe('needs_review');
    expect(lesson?.requiredChecks).toEqual([`${lesson?.id}-check`]);
    const block = lesson?.blocks.find((b) => b.kind === 'game');
    expect(block?.title).toBe(page.title);
  }
});
