import { GAME_IDS } from '../games/ids';
import {
  asObject,
  asset,
  child,
  choice,
  decodeObject,
  fail,
  finiteNumber,
  id,
  list,
  maybe,
  text,
  unique,
  whole,
  type Cursor,
} from './validation';

const short = text(160);
const copy = text(2_000);
const version = whole(1, 1_000_000);
const millis = whole(0, 86_400_000);
const order = whole(0, 100_000);
const ids = (min = 0) => unique(id, (value) => value, min);
const keyed = <T extends { id: string }>(
  decoder: (cursor: Cursor) => T,
  min = 0,
) => unique(decoder, (value) => value.id, min);

export const CURRICULUM_BOARDS = [
  'edexcel-iprimary',
  'cambridge-primary',
  'sri-lanka-national',
] as const;
export type CurriculumBoard = (typeof CURRICULUM_BOARDS)[number];

export const SCIENCE_STRANDS = [
  'biology',
  'chemistry',
  'physics',
  'earth-and-space',
  'scientific-enquiry',
  'science-in-context',
] as const;
export type ScienceStrand = (typeof SCIENCE_STRANDS)[number];

export const boardDecoder = choice(...CURRICULUM_BOARDS);
export const GRADE_LEVELS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
] as const;
export type GradeLevel = (typeof GRADE_LEVELS)[number];
export const gradeLevelDecoder = choice(...GRADE_LEVELS);
export const strandDecoder = choice(...SCIENCE_STRANDS);

export function objectiveCode(cursor: Cursor): string {
  const value = cursor.value;
  if (
    typeof value !== 'string' ||
    !/^[A-Za-z0-9][A-Za-z0-9._-]{1,31}$/.test(value.trim())
  ) {
    return fail(
      cursor,
      'expected a syllabus objective code (e.g. 4Bs.01, B4.1A, SE4.2)',
    );
  }
  return value.trim();
}

const cueDecoder = decodeObject({ startMs: millis, endMs: millis, text: copy });
function timedCues<T extends { startMs: number; endMs: number }>(
  decode: (cursor: Cursor) => T,
) {
  return (cursor: Cursor) => {
    const cues = list(decode, 1)(cursor);
    let previousEnd = 0;
    cues.forEach((cue, index) => {
      if (cue.startMs < previousEnd || cue.endMs <= cue.startMs) {
        fail(
          child(cursor, index, cue),
          'cue times must be increasing and non-overlapping',
        );
      }
      previousEnd = cue.endMs;
    });
    return cues;
  };
}

const option = decodeObject({
  id,
  label: short,
  feedback: maybe(copy),
});

const storyboardCheckpoint = decodeObject({
  prompt: copy,
  options: keyed(option, 2),
  answerId: id,
  explanation: copy,
});

const storyboardScene = decodeObject({
  id,
  startMs: millis,
  endMs: millis,
  title: short,
  caption: copy,
  visualKind: short,
  visualCaption: maybe(copy),
  checkpoint: maybe(storyboardCheckpoint),
});

const videoSource = {
  recorded: decodeObject({
    kind: choice('recorded'),
    src: asset('mp4', 'webm'),
  }),
  placeholder: decodeObject({
    kind: choice('placeholder'),
    label: short,
    src: maybe(asset('mp4', 'webm')),
  }),
  storyboard: decodeObject({
    kind: choice('storyboard'),
    label: short,
    scenes: timedCues(storyboardScene),
  }),
};

function tagged<const M extends Record<string, (cursor: Cursor) => unknown>>(
  key: string,
  options: M,
) {
  return (cursor: Cursor): ReturnType<M[keyof M]> => {
    const value = asObject(cursor)[key];
    if (typeof value !== 'string' || !Object.hasOwn(options, value)) {
      return fail(
        child(cursor, key, value),
        `expected one of ${Object.keys(options).join(', ')}`,
      );
    }
    return options[value](cursor) as ReturnType<M[keyof M]>;
  };
}

