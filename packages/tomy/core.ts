import type { GuideMood } from './pose';
export * from './coach';
export * from './prefs';
export * from './pose';
export * from './position';
export * from './reaction';
export * from './travel';
export * from './antics';
export * from './perch';
export * from './voice';

export const capabilities = {
  website: ['navigate', 'demonstrate', 'explain', 'practise'],
  practice: ['navigate', 'hint', 'demonstrate', 'explain', 'practise'],
  portal: [
    'navigate',
    'hint',
    'demonstrate',
    'explain',
    'practise',
    'tutor',
    'review',
    'read',
  ],
} as const;
export type Platform = keyof typeof capabilities;
export type Capability = (typeof capabilities)[Platform][number];
export interface Context {
  platform: Platform;
  page:
    'landing' | 'website' | 'portal' | 'lesson' | 'game' | 'question' | 'daily';
  role: 'visitor' | 'learner';
  assessment: boolean;
  subject?: 'English' | 'Maths' | 'Science';
  hintsLeft?: number;
  attempts?: number;
  language?: 'en-GB';
}
export type Action = {
  label: string;
  capability?: Capability;
  disabled?: boolean;
  run: () => void;
};
export type Interaction = {
  type: 'selected' | 'blocked';
  platform: Platform;
  capability: Capability;
};
/** A render gets an immutable set of host callbacks, never code or routes from text. */
export function register(
  context: Context,
  actions: readonly Action[],
  emit?: (_event: Interaction) => void,
) {
  const { platform, role, assessment } = context;
  const allowed: readonly Capability[] = capabilities[platform];
  const approved = Object.freeze(
    actions.filter(
      ({ capability = 'navigate', label }) =>
        assessment === false &&
        typeof label === 'string' &&
        label.trim() &&
        allowed.includes(capability) &&
        (role === 'learner' ||
          !['tutor', 'review', 'read'].includes(capability)),
    ),
  );
  const handlers = new Map(
    approved.map((action) => [action, Object.freeze({ ...action })]),
  );
  let live = true;
  return {
    actions: approved,
    select(action: Action) {
      const bound = handlers.get(action);
      if (
        !live ||
        !bound ||
        action.run !== bound.run ||
        action.capability !== bound.capability
      )
        return false;
      const capability = bound.capability ?? 'navigate';
      const disabled = bound.disabled || action.disabled;
      emit?.({
        type: disabled ? 'blocked' : 'selected',
        platform,
        capability,
      });
      if (disabled || !live) return false;
      bound.run();
      return true;
    },
    revoke() {
      live = false;
      handlers.clear();
    },
  };
}

export const moods = {
  idle: 'idle',
  listening: 'listen',
  thinking: 'think',
  speaking: 'talk',
  teaching: 'point',
  encouraging: 'encourage',
  celebrating: 'celebrate',
  curious: 'curious',
  waiting: 'wait',
  resting: 'rest',
} as const satisfies Record<string, GuideMood>;
export function expression(state: {
  talking?: boolean;
  loading?: boolean;
  cheer?: boolean;
  mistake?: boolean;
  help?: boolean;
  open?: boolean;
  quiet?: boolean;
  idleMs?: number;
  question?: boolean;
}): keyof typeof moods {
  if (state.loading) return 'thinking';
  if (state.talking) return 'speaking';
  if (state.cheer) return 'celebrating';
  if (state.mistake) return 'encouraging';
  if (state.help) return 'teaching';
  if (state.question) return 'curious';
  if (state.open) return 'listening';
  if (state.quiet || (state.idleMs ?? 0) > 60000) return 'resting';
  return (state.idleMs ?? 0) > 20000 ? 'waiting' : 'idle';
}
export const destinations = {
  fractions: '/practice/L17',
  bridge: '/games/plank-bridge',
  daily: '/daily',
  games: '/games',
  curriculum: '/curriculum',
} as const;
export function practiceLink(topic: keyof typeof destinations) {
  if (!Object.hasOwn(destinations, topic))
    throw new Error('Unknown practice activity');
  return 'https://practice.studytomy.com' + destinations[topic];
}
