import { decodeProgress } from '../iprimary/local-progress';
import { loadProgress, type StorageLike } from './store';
import { MASTERY_STORAGE_KEY, decodeMasteryState } from './unified';

export interface ProgressRow {
  kind: string;
  id: string;
  data: Record<string, unknown>;
}

// Project each kind explicitly. Neither question material nor learner input
// belongs in the reporting database, even when loading an imported backup.
export function collectRecords(storage: StorageLike): ProgressRow[] {
  const { state, storageMode, notice } = loadProgress(storage);
  if (storageMode === 'unsaved' || notice)
    throw new Error('Local progress needs attention.');
  const rows: ProgressRow[] = [];
  function add(kind: string, id: string, data: Record<string, unknown>) {
    rows.push({ kind, id, data });
  }
  const {
    captions,
    reducedMotion,
    voiceEngine,
    voice,
    speed,
    music,
    soundEffects,
  } = state.preferences;
  add('preferences', 'current', {
    captions,
    reducedMotion,
    voiceEngine,
    voice,
    speed,
    music,
    soundEffects,
  });
  for (const item of Object.values(state.lessons)) {
    if (!item) continue;
    const {
      lessonId,
      contentVersion,
      lastBaseTimeMs,
      visitedSceneIds,
      completedGateIds,
      lastVisitedAt,
    } = item;
    add('lesson', lessonId, {
      contentVersion,
      lastBaseTimeMs,
      visitedSceneIds,
      completedGateIds,
      lastVisitedAt,
    });
  }
  for (const item of Object.values(state.objectives)) {
    if (!item || item.status === 'not-started') continue;
    const {
      objectiveId,
      status,
      correct,
      eligible,
      lastAttemptAt,
      evidenceAttemptIds,
    } = item;
    add('objective', objectiveId, {
      status,
      correct,
      eligible,
      lastAttemptAt,
      evidenceAttemptIds,
    });
  }
  for (const {
    id,
    sessionId,
    recordedAt,
    outcome,
    earnedMarks,
    hintsUsed,
    solutionViewed,
    firstSubmission,
    exploredModel,
    question,
  } of state.attempts) {
    add('attempt', id, {
      sessionId,
      recordedAt,
      outcome,
      earnedMarks,
      hintsUsed,
      solutionViewed,
      firstSubmission,
      exploredModel,
      lessonId: question.lessonId,
      objectiveId: question.objectiveId,
      questionId: question.id,
      seed: question.seed,
      index: question.index,
      mode: question.mode,
      difficulty: question.difficulty,
      demand: question.demand,
      contentVersion: question.contentVersion,
    });
  }
  for (const {
    id,
    lessonId,
    seed,
    questions,
    mode,
    state: status,
    currentIndex,
    attemptIds,
    startedAt,
    completedAt,
    submittedQuestionIds,
    revealedQuestionIds,
    exploredQuestionIds,
  } of state.practiceSessions) {
    add('practice', id, {
      lessonId,
      seed,
      count: questions.length,
      lessonIds: questions.map((q) => q.lessonId),
      mode,
      state: status,
      currentIndex,
      attemptIds,
      startedAt,
      completedAt,
      submittedQuestionIds,
      revealedQuestionIds,
      exploredQuestionIds,
    });
  }
  for (const {
    id,
    assessmentId,
    state: status,
    currentIndex,
    startedAt,
    submittedAt,
    earnedMarks,
  } of state.assessments) {
    add('assessment', id, {
      assessmentId,
      state: status,
      currentIndex,
      startedAt,
      submittedAt,
      earnedMarks,
    });
  }
  const mastery = decodeMasteryState(
    JSON.parse(storage.getItem(MASTERY_STORAGE_KEY) ?? 'null'),
  );
  for (const {
    lessonId,
    board,
    gradeLevel,
    subjectId,
    strand,
    canonicalTopicId,
    objectiveCodes,
    state: status,
    updatedAt,
  } of Object.values(mastery.records)) {
    add('mastery', lessonId, {
      board,
      gradeLevel,
      subjectId,
      strand,
      canonicalTopicId,
      objectiveCodes,
      state: status,
      updatedAt,
    });
  }
  const prefix = 'studytomy.iprimary.progress.v1.';
  const latest = JSON.parse(storage.getItem(prefix + 'latest') ?? 'null');
  if (
    typeof latest?.path === 'string' &&
    /^(?:\/learn\/)?[a-z0-9/-]+$/i.test(latest.path)
  )
    add('continuation', 'latest', {
      path: latest.path.startsWith('/learn/')
        ? latest.path
        : '/learn/' + latest.path,
    });
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix + 'lesson.')) continue;
    const id = key.slice((prefix + 'lesson.').length);
    const item = decodeProgress(JSON.parse(storage.getItem(key) ?? 'null'), id);
    if (!item) continue;
    const {
      contentVersion,
      assessmentVersion,
      state: status,
      mode,
      correctRequiredCheckIds,
      position,
      checks,
    } = item;
    add('library', id, {
      contentVersion,
      assessmentVersion,
      state: status,
      mode,
      correctRequiredCheckIds,
      audioMs: position.audioMs,
      videoMs: Object.values(position.videoMsByBlock).reduce(
        (a, b) => a + b,
        0,
      ),
    });
    for (const [questionId, { wrong, last }] of Object.entries(checks)) {
      add('check', id + ':' + questionId, {
        lessonId: id,
        questionId,
        wrong,
        last,
      });
    }
  }
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i) ?? '';
    if (k.startsWith('studytomy.games.v1.')) {
      const { finishes, bestXp, badges, revise } = JSON.parse(
        storage.getItem(k) ?? '{}',
      );
      add('game', k.slice('studytomy.games.v1.'.length), {
        finishes,
        bestXp,
        badges,
        revise,
      });
    }
    if (k.startsWith('star:'))
      add('bookmark', k.slice(5), { active: storage.getItem(k) === 'yes' });
  }
  return rows;
}

export function restoreLibrary(rows: ProgressRow[], storage: StorageLike) {
  const checks = new Map<string, Map<string, unknown>>();
  for (const { kind, data } of rows) {
    if (kind !== 'check') continue;
    const id = String(data.lessonId);
    if (!checks.has(id)) checks.set(id, new Map());
    checks
      .get(id)
      ?.set(String(data.questionId), { wrong: data.wrong, last: data.last });
  }
  for (const { kind, id, data } of rows) {
    if (kind === 'library') {
      const key = 'studytomy.iprimary.progress.v1.lesson.' + id;
      if (storage.getItem(key)) continue;
      const item = decodeProgress(
        {
          ...data,
          schemaVersion: 1,
          lessonId: id,
          position: { audioMs: data.audioMs },
          checks: Object.fromEntries(checks.get(id) ?? []),
        },
        id,
      );
      if (item) storage.setItem(key, JSON.stringify(item));
    }
    if (kind === 'game') {
      const key = 'studytomy.games.v1.' + id;
      if (!storage.getItem(key))
        storage.setItem(key, JSON.stringify({ ...data, schemaVersion: 1 }));
    }
  }
}
