import { curriculumManifest, isLessonId } from '@/lib/curriculum/manifest';
import { getLesson } from '@/lib/curriculum/registry';
import {
  activities,
  groups,
  land,
  findActivities,
  type Activity,
} from '@/lib/discover';
import type { LearningCatalogue } from '@/lib/iprimary/catalogue';
import { absoluteUrl, SITE_ORIGIN } from '@/lib/seo/metadata';
import { describe } from './topics.server';

// Project only public teaching material. Never serialize games, assessment
// slots, answer keys or the learner's session into discovery responses.
async function buildIndex(catalogue: LearningCatalogue) {
  const topics = describe(catalogue);
  const rows = activities(topics);
  const library = new Map(
    catalogue.allLessons().map(({ lesson }) => [lesson.id, lesson]),
  );
  const maths = await Promise.all(
    curriculumManifest.lessons.map((l) => getLesson(l.id)),
  );
  const byId = new Map(maths.map((l) => [l.id, l]));
  const byPath = new Map(
    topics.flatMap((t) =>
      t.game ? [['/games/' + t.game.id, t] as const] : [],
    ),
  );
  const pages = groups(rows);
  const entries = rows.map((a) => {
    const path = land(a);
    const topic = byPath.get(a.url.split('#')[0]);
    const lesson = topic && library.get(topic.id);
    const practice =
      a.type === 'Practice' && isLessonId(a.id) ? byId.get(a.id) : undefined;
    const test =
      a.type === 'Assessment'
        ? curriculumManifest.assessments.find((t) => t.routeKey === a.id)
        : undefined;
    const targets = new Set(test?.slots.map((s) => s.objectiveId));
    const lessons = test
      ? maths.filter((l) => l.objectives.some((o) => targets.has(o.id)))
      : practice
        ? [practice]
        : [];
    const objectives = lesson
      ? lesson.objectives.map((o) => o.text)
      : lessons.flatMap((l) =>
          l.objectives
            .filter((o) => !test || targets.has(o.id))
            .map((o) => o.text),
        );
    const vocabulary = lesson
      ? lesson.blocks.flatMap((b) =>
          b.kind === 'vocabulary'
            ? b.terms.map(({ term, definition }) => ({ term, definition }))
            : [],
        )
      : (practice?.vocabulary ?? []).map(({ term, definition }) => ({
          term,
          definition,
        }));
    const links = topic
      ? [
          {
            title: topic.game?.title ?? topic.title,
            url: absoluteUrl('/games/' + (topic.game?.id ?? '')),
          },
        ]
      : lessons.map((l) => ({
          title: l.title,
          url: absoluteUrl('/lesson/' + l.id),
        }));
    const overview = test
      ? `Review ${a.count} questions covering ${links
          .slice(0, 3)
          .map((l) => l.title)
          .join(', ')}${links.length > 3 ? ' and more' : ''}.`
      : a.type === 'Game'
        ? topic?.game?.mission
        : objectives[0];
    const level =
      (a.boards.length === 1 && a.boards[0] === 'Cambridge'
        ? a.year.replace('Year', 'Stage')
        : a.boards.length === 1 &&
            a.boards[0] === 'Sri Lankan National Syllabus'
          ? a.year.replace('Year', 'Grade')
          : a.year) +
      ' ' +
      a.subject;
    const summary = overview ?? a.topic;
    return {
      title: a.title,
      type: a.type,
      level,
      board: a.boards.join(', '),
      boards: a.boards,
      subject: a.subject,
      topic: a.topic,
      summary,
      url: absoluteUrl(path),
      markdown: absoluteUrl(path.replace('/discover/', '/resources/')),
      objectives,
      vocabulary,
      lessons: links,
      formats: a.format,
      ...(a.count ? { questionCount: a.count } : {}),
    };
  });
  const byUrl = new Map(entries.map((entry) => [entry.url, entry]));
  const matches = (a: Activity) => byUrl.get(absoluteUrl(land(a)))!;
  return {
    entries,
    pages,
    byUrl,
    search: (query: string) => findActivities(rows, { q: query }).map(matches),
  };
}

const cache = new WeakMap<LearningCatalogue, ReturnType<typeof buildIndex>>();
export function publicIndex(catalogue: LearningCatalogue) {
  const cached = cache.get(catalogue);
  if (cached) return cached;
  const result = buildIndex(catalogue);
  cache.set(catalogue, result);
  void result.catch(() => cache.delete(catalogue));
  return result;
}

export type Resource = Awaited<
  ReturnType<typeof publicIndex>
>['entries'][number];

function link(title: string, url: string) {
  return (
    '[' + title.replaceAll('[', '\\[').replaceAll(']', '\\]') + '](' + url + ')'
  );
}

export function resourceText(r: Resource) {
  const lines = [
    '# ' + r.title,
    '',
    r.level + ' · ' + r.board + ' · ' + r.type,
    '',
    r.summary,
    '',
    link('View this activity on Studytomy', r.url),
    '',
    '## Learning objectives',
    '',
    ...r.objectives.map((o) => '- ' + o),
  ];
  if (r.vocabulary.length)
    lines.push(
      '',
      '## Key terms',
      '',
      ...r.vocabulary.map((v) => '- **' + v.term + '** — ' + v.definition),
    );
  if (r.lessons.length)
    lines.push(
      '',
      '## Lessons',
      '',
      ...r.lessons.map((l) => '- ' + link(l.title, l.url)),
    );
  return lines.join('\n') + '\n';
}

export function markdown(body: string, status = 200, canonical?: string) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': canonical ? 'public, max-age=900' : 'no-store',
      'X-Robots-Tag': 'noindex, follow',
      'X-Content-Type-Options': 'nosniff',
      ...(canonical ? { Link: '<' + canonical + '>; rel="canonical"' } : {}),
    },
  });
}

export async function searchText(catalogue: LearningCatalogue, query: string) {
  const q = query.trim();
  if (q.length > 100 || !/[a-z0-9]/i.test(q))
    return markdown(
      'Use a topic, year or skill in the q parameter (1 to 100 characters). Example: ' +
        SITE_ORIGIN +
        '/search.md?q=fractions\n',
      400,
    );
  const results = (await publicIndex(catalogue)).search(q);
  const lines = [
    '# Studytomy Practice',
    '',
    results.length === 0
      ? 'No matching activities. Try a shorter topic.'
      : `Showing ${Math.min(12, results.length)} of ${results.length} free activities.`,
    '',
  ];
  for (const r of results.slice(0, 12)) {
    lines.push(
      '## ' + link(r.title, r.url),
      '',
      r.level + ' · ' + r.board + ' · ' + r.type,
      '',
      r.summary,
      '',
      link('Learning objectives and terms', r.markdown),
      '',
    );
  }
  lines.push(
    link('Browse the full catalogue', SITE_ORIGIN + '/catalogue.json'),
  );
  return markdown(lines.join('\n') + '\n');
}
