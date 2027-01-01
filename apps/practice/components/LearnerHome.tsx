import { useState } from 'react';
import { useProfile, type SavedRow } from '@/lib/progress/account';
import { level, streak, nextSteps, lessonName } from '@/lib/progress/insights';
import { curriculumManifest as c, isLessonId } from '@/lib/curriculum/manifest';
import { RecordSettings } from './RecordSettings';
import { activities, slug } from '@/lib/discover';
import type { HomeLibraryTopic } from '@/src/server/home-topics.functions';
import { Cards } from './Playground';
import {
  ensureUnitGenerators,
  generateQuestion,
} from '@/lib/practice/registry';
import type { GeneratorContext, GeneratorId } from '@/lib/curriculum/types';
function Review({ row }: { row: SavedRow }) {
  const [text, set] = useState('');
  async function explain() {
    const d = row.data,
      l = c.lessons.find((l) => l.id === d.lessonId);
    if (
      !l ||
      !l.objectiveIds.some((id) => id === d.objectiveId) ||
      typeof d.seed !== 'number'
    ) {
      set('Open the lesson to review this earlier version.');
      return;
    }
    try {
      await ensureUnitGenerators(l.unitId);
      const q = generateQuestion(
        (d.objectiveId + '.v1') as GeneratorId,
        d as unknown as GeneratorContext,
      );
      set(
        q.id === d.questionId
          ? [
              q.prompt,
              ...q.solution.map(
                (step) => step.text + ' ' + (step.equation ?? ''),
              ),
            ].join(' ')
          : 'Question version changed. Practise a similar question.',
      );
    } catch {
      set('Open the lesson to review this version.');
    }
  }
  return (
    <div className="play-actions">
      <button onClick={() => void explain()}>Worked explanation</button>
      {text && <p>{text}</p>}
    </div>
  );
}
const status: Record<string, string> = {
  'not-started': 'Not started',
  learning: 'Exploring',
  practising: 'Developing',
  mastered: 'Mastered',
  review: 'Needs revision',
};
export function LearnerHome({ topics }: { topics: HomeLibraryTopic[] }) {
  const p = useProfile();
  const [filter, setFilter] = useState(''),
    [subject, setSubject] = useState(''),
    [limit, more] = useState(15);
  if (!p.account)
    return (
      <div className="play-page">
        <RecordSettings />
      </div>
    );
  const rows = p.rows,
    questions = rows.filter((r) => r.kind === 'attempt');
  const attempts = questions.filter((r) => r.data.firstSubmission);
  const correct = attempts.filter((r) => r.data.outcome === 'correct').length;
  const assisted = questions.filter(
    (r) => r.data.hintsUsed || r.data.solutionViewed || r.data.exploredModel,
  );
  const objectives = rows.filter((r) => r.kind === 'objective');
  const finished = rows.filter(
    (r) =>
      r.kind === 'daily' ||
      (r.kind === 'practice' && r.data.state === 'completed') ||
      (r.kind === 'assessment' && r.data.state === 'submitted'),
  );
  const all = activities(topics);
  const saved = all.filter((a) =>
    rows.some(
      (r) =>
        r.kind === 'bookmark' &&
        r.data.active &&
        r.id === slug(a.type + '-' + a.id),
    ),
  );
  const errors = rows.filter(
    (r) =>
      (r.kind === 'attempt' && r.data.outcome === 'incorrect') ||
      (r.kind === 'check' && Number(r.data.wrong) > 0),
  );
  const mistakes = errors.filter((r) => {
    const a = all.find((a) => a.id === r.data.lessonId);
    return (
      (!subject || subject === (a?.subject ?? 'Maths')) &&
      (!filter || filter === r.data.lessonId)
    );
  });
  const days = Array.from({ length: 30 }, (_, i) =>
    new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10),
  );
  const counts = days.map(
    (day) =>
      rows.filter(
        (r) =>
          ['attempt', 'check', 'daily'].includes(r.kind) &&
          r.updatedAt.startsWith(day),
      ).length,
  );
  const max = Math.max(...counts, 1);
  const sum = (items: number[]) => items.reduce((a, b) => a + b, 0);
  return (
    <div className="play-page">
      <h1>My progress</h1>
      <p>
        ★ {p.xp} verified XP · {level(p.xp)} · Learning streak · {streak(rows)}{' '}
        {streak(rows) === 1 ? 'day' : 'days'}
      </p>
      {p.truncated && <p>Showing your latest 12,000 records.</p>}
      <section className="play-grid">
        <div className="play-panel">
          <h2>
            {attempts.length} {attempts.length === 1 ? 'question' : 'questions'}
          </h2>
          <p>
            {attempts.length
              ? Math.round((100 * correct) / attempts.length) +
                '% correct on the first try'
              : 'Try a maths challenge to start.'}
          </p>
          <p>
            {assisted.length} assisted attempts ·{' '}
            {questions.length - assisted.length} without help
          </p>
        </div>
        <div className="play-panel">
          <h2>
            {objectives.filter((r) => r.data.status === 'mastered').length}{' '}
            mastered
          </h2>
          <p>
            {objectives.length} maths objectives practised · {finished.length}{' '}
            {finished.length === 1 ? 'challenge' : 'challenges'} finished
          </p>
        </div>
        <div className="play-panel">
          <h2>Achievements</h2>
          {p.badges.length ? (
            p.badges.map((b) => <strong key={b}>✦ {b} </strong>)
          ) : (
            <a href="/daily">Complete a daily challenge →</a>
          )}
          <p>Daily answers earn verified XP. Other XP lasts for the session.</p>
        </div>
      </section>
      <section>
        <h2>What to try next</h2>
        {nextSteps(rows).map((a) => (
          <a key={a.href} className="play-link" href={a.href}>
            {a.reason} →
          </a>
        ))}
      </section>
      <section className="play-panel">
        <h2>My last 30 days</h2>
        <p>
          {sum(counts.slice(-7))} records this week ·{' '}
          {sum(counts.slice(-14, -7))} last week · {sum(counts)} in 30 days
          (UTC)
        </p>
        <div
          className="flex items-end gap-1 h-28 my-4"
          role="img"
          aria-label={
            'Activity counts, earliest to latest: ' + counts.join(', ')
          }
        >
          {counts.map((n, i) => (
            <div
              className="flex-1 rounded-t bg-emerald-700"
              key={i}
              title={days[i] + ': ' + n}
              style={{ height: (n ? (n / max) * 100 : 1) + '%' }}
            />
          ))}
        </div>
        {['Maths', 'Science'].map((name) => {
          const checks = rows.filter(
            (r) =>
              r.kind === 'check' &&
              topics.find((t) => t.id === r.data.lessonId)?.subjectId ===
                name.toLowerCase(),
          );
          return (
            <p key={name}>
              {name} · {checks.filter((r) => r.data.last === 'correct').length}{' '}
              of {checks.length} library checks correct
            </p>
          );
        })}
        <details>
          <summary>Maths skills and mastery</summary>
          {objectives.map((r) => (
            <p key={r.id}>
              {r.id} · {lessonName(r.id.slice(0, 3))} ·{' '}
              {r.data.status === 'practising' && Number(r.data.correct) > 1
                ? 'Improving'
                : status[String(r.data.status)]}{' '}
              ({String(r.data.correct)} / {String(r.data.eligible)} independent)
            </p>
          ))}
        </details>
      </section>
      <section className="play-panel">
        <h2>Mistake notebook</h2>
        <div className="play-actions">
          <select
            aria-label="Mistake subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="">All subjects</option>
            <option>Science</option>
            <option>Maths</option>
          </select>
          <select
            aria-label="Mistake topic"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All topics</option>
            {[...new Set(errors.map((r) => String(r.data.lessonId)))].map(
              (id) => (
                <option value={id} key={id}>
                  {all.find((a) => a.id === id)?.title ?? lessonName(id)}
                </option>
              ),
            )}
          </select>
        </div>
        {!mistakes.length && <p>No mistakes to review in this selection.</p>}
        {mistakes.slice(0, limit).map((r) => {
          const a = all.find((a) => a.id === r.data.lessonId);
          if (!a) return null;
          const solved =
            r.data.last === 'correct' ||
            questions.some(
              (x) =>
                x.data.objectiveId === r.data.objectiveId &&
                x.updatedAt > r.updatedAt &&
                x.data.outcome === 'correct',
            );
          return (
            <details key={r.id}>
              <summary>
                {a.title} · {solved ? 'Improved' : 'Try again'} ·{' '}
                {r.updatedAt.slice(0, 10)}
              </summary>
              {isLessonId(a.id) && <Review row={r} />}
              <a className="play-link" href={a.url}>
                Practise similar questions →
              </a>
            </details>
          );
        })}
        {limit < mistakes.length && (
          <button className="play-link" onClick={() => more(limit + 15)}>
            More mistakes
          </button>
        )}
      </section>
      <section>
        <h2>Bookmarks</h2>
        {saved.length ? (
          <Cards items={saved} />
        ) : (
          <a href="/">Explore activities to bookmark →</a>
        )}
      </section>
      <section className="play-panel">
        <h2>History and game bests</h2>
        {rows
          .filter((r) =>
            ['practice', 'assessment', 'library', 'game', 'daily'].includes(
              r.kind,
            ),
          )
          .map((r) => (
            <p key={r.kind + r.id}>
              {r.updatedAt.slice(0, 10)} · {r.kind} ·{' '}
              {all.find((a) => a.id === (r.data.lessonId ?? r.id))?.title ??
                String(r.data.assessmentId ?? r.id)}{' '}
              ·{' '}
              {String(
                r.data.state ??
                  (r.kind === 'game'
                    ? r.data.bestXp + ' best session XP'
                    : 'Finished'),
              )}
            </p>
          ))}
      </section>
      <RecordSettings />
    </div>
  );
}
