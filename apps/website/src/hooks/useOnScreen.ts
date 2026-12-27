import { useEffect, useState, type RefObject } from 'react';

/** True while the element is in or near view and the browser tab is showing. */
export function useOnScreen(target: RefObject<Element | null>, margin = '80px'): boolean {
  const [inView, setInView] = useState(false);
  const [tabShown, setTabShown] = useState(true);

  useEffect(() => {
    const element = target.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: margin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, margin]);

  useEffect(() => {
    const update = () => setTabShown(document.visibilityState !== 'hidden');
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  return inView && tabShown;
}
