import { useCallback, useEffect, useState } from 'react';
import { parseCurriculumBoards } from '../iprimary/boards';
import { CURRICULUM_BOARDS, type CurriculumBoard } from '../iprimary/schema';

export const SYLLABUS_STORAGE_KEY = 'studytomy.syllabuses.v1';
const SYLLABUS_EVENT = 'studytomy:syllabus-change';

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem' | 'removeItem'>;

function browserStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function toggleSyllabus(
  current: readonly CurriculumBoard[],
  board: CurriculumBoard,
): CurriculumBoard[] {
  const next = new Set(current);
  if (next.has(board)) next.delete(board);
  else next.add(board);
  return CURRICULUM_BOARDS.filter((item) => next.has(item));
}

export function loadSavedSyllabuses(
  storage: ReadableStorage | null = browserStorage(),
): CurriculumBoard[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(SYLLABUS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parseCurriculumBoards(
        parsed.filter((item): item is string => typeof item === 'string'),
      );
    }
    if (typeof parsed === 'string') return parseCurriculumBoards(parsed);
    return [];
  } catch {
    return [];
  }
}

export function saveSyllabuses(
  boards: readonly CurriculumBoard[],
  storage: WritableStorage | null = browserStorage(),
): CurriculumBoard[] {
  const ordered = parseCurriculumBoards(boards);
  if (storage) {
    try {
      if (ordered.length === 0) {
        storage.removeItem(SYLLABUS_STORAGE_KEY);
      } else {
        storage.setItem(SYLLABUS_STORAGE_KEY, JSON.stringify(ordered));
      }
    } catch {
      // Ignore quota or privacy-mode storage errors.
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SYLLABUS_EVENT));
  }
  return ordered;
}

/**
 * Shared client-side learner syllabus preference.
 * Starts empty during SSR/first paint to avoid hydration mismatches, and never
 * writes to localStorage until the learner actively selects a syllabus.
 */
export function useSyllabusPreference() {
  const [boards, setState] = useState<CurriculumBoard[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => setState(loadSavedSyllabuses());
    sync();
    setHydrated(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === SYLLABUS_STORAGE_KEY) sync();
    };
    window.addEventListener(SYLLABUS_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SYLLABUS_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setBoards = useCallback((next: readonly CurriculumBoard[]) => {
    setState(saveSyllabuses(next));
  }, []);

  const toggle = useCallback((board: CurriculumBoard) => {
    setState((current) => saveSyllabuses(toggleSyllabus(current, board)));
  }, []);

  const clear = useCallback(() => {
    setState(saveSyllabuses([]));
  }, []);

  return { boards, hydrated, setBoards, toggle, clear };
}
