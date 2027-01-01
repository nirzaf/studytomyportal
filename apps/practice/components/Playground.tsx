import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Dices,
  FlaskConical,
  Gamepad2,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {
  activities,
  didYouMean,
  fieldLabels,
  findActivities,
  fields,
  land,
  slug,
  type Activity,
  type Filters,
} from '@/lib/discover';
import { useProfile } from '@/lib/progress/account';
import { toggleSyllabus, useSyllabusPreference } from '@/lib/progress/syllabus';
import {
  BOARD_SHORT_LABELS,
  parseCurriculumBoards,
} from '@/lib/iprimary/boards';
import { CURRICULUM_BOARDS, type CurriculumBoard } from '@/lib/iprimary/schema';
import type { HomeLibraryTopic } from '@/src/server/home-topics.functions';
import { nextSteps } from '@/lib/progress/insights';
import { GameCover } from '@/components/learning/games/game-cover';
import { BookmarkButton } from '@/components/BookmarkButton';
import { HomeHero } from '@/components/home/home-hero';
import {
  Challenges,
  Directory,
  ForAdults,
  NewGames,
  Practice,
  Subjects,
} from '@/components/home/home-sections';
import { useYear } from '@/components/home/use-year';
import { SyllabusSelector } from '@/components/SyllabusSelector';
import { isGameId } from '@/lib/games/ids';

