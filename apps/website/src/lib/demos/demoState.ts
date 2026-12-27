/**
 * What a visitor has done in the previews. It lives in memory only, so switching
 * tabs keeps their work and reloading the page clears it.
 */

import type { DemoId, LabId, PlaygroundActivityId, PortalCtaId } from '@/content/demos/learningActivities';
import type { TopicId } from '@/content/demos/conversations';
import { DEFAULT_CIRCUIT, type CircuitSetup, type VoltmeterPlace } from './circuitPhysics';
import type { Coefficients, Fraction, LengthUnit } from './mathematics';
import { DEFAULT_MOMENTUM, clampSetup, type CollisionOutcome, type MomentumResult, type MomentumSetup } from './momentumPhysics';
import { DEFAULT_OPTICS, type OpticsSetup } from './opticsPhysics';
import type { AssistantAction } from './assistantEngine';

export type ChatEntry =
  | { id: number; from: 'visitor'; text: string }
  | { id: number; from: 'assistant'; kind: 'answer'; topic: TopicId; action: AssistantAction; quizIndex: number }
  | { id: number; from: 'assistant'; kind: 'unsupported' };

export interface AssistantState {
  entries: ChatEntry[];
  topic: TopicId | null;
  /** Questions already asked per topic, so "another question" is a new one. */
  asked: Partial<Record<TopicId, number>>;
  nextId: number;
}

export type CameraView = 'bench' | 'side' | 'above';
export type RunStatus = 'ready' | 'playing' | 'paused' | 'finished';

export interface MomentumLabState {
  setup: MomentumSetup;
  status: RunStatus;
  playback: number;
  camera: CameraView;
  vectors: boolean;
  graphs: boolean;
  /** Finished runs, newest first. */
  runs: MomentumResult[];
  guide: { round: number; prediction: CollisionOutcome | null } | null;
}

export type CellPart =
  | 'wall' | 'membrane' | 'nucleus' | 'cytoplasm' | 'chloroplast' | 'mitochondrion'
  | 'vacuole' | 'ribosome' | 'er' | 'golgi';

export interface DemoState {
  demo: DemoId;
  playground: PlaygroundActivityId;
  lab: LabId;
  /** 3D code is only fetched once this is true. */
  activated: boolean;
  /** The visitor's own choice of picture, which wins over the automatic one. */
  picture: '3d' | 'flat' | null;
  assistant: AssistantState;
  fractions: { base: Fraction; factor: number; mode: 'explore' | 'challenge'; challenge: { round: number; answer: number; feedback: 'right' | 'wrong' | null } };
  geometry: { width: number; height: number; unit: LengthUnit; challenge: boolean };
  graph: Coefficients & { challenge: number | null };
  cell: {
    selected: CellPart | null;
    labels: boolean;
    exploded: boolean;
    /** Goes up each time the visitor asks for the first view again. */
    cameraResets: number;
    quiz: { round: number; answer: CellPart | null } | null;
  };
  area: Omit<MomentumSetup, 'restitution'>;
  momentum: MomentumLabState;
  circuit: CircuitSetup & { meter: VoltmeterPlace; flow: 'conventional' | 'electrons'; challenge: boolean };
  optics: OpticsSetup & { challenge: boolean };
  /** The invitation to show for each finished preview. */
  finished: Partial<Record<DemoId, PortalCtaId>>;
}

export type Slice = 'fractions' | 'geometry' | 'graph' | 'cell' | 'area' | 'momentum' | 'circuit' | 'optics';

export const initialState = (): DemoState => ({
  demo: 'labs',
  playground: 'fractions',
  lab: 'momentum',
  activated: false,
  picture: null,
  assistant: { entries: [], topic: null, asked: {}, nextId: 1 },
  fractions: { base: { numerator: 2, denominator: 3 }, factor: 1, mode: 'explore', challenge: { round: 0, answer: 0, feedback: null } },
  geometry: { width: 5, height: 3, unit: 'cm', challenge: false },
  graph: { a: 1, b: -2, c: -3, challenge: null },
  cell: { selected: null, labels: true, exploded: false, cameraResets: 0, quiz: null },
  area: { massA: 2, massB: 3, velocityA: 4, velocityB: -2 },
  momentum: { setup: DEFAULT_MOMENTUM, status: 'ready', playback: 0.5, camera: 'bench', vectors: true, graphs: true, runs: [], guide: null },
  circuit: { ...DEFAULT_CIRCUIT, meter: 'bulb', flow: 'conventional', challenge: false },
  optics: { ...DEFAULT_OPTICS, challenge: false },
  finished: {},
});

