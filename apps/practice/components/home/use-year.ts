import { useCallback, useEffect, useState } from 'react';

const YEAR_KEY = 'studytomy.year.v1';

/**
 * The year a learner picked on the home page, kept in this browser only.
 * Starts empty so the first paint matches the server.
 */
export function useYear() {
  const [year, setYear] = useState('');
  useEffect(() => {
    try {
      const saved = localStorage.getItem(YEAR_KEY);
      if (saved && /^Year \d{1,2}$/.test(saved)) setYear(saved);
    } catch {
      // Without storage the choice lasts for this visit.
    }
  }, []);
  const choose = useCallback((next: string) => {
    setYear(next);
    try {
      if (next) localStorage.setItem(YEAR_KEY, next);
      else localStorage.removeItem(YEAR_KEY);
    } catch {
      // The choice still applies to this visit.
    }
  }, []);
  return [year, choose] as const;
}
