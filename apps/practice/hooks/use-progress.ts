'use client';

import { tab } from '@/lib/progress/tab';
import { useCallback, useEffect, useState } from 'react';
import type {
  AssessmentSession,
  AttemptRecord,
  LearnerPreferences,
  LessonId,
  PracticeSession,
  StudentProgressState,
} from '../lib/curriculum/types';
import {
  createEmptyProgressState,
  mergeProgressStates,
} from '../lib/progress/migrate';
import {
  EPOCH_KEY,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  recordAttempt,
  resetProgress,
  updateLessonVisit,
  updatePreferences,
  upsertAssessmentSession,
  upsertPracticeSession,
} from '../lib/progress/store';

export function useProgress() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<StudentProgressState>(() =>
    createEmptyProgressState({
      resetEpoch: 'ssr',
      deviceId: 'ssr',
      nowIso: '2026-12-06T00:00:00.000Z',
    }),
  );
  const [storageMode, setStorageMode] = useState<
    'persisted' | 'near-limit' | 'unsaved'
  >('persisted');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const res = loadProgress();
    setState(res.state);
    setStorageMode(res.storageMode);
    setNotice(res.notice);
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (!e.key || !e.key.startsWith('just-maths:g5:')) return;
      const latest = loadProgress();
      setState((prev) => {
        if (latest.state.resetEpoch !== prev.resetEpoch) {
          return latest.state;
        }
        return mergeProgressStates(prev, latest.state).state;
      });
      setStorageMode(latest.storageMode);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addAttempt = useCallback((attempt: AttemptRecord) => {
    setState((prev) => {
      const res = recordAttempt(prev, attempt);
      setStorageMode(res.storageMode);
      if (res.notice) setNotice(res.notice);
      return res.state;
    });
  }, []);

  const markLessonVisit = useCallback(
    (visit: {
      lessonId: LessonId;
      contentVersion: string;
      lastBaseTimeMs: number;
      visitedSceneId: string;
      completedGateIds: readonly string[];
    }) => {
      setState((prev) => updateLessonVisit(prev, visit));
    },
    [],
  );

  const savePracticeSession = useCallback((session: PracticeSession) => {
    setState((prev) => {
      const res = upsertPracticeSession(prev, session);
      setStorageMode(res.storageMode);
      if (res.notice) setNotice(res.notice);
      return res.state;
    });
  }, []);

  const saveAssessmentSession = useCallback((session: AssessmentSession) => {
    setState((prev) => upsertAssessmentSession(prev, session));
  }, []);

  const setPreferences = useCallback((patch: Partial<LearnerPreferences>) => {
    setState((prev) => updatePreferences(prev, patch));
  }, []);

  const resetAll = useCallback(() => {
    const fresh = resetProgress();
    setState(fresh);
    setStorageMode('persisted');
    setNotice(null);
    return fresh;
  }, []);

  const exportJson = useCallback(() => exportProgressJson(state), [state]);

  const importJson = useCallback((raw: string) => {
    const res = importProgressJson(raw);
    if (res.ok) {
      try {
        tab.setItem(EPOCH_KEY, res.state.resetEpoch);
      } catch {
        // ignore
      }
      setState(res.state);
    }
    return res;
  }, []);

  return {
    hydrated,
    state,
    storageMode,
    notice,
    addAttempt,
    markLessonVisit,
    savePracticeSession,
    saveAssessmentSession,
    setPreferences,
    resetAll,
    exportJson,
    importJson,
  };
}
