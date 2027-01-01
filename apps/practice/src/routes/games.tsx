import {
  createFileRoute,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';
import { useEffect, useRef, useSyncExternalStore } from 'react';

export const Route = createFileRoute('/games')({
  component: GamesLayout,
});

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

function GamesLayout() {
  const pathname = useRouterState({
    select: ({ location, resolvedLocation }) =>
      (resolvedLocation ?? location).pathname,
  });
  const hydrated = useSyncExternalStore(subscribe, onClient, onServer);
  const previous = useRef(pathname);
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    scope.current
      ?.querySelector<HTMLElement>('h1')
      ?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div ref={scope} data-learning-ready={hydrated ? 'true' : undefined}>
      <Outlet />
    </div>
  );
}
