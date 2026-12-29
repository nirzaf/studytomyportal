import { useEffect, useState } from 'react';
import Discover from './Discover';
import { practiceLink } from '../../../../web/components/Studytomy/Tomy/runtime/core';
import { useDemoState } from '@/hooks/useDemoState';
import { LABS, PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { useTour, type TourId } from '@/components/tour/TourProvider';
import { DEMOS } from '@/components/tour/Progress';
import Tomy from '../../../../web/components/Studytomy/Tomy/Tomy';
import { useGuides } from './GuideProvider';

const topics: Record<TourId, string> = {
  assistant: 'Floating', sentence: 'Commas', equation: 'Balance', tank: 'Salt water',
  practice: 'Practice', assignment: 'Worksheet', path: 'Learning path',
};

function visit(selector: string) {
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

export default function WebsiteTomy() {
  const { turn, ask, following, stop } = useGuides();
  const { visits } = useTour();
  const { state, dispatch, showStage } = useDemoState();
  const page = DEMOS.find(({ id }) => id === turn);
  const next = DEMOS.find(({ id }) => !visits[id]?.done && id !== turn);
  const preview = turn === 'window';
  const lesson = turn === 'lesson';
  const active = state.demo === 'playground' ? PLAYGROUND_ACTIVITIES.find(item => item.id === state.playground)
    : state.demo === 'labs' ? LABS.find(item => item.id === state.lab) : null;
  const topic = lesson ? 'Fractions at sea' : page ? topics[page.id] : preview ? active?.name ?? 'Study assistant' : 'Getting started';
  const example = state.demo === 'assistant' ? 'chat' : state.demo === 'labs' ? state.lab
    : state.playground === 'momentum' ? 'mass' : state.playground;
  const clue = lesson ? 'voyage' : page?.id ?? (preview ? example : 'website');

  // The destination guide is registered only after its demo mounts.
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => {
    if (!pending) return;
    const stage = document.getElementById('try-studytomy');
    if (!stage) return;
    const observer = new MutationObserver(start);
    const timer = setTimeout(() => setPending(null), 5000);
    function start() {
      const id = stage?.querySelector<HTMLElement>('[data-guide-button]')?.dataset.guideButton;
      if (id === pending || id === pending + '-carried') {
        observer.disconnect();
        setPending(null);
        ask('window', id, true);
      }
    }
    observer.observe(stage, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-guide-button'] });
    start();
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [pending, ask]);
  function startTour(demo: 'assistant' | 'labs' | 'playground') {
    stop();
    if (demo === 'labs') dispatch({ type: 'open', demo, lab: 'momentum' });
    if (demo === 'playground') dispatch({ type: 'open', demo, playground: 'fractions' });
    if (demo === 'assistant') dispatch({ type: 'open', demo });
    setPending(demo === 'labs' ? 'window-labs-momentum' : demo === 'assistant' ? 'window-assistant' : 'window-playground-fractions');
    showStage();
  }
  function guide() {
    // Use the actual guide id, including the special carts carried over from the Playground.
    if (lesson) return ask('lesson', 'lesson', true);
    const id = page?.id ?? document.querySelector<HTMLElement>('#try-studytomy [data-guide-button]')?.dataset.guideButton;
    if (id) ask(page?.id ?? 'window', id, true);
    else showStage();
  }
  return <Tomy area="website" topic={topic} clue={clue} tools={<>
    {(lesson || (preview && example === 'fractions')) && <a href={practiceLink('fractions')} referrerPolicy="no-referrer">Practise fractions for free</a>}
    <Discover />
  </>} actions={[
    { label: following ? 'Stop walkthrough' : page || preview || lesson ? 'Guide me through this' : 'Guide me through the preview', run: following ? stop : guide },
    { label: 'Open sample assistant', run: () => { stop(); dispatch({ type: 'open', demo: 'assistant' }); showStage(); } },
    { label: 'Explore fractions', run: () => { stop(); dispatch({ type: 'open', demo: 'playground', playground: 'fractions' }); showStage(); } },
    { label: 'Show me around', capability: 'demonstrate', run: () => startTour('assistant') },
    { label: 'Explore Virtual Labs', capability: 'demonstrate', run: () => startTour('labs') },
    { label: 'Walk through the Playground', capability: 'demonstrate', run: () => startTour('playground') },
    { label: next?.invite ?? 'See my visit so far', run: () => { stop(); visit(next?.at ?? '#progress'); } },
  ]} />;
}
