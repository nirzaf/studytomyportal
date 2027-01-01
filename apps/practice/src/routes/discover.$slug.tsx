import { createFileRoute, notFound } from '@tanstack/react-router';
import { gameCover, GameCover } from '@/components/learning/games/game-cover';
import { isGameId } from '@/lib/games/ids';
import { Cards } from '@/components/Playground';
import { collectionPath, land } from '@/lib/discover';
import { loadDiscovery } from '@/src/server/discovery.functions';
import { seo, SITE_ORIGIN, summarizeDescription } from '@/lib/seo/metadata';
import {
  breadcrumbJsonLd,
  itemListJsonLd,
  learningResourceJsonLd,
} from '@/lib/seo/jsonld';

export const Route = createFileRoute('/discover/$slug')({
  loader: async ({ params }) => {
    const page = await loadDiscovery({ data: params.slug });
    if (!page) throw notFound();
    const { detail, items } = page;
    const subject = items[0].subject;
    const parent = detail
      ? { name: subject, path: collectionPath('subject', subject) }
      : null;
    const topicNames = [...new Set(items.map((a) => a.topic))];
    const intro = detail
      ? detail.summary
      : 'Choose from ' +
        items.length +
        ' free activities. Topics include ' +
        topicNames.slice(0, 4).join(', ') +
        '.';
    return { ...page, parent, intro };
  },
  head: ({ loaderData: p }) => {
    if (!p) return {};
    const { title, path, detail, items, intro, parent } = p;
    const description = summarizeDescription(
      detail
        ? detail.title +
            ' · ' +
            detail.level +
            (detail.type === 'Assessment'
              ? ''
              : ' ' + detail.type.toLowerCase()) +
            '. ' +
            intro
        : title + '. ' + intro,
    );
    return seo({
      title:
        (detail
          ? detail.title +
            ' – ' +
            detail.level +
            (detail.type === 'Assessment'
              ? ''
              : ' ' + detail.type.toLowerCase())
          : title) + ' | Studytomy',
      description,
      image:
        detail && isGameId(items[0].game)
          ? SITE_ORIGIN + gameCover(items[0].game)
          : undefined,
      path,
      markdown: detail?.markdown,
      jsonLd: [
        breadcrumbJsonLd([
          { name: 'Explore', path: '/' },
          ...(parent ? [parent] : []),
          { name: title, path },
        ]),
        detail
          ? learningResourceJsonLd({
              title: detail.title,
              path,
              description,
              educationalLevel: detail.level,
              teaches: detail.objectives,
              learningResourceType: detail.type,
              partOfName: detail.subject,
              partOfPath: parent?.path,
            })
          : itemListJsonLd({
              idSuffix: 'activities',
              name: title,
              path,
              description,
              items: items.map((a) => ({ name: a.title, path: land(a) })),
            }),
      ],
    });
  },
  component: DiscoveryPage,
});

function DiscoveryPage() {
  const { title, items, parent, intro, detail, related } =
    Route.useLoaderData();
  return (
    <div className="play-page">
      <nav aria-label="Breadcrumb">
        <a className="underline underline-offset-4" href="/">
          Explore
        </a>{' '}
        /{' '}
        {parent && (
          <>
            <a className="underline underline-offset-4" href={parent.path}>
              {parent.name}
            </a>{' '}
            /{' '}
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>
      <h1>{title}</h1>
      {detail && (
        <p className="eyebrow">
          {detail.level} · {detail.board}
        </p>
      )}
      {(!detail || detail.summary !== detail.objectives[0]) && <p>{intro}</p>}
      {detail ? (
        <div className="play-panel">
          {isGameId(items[0].game) && (
            <div className="discovery-cover">
              <GameCover game={items[0].game} featured />
            </div>
          )}
          <div className="play-actions">
            <a className="play-primary" href={items[0].url}>
              {detail.type === 'Game'
                ? 'Play now'
                : detail.type === 'Assessment'
                  ? 'Start assessment'
                  : 'Start practice'}
            </a>
            <a href={collectionPath('type', detail.type)}>
              Browse more{' '}
              {detail.type === 'Practice'
                ? 'practice sets'
                : detail.type === 'Questions'
                  ? 'questions'
                  : detail.type.toLowerCase() + 's'}
            </a>
          </div>
          <p>
            {detail.questionCount ? detail.questionCount + ' questions · ' : ''}
            {detail.formats.join(' · ')} · Free without signing in
          </p>
          <h2>What you will practise</h2>
          <ul className="list-disc pl-6 space-y-2">
            {detail.objectives.map((o, i) => (
              <li key={i}>{o}</li>
            ))}
          </ul>
          {detail.vocabulary.length > 0 && (
            <section>
              <h2>Key terms</h2>
              <dl>
                {detail.vocabulary.map((v) => (
                  <div key={v.term} className="my-3">
                    <dt className="font-bold">{v.term}</dt>
                    <dd>{v.definition}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <section>
            <h2>Review the lesson{detail.lessons.length > 1 ? 's' : ''}</h2>
            {detail.lessons.map((l) => (
              <a className="play-link" key={l.url} href={l.url}>
                {l.title} →
              </a>
            ))}
          </section>
          {related.length > 0 && (
            <section>
              <h2>Related activities</h2>
              {related.map((r) => (
                <a key={r.url} className="play-link" href={r.url}>
                  {r.title} · {r.type} →
                </a>
              ))}
            </section>
          )}
        </div>
      ) : (
        <section>
          <h2 className="sr-only">Activities in this collection</h2>
          <Cards items={items} />
        </section>
      )}
    </div>
  );
}