export type DemoAction =
  /** Opening something that is drawn in 3D counts as asking for it. */
  | { type: 'open'; demo: DemoId; playground?: PlaygroundActivityId; lab?: LabId }
  | { type: 'activate' }
  | { type: 'picture'; picture: '3d' | 'flat' }
  | { [S in Slice]: { type: 'patch'; slice: S; value: Partial<DemoState[S]> } }[Slice]
  | { type: 'ask'; text: string; reply: { kind: 'answer'; topic: TopicId; action: AssistantAction } | { kind: 'unsupported' } }
  | { type: 'clear-chat' }
  | { type: 'run-finished'; result: MomentumResult }
  | { type: 'take-to-lab'; setup: Partial<MomentumSetup> }
  | { type: 'finish'; demo: DemoId; cta: PortalCtaId }
  /** Puts the open activity back to how it started. Other activities keep their work. */
  | { type: 'reset-open' };

const MOST_RUNS_KEPT = 4;
const MOST_ENTRIES_KEPT = 40;

const PLAYGROUND_SLICE: Record<PlaygroundActivityId, Slice> = {
  fractions: 'fractions', geometry: 'geometry', graph: 'graph', cell: 'cell', momentum: 'area',
};
const LAB_SLICE: Record<LabId, Slice> = { momentum: 'momentum', circuit: 'circuit', refraction: 'optics' };

/** Leaving a lab mid-run pauses it, so the run is where the visitor left it. */
const pauseRun = (state: DemoState): DemoState =>
  state.momentum.status === 'playing' ? { ...state, momentum: { ...state.momentum, status: 'paused' } } : state;

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'open': {
      const next: DemoState = {
        ...state,
        demo: action.demo,
        playground: action.playground ?? state.playground,
        lab: action.lab ?? state.lab,
      };
      next.activated = state.activated || next.demo === 'labs' || (next.demo === 'playground' && next.playground === 'cell');
      const leftTheLab = next.demo !== 'labs' || next.lab !== 'momentum';
      return leftTheLab ? pauseRun(next) : next;
    }
    case 'activate':
      return state.activated ? state : { ...state, activated: true };
    case 'picture':
      return { ...state, picture: action.picture, activated: state.activated || action.picture === '3d' };
    case 'patch':
      return { ...state, [action.slice]: { ...state[action.slice], ...action.value } };
    case 'ask': {
      const { entries, asked, nextId } = state.assistant;
      const question: ChatEntry = { id: nextId, from: 'visitor', text: action.text };
      if (action.reply.kind === 'unsupported') {
        const answer: ChatEntry = { id: nextId + 1, from: 'assistant', kind: 'unsupported' };
        return { ...state, assistant: { ...state.assistant, entries: [...entries, question, answer].slice(-MOST_ENTRIES_KEPT), nextId: nextId + 2 } };
      }
      const { topic } = action.reply;
      const already = asked[topic] ?? 0;
      const answer: ChatEntry = { id: nextId + 1, from: 'assistant', quizIndex: already, ...action.reply };
      return {
        ...state,
        assistant: {
          entries: [...entries, question, answer].slice(-MOST_ENTRIES_KEPT),
          topic,
          asked: action.reply.action === 'quiz' ? { ...asked, [topic]: already + 1 } : asked,
          nextId: nextId + 2,
        },
      };
    }
    case 'clear-chat':
      return { ...state, assistant: { ...initialState().assistant, nextId: state.assistant.nextId } };
    case 'run-finished':
      return {
        ...state,
        momentum: { ...state.momentum, status: 'finished', runs: [action.result, ...state.momentum.runs].slice(0, MOST_RUNS_KEPT) },
      };
    case 'take-to-lab':
      return {
        ...state,
        demo: 'labs',
        lab: 'momentum',
        activated: true,
        momentum: { ...state.momentum, setup: clampSetup({ ...state.momentum.setup, ...action.setup }), status: 'ready', guide: null },
      };
    case 'finish':
      return { ...state, finished: { ...state.finished, [action.demo]: action.cta } };
    case 'reset-open': {
      const fresh = initialState();
      if (state.demo === 'assistant') return demoReducer(state, { type: 'clear-chat' });
      const slice = state.demo === 'playground' ? PLAYGROUND_SLICE[state.playground] : LAB_SLICE[state.lab];
      return { ...state, [slice]: fresh[slice] };
    }
  }
}