const commonQuestion = {
  id,
  prompt: copy,
  hint: copy,
  workedSolution: copy,
  correctFeedback: copy,
  objectiveCode: maybe(objectiveCode),
};
const matchingPair = decodeObject({ leftId: id, rightId: id });
const classifyPair = decodeObject({ itemId: id, bucketId: id });
const diagramPair = decodeObject({ hotspotId: id, termId: id });

const SCIENCE_MANIPULATIVE_IDS = new Set([
  'particle-model-lab',
  'circuit-builder',
  'force-arrow-canvas',
  'dichotomous-key-explorer',
  'ray-and-shadow-lab',
  'earth-orbit-and-layers',
  'mixture-separator-lab',
  'food-web-builder',
  'sound-wave-bench',
  'anatomy-diagram-labeler',
]);

const questionDecoders = {
  multiple_choice: decodeObject({
    ...commonQuestion,
    kind: choice('multiple_choice'),
    options: keyed(option, 2),
    answerId: id,
  }),
  true_false: decodeObject({
    ...commonQuestion,
    kind: choice('true_false'),
    answer: choice(true, false),
  }),
  fill_blank: decodeObject({
    ...commonQuestion,
    kind: choice('fill_blank'),
    acceptedAnswers: unique(
      short,
      (value) => value.toLocaleLowerCase('en-GB').replace(/\s+/g, ' '),
      1,
    ),
    comparison: choice('case_insensitive_text', 'exact_text'),
  }),
  matching: decodeObject({
    ...commonQuestion,
    kind: choice('matching'),
    left: keyed(option, 2),
    right: keyed(option, 2),
    answer: list(matchingPair, 2),
  }),
  ordering: decodeObject({
    ...commonQuestion,
    kind: choice('ordering'),
    items: keyed(option, 2),
    answerIds: ids(2),
  }),
  classify_sort: decodeObject({
    ...commonQuestion,
    kind: choice('classify_sort'),
    buckets: keyed(option, 2),
    items: keyed(option, 2),
    answer: list(classifyPair, 2),
  }),
  diagram_label: decodeObject({
    ...commonQuestion,
    kind: choice('diagram_label'),
    diagramKind: choice(
      'skeleton',
      'flower',
      'plant-water',
      'digestive',
      'water-cycle',
    ),
    hotspots: keyed(decodeObject({ id, label: short }), 2),
    terms: keyed(option, 2),
    answer: list(diagramPair, 2),
  }),
  fair_test_designer: decodeObject({
    ...commonQuestion,
    kind: choice('fair_test_designer'),
    scenario: copy,
    variables: keyed(option, 3),
    independentId: id,
    dependentId: id,
    controlIds: ids(1),
  }),
  sequence_order: decodeObject({
    ...commonQuestion,
    kind: choice('sequence_order'),
    items: keyed(option, 2),
    answerIds: ids(2),
  }),
  manipulative_task: decodeObject({
    ...commonQuestion,
    kind: choice('manipulative_task'),
    manipulativeId: id,
    scenario: maybe(short),
    expectedKey: short,
    expectedValue: short,
    secondExpectedKey: maybe(short),
    secondExpectedValue: maybe(short),
  }),
  data_interpretation: decodeObject({
    ...commonQuestion,
    kind: choice('data_interpretation'),
    chartType: choice('table', 'bar', 'line'),
    title: short,
    xLabel: short,
    yLabel: short,
    unit: short,
    rows: keyed(decodeObject({ id, label: short, value: finiteNumber }), 2),
    options: keyed(option, 2),
    answerId: id,
    anomalyRowId: maybe(id),
  }),
};

