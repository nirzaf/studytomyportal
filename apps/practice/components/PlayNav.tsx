import { useEffect, useRef, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { Menu, Search, X } from 'lucide-react';
import { useProfile, login } from '@/lib/progress/account';

/** The site’s main sections. The logo already leads home, so home has no second link. */
export const NAV_LINKS: readonly { href: string; label: string }[] = [
  { href: '/#subjects', label: 'Subjects' },
  { href: '/games', label: 'Games' },
  { href: '/#challenges', label: 'Challenges' },
  { href: '/progress', label: 'My progress' },
];

/** Which link names the page a learner is on, so it can be marked as current. */
export function currentLink(
  pathname: string,
  hash: string,
): string | undefined {
  const section = hash.replace(/^#/, '');
  if (pathname === '/')
    return section === 'subjects' || section === 'challenges'
      ? '/#' + section
      : undefined;
  return NAV_LINKS.find(
    ({ href }) =>
      !href.includes('#') &&
      (pathname === href || pathname.startsWith(href + '/')),
  )?.href;
}

/** True when a key press is meant for a field, so “/” should type rather than search. */
const typing = (target: EventTarget | null) =>
  !!(target as HTMLElement | null)?.closest?.(
    'input, textarea, select, [contenteditable="true"]',
  );

export function PlayNav() {
  const [open, set] = useState(false),
    [searching, search] = useState(false),
    [hash, setHash] = useState(''),
    p = useProfile();
  const pathname = useRouterState({
    select: ({ location, resolvedLocation }) =>
      (resolvedLocation ?? location).pathname,
  });
  const box = useRef<HTMLInputElement>(null);
  // The home and games pages have their own search box, so the bar leaves search to it.
  const ownSearch = pathname === '/' || pathname === '/games';
  const current = currentLink(pathname, hash);

  useEffect(() => {
    const update = () => setHash(location.hash);
    update();
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, [pathname]);

  useEffect(() => {
    if (ownSearch) return;
    // “/” jumps to the search box, as on many search sites.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || typing(e.target)) return;
      e.preventDefault();
      search(true);
      requestAnimationFrame(() => box.current?.focus());
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [ownSearch]);

  return (
    <header className="play-head">
      <div>
        <Link
          to="/"
          onClick={() => {
            set(false);
            search(false);
          }}
          className="play-brand"
          aria-label="Studytomy home"
        >
          <img src="/studytomy-logo.png" width="40" height="40" alt="" />
          Studytomy
        </Link>
        {!ownSearch && (
          <form
            id="play-head-search"
            className="play-head-search"
            role="search"
            action="/"
            method="get"
            data-open={searching}
          >
            <Search aria-hidden="true" size={18} />
            <input
              ref={box}
              type="search"
              name="q"
              aria-label="Search lessons and games"
              aria-keyshortcuts="/"
              placeholder="Search lessons and games"
              maxLength={100}
              required
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.currentTarget.blur();
                  search(false);
                }
              }}
            />
            <button type="submit">Search</button>
          </form>
        )}
        <span className="play-head-tools">
          {!ownSearch && (
            <button
              type="button"
              aria-label="Search"
              aria-controls="play-head-search"
              aria-expanded={searching}
              onClick={() => {
                const next = !searching;
                search(next);
                if (next) requestAnimationFrame(() => box.current?.focus());
              }}
            >
              <Search />
            </button>
          )}
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-controls="play-nav"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </span>
        <nav id="play-nav" aria-label="Primary navigation" data-open={open}>
          {NAV_LINKS.map(({ href, label }) =>
            href === '/games' || href === '/progress' ? (
              <Link
                key={href}
                to={href}
                aria-current={current === href ? 'page' : undefined}
                data-tomy-stop={href === '/progress' ? 'progress' : undefined}
                onClick={() => {
                  set(false);
                  search(false);
                }}
              >
                {label}
              </Link>
            ) : (
              <a
                key={href}
                href={href}
                aria-current={current === href ? 'page' : undefined}
                // A link to a section of this page does not reload, so close the menu.
                onClick={() => set(false)}
              >
                {label}
              </a>
            ),
          )}
          {p.account ? (
            <details>
              <summary>
                ★ {p.xp} XP · <bdi>{p.displayName?.trim() || 'Account'}</bdi>
              </summary>
              <div>
                <a href="/progress">My dashboard</a>
                <a href="https://lms.studytomy.com/">Manage LMS account</a>
              </div>
            </details>
          ) : (
            <a className="login" href={login}>
              Sign in
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
