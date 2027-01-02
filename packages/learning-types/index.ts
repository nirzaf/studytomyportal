export type Value = string | number;
export type Setup = Readonly<Record<string, Value>>;

export interface Choice {
  readonly value: string;
  readonly label: string;
}
export type Control =
  | {
      readonly kind: 'choice';
      readonly key: string;
      readonly label: string;
      readonly options: readonly Choice[];
    }
  | {
      readonly kind: 'range';
      readonly key: string;
      readonly label: string;
      readonly min: number;
      readonly max: number;
      readonly step: number;
      readonly unit: string;
      readonly format?: (value: number) => string;
    };

/**
 * 2 tutorial, 3 guided, 4 independent, 5 problem-solving, 6 advanced,
 * 7 final mastery, 8 optional bonus. Stage 1 is the story and has no level.
 */
export type Stage = 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const STAGE_NAMES: Readonly<Record<Stage, string>> = {
  2: 'Tutorial',
  3: 'Guided exploration',
  4: 'Challenge',
  5: 'Problem-solving mission',
  6: 'Advanced mission',
  7: 'Final challenge',
  8: 'Bonus mission',
};

export interface Level {
  readonly id: string;
  readonly stage: Stage;
  readonly skill: string;
  readonly name: string;
  /** Spoken by the game's guide. */
  readonly story: string;
  /** The exact instruction for the player. */
  readonly task: string;
  /** Chooses the apparatus and the rule used to test it. */
  readonly mode: string;
  readonly goal: Setup;
  readonly start: Setup;
  /** One correct setup, used by the tests and the written specification. */
  readonly solution: Setup;
  readonly hints: readonly [string, string, string];
  readonly success: string;
  /** A different way to picture the idea, shown after two unsuccessful tests. */
  readonly support: string;
}

export type Verdict =
  | { readonly ok: true }
  | { readonly ok: false; readonly misconception: string };

export interface Skill {
  readonly id: string;
  readonly label: string;
  readonly objective: string;
  readonly mechanic: string;
  readonly evidence: string;
}

export interface CompareEndingsConfig {
  /** Label for the button on the recap screen, e.g. "Compare endings". */
  readonly buttonLabel: string;
  /** Optional prediction prompt shown before the comparison controls open. */
  readonly predictionInvite?: string;
  /** Prompt shown inside the unscored ending comparison view. */
  readonly prompt: string;
  /** Optional reflection question shown once a second valid ending is found. */
  readonly reflection: string;
  readonly sameEnding?: string;
  /** Keys locked to the learner's solved L8 values during comparison. */
  readonly lockedKeys?: readonly string[];
  /** Rejects setups that merely match the learner's original L8 ending. */
  readonly isDifferent: (first: Setup, second: Setup) => boolean;
  /** Optional starting setup for the unscored comparison view. */
  readonly initialSetup?: (first: Setup, level: Level) => Setup;
  /** Optional custom heading/summary for each compared ending. */
  readonly describeEnding?: (level: Level, setup: Setup) => string;
}

