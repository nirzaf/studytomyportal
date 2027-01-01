import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Atom,
  BookOpenText,
  Calculator,
  Check,
  ChevronDown,
  Dices,
  Play,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { GameCover } from './games/game-cover';
import { BOARD_SHORT_LABELS } from '@/lib/iprimary/boards';
import {
  filterGames,
  gameFilterHref,
  NO_FILTERS,
  yearHeading,
  yearLabel,
  type GameFilters,
} from '@/lib/iprimary/game-filter';
import {
  gameHref,
  groupAnchor,
  type GamePage,
} from '@/lib/iprimary/game-pages';
import { CURRICULUM_BOARDS, type CurriculumBoard } from '@/lib/iprimary/schema';
import { toggleSyllabus, useSyllabusPreference } from '@/lib/progress/syllabus';

const SUBJECTS = [
  { id: 'maths', label: 'Maths', icon: Calculator },
  { id: 'science', label: 'Science', icon: Atom },
  { id: 'english', label: 'English', icon: BookOpenText },
] as const;

const YEARS = Array.from({ length: 13 }, (_, i) => i + 1);

const plural = (count: number) => (count === 1 ? '1 game' : `${count} games`);
const subjectLabel = (id: string) =>
  SUBJECTS.find((subject) => subject.id === id)?.label ?? '';

/** “Year 5 maths games”, or “Grade 9 maths games” where the games use grades. */
function describe(count: number, { subject, year }: GameFilters) {
  const name = subject === 'english' ? 'English' : subject;
  const words = [
    year ? (year > 5 ? 'Grade ' : 'Year ') + year : '',
    name,
    count === 1 ? 'game' : 'games',
  ].filter(Boolean);
  return words.join(' ');
}