const readQuestion = tagged('kind', questionDecoders);
function question(cursor: Cursor) {
  const q = readQuestion(cursor);
  if (
    (q.kind === 'multiple_choice' || q.kind === 'data_interpretation') &&
    !q.options.some(({ id }) => id === q.answerId)
  ) {
    fail(child(cursor, 'answerId', q.answerId), 'must reference an option ID');
  }
  if (q.kind === 'data_interpretation' && q.anomalyRowId) {
    if (!q.rows.some(({ id }) => id === q.anomalyRowId)) {
      fail(
        child(cursor, 'anomalyRowId', q.anomalyRowId),
        'must reference a row ID',
      );
    }
  }
  if (q.kind === 'ordering' || q.kind === 'sequence_order') {
    const options = new Set(q.items.map(({ id }) => id));
    if (
      q.answerIds.length !== options.size ||
      q.answerIds.some((v) => !options.has(v))
    ) {
      fail(
        child(cursor, 'answerIds', q.answerIds),
        'must list every item ID exactly once',
      );
    }
  }
  if (q.kind === 'matching') {
    const left = new Set(q.left.map(({ id }) => id));
    const right = new Set(q.right.map(({ id }) => id));
    for (const [index, pair] of q.answer.entries()) {
      if (!left.delete(pair.leftId) || !right.delete(pair.rightId)) {
        fail(
          child(child(cursor, 'answer', q.answer), index, pair),
          'must pair each valid left ID and right ID once',
        );
      }
    }
    if (left.size || right.size)
      fail(
        child(cursor, 'answer', q.answer),
        'must pair every left and right item',
      );
  }
  if (q.kind === 'classify_sort') {
    const itemIds = new Set(q.items.map(({ id }) => id));
    const bucketIds = new Set(q.buckets.map(({ id }) => id));
    for (const [index, pair] of q.answer.entries()) {
      if (!itemIds.delete(pair.itemId) || !bucketIds.has(pair.bucketId)) {
        fail(
          child(child(cursor, 'answer', q.answer), index, pair),
          'must assign each valid item ID once to a valid bucket ID',
        );
      }
    }
    if (itemIds.size) {
      fail(
        child(cursor, 'answer', q.answer),
        'must assign every item to a bucket',
      );
    }
  }
  if (q.kind === 'diagram_label') {
    const hotspotIds = new Set(q.hotspots.map(({ id }) => id));
    const termIds = new Set(q.terms.map(({ id }) => id));
    for (const [index, pair] of q.answer.entries()) {
      if (!hotspotIds.delete(pair.hotspotId) || !termIds.has(pair.termId)) {
        fail(
          child(child(cursor, 'answer', q.answer), index, pair),
          'must label each valid hotspot ID once with a valid term ID',
        );
      }
    }
    if (hotspotIds.size) {
      fail(
        child(cursor, 'answer', q.answer),
        'must label every hotspot on the diagram',
      );
    }
  }
  if (q.kind === 'fair_test_designer') {
    const varIds = new Set(q.variables.map(({ id }) => id));
    if (!varIds.has(q.independentId)) {
      fail(
        child(cursor, 'independentId', q.independentId),
        'must reference a variable ID',
      );
    }
    if (!varIds.has(q.dependentId) || q.dependentId === q.independentId) {
      fail(
        child(cursor, 'dependentId', q.dependentId),
        'must reference a distinct variable ID',
      );
    }
    for (const cid of q.controlIds) {
      if (
        !varIds.has(cid) ||
        cid === q.independentId ||
        cid === q.dependentId
      ) {
        fail(
          child(cursor, 'controlIds', q.controlIds),
          'control IDs must reference remaining variable IDs',
        );
      }
    }
  }
  if (q.kind === 'manipulative_task') {
    if (!SCIENCE_MANIPULATIVE_IDS.has(q.manipulativeId)) {
      fail(
        child(cursor, 'manipulativeId', q.manipulativeId),
        'must reference a registered Science manipulative ID',
      );
    }
  }
  return q;
}

