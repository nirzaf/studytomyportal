import { useSyncExternalStore } from 'react';
import { restoreLibrary, collectRecords, type ProgressRow } from './records';
import { tab, lifetime } from './tab';
export const login = 'https://lms.studytomy.com/login?next=%2Fpractice-return';
export type SavedRow = ProgressRow & { updatedAt: string };
export type Profile = {
  account?: string;
  displayName?: string | null;
  revision: number;
  enabled: boolean;
  rows: SavedRow[];
  xp: number;
  badges: string[];
  error?: string;
  busy?: boolean;
  truncated?: boolean;
};
const empty: Profile = {
  enabled: false,
  rows: [],
  xp: 0,
  revision: 0,
  badges: [],
};
let current = empty;
const listeners = new Set<() => void>();
function publish(profile: Profile) {
  current = profile;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function useProfile() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => empty,
  );
}
const accountStorageName = 'practice.lms.v2';
const transferKey = 'practice.offer.v2';
function remove(k: string) {
  try {
    sessionStorage.removeItem(k);
  } catch {
    /* denied */
  }
}
function read(k: string) {
  try {
    const v = JSON.parse(sessionStorage.getItem(k) ?? 'null');
    if (v?.until > Date.now()) return v;
    remove(k);
  } catch {
    /* denied */
  }
  return null;
}
function remember(k: string, obj: object) {
  try {
    sessionStorage.setItem(
      k,
      JSON.stringify({ ...obj, until: Date.now() + lifetime }),
    );
    return true;
  } catch {
    return false;
  }
}
export function offer() {
  return read(transferKey) as {
    rows: ProgressRow[];
    path: string;
    title: string;
  } | null;
}
export function prepareResult(session: string, title: string) {
  const rows = collectRecords(tab).filter(
    (r) =>
      (r.kind === 'practice' && r.id === session) ||
      (r.kind === 'attempt' && r.data.sessionId === session) ||
      (r.kind === 'assessment' && r.id === session),
  );
  return (
    rows.length > 0 &&
    remember(transferKey, {
      rows,
      title,
      path: location.pathname + location.search + '#results',
    })
  );
}
export function discard() {
  remove(transferKey);
  publish({ ...current });
}
let device = '';
async function call(
  method: string,
  account?: string,
  body?: object,
): Promise<Profile> {
  device ||= read(accountStorageName)?.device ?? crypto.randomUUID();
  const response = await fetch(
    'https://lms.studytomy.com/api/practice/records?v=2',
    {
      method,
      credentials: 'include',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(9000),
      headers: {
        'X-Practice': device,
        ...(account ? { 'X-Practice-Account': account } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body && JSON.stringify(body),
    },
  );
  if (response.status === 401) return empty;
  if (response.status === 409)
    throw Error(
      'Progress changed elsewhere. Refresh your summary before saving again.',
    );
  if (!response.ok)
    throw Error('Online saving is unavailable. Keep practising locally.');
  const result = (await response.json()) as Partial<Profile>;
  return { ...empty, ...result };
}
function clearPrivate() {
  tab.clear();
  remove(accountStorageName);
  discard();
  device = '';
  publish(empty);
  // Reset hook state and module caches together.
  location.reload();
}
let queue = Promise.resolve();
type Action =
  | 'read'
  | 'save'
  | 'enable'
  | 'import'
  | 'pause'
  | 'delete'
  | 'bookmark'
  | 'daily';
export function sync(action: Action = 'read', rows: ProgressRow[] = []) {
  const expected = current.account;
  const execute = async () => {
    if (!import.meta.env.VITE_PRACTICE_RECORDS) return;
    if (
      action === 'save' &&
      (!current.enabled || tab.scope !== current.account)
    )
      return;
    if (action === 'pause') {
      clearPrivate();
      return;
    }
    if (action !== 'read' && action !== 'save')
      publish({ ...current, busy: true });
    try {
      const profile = await call('GET');
      const previous = read(accountStorageName);
      if (
        (current.account && profile.account !== current.account) ||
        (previous?.account && previous.account !== profile.account)
      ) {
        clearPrivate();
        return;
      }
      if (!profile.account) {
        publish(empty);
        return;
      }
      if (tab.scope !== 'guest' && !previous) {
        clearPrivate();
        return;
      }
      const active =
        profile.enabled &&
        previous?.account === profile.account &&
        previous?.saving === true;
      if (previous?.saving && !profile.enabled) {
        clearPrivate();
        return;
      }

      remember(accountStorageName, {
        account: profile.account,
        device,
        saving: active,
      });
      if (active && tab.scope !== profile.account) {
        tab.bind(profile.account);
        restoreLibrary(profile.rows, tab);
      }
      if (
        action === 'read' ||
        expected !== profile.account ||
        (action === 'save' && !active)
      ) {
        publish({ ...profile, enabled: active });
        return;
      }
      if (action === 'delete') {
        await call('DELETE', expected);
        clearPrivate();
        return;
      }
      if (action === 'save' && current.revision !== profile.revision) {
        publish({
          ...profile,
          enabled: active,
          error: 'New progress arrived. Review it before retrying your save.',
        });
        return;
      }
      if (
        action === 'enable' &&
        !remember(accountStorageName, {
          account: profile.account,
          device,
          saving: false,
        })
      )
        throw Error(
          'Allow temporary tab storage to enable online saving. You can still save one result at a time.',
        );
      if (action === 'enable')
        rows = collectRecords(tab).filter((r) => r.kind === 'preferences');
      if (action === 'save') {
        const remote = new Map(
          profile.rows.map((r) => [r.kind + '/' + r.id, r.data]),
        );
        rows = collectRecords(tab).filter((r) => {
          const saved = remote.get(r.kind + '/' + r.id);
          return (
            !saved ||
            Object.entries(r.data).some(
              ([key, value]) =>
                JSON.stringify(value) !== JSON.stringify(saved[key]),
            )
          );
        });
      }
      if (!rows.length) {
        publish({ ...profile, enabled: active });
        return;
      }
      const saved = await call('PUT', expected, {
        enable: action !== 'save',
        revision: profile.revision,
        rows,
      });
      if (saved.account !== expected) {
        clearPrivate();
        return;
      }
      if (action === 'import' && offer()?.rows.length) remove(transferKey);
      const saving = action === 'enable' || active;
      remember(accountStorageName, { account: saved.account, device, saving });
      publish({ ...saved, displayName: profile.displayName, enabled: saving });
      if (action === 'enable') {
        tab.clear();
        location.reload();
      }
    } catch (e) {
      if (action === 'read') {
        publish({
          ...empty,
          error: 'LMS unavailable. You can still practise.',
        });
        if (tab.scope !== 'guest') clearPrivate();
      } else
        publish({
          ...current,
          busy: false,
          error: e instanceof Error ? e.message : 'Could not save.',
        });
    }
  };
  queue = queue.then(execute, execute);
  return queue;
}
export function safeReturn(path: string) {
  return /^\/(?:practice\/L\d\d|assessment\/[\w-]+|daily|progress)(?:\?[\w=&%,-]+)?(?:#results)?$/.test(
    path,
  )
    ? path
    : '/progress';
}
export function offerDaily(day: string, choices: string[]) {
  return remember(transferKey, {
    title: 'Daily challenge',
    path: '/daily#results',
    rows: [{ kind: 'daily', id: day, data: { day, choices } }],
  });
}