/** All games, with a search and filters that stay in the address. */
export function GamesIndex({
  pages,
  search = NO_FILTERS,
}: {
  pages: readonly GamePage[];
  /** The filters in the address. */
  search?: GameFilters;
}) {
  const saved = useSyllabusPreference();
  const [picked, setPicked] = useState<GameFilters>(search);
  // A syllabus in the address wins over the saved one until the learner changes it.
  const [fromAddress, setFromAddress] = useState(search.boards.length > 0);
  const filters = useMemo<GameFilters>(
    () => ({
      ...picked,
      boards: fromAddress ? picked.boards : saved.boards,
    }),
    [picked, fromAddress, saved.boards],
  );
  const tools = useRef<HTMLFormElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow the address when it changes from outside, such as the Games link above.
  const address = gameFilterHref(search);
  const written = useRef(address);
  useEffect(() => {
    if (address === written.current) return;
    written.current = address;
    setPicked(search);
    setFromAddress(search.boards.length > 0);
  }, [address, search]);
  useEffect(() => () => clearTimeout(typing.current), []);

  // Once the filters have scrolled away, the results line offers a way back.
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    if (!tools.current) return;
    const watch = new IntersectionObserver(([entry]) =>
      setPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    watch.observe(tools.current);
    return () => watch.disconnect();
  }, []);
  const showFilters = () => {
    tools.current?.scrollIntoView({ block: 'start' });
    // Focus a filter rather than the search box, which would open a keyboard.
    tools.current
      ?.querySelector<HTMLElement>('.games-years [aria-pressed="true"]')
      ?.focus({ preventScroll: true });
  };

  // “/” jumps to the search box, as it does across the site.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey) return;
      if (
        event.target instanceof Element &&
        event.target.closest('input, textarea, select, [contenteditable]')
      )
        return;
      event.preventDefault();
      box.current?.focus();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const remember = useCallback((next: GameFilters) => {
    const href = gameFilterHref(next);
    written.current = href;
    window.history.replaceState(window.history.state, '', href);
  }, []);

  const change = (next: Partial<GameFilters>) => {
    const all = { ...filters, ...next };
    clearTimeout(typing.current);
    setPicked(all);
    if (next.boards) {
      setFromAddress(false);
      saved.setBoards(next.boards);
    }
    remember(all);
    // From further down the list, go back to where the new results start.
    const top = results.current?.getBoundingClientRect().top ?? 0;
    if (top < 0)
      requestAnimationFrame(() =>
        results.current?.scrollIntoView({ block: 'start' }),
      );
  };

  const type = (q: string) => {
    const all = { ...filters, q };
    setPicked(all);
    // Browsers limit how often an address may change, so wait for a pause.
    clearTimeout(typing.current);
    typing.current = setTimeout(() => remember(all), 300);
  };

  const shown = useDeferredValue(filters);
  const matches = useMemo(() => filterGames(pages, shown), [pages, shown]);
  const counts = useMemo(() => {
    const count = (next: Partial<GameFilters>) =>
      filterGames(pages, { ...shown, ...next }).length;
    return {
      subject: Object.fromEntries(
        SUBJECTS.map(({ id }) => [id, count({ subject: id })]),
      ),
      year: Object.fromEntries(YEARS.map((year) => [year, count({ year })])),
    };
  }, [pages, shown]);

  const sections = useMemo(() => {
    const map = new Map<string, GamePage[]>();
    for (const page of matches) {
      const heading = yearHeading(page);
      const list = map.get(heading);
      if (list) list.push(page);
      else map.set(heading, [page]);
    }
    return map;
  }, [matches]);

  const searching = shown.q.trim() !== '';
  const filtered =
    filters.q.trim() !== '' ||
    filters.subject !== '' ||
    filters.year > 0 ||
    filters.boards.length > 0;
  const clear = () => {
    change(NO_FILTERS);
    box.current?.focus({ preventScroll: true });
  };

  const surprise = () => {
    const page = matches[Math.floor(Math.random() * matches.length)];
    if (page) window.location.assign(gameHref(page.gameId) + '#play');
  };

  const syllabus = filters.boards.length
    ? filters.boards.map((board) => BOARD_SHORT_LABELS[board]).join(', ')
    : 'All';

  return (
    <div className="games-page">
      <header className="games-top">
        <div className="games-wrap">
          <h1 tabIndex={-1} data-tomy-avoid>
            Science, maths and English games
          </h1>
          <p data-tomy-avoid>
            Every game has a story, eight levels and a bonus mission.
          </p>
        </div>
      </header>
      <form
        ref={tools}
        className="games-tools"
        role="search"
        aria-label="Find a game"
        action="/games"
        onSubmit={(event) => {
          event.preventDefault();
          change({});
          results.current?.scrollIntoView({ block: 'start' });
        }}
      >
        <div className="games-wrap">
          <div className="games-search">
            <Search size={20} aria-hidden="true" />
            <input
              ref={box}
              type="search"
              name="q"
              value={filters.q}
              maxLength={100}
              autoComplete="off"
              enterKeyHint="search"
              aria-label="Search games"
              aria-keyshortcuts="/"
              placeholder="Try “fractions” or “space”"
              onChange={(event) => type(event.target.value)}
            />
            {filters.q && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  change({ q: '' });
                  box.current?.focus();
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <Choices label="Subject" className="games-subjects">
            <Choice
              pressed={!filters.subject}
              onClick={() => change({ subject: '' })}
            >
              All<span className="games-hidden"> subjects</span>
            </Choice>
            {SUBJECTS.map(({ id, label, icon: Icon }) => (
              <Choice
                key={id}
                pressed={filters.subject === id}
                empty={!counts.subject[id]}
                label={`${label}, ${plural(counts.subject[id])}`}
                onClick={() =>
                  change({ subject: filters.subject === id ? '' : id })
                }
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </Choice>
            ))}
          </Choices>
          <Choices label="Year" className="games-years">
            <Choice
              pressed={!filters.year}
              label="All years"
              onClick={() => change({ year: 0 })}
            >
              All
            </Choice>
            {YEARS.map((year) => (
              <Choice
                key={year}
                pressed={filters.year === year}
                empty={!counts.year[year]}
                label={`${year > 5 ? 'Grade' : 'Year'} ${year}, ${plural(counts.year[year])}`}
                onClick={() =>
                  change({ year: filters.year === year ? 0 : year })
                }
              >
                {year}
              </Choice>
            ))}
          </Choices>
          <details className="games-syllabus">
            <summary>
              <span>
                Syllabus: <strong>{syllabus}</strong>
              </span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div role="group" aria-label="Syllabus options">
              <Choice
                pressed={!filters.boards.length}
                onClick={() => change({ boards: [] })}
              >
                All syllabuses
              </Choice>
              {CURRICULUM_BOARDS.map((board: CurriculumBoard) => (
                <Choice
                  key={board}
                  pressed={filters.boards.includes(board)}
                  onClick={() =>
                    change({ boards: toggleSyllabus(filters.boards, board) })
                  }
                >
                  {filters.boards.includes(board) && (
                    <Check size={18} aria-hidden="true" />
                  )}
                  {BOARD_SHORT_LABELS[board]}
                </Choice>
              ))}
              <p>You can pick more than one. We remember your choice.</p>
            </div>
          </details>
        </div>
      </form>

      <div className="games-wrap games-results" ref={results}>
        <div className="games-status" data-passed={passed || undefined}>
          <p role="status" data-tomy-avoid>
            <strong>{matches.length}</strong> {describe(matches.length, shown)}
            {searching && <> for “{shown.q.trim()}”</>}
          </p>
          <div>
            {passed && (
              <button
                type="button"
                className="games-back"
                onClick={showFilters}
              >
                <SlidersHorizontal size={18} aria-hidden="true" />
                Filters
              </button>
            )}
            {filtered && (
              <button type="button" onClick={clear}>
                <X size={18} aria-hidden="true" />
                Clear filters
              </button>
            )}
            {matches.length > 1 && (
              <button type="button" onClick={surprise}>
                <Dices size={18} aria-hidden="true" />
                Surprise me
              </button>
            )}
          </div>
        </div>
        {matches.length === 0 ? (
          <NoMatches pages={pages} filters={shown} onChange={change} />
        ) : searching ? (
          <section aria-label="Search results">
            <h2 className="games-hidden">Best matches</h2>
            <Cards pages={matches} />
          </section>
        ) : (
          [...sections].map(([heading, items]) => (
            <section
              key={heading}
              id={groupAnchor(heading)}
              aria-labelledby={groupAnchor(heading) + '-title'}
            >
              <h2 id={groupAnchor(heading) + '-title'} data-tomy-avoid>
                {heading}
              </h2>
              <Cards pages={items} anchors />
            </section>
          ))
        )}
      </div>
    </div>
  );
}

