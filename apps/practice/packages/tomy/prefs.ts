/** The learner's choices for the guide, kept in this browser only. */
export interface GuidePrefs {
  /** Tomy stays but only speaks when tapped. */
  readonly quiet: boolean;
  /** Tomy is tucked away behind a small button. */
  readonly hidden: boolean;
  /** Suppress automatic narration. The learner can still request a replay. */
  readonly muted: boolean;
}

export const GUIDE_PREFS_KEY = 'studytomy:guide';
export const defaultPrefs: GuidePrefs = {
  quiet: false,
  hidden: false,
  muted: false,
};

export function decodePrefs(raw: string | null): GuidePrefs {
  if (!raw) return defaultPrefs;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return defaultPrefs;
    const { quiet, hidden, muted } = value as Record<string, unknown>;
    return {
      quiet: quiet === true,
      hidden: hidden === true,
      muted: muted === true,
    };
  } catch {
    return defaultPrefs;
  }
}

export function loadPrefs(storage: Pick<Storage, 'getItem'> | undefined) {
  try {
    return decodePrefs(storage?.getItem(GUIDE_PREFS_KEY) ?? null);
  } catch {
    return defaultPrefs;
  }
}

/** Returns false when the browser would not keep the choice. */
export function storePrefs(
  storage: Pick<Storage, 'setItem'> | undefined,
  prefs: GuidePrefs,
): boolean {
  try {
    storage?.setItem(GUIDE_PREFS_KEY, JSON.stringify(prefs));
    return !!storage;
  } catch {
    return false;
  }
}
