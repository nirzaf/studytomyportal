import {
  curriculumManifest,
  requiredObjectiveIds,
} from '../curriculum/manifest';
import type {
  AttemptRecord,
  LessonId,
  MasteryRule,
  MasteryStatus,
  ObjectiveId,
  ObjectiveProgress,
  StudentProgressState,
  UnitId,
} from '../curriculum/types';

export const L40A_BANK_KEYS = [
  'cube-cross',
  'cuboid-2x3x4',
  'triangular-prism-345-l2',
] as const;

export function getMasteryRuleForObjective(
  objectiveId: ObjectiveId,
): MasteryRule {
  if (objectiveId === 'L40-A') {
    return {
      kind: 'finite-bank',
      requiredBankKeys: L40A_BANK_KEYS,
      minimumSessions: 2,
      requiresAppliedSuccess: true,
    };
  }
  return {
    kind: 'rolling',
    windowSize: 5,
    requiredCorrect: 4,
    minimumSessions: 2,
    requiresAppliedSuccess: true,
  };
}

function compareAttempts(a: AttemptRecord, b: AttemptRecord): number {
  if (a.recordedAt !== b.recordedAt) {
    return a.recordedAt < b.recordedAt ? -1 : 1;
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function isEligibleAttempt(
  attempt: AttemptRecord,
  objectiveId: ObjectiveId,
  currentContentVersion: string,
  currentGeneratorVersion: number,
): boolean {
  const q = attempt.question;
  if (q.objectiveId !== objectiveId) return false;
  if (attempt.outcome !== 'correct' && attempt.outcome !== 'incorrect') {
    return false;
  }
  if (!attempt.firstSubmission) return false;
  if (attempt.hintsUsed > 0 || attempt.solutionViewed) return false;
  if (attempt.exploredModel) return false;
  if (
    q.mode !== 'independent' &&
    q.mode !== 'mastery' &&
    q.mode !== 'assessment'
  ) {
    return false;
  }
  if (q.contentVersion !== currentContentVersion) return false;
  if (q.generatorVersion !== currentGeneratorVersion) return false;
  if (objectiveId === 'L40-A') {
    const modelKey = q.model.solver === 'net' ? q.model.args.templateId : null;
    if (!q.bankKey || q.bankKey !== modelKey) return false;
  }
  return true;
}

/**
 * Purely derives ObjectiveProgress from immutable AttemptRecords.
 */
export function deriveObjectiveProgress(
  objectiveId: ObjectiveId,
  attempts: readonly AttemptRecord[],
  options: {
    contentVersionByLesson?: Readonly<Partial<Record<LessonId, string>>>;
    generatorVersion?: number;
    visitedLessonIds?: ReadonlySet<LessonId>;
    previousStatus?: MasteryStatus;
  } = {},
): ObjectiveProgress {
  const lessonId = objectiveId.slice(0, 3) as LessonId;
  const contentVersion = options.contentVersionByLesson?.[lessonId] ?? '1.0.0';
  const genVersion = options.generatorVersion ?? 1;
  const rule = getMasteryRuleForObjective(objectiveId);

  const allForObj = attempts
    .filter((a) => a.question.objectiveId === objectiveId)
    .sort(compareAttempts);

  const eligible = allForObj.filter((a) =>
    isEligibleAttempt(a, objectiveId, contentVersion, genVersion),
  );

  const lastAttemptAt =
    allForObj.length > 0 ? allForObj[allForObj.length - 1].recordedAt : null;

  if (eligible.length === 0) {
    const hasHistory = allForObj.length > 0;
    const visited = options.visitedLessonIds?.has(lessonId) ?? false;
    const status: MasteryStatus =
      options.previousStatus === 'mastered' ||
      options.previousStatus === 'review'
        ? 'review'
        : hasHistory
          ? 'practising'
          : visited
            ? 'learning'
            : 'not-started';
    return {
      objectiveId,
      status,
      evidenceAttemptIds: [],
      correct: 0,
      eligible: 0,
      lastAttemptAt,
    };
  }

  // Track sessions across all eligible attempts
  const sessionFirstAttempt = new Map<string, AttemptRecord>();
  for (const a of eligible) {
    if (!sessionFirstAttempt.has(a.sessionId)) {
      sessionFirstAttempt.set(a.sessionId, a);
    }
  }
  const hasTwoSessions = sessionFirstAttempt.size >= rule.minimumSessions;

  let passedRule = false;
  let windowAttempts: AttemptRecord[] = [];
  let correctCount = 0;

  if (rule.kind === 'rolling') {
    const latestByFingerprint = new Map<string, AttemptRecord>();
    for (const a of eligible) {
      latestByFingerprint.set(a.question.fingerprint, a);
    }
    const deduped = [...latestByFingerprint.values()].sort(compareAttempts);
    windowAttempts = deduped.slice(-rule.windowSize);
    correctCount = windowAttempts.filter((a) => a.outcome === 'correct').length;
    const hasAppliedSuccess = windowAttempts.some(
      (a) =>
        a.outcome === 'correct' &&
        (a.question.demand === 'application' ||
          a.question.demand === 'reasoning'),
    );
    passedRule =
      correctCount >= rule.requiredCorrect &&
      hasAppliedSuccess &&
      hasTwoSessions;
  } else {
    const latestByBankKey = new Map<string, AttemptRecord>();
    for (const a of eligible) {
      if (a.question.bankKey) {
        latestByBankKey.set(a.question.bankKey, a);
      }
    }
    windowAttempts = rule.requiredBankKeys
      .map((k) => latestByBankKey.get(k))
      .filter((a): a is AttemptRecord => Boolean(a));
    correctCount = windowAttempts.filter((a) => a.outcome === 'correct').length;
    const hasAppliedSuccess = windowAttempts.some(
      (a) =>
        a.outcome === 'correct' &&
        (a.question.demand === 'application' ||
          a.question.demand === 'reasoning'),
    );
    passedRule =
      windowAttempts.length === rule.requiredBankKeys.length &&
      correctCount === rule.requiredBankKeys.length &&
      hasAppliedSuccess &&
      hasTwoSessions;
  }

  const evidenceSet = new Set(windowAttempts.map((a) => a.id));
  const windowSessions = new Set(windowAttempts.map((a) => a.sessionId));
  if (windowSessions.size < rule.minimumSessions) {
    for (const [sid, att] of sessionFirstAttempt) {
      if (!windowSessions.has(sid)) {
        evidenceSet.add(att.id);
        windowSessions.add(sid);
        if (windowSessions.size >= rule.minimumSessions) break;
      }
    }
  }

  // Also detect if any rolling prefix previously achieved mastery so regression triggers 'review'
  let wasPreviouslyMastered =
    options.previousStatus === 'mastered' ||
    options.previousStatus === 'review';
  if (
    !wasPreviouslyMastered &&
    !passedRule &&
    rule.kind === 'rolling' &&
    eligible.length > rule.windowSize
  ) {
    // Check chronological sliding window across distinct fingerprints
    const seen = new Map<string, AttemptRecord>();
    const sessionsSoFar = new Set<string>();
    for (const a of eligible) {
      seen.set(a.question.fingerprint, a);
      sessionsSoFar.add(a.sessionId);
      if (rule.kind === 'rolling' && sessionsSoFar.size >= 2) {
        const prefix = [...seen.values()].slice(-rule.windowSize);
        const c = prefix.filter((x) => x.outcome === 'correct').length;
        const app = prefix.some(
          (x) =>
            x.outcome === 'correct' &&
            (x.question.demand === 'application' ||
              x.question.demand === 'reasoning'),
        );
        if (c >= rule.requiredCorrect && app) {
          wasPreviouslyMastered = true;
          break;
        }
      }
    }
  }

  const status: MasteryStatus = passedRule
    ? 'mastered'
    : wasPreviouslyMastered
      ? 'review'
      : 'practising';

  return {
    objectiveId,
    status,
    evidenceAttemptIds: [...evidenceSet],
    correct: correctCount,
    eligible:
      rule.kind === 'rolling'
        ? Math.min(windowAttempts.length, rule.windowSize)
        : windowAttempts.length,
    lastAttemptAt,
  };
}

export function deriveAllObjectives(
  state: Pick<StudentProgressState, 'attempts' | 'lessons' | 'objectives'>,
  contentVersionByLesson?: Readonly<Partial<Record<LessonId, string>>>,
): Readonly<Partial<Record<ObjectiveId, ObjectiveProgress>>> {
  const visitedLessonIds = new Set<LessonId>(
    Object.keys(state.lessons) as LessonId[],
  );
  const out: Partial<Record<ObjectiveId, ObjectiveProgress>> = {};
  for (const objId of requiredObjectiveIds) {
    out[objId] = deriveObjectiveProgress(objId, state.attempts, {
      contentVersionByLesson,
      visitedLessonIds,
      previousStatus: state.objectives[objId]?.status,
    });
  }
  return out;
}

export function summarizeUnitMastery(
  unitId: UnitId,
  objectives: Readonly<Partial<Record<ObjectiveId, ObjectiveProgress>>>,
): {
  mastered: number;
  total: number;
  isMastered: boolean;
  fractionLabel: string;
} {
  const unit = curriculumManifest.units.find((u) => u.id === unitId);
  if (!unit) {
    return { mastered: 0, total: 0, isMastered: false, fractionLabel: '0/0' };
  }
  const objIds = unit.lessonIds.flatMap(
    (lid) =>
      curriculumManifest.lessons.find((l) => l.id === lid)?.objectiveIds ?? [],
  );
  const mastered = objIds.filter(
    (id) => objectives[id]?.status === 'mastered',
  ).length;
  return {
    mastered,
    total: objIds.length,
    isMastered: objIds.length > 0 && mastered === objIds.length,
    fractionLabel: `${mastered}/${objIds.length}`,
  };
}

export function summarizePlatformMastery(
  objectives: Readonly<Partial<Record<ObjectiveId, ObjectiveProgress>>>,
): { mastered: number; total: number; percent: number; fractionLabel: string } {
  const total = requiredObjectiveIds.length;
  const mastered = requiredObjectiveIds.filter(
    (id) => objectives[id]?.status === 'mastered',
  ).length;
  return {
    mastered,
    total,
    percent: Math.round((mastered / total) * 100),
    fractionLabel: `${mastered}/${total}`,
  };
}