function Choices({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={className} role="group" aria-label={label}>
      <span aria-hidden="true">{label}</span>
      <div>{children}</div>
    </div>
  );
}

/** One filter button. An empty one stays usable, because the page then offers a way on. */
function Choice({
  pressed,
  empty = false,
  label,
  onClick,
  children,
}: {
  pressed: boolean;
  empty?: boolean;
  label?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      data-empty={(empty && !pressed) || undefined}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** Offers each single change that would find games. */
function NoMatches({
  pages,
  filters,
  onChange,
}: {
  pages: readonly GamePage[];
  filters: GameFilters;
  onChange: (next: Partial<GameFilters>) => void;
}) {
  const relaxed: Partial<GameFilters>[] = [];
  if (filters.q.trim()) relaxed.push({ q: '' });
  if (filters.year) relaxed.push({ year: 0 });
  if (filters.subject) relaxed.push({ subject: '' });
  if (filters.boards.length) relaxed.push({ boards: [] });
  const offers = relaxed
    .map((next) => {
      const wider = { ...filters, ...next };
      const count = filterGames(pages, wider).length;
      const words = wider.q.trim() ? ` for “${wider.q.trim()}”` : '';
      return {
        next,
        count,
        label: `${count} ${describe(count, wider)}${words}`,
      };
    })
    .filter(({ count }) => count > 0 && count < pages.length);
  return (
    <div className="games-empty">
      <h2 data-tomy-avoid>No games match yet</h2>
      <p data-tomy-avoid>
        {filters.q.trim()
          ? 'Check the spelling, try a shorter word, or widen your filters.'
          : 'We have not made one for this mix. Try one of these.'}
      </p>
      <div>
        {offers.map(({ label, next }) => (
          <button key={label} type="button" onClick={() => onChange(next)}>
            {label}
          </button>
        ))}
        <button type="button" onClick={() => onChange(NO_FILTERS)}>
          Show all games
        </button>
      </div>
    </div>
  );
}

function Cards({
  pages,
  anchors = false,
}: {
  pages: readonly GamePage[];
  /** Marks the first game of each subject, for links such as /games#year-1-science. */
  anchors?: boolean;
}) {
  return (
    <div className="games-grid">
      {pages.map((page, index) => (
        <article
          className="game-card"
          data-kind="Game"
          key={page.gameId}
          id={
            anchors && page.group !== pages[index - 1]?.group
              ? groupAnchor(page.group)
              : undefined
          }
        >
          <small data-tomy-avoid>
            {subjectLabel(page.subjectId)} · {yearLabel(page)}
          </small>
          <h3>
            <a href={gameHref(page.gameId)}>
              <GameCover
                game={page.gameId}
                sizes="(max-width: 599px) 128px, (max-width: 899px) 50vw, (max-width: 1199px) 33vw, 290px"
              />
              <span data-tomy-avoid="label">{page.title}</span>
            </a>
          </h3>
          <p data-tomy-avoid>{page.mission}</p>
          <footer data-tomy-avoid>
            <span>{page.unitTitle}</span>
            <a
              href={gameHref(page.gameId) + '#play'}
              aria-label={'Play now: ' + page.title}
            >
              <Play size={15} fill="currentColor" aria-hidden="true" /> Play now
            </a>
          </footer>
        </article>
      ))}
    </div>
  );
}

export function GameMissing() {
  return (
    <div className="play-page">
      <h1 tabIndex={-1}>We couldn’t find that game</h1>
      <p>
        <a className="play-link" href="/games">
          See all games
        </a>
      </p>
    </div>
  );
}
