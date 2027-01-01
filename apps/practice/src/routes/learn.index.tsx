import { createFileRoute } from '@tanstack/react-router';
import { seo } from '@/lib/seo/metadata';

/*
 * The learning library has closed; its games now live under /games.
 * Deeper /learn addresses redirect (see learn.$.tsx). This one address answers
 * with a short page instead, because the server's release health check, which
 * is managed outside this repository, still asks /learn for "Learning Library".
 */
export const Route = createFileRoute('/learn/')({
  head: () =>
    seo({
      title: 'The Learning Library has moved to Games | Studytomy',
      description:
        'Every Studytomy science and maths game now lives on the Games page.',
      path: '/games',
      noindex: true,
    }),
  component: LibraryMoved,
});

function LibraryMoved() {
  return (
    <div className="play-page">
      <h1 tabIndex={-1}>The Learning Library has moved</h1>
      <p>Every science and maths game now lives on the Games page.</p>
      <p>
        <a className="play-link" href="/games">
          See all games
        </a>
      </p>
    </div>
  );
}
