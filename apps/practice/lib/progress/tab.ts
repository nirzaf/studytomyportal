// Recovery is scoped to this tab. Do not read the durable legacy namespaces here.
export const lifetime = 30 * 60 * 1000;
const cache = 'practice.recovery.v3';
type Box = { until: number; entries: [string, string][]; scope: string };
export function createTab(read: () => Storage | undefined, now = Date.now) {
  let values = new Map<string, string>(),
    scope = 'guest',
    until = 0,
    loaded = false;
  function storageKey() {
    return scope === 'guest' ? cache : cache + '.member';
  }
  function persist() {
    try {
      const target = read();
      if (!target) return false;
      if (values.size === 0) {
        target.removeItem(storageKey());
        return true;
      }
      target.setItem(
        storageKey(),
        JSON.stringify({ until, scope, entries: [...values] }),
      );
      return true;
    } catch {
      return false;
    }
  }
  function init() {
    if (!loaded) {
      loaded = true;
      try {
        const box: Box = JSON.parse(read()?.getItem(storageKey()) ?? 'null');
        if (box?.until > now() && box.scope === 'guest') {
          values = new Map(box.entries);
          until = box.until;
        }
      } catch {
        /* no valid recovery */
      }
    }
    if (until && until <= now()) {
      values.clear();
      until = 0;
      persist();
    }
  }
  return {
    get length() {
      init();
      return values.size;
    },
    key(i: number) {
      init();
      return [...values.keys()][i] ?? null;
    },
    getItem(k: string) {
      init();
      return values.get(k) ?? null;
    },
    setItem(k: string, v: string) {
      init();
      values.set(k, v);
      until = now() + lifetime;
      return persist();
    },
    removeItem(k: string) {
      init();
      values.delete(k);
      persist();
    },
    clear() {
      loaded = true;
      values.clear();
      until = 0;
      scope = 'guest';
      persist();
      try {
        read()?.removeItem(cache + '.member');
      } catch {
        /* denied */
      }
    },
    bind(account: string) {
      init();
      if (scope === account) return;
      values.clear();
      scope = account;
      until = 0;
      try {
        const box: Box = JSON.parse(read()?.getItem(storageKey()) ?? 'null');
        if (box?.scope === account && box.until > now()) {
          values = new Map(box.entries);
          until = box.until;
        }
      } catch {
        /* memory only */
      }
      persist();
    },
    get scope() {
      init();
      return scope;
    },
  };
}
export const tab = createTab(() =>
  typeof window === 'undefined' ? undefined : window.sessionStorage,
);
