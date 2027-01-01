import { useMemo, useState, type ReactNode } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { gameCover, GameCover } from '@/components/learning/games/game-cover';
import {
  collectionPath,
  newestGames,
  variety,
  type Activity,
} from '@/lib/discover';
import { isGameId } from '@/lib/games/ids';

/** Shown before a year is picked: one strong picture from each kind of game. */
const SHOWCASE = [
  'orbit-station',
  'sound-studio',
  'rainwhale-atlas',
  'paper-rainmakers',
  'lighthouse-letter',
];
const REEL = 5;

/** The games on the stage: a mix of subjects, so no year looks one-sided. */
function reelFor(games: readonly Activity[], year: string) {
  const pool = newestGames(
    year ? games.filter((game) => game.year === year) : games,
  );
  const picks = year
    ? []
    : SHOWCASE.flatMap((id) => pool.filter((game) => game.game === id));
  const rest = variety(
    pool.filter((game) => !picks.includes(game)),
    (game) => (year ? game.subject : game.year),
    REEL,
  );
  return [...picks, ...rest].slice(0, REEL);
}

/**
 * The top of the home page. Picking a year changes the games on the stage,
 * and the featured picture lights the whole section.
 */
export function HomeHero({
  games,
  years,
  year,
  onYear,
  ready,
  searching,
  children,
}: {
  games: readonly Activity[];
  years: readonly string[];
  year: string;
  onYear: (year: string) => void;
  ready: boolean;
  /** Search results replace the stage. */
  searching: boolean;
  /** The headline and the search box. */
  children: ReactNode;
}) {
  const reel = useMemo(() => reelFor(games, year), [games, year]);
  const [picked, pick] = useState('');
  const current = reel.find((game) => game.id === picked) ?? reel[0];
  const total = year
    ? games.filter((game) => game.year === year).length
    : games.length;
  const cover = isGameId(current?.game) ? current.game : undefined;
  return (
    <section className="home-hero" data-searching={searching}>
      {cover && (
        <img
          key={cover}
          className="home-glow"
          src={gameCover(cover, 480)}
          width={480}
          height={270}
          /* Keeps the page in bounds even before the CSS arrives. */
          style={{ maxWidth: '100%' }}
          alt=""
          aria-hidden="true"
        />
      )}
      <div className="home-wrap home-hero-grid">
        <div className="home-copy">{children}</div>
        {!searching && (
          <div className="home-years">
            <div className="home-years-head">
              <strong id="home-years-label">Pick your year</strong>
              <a
                href={year ? collectionPath('year', year) : '/games'}
                data-tomy-stop="all-games"
              >
                {year ? `Everything for ${year}` : `See all ${total} games`}{' '}
                <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
            <div
              role="group"
              aria-labelledby="home-years-label"
              data-tomy-stop="years"
              data-tomy-do="focus"
              style={{
                // Two even rows, however many years have games.
                ['--columns' as string]: Math.ceil((years.length + 1) / 2),
              }}
            >
              {['', ...years].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={value || 'All years'}
                  aria-pressed={value === year}
                  disabled={!ready}
                  onClick={() => {
                    pick('');
                    onYear(value);
                  }}
                >
                  {value ? value.replace('Year ', '') : 'All'}
                </button>
              ))}
            </div>
          </div>
        )}
        {!searching && current && cover && (
          <div className="home-stage" role="group" aria-label="Featured game">
            <a
              key={cover}
              className="home-screen"
              href={current.url}
              tabIndex={-1}
              aria-hidden="true"
            >
              <GameCover
                game={cover}
                featured
                sizes="(max-width: 960px) 94vw, 660px"
              />
              {/* The picture has no words, so Tomy may stand in front of it. */}
              <span data-tomy-avoid="label" />
            </a>
            <div className="home-caption">
              <div aria-live="polite" data-tomy-avoid="">
                <p>
                  {current.subject} · {current.year}
                </p>
                <h2>{current.title}</h2>
                <p className="home-mission">{current.mission}</p>
              </div>
              <a
                className="home-play"
                href={current.url}
                data-tomy-stop="featured"
                aria-label={'Play now: ' + current.title}
              >
                <Play size={20} fill="currentColor" aria-hidden="true" />
                Play now
              </a>
            </div>
            <div
              className="home-reel"
              role="group"
              aria-label="More games"
              data-tomy-stop="reel"
              data-tomy-do="focus"
            >
              {reel.map(
                (game) =>
                  isGameId(game.game) && (
                    <button
                      key={game.id}
                      type="button"
                      aria-label={game.title}
                      aria-pressed={game === current}
                      disabled={!ready}
                      onClick={() => pick(game.id)}
                    >
                      <GameCover game={game.game} sizes="130px" featured />
                      {/* The short name; the label above has all of it. */}
                      <span>{game.title.split(':')[0]}</span>
                    </button>
                  ),
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