const heading = { id, title: short };
export const blockDecoders = {
  video: decodeObject({
    ...heading,
    kind: choice('video'),
    source: tagged('kind', videoSource),
    captionTrack: maybe(asset('vtt')),
    transcript: timedCues(cueDecoder),
    poster: maybe(asset('jpg', 'png', 'webp')),
  }),
  /** An interactive game that takes the place of a lesson video. */
  game: decodeObject({
    ...heading,
    kind: choice('game'),
    gameId: choice(...GAME_IDS),
    summary: copy,
  }),
  text: decodeObject({
    ...heading,
    kind: choice('text'),
    paragraphs: list(copy, 1),
  }),
  callout: decodeObject({
    ...heading,
    kind: choice('callout'),
    tone: choice('remember', 'tip', 'watch_out'),
    text: copy,
  }),
  worked_example: decodeObject({
    ...heading,
    kind: choice('worked_example'),
    prompt: copy,
    steps: keyed(decodeObject({ id, title: short, explanation: copy }), 1),
  }),
  vocabulary: decodeObject({
    ...heading,
    kind: choice('vocabulary'),
    terms: keyed(
      decodeObject({
        id,
        term: short,
        definition: short,
        pronunciation: maybe(short),
      }),
      1,
    ),
  }),
  practice: decodeObject({
    ...heading,
    kind: choice('practice'),
    questions: keyed(question, 1),
  }),
};

const alignmentRef = decodeObject({
  objectiveCode: short,
  sourceEdition: short,
  sourceLocator: short,
});
const audioSection = decodeObject({
  id,
  textBlockId: id,
  startMs: millis,
  endMs: millis,
  text: copy,
});

const lesson = decodeObject({
  id,
  title: short,
  order,
  contentVersion: version,
  assessmentVersion: version,
  mapping: choice('needs_review', 'verified'),
  curriculumRef: maybe(alignmentRef),
  board: maybe(boardDecoder),
  boards: maybe(unique(boardDecoder, (value) => value, 1)),
  frameworkVersion: maybe(short),
  gradeLevel: maybe(gradeLevelDecoder),
  strand: maybe(strandDecoder),
  objectiveCodes: maybe(unique(objectiveCode, (value) => value, 1)),
  canonicalTopicId: maybe(id),
  manipulativeIds: maybe(ids(1)),
  objectives: keyed(decodeObject({ id, text: short }), 1),
  narration: decodeObject({
    language: choice('en-GB'),
    recordedAudio: maybe(asset('m4a', 'mp3', 'ogg', 'wav')),
    sections: timedCues(audioSection),
  }),
  blocks: keyed(tagged('kind', blockDecoders), 1),
  requiredChecks: ids(1),
});