export interface GameDefinition<Id extends string = string> {
  readonly id: Id;
  readonly title: string;
  readonly genre: string;
  readonly setting: string;
  readonly role: string;
  readonly guide: { readonly name: string; readonly description: string };
  readonly intro: readonly string[];
  /** A story-specific invitation shown just above the start button. */
  readonly invitation?: string;
  readonly mission: string;
  readonly testLabel: string;
  readonly skills: readonly Skill[];
  readonly levels: readonly Level[];
  /** One extra level per skill, used when a learner needs another go. */
  readonly reviews: readonly Level[];
  readonly bonus: Level;
  /** A separate, never scored sandbox. Reuses the apparatus and its rules. */
  readonly design?: Level;
  /** Frequency in Hz, decay in seconds, noise share and impact count. */
  readonly contact?: (
    level: Level,
    setup: Setup,
  ) => readonly [number, number, number, number];
  readonly designMisconceptions?: Readonly<Record<string, string>>;
  readonly feedback?: (
    level: Level,
    setup: Setup,
    misconception: string,
  ) => string;
  /** What to tell the learner about each mistake the rules can detect. */
  readonly misconceptions: Readonly<Record<string, string>>;
  readonly badges: {
    readonly finish: string;
    readonly bounceBack: string;
    readonly secure: string;
  };
  readonly collectible: string;
  readonly recap: readonly string[];
  readonly sceneNotes: string;
  /** Optional measured flat-scene viewBox. Existing games use 480 × 260. */
  readonly sceneViewBox?: string;
  readonly controls: (level: Level, setup: Setup) => readonly Control[];
  readonly evaluate: (level: Level, setup: Setup) => Verdict;
  /** Text description of the picture, for screen readers. */
  readonly describe: (level: Level, setup: Setup, tested?: boolean) => string;
  /** Resolves a branch-specific success message for a solved setup. */
  readonly successLine?: (level: Level, setup: Setup) => string;
  /** Optional unscored comparison view shown from recap after solving L8. */
  readonly compareEndings?: CompareEndingsConfig;
  /** A short note to play when a setup is tested, for games about sound. */
  readonly tone?: (
    level: Level,
    setup: Setup,
  ) => { readonly frequency: number; readonly volume: number } | null;
  /** Keeps linked controls consistent, such as pieces used and pieces cut. */
  readonly settle?: (level: Level, setup: Setup) => Setup;
  /**
   * The success line for a solved setup, for levels with more than one
   * ending (such as a finale with two valid routes). Defaults to the
   * level's own success line.
   */
  readonly successFor?: (level: Level, setup: Setup) => string;
  /**
   * An optional, unscored look at the finale's other ending from the recap.
   * It opens a practice copy of the final core level and never changes the
   * run's score, badges, reviews or saved progress.
   */
  readonly ending?: {
    /** Button label at recap, such as “Change the ending”. */
    readonly label: string;
    /** Invites a prediction before the other ending is shown. */
    readonly invite: string;
    /** Connects the two results once both have been seen. */
    readonly question: string;
    /** The practice copy's starting setup, given the learner's solved finale. */
    readonly alternate: (solved: Setup) => Setup;
    /** A short name for the ending a solved setup makes, such as “Arch”. */
    readonly name: (level: Level, setup: Setup) => string;
  };
}

export const yes: Verdict = { ok: true };
export const no = (misconception: string): Verdict => ({
  ok: false,
  misconception,
});

export function choice(
  key: string,
  label: string,
  options: Readonly<Record<string, string>>,
): Control {
  return {
    kind: 'choice',
    key,
    label,
    options: Object.entries(options).map(([value, text]) => ({
      value,
      label: text,
    })),
  };
}

export function range(
  key: string,
  label: string,
  min: number,
  max: number,
  step = 1,
  unit = '',
): Control {
  return { kind: 'range', key, label, min, max, step, unit };
}

export function validSetup(
  controls: readonly Control[],
  setup: Setup,
): boolean {
  return (
    Object.keys(setup).length === controls.length &&
    controls.every((control) => {
      if (!Object.hasOwn(setup, control.key)) return false;
      const value = setup[control.key];
      return control.kind === 'choice'
        ? control.options.some((option) => option.value === value)
        : typeof value === 'number' &&
            Number.isInteger(value) &&
            value >= control.min &&
            value <= control.max &&
            (value - control.min) % control.step === 0;
    })
  );
}

export type SkillStatus = 'new' | 'growing' | 'secure';

export interface LevelResult {
  readonly independent: boolean;
  readonly unsuccessful: number;
  readonly hints: number;
}

export interface Session {
  readonly phase: 'intro' | 'play' | 'recap';
  readonly queue: readonly string[];
  readonly index: number;
  readonly setup: Setup;
  readonly unsuccessful: number;
  readonly hints: number;
  readonly outcome: 'none' | 'solved' | 'try-again' | 'unchanged';
  readonly misconception: string | null;
  readonly lastTested: string | null;
  readonly observation?: Setup;
  readonly previous?: Setup;
  /** Increases with each real test, so the scene can replay its animation. */
  readonly runs: number;
  readonly results: Readonly<Record<string, LevelResult>>;
}

export type Action =
  | { readonly type: 'start'; readonly revise?: readonly string[] }
  | { readonly type: 'set'; readonly key: string; readonly value: Value }
  | { readonly type: 'test' }
  | { readonly type: 'hint' }
  | { readonly type: 'next' }
  | { readonly type: 'bonus' };

export * from './telemetry';
