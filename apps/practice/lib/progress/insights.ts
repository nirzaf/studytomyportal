import { curriculumManifest as c, isLessonId } from '../curriculum/manifest';
import type { AttemptRecord, PracticeSession } from '../curriculum/types';
import type { SavedRow } from './account';
import config from './rewards.json';
export function tally(
  session: PracticeSession,
  attempts: readonly AttemptRecord[],
) {
  const records = attempts.filter((a) => a.sessionId === session.id);
  let xp = 0,
    first = 0,
    assisted = 0,
    solved = 0,
    corrected = 0,
    attempted = 0;
  const mistakes = [];
  for (const q of session.questions) {
    const history = records.filter((a) => a.question.id === q.id);
    if (!history.length) continue;
    attempted++;
    const hit = history.find((a) => a.outcome === 'correct');
    const independent =
      hit?.firstSubmission &&
      !hit.hintsUsed &&
      !hit.solutionViewed &&
      !hit.exploredModel &&
      q.mode !== 'guided';
    if (history[0].outcome !== 'correct') mistakes.push(q);
    if (!hit) continue;
    solved++;
    if (hit.firstSubmission) first++;
    else corrected++;
    if (hit.hintsUsed || hit.solutionViewed || hit.exploredModel) assisted++;
    xp += hit.solutionViewed
      ? 0
      : independent
        ? config.independent
        : hit.firstSubmission
          ? config.guided
          : config.retry;
  }
  const complete =
    session.state === 'completed' && attempted === session.questions.length;
  const perfect =
    complete && first === attempted && !assisted && session.mode !== 'guided';
  if (complete) xp += config.complete;
  if (perfect) xp += config.perfect;
  const badges = [
    complete && 'First Challenge',
    perfect && 'Independent Thinker',
    first === attempted && complete && 'First Perfect Score',
    corrected > 0 && 'Mistake Master',
    solved >= 10 && 'Ten Questions Solved',
  ].filter(Boolean);
  return { attempted, solved, assisted, first, mistakes, xp, badges };
}
export function level(xp: number) {
  return config.levels[
    Math.min(config.levels.length - 1, Math.floor(xp / config.step))
  ];
}
export function lessonName(id: unknown) {
  return c.lessons.find((l) => l.id === id)?.title ?? String(id);
}
export function nextSteps(rows: SavedRow[]) {
  const result: { href: string; reason: string }[] = [];
  const unfinished = rows.find(
    (a) =>
      a.kind === 'practice' &&
      a.data.state !== 'completed' &&
      a.data.seed !== undefined &&
      isLessonId(String(a.data.lessonId)),
  );
  if (unfinished)
    result.push({
      href:
        '/practice/' +
        unfinished.data.lessonId +
        '?resume=' +
        encodeURIComponent(unfinished.id) +
        (unfinished.data.count === 5
          ? '&round=quick'
          : unfinished.data.count === 10
            ? '&round=standard'
            : '') +
        (Array.isArray(unfinished.data.lessonIds) &&
        unfinished.data.lessonIds[1] !== unfinished.data.lessonId &&
        isLessonId(String(unfinished.data.lessonIds[1]))
          ? '&mix=' + unfinished.data.lessonIds[1]
          : ''),
      reason:
        'Finish ' +
        lessonName(unfinished.data.lessonId) +
        ' from question ' +
        (Number(unfinished.data.currentIndex) + 1),
    });
  const attempts = rows.filter(
    (a) => a.kind === 'attempt' && isLessonId(String(a.data.lessonId)),
  );
  const wrong = attempts.find((a) => a.data.outcome === 'incorrect');
  if (wrong)
    result.push({
      href:
        '/practice/' + wrong.data.lessonId + '?mode=independent&round=quick',
      reason:
        'You missed a question on ' +
        lessonName(wrong.data.lessonId) +
        '. Try five more.',
    });
  const due = attempts.find(
    (a) =>
      Date.now() - Date.parse(a.updatedAt) > 7 * 86400000 &&
      a.data.lessonId !== wrong?.data.lessonId,
  );
  if (due)
    result.push({
      href: '/practice/' + due.data.lessonId + '?round=quick',
      reason:
        'It has been a week. Revisit ' + lessonName(due.data.lessonId) + '.',
    });
  if (!result.length)
    result.push({
      href: '/daily',
      reason: 'Mix subjects with five different questions today.',
    });
  return result;
}
export function streak(rows: SavedRow[], now = new Date()) {
  const days = new Set(
    rows
      .filter((r) => ['attempt', 'daily', 'check', 'game'].includes(r.kind))
      .map((r) => r.updatedAt.slice(0, 10)),
  );
  let date = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const key = () => new Date(date).toISOString().slice(0, 10);
  if (!days.has(key())) date -= 86400000;
  let count = 0;
  while (days.has(key())) {
    count++;
    date -= 86400000;
  }
  return count;
}