function validateLesson(cursor: Cursor) {
  const value = lesson(cursor);
  if (value.mapping === 'verified' && !value.curriculumRef) {
    fail(
      child(cursor, 'curriculumRef', undefined),
      'a verified mapping requires an objective code, edition, and source locator',
    );
  }
  const refs = new Set(
    value.blocks
      .filter((b) =>
        ['text', 'callout', 'worked_example', 'vocabulary'].includes(b.kind),
      )
      .map((b) => b.id),
  );
  const sectionIds = new Set<string>();
  for (const [index, section] of value.narration.sections.entries()) {
    const sectionCursor = child(
      child(
        child(cursor, 'narration', value.narration),
        'sections',
        value.narration.sections,
      ),
      index,
      section,
    );
    if (sectionIds.has(section.id))
      fail(
        child(sectionCursor, 'id', section.id),
        'duplicate narration section ID',
      );
    sectionIds.add(section.id);
    if (!refs.has(section.textBlockId)) {
      fail(
        child(sectionCursor, 'textBlockId', section.textBlockId),
        'must reference a readable block in this lesson',
      );
    }
  }
  const hasGame = value.blocks.some((block) => block.kind === 'game');
  for (const kind of Object.keys(blockDecoders)) {
    if (kind === 'game' || (kind === 'video' && hasGame)) continue;
    if (!value.blocks.some((block) => block.kind === kind))
      fail(
        child(cursor, 'blocks', value.blocks),
        `missing required "${kind}" block`,
      );
  }
  for (const [bi, block] of value.blocks.entries()) {
    if (block.kind !== 'video') continue;
    const blockCursor = child(child(cursor, 'blocks', value.blocks), bi, block);
    if (block.source.kind !== 'storyboard' && !block.captionTrack) {
      fail(
        child(blockCursor, 'captionTrack', block.captionTrack),
        'expected a same-origin /learning/ asset (vtt)',
      );
    }
    if (block.source.kind === 'storyboard') {
      const sceneIds = new Set<string>();
      for (const [si, scene] of block.source.scenes.entries()) {
        const sceneCursor = child(
          child(
            child(blockCursor, 'source', block.source),
            'scenes',
            block.source.scenes,
          ),
          si,
          scene,
        );
        if (sceneIds.has(scene.id)) {
          fail(
            child(sceneCursor, 'id', scene.id),
            `duplicate storyboard scene ID "${scene.id}"`,
          );
        }
        sceneIds.add(scene.id);
        if (
          scene.checkpoint &&
          !scene.checkpoint.options.some(
            ({ id }) => id === scene.checkpoint?.answerId,
          )
        ) {
          fail(
            child(
              child(sceneCursor, 'checkpoint', scene.checkpoint),
              'answerId',
              scene.checkpoint.answerId,
            ),
            'must reference a checkpoint option ID',
          );
        }
      }
    }
  }
  const questions = new Set<string>();
  value.blocks.forEach((block, bi) => {
    if (block.kind !== 'practice') return;
    block.questions.forEach((q, qi) => {
      if (questions.has(q.id)) {
        fail(
          child(
            child(
              child(child(cursor, 'blocks', value.blocks), bi, block),
              'questions',
              block.questions,
            ),
            qi,
            q,
          ),
          `question ID "${q.id}" is already used in this lesson`,
        );
      }
      questions.add(q.id);
    });
  });
  for (const [index, check] of value.requiredChecks.entries()) {
    if (!questions.has(check))
      fail(
        child(
          child(cursor, 'requiredChecks', value.requiredChecks),
          index,
          check,
        ),
        'must reference a practice question ID in this lesson',
      );
  }
  return value;
}

const unit = decodeObject({
  id,
  title: short,
  order,
  strand: maybe(strandDecoder),
  canonicalTopicId: maybe(id),
  lessons: keyed(validateLesson),
});

export const yearDecoder = decodeObject({
  schemaVersion: choice(1),
  kind: choice('year'),
  id,
  title: short,
  order,
  board: maybe(boardDecoder),
  frameworkVersion: maybe(short),
  gradeLevel: maybe(gradeLevelDecoder),
});
export const subjectDecoder = decodeObject({
  schemaVersion: choice(1),
  kind: choice('subject'),
  id,
  yearId: id,
  title: short,
  order,
  board: maybe(boardDecoder),
  boards: maybe(unique(boardDecoder, (value) => value, 1)),
  frameworkVersion: maybe(short),
  gradeLevel: maybe(gradeLevelDecoder),
  accent: choice('prussian', 'cinnabar', 'orange', 'maize', 'bone', 'slate'),
  icon: choice('calculator', 'flask', 'book', 'computer', 'globe', 'sparkles'),
  status: choice('planned', 'available'),
  units: keyed(unit),
});
export const parseContentDocument = tagged('kind', {
  year: yearDecoder,
  subject: subjectDecoder,
});

export type Year = ReturnType<typeof yearDecoder>;
export type Subject = ReturnType<typeof subjectDecoder>;
export type Unit = ReturnType<typeof unit>;
export type Lesson = ReturnType<typeof validateLesson>;
export type LessonBlock = Lesson['blocks'][number];
export type PracticeQuestion = ReturnType<typeof question>;
export type StoryboardScene = ReturnType<typeof storyboardScene>;
