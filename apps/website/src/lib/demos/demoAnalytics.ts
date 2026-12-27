/**
 * Consent-aware events for the previews.
 *
 * An event carries its name, which preview it came from and, for Portal links, where
 * the link was. It never carries a question, an answer or an experiment setting.
 */

import type { DemoId } from '@/content/demos/learningActivities';
import { track } from '@/lib/marketingAnalytics';
import type { DemoAction, DemoState } from './demoState';

export const DEMO_EVENTS = [
  'demo_opened', 'assistant_preview_started', 'playground_started', 'virtual_lab_started',
  'experiment_completed', 'demo_completed', 'demo_fullscreen_opened', 'portal_cta_clicked',
] as const;
export type DemoEvent = (typeof DEMO_EVENTS)[number];

export type CtaLocation = 'hero' | 'preview' | 'chapters';

/** Sent through the site's own tracker, which checks consent and refuses anything but a fixed identifier. */
export function trackDemo(event: DemoEvent, demo: DemoId, location?: CtaLocation): void {
  track(event, location ? `${demo}-${location}` : demo);
}

/**
 * Which events an action stands for. Only the kind of action is looked at, so nothing a
 * visitor typed, chose or measured can reach an event.
 */
export function eventsFor(action: DemoAction, before: DemoState): { event: DemoEvent; demo: DemoId; once: boolean }[] {
  const { demo } = before;
  switch (action.type) {
    case 'open':
      return action.demo === demo ? [] : [{ event: 'demo_opened', demo: action.demo, once: false }];
    case 'take-to-lab':
      return [{ event: 'demo_opened', demo: 'labs', once: false }];
    case 'ask':
      return action.reply.kind === 'answer' ? [{ event: 'assistant_preview_started', demo, once: true }] : [];
    case 'patch': {
      if (demo === 'playground') return [{ event: 'playground_started', demo, once: true }];
      const starts = action.slice === 'momentum' ? action.value.status === 'playing' && before.momentum.status !== 'paused' : demo === 'labs';
      return starts ? [{ event: 'virtual_lab_started', demo: 'labs', once: action.slice !== 'momentum' }] : [];
    }
    case 'run-finished':
      return [{ event: 'experiment_completed', demo: 'labs', once: false }];
    case 'finish':
      return [
        { event: 'demo_completed', demo: action.demo, once: true },
        // A momentum run reports its own end. The other two labs end when their challenge is met.
        ...(action.demo === 'labs' && before.lab !== 'momentum' ? [{ event: 'experiment_completed', demo: 'labs', once: true } as const] : []),
      ];
    default:
      return [];
  }
}