function Mark({ title, q }: { title: string; q: string }) {
  const i = title.toLowerCase().indexOf(q.toLowerCase());
  return i < 0 || !q ? (
    title
  ) : (
    <>
      {title.slice(0, i)}
      <mark>{title.slice(i, i + q.length)}</mark>
      {title.slice(i + q.length)}
    </>
  );
}
export function Cards({ items, q = '' }: { items: Activity[]; q?: string }) {
  return (
    <div className="play-grid">
      {items.map((a) => {
        const Icon =
          a.type === 'Game'
            ? Gamepad2
            : a.type === 'Assessment' || a.subject === 'English'
              ? BookOpen
              : a.subject === 'Science'
                ? FlaskConical
                : Calculator;
        const id = slug(a.type + '-' + a.id);
        const game = isGameId(a.game) ? a.game : undefined;
        const title = (
          <h3>
            <a href={land(a)}>
              {game && <GameCover game={game} />}
              <span data-tomy-avoid={game ? 'label' : undefined}>
                <Mark title={a.title} q={q} />
              </span>
            </a>
          </h3>
        );
        return (
          <article className="activity" key={id} data-kind={a.type}>
            {game && title}
            <div
              data-tomy-avoid={game ? true : undefined}
              className="flex items-center gap-3"
            >
              {!game && (
                <span className="play-icon">
                  <Icon size={25} />
                </span>
              )}
              <strong>
                {a.subject} · {a.year}
              </strong>
              <BookmarkButton activity={a} className="ml-auto p-3" />
            </div>
            {!game && title}
            <p data-tomy-avoid={game ? true : undefined}>
              {a.boards.join(', ')} · {a.type} · {a.difficulty}
              {a.count ? ' · ' + a.count + ' questions' : ''}
              {a.duration ? ' · ' + a.duration : ''}
            </p>
            <footer data-tomy-avoid={game ? true : undefined}>
              <span>
                <Star size={16} fill="#f5c542" />
                {a.xp}
              </span>
              <a href={a.url}>
                {a.type === 'Game' ? 'Play now' : 'Start practice'}{' '}
                <ArrowRight size={17} />
              </a>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
const TOPICS = ['Fractions', 'Plants', 'Light', 'Forces', 'Electricity'];

export function Playground({
  libraryTopics,
  initial,
}: {
  libraryTopics: HomeLibraryTopic[];
  initial: Filters;
}) {
  const all = useMemo(() => activities(libraryTopics), [libraryTopics]);
  const [ready, mount] = useState(false);
  useEffect(() => mount(true), []);
  const [filters, set] = useState(initial),
    [limit, more] = useState(9),
    [index, select] = useState(-1),
    [focus, show] = useState(false);
  const [year, setYear] = useYear();
  const profile = useProfile();
  const savedSyllabus = useSyllabusPreference();
  const selectedSyllabuses = useMemo(
    () =>
      filters.board
        ? parseCurriculumBoards(filters.board)
        : savedSyllabus.boards,
    [filters.board, savedSyllabus.boards],
  );
  const scopedAll = useMemo(
    () =>
      selectedSyllabuses.length
        ? findActivities(all, { board: selectedSyllabuses.join(',') })
        : all,
    [all, selectedSyllabuses],
  );
  const syllabusCounts = useMemo(() => {
    const counts: Partial<Record<CurriculumBoard, number>> = {};
    for (const board of CURRICULUM_BOARDS) {
      counts[board] = findActivities(all, { board }).length;
    }
    return counts;
  }, [all]);
  const results = useMemo(
    () => findActivities(scopedAll, filters),
    [scopedAll, filters],
  );
  const q = filters.q ?? '',
    searching = !!q || fields.some((k) => filters[k]);
  const games = useMemo(
    () => scopedAll.filter((a) => a.type === 'Game'),
    [scopedAll],
  );
  const values = (field: (typeof fields)[number]) =>
    field === 'board'
      ? CURRICULUM_BOARDS.map((board) => BOARD_SHORT_LABELS[board]).filter(
          (label) => all.some((a) => a.boards.includes(label)),
        )
      : [...new Set(all.flatMap((a) => a[field]).filter(Boolean))].sort(
          field === 'year'
            ? (a, b) =>
                Number(a.replace(/\D+/g, '')) - Number(b.replace(/\D+/g, ''))
            : undefined,
        );
  function change(next: Filters) {
    set(next);
    more(9);
    select(-1);
    const params = new URLSearchParams();
    for (const k of ['q', ...fields] as const)
      if (next[k]) params.set(k, next[k]!);
    history.replaceState(history.state, '', params.size ? '/?' + params : '/');
  }
  const handleToggleSyllabus = (board: CurriculumBoard) => {
    const next = toggleSyllabus(selectedSyllabuses, board);
    savedSyllabus.setBoards(next);
    if (filters.board) change({ ...filters, board: undefined });
  };
  const handleClearSyllabus = () => {
    savedSyllabus.clear();
    if (filters.board) change({ ...filters, board: undefined });
  };
  const jump = (a?: Activity) => {
    if (a) location.assign(a.url);
  };
  const suggestions = focus && !!q && results.length > 0;
  const box = useRef<HTMLInputElement>(null);
  const found = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // “/” jumps to the search box, as on many search sites.
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        e.key !== '/' ||
        e.metaKey ||
        e.ctrlKey ||
        target?.closest('input, textarea, select, [contenteditable="true"]')
      )
        return;
      e.preventDefault();
      box.current?.focus();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  const gameYears = useMemo(
    () =>
      [...new Set(games.map((a) => a.year))].sort(
        (a, b) => Number(a.slice(5)) - Number(b.slice(5)),
      ),
    [games],
  );
  // A saved year may have no games in the chosen syllabus.
  const activeYear = gameYears.includes(year) ? year : '';
  const fixed = useMemo(
    () => (q && !results.length ? didYouMean(scopedAll, q) : null),
    [scopedAll, q, results.length],
  );
  const active = fields.filter((k) => filters[k]);
  return (
    <div className="play-home">
      <HomeHero
        games={games}
        years={gameYears}
        year={activeYear}
        onYear={setYear}
        ready={ready}
        searching={searching}
      >
        {/* Marked line by line: on a phone, Tomy stands beside the last ones. */}
        <h1>
          <span data-tomy-avoid="">Maths, science and English</span>{' '}
          <em data-tomy-avoid="">you can play.</em>
        </h1>
        <p data-tomy-avoid="">
          {games.length} free games, each with its own story. No account needed.
        </p>
        <div
          className="play-search"
          data-tomy-stop="search"
          data-tomy-do="focus"
        >
          <Search aria-hidden="true" size={24} />
          <input
            ref={box}
            disabled={!ready}
            type="search"
            role="combobox"
            aria-label="Search topics, games and objectives"
            aria-keyshortcuts="/"
            aria-autocomplete="list"
            aria-expanded={suggestions}
            aria-controls="play-suggestions"
            aria-activedescendant={
              suggestions && index >= 0 ? 'option-' + index : undefined
            }
            value={q}
            placeholder="Try “angles”"
            onChange={(e) => change({ ...filters, q: e.target.value })}
            onFocus={() => show(true)}
            onBlur={() => show(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                // The first Escape only closes the list, keeping the search.
                if (suggestions) e.preventDefault();
                show(false);
              }
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                show(true);
                select(
                  Math.max(
                    0,
                    Math.min(
                      4,
                      results.length - 1,
                      index + (e.key === 'ArrowDown' ? 1 : -1),
                    ),
                  ),
                );
              }
              if (e.key === 'Enter')
                jump(results[suggestions && index >= 0 ? index : 0]);
            }}
          />
          <button
            disabled={!ready}
            onClick={() => {
              if (!q) return box.current?.focus();
              show(false);
              found.current?.scrollIntoView({ block: 'start' });
              found.current?.focus({ preventScroll: true });
            }}
          >
            Search
          </button>
          <ul
            id="play-suggestions"
            role="listbox"
            aria-label="Suggested activities"
            hidden={!suggestions}
          >
            {suggestions &&
              results.slice(0, 5).map((a, i) => (
                <li
                  key={a.url}
                  role="option"
                  id={'option-' + i}
                  aria-selected={i === index}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => jump(a)}
                >
                  <span>
                    <Mark title={a.title} q={q} />
                  </span>
                  <small>
                    {a.type} · {a.subject} · {a.year}
                  </small>
                </li>
              ))}
          </ul>
        </div>
        <div
          className="home-topics"
          data-tomy-stop="topics"
          data-tomy-do="focus"
        >
          {TOPICS.map((t) => (
            <button key={t} disabled={!ready} onClick={() => change({ q: t })}>
              {t}
            </button>
          ))}
          <button
            disabled={!ready}
            data-tomy-stop="surprise"
            data-tomy-do="click"
            onClick={() => {
              const near = scopedAll.filter(
                (a) => !activeYear || a.year === activeYear,
              );
              const pool = near.length ? near : all;
              jump(pool[Math.floor(Math.random() * pool.length)]);
            }}
          >
            <Dices size={18} aria-hidden="true" />
            Surprise me
          </button>
        </div>
      </HomeHero>
      <div className="home-wrap home-tools">
        <SyllabusSelector
          selected={selectedSyllabuses}
          onToggle={handleToggleSyllabus}
          onClear={handleClearSyllabus}
          counts={syllabusCounts}
          totalCount={all.length}
          visibleCount={scopedAll.length}
          itemLabel="activities"
        />
        <details>
          <summary>
            <SlidersHorizontal size={17} />
            Filters
          </summary>
          <div className="filter-options">
            {fields.map((k) => (
              <label key={k}>
                {fieldLabels[k]}
                <select
                  value={filters[k] ?? ''}
                  onChange={(e) => change({ ...filters, [k]: e.target.value })}
                >
                  <option value="">All</option>
                  {values(k).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </details>
      </div>
      {searching ? (
        <section className="home-wrap home-results">
          <div className="play-title">
            <h2 ref={found} tabIndex={-1} aria-live="polite">
              {results.length}{' '}
              {results.length === 1 ? 'activity' : 'activities'} found
            </h2>
            <button disabled={!ready} onClick={() => change({})}>
              Clear search and filters
            </button>
          </div>
          {active.length > 0 && (
            <ul className="play-chips" aria-label="Active filters">
              {active.map((k) => (
                <li key={k}>
                  <button
                    aria-label={
                      'Remove filter ' + fieldLabels[k] + ': ' + filters[k]
                    }
                    disabled={!ready}
                    onClick={() => change({ ...filters, [k]: undefined })}
                  >
                    {fieldLabels[k]}: {filters[k]}{' '}
                    <X size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!results.length && (
            <div className="play-panel play-empty">
              {fixed ? (
                <p>
                  Did you mean{' '}
                  <button
                    className="play-link"
                    disabled={!ready}
                    onClick={() => change({ ...filters, q: fixed })}
                  >
                    {fixed}
                  </button>
                  ?
                </p>
              ) : (
                <p>Try a shorter word, check the spelling or clear a filter.</p>
              )}
              <p>Popular searches:</p>
              <div className="play-actions">
                {TOPICS.map((t) => (
                  <button key={t} onClick={() => change({ q: t })}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
          <Cards items={results.slice(0, limit)} q={q} />
          {results.length > limit && (
            <button
              className="play-primary mt-5"
              onClick={() => more(limit + 9)}
            >
              Show more activities
            </button>
          )}
        </section>
      ) : (
        <>
          {profile.account && profile.rows.length > 0 && (
            <section className="home-wrap">
              <h2>Continue learning</h2>
              {nextSteps(profile.rows).map((a) => (
                <a className="play-link" key={a.href} href={a.href}>
                  {a.reason} →
                </a>
              ))}
            </section>
          )}
          <NewGames games={games} year={activeYear} />
          <Challenges sets={all.filter((a) => a.type === 'Practice')} />
          <Subjects all={scopedAll} />
          <Practice items={scopedAll} year={activeYear} />
          <ForAdults />
          <Directory values={values} />
        </>
      )}
    </div>
  );
}
