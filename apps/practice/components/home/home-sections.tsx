import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BookmarkButton } from '@/components/BookmarkButton';
import { GameCover } from '@/components/learning/games/game-cover';
import {
  collectionPath,
  newestGames,
  variety,
  type Activity,
} from '@/lib/discover';
import { isGameId, type GameId } from '@/lib/games/ids';

/**
 * The newest game first, then the newest from other years and subjects. With
 * a year picked, only games for that year, mixed by subject.
 */
export function NewGames({
  games,
  year,
}: {
  games: readonly Activity[];
  year: string;
}) {
  const own = year ? games.filter((a) => a.year === year) : games;
  const tiles = year
    ? // The first five are already on the stage above.
      variety(newestGames(own), (a) => a.subject, 9).slice(-4)
    : variety(newestGames(own), (a) => a.subject + a.year, 4);
  return (
    <section id="games" className="home-wrap">
      <div className="home-title" data-tomy-stop="new-games">
        <h2>{year ? `Games for ${year}` : 'New games'}</h2>
        <a href={year ? `/games?year=${year.replace('Year ', '')}` : '/games'}>
          {own.length === 1 ? '1 game' : `All ${own.length} games`}
          {year && ` for ${year}`}
        </a>
      </div>
      <ul className="home-tiles">
        {tiles.map((a) => (
          <li key={a.id}>
            <a className="home-tile" href={a.url}>
              {isGameId(a.game) && (
                <GameCover
                  game={a.game}
                  sizes="(max-width: 560px) 94vw, (max-width: 960px) 47vw, 290px"
                />
              )}
              <span data-tomy-avoid="label">
                <small>
                  {a.subject} · {a.year}
                </small>
                <strong>{a.title}</strong>
                <span className="home-mission">{a.mission}</span>
              </span>
            </a>
            <BookmarkButton activity={a} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Two topics in one session, written as a sentence to complete. */
function MixBuilder({ sets }: { sets: readonly Activity[] }) {
  const [mix, setMix] = useState(['L01', 'L19']);
  const choose = (place: number) => (
    <select
      aria-label={'Topic ' + (place + 1)}
      value={mix[place]}
      onChange={(e) =>
        setMix(mix.map((id, i) => (i === place ? e.target.value : id)))
      }
    >
      {sets.map((a) => (
        <option value={a.id} key={a.id}>
          {a.title}
        </option>
      ))}
    </select>
  );
  return (
    <div className="home-mix" data-tomy-stop="mix" data-tomy-do="focus">
      <strong>Mix two topics</strong>
      {choose(0)}
      <span>with</span>
      {choose(1)}
      {mix[0] !== mix[1] ? (
        <a
          className="home-button"
          href={'/practice/' + mix[0] + '?mode=independent&mix=' + mix[1]}
        >
          Start mixed practice
        </a>
      ) : (
        <span role="status">Choose two different topics.</span>
      )}
    </div>
  );
}

export function Challenges({ sets }: { sets: readonly Activity[] }) {
  return (
    <section id="challenges" className="home-wrap">
      <div className="home-title">
        <h2>Got five minutes?</h2>
        <a href="/discover/type-assessment">All assessments</a>
      </div>
      <div className="home-challenges">
        <a className="home-daily" href="/daily" data-tomy-stop="daily">
          <span className="home-pips" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <i key={n}>{n}</i>
            ))}
          </span>
          <strong>Daily challenge</strong>
          <span>
            Five new questions every day. Everyone gets the same five.
          </span>
        </a>
        <a href="/practice/L01?mode=independent&round=quick">
          <b aria-hidden="true">5</b>
          <strong>Quick five</strong>
          <span>Five whole number questions</span>
        </a>
        <a href="/practice/L19?mode=independent&round=unlimited">
          <b aria-hidden="true">∞</b>
          <strong>Keep going</strong>
          <span>Practise at your own pace</span>
        </a>
      </div>
      <MixBuilder sets={sets} />
    </section>
  );
}

const SUBJECTS: readonly { name: string; art: GameId }[] = [
  { name: 'Maths', art: 'beam-keeper' },
  { name: 'Science', art: 'bloom-valley' },
  { name: 'English', art: 'moonlit-puppet-post' },
];

export function Subjects({ all }: { all: readonly Activity[] }) {
  return (
    <section id="subjects" className="home-wrap">
      <div className="home-title">
        <h2>Choose a subject</h2>
      </div>
      <nav
        className="home-subjects"
        aria-label="Subjects"
        data-tomy-stop="subjects"
        data-tomy-do="focus"
      >
        {SUBJECTS.map(({ name, art }) => {
          const items = all.filter((a) => a.subject === name);
          const games = items.filter((a) => a.type === 'Game').length;
          if (!items.length) return null;
          return (
            <a
              key={name}
              href={collectionPath('subject', name)}
              data-subject={name}
            >
              <GameCover game={art} sizes="(max-width: 760px) 94vw, 480px" />
              <span data-tomy-avoid="label">
                <strong>{name}</strong>
                <small>
                  {games} {games === 1 ? 'game' : 'games'} and{' '}
                  {items.length - games} question sets
                </small>
              </span>
            </a>
          );
        })}
      </nav>
    </section>
  );
}

/** Question sets as a plain list, for the picked year where there is one. */
export function Practice({
  items,
  year,
}: {
  items: readonly Activity[];
  year: string;
}) {
  const sets = items.filter(
    (a) => a.type === 'Practice' || a.type === 'Questions',
  );
  const own = sets.filter((a) => a.year === year);
  const list = own.length
    ? variety(own, (a) => a.subject + a.type, 6)
    : variety(sets, (a) => a.subject + a.year, 6);
  return (
    <section className="home-wrap home-practice">
      <div>
        <h2>{own.length ? `Practise for ${year}` : 'Practise one skill'}</h2>
        <p>
          Short question sets that give a hint first and explain every answer.
          Try each one as often as you like.
        </p>
        <a
          className="home-button"
          href={
            own.length
              ? collectionPath('year', year)
              : collectionPath('type', 'Questions')
          }
        >
          {own.length ? `See all of ${year}` : 'See all question sets'}
        </a>
      </div>
      <ul>
        {list.map((a) => (
          <li key={a.type + a.id}>
            <a href={a.url}>
              <strong>{a.title}</strong>
              <span>
                {a.subject} · {a.year} · {a.count} questions
              </span>
              <ArrowRight size={20} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ForAdults() {
  return (
    <section className="home-wrap home-adults">
      <h2>For parents and teachers</h2>
      <dl>
        <div>
          <dt>Free, with no account</dt>
          <dd>Every game and question set opens straight away.</dd>
        </div>
        <div>
          <dt>No pressure</dt>
          <dd>
            Games have no timers, lives or rankings, and mistakes never take
            points away.
          </dd>
        </div>
        <div>
          <dt>Private by default</dt>
          <dd>
            Progress stays in this browser unless a learner signs in and turns
            on online saving.
          </dd>
        </div>
      </dl>
    </section>
  );
}

/** Every way into the library, as the base of the page. */
export function Directory({
  values,
}: {
  values: (field: 'year' | 'board' | 'type') => readonly string[];
}) {
  return (
    <section className="home-base" aria-labelledby="home-base-title">
      <div className="home-wrap">
        <h2 id="home-base-title">Browse everything</h2>
        <div className="home-directory">
          {(
            [
              ['Years', 'year'],
              ['Curricula', 'board'],
              ['Activity types', 'type'],
            ] as const
          ).map(([label, field]) => (
            <nav key={field} aria-label={label} data-field={field}>
              <h3>{label}</h3>
              {values(field).map((v) => (
                <a key={v} href={collectionPath(field, v)}>
                  {v}
                </a>
              ))}
            </nav>
          ))}
          <nav aria-label="Courses">
            <h3>Courses</h3>
            <a href="/games">All games</a>
            <a href="/curriculum">Year 5 Maths Learning Studio</a>
            <a href="https://lms.studytomy.com/">Studytomy Portal</a>
          </nav>
        </div>
      </div>
    </section>
  );
}
