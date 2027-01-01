import {
  validSetup,
  type GameDefinition,
  type Level,
  type Setup,
  type Value,
} from './types';

export const XP = { solve: 20, independent: 10, bounceBack: 5 } as const;
/** Unsuccessful tests on one level before the alternative explanation shows. */
export const SUPPORT_AFTER = 2;
/** Different levels solved independently before a skill counts as secure. */
export const SECURE_AFTER = 2;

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

export const newSession: Session = {
  phase: 'intro',
  queue: [],
  index: 0,
  setup: {},
  unsuccessful: 0,
  hints: 0,
  outcome: 'none',
  misconception: null,
  lastTested: null,
  runs: 0,
  results: {},
};

export function allLevels(game: GameDefinition): readonly Level[] {
  return [...game.levels, ...game.reviews, game.bonus];
}

export function levelById(game: GameDefinition, id: string): Level {
  const level = allLevels(game).find((item) => item.id === id);
  if (!level) throw new Error(`Unknown level ${id} in ${game.id}`);
  return level;
}

export function currentLevel(
  game: GameDefinition,
  session: Session,
): Level | undefined {
  const id = session.queue[session.index];
  return session.phase === 'play' && id ? levelById(game, id) : undefined;
}

function fingerprint(setup: Setup): string {
  return JSON.stringify(
    Object.entries(setup).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
}

function enter(game: GameDefinition, session: Session, index: number): Session {
  return {
    ...session,
    phase: 'play',
    index,
    setup: levelById(game, session.queue[index]).start,
    unsuccessful: 0,
    hints: 0,
    outcome: 'none',
    misconception: null,
    lastTested: null,
    previous: undefined,
    observation: undefined,
  };
}

/** Adds one more level on a skill, just before the final mastery stage. */
function withReview(
  game: GameDefinition,
  queue: readonly string[],
  index: number,
  skill: string,
): readonly string[] {
  const review = game.reviews.find((item) => item.skill === skill);
  if (!review || queue.includes(review.id)) return queue;
  const finale = queue.findIndex(
    (id, at) => at > index && levelById(game, id).stage === 7,
  );
  const at = finale === -1 ? queue.length : finale;
  return [...queue.slice(0, at), review.id, ...queue.slice(at)];
}

export function reduce(
  game: GameDefinition,
  session: Session,
  action: Action,
): Session {
  if (action.type === 'start') {
    let queue: readonly string[] = game.levels.map(({ id }) => id);
    for (const skill of action.revise ?? [])
      queue = withReview(game, queue, 0, skill);
    return enter(game, { ...newSession, queue }, 0);
  }
  if (action.type === 'bonus') {
    if (
      session.phase !== 'recap' ||
      session.queue.includes(game.bonus.id) ||
      !game.skills.every(
        (skill) => skillStatus(game, session, skill.id) === 'secure',
      )
    )
      return session;
    const queue = [...session.queue, game.bonus.id];
    return enter(game, { ...session, queue }, queue.length - 1);
  }
  const level = currentLevel(game, session);
  if (!level) return session;
  const solved = session.outcome === 'solved';

  switch (action.type) {
    case 'set': {
      if (solved) return session;
      const changed = { ...session.setup, [action.key]: action.value };
      if (!validSetup(game.controls(level, session.setup), changed))
        return session;
      return {
        ...session,
        setup: game.settle ? game.settle(level, changed) : changed,
        outcome: 'none',
      };
    }
    case 'hint':
      return solved || session.hints >= level.hints.length
        ? session
        : { ...session, hints: session.hints + 1 };
    case 'test': {
      if (solved) return session;
      if (!validSetup(game.controls(level, level.start), session.setup))
        return session;
      const print = fingerprint(session.setup);
      // Testing the same setup again is not new evidence.
      if (print === session.lastTested)
        return { ...session, outcome: 'unchanged' };
      const verdict = game.evaluate(level, session.setup);
      const tested = {
        ...session,
        lastTested: print,
        previous: session.observation,
        observation: session.setup,
        runs: session.runs + 1,
      };
      if (!verdict.ok) {
        return {
          ...tested,
          unsuccessful: session.unsuccessful + 1,
          misconception: verdict.misconception,
          outcome: 'try-again',
        };
      }
      const independent = session.unsuccessful === 0 && session.hints === 0;
      return {
        ...tested,
        misconception: null,
        outcome: 'solved',
        results: {
          ...session.results,
          [level.id]: {
            independent,
            unsuccessful: session.unsuccessful,
            hints: session.hints,
          },
        },
        queue:
          independent || level.stage < 4 || level.stage === 8
            ? session.queue
            : withReview(game, session.queue, session.index, level.skill),
      };
    }
    case 'next':
      if (!solved) return session;
      return session.index + 1 < session.queue.length
        ? enter(game, session, session.index + 1)
        : { ...session, phase: 'recap' };
  }
}

export function levelXp(result: LevelResult): number {
  return (
    XP.solve +
    (result.independent ? XP.independent : 0) +
    (result.unsuccessful > 0 ? XP.bounceBack : 0)
  );
}

export function sessionXp(session: Session): number {
  return Object.values(session.results).reduce(
    (total, result) => total + levelXp(result),
    0,
  );
}

/** The tutorial and guided levels teach, so they are not counted as evidence. */
export function skillStatus(
  game: GameDefinition,
  session: Session,
  skill: string,
): SkillStatus {
  const results = allLevels(game)
    .filter((level) => level.skill === skill && level.stage >= 4)
    .flatMap(({ id }) => session.results[id] ?? []);
  if (results.filter(({ independent }) => independent).length >= SECURE_AFTER)
    return 'secure';
  return results.length ? 'growing' : 'new';
}

export function earnedBadges(
  game: GameDefinition,
  session: Session,
): readonly string[] {
  if (session.phase !== 'recap') return [];
  const badges = [game.badges.finish];
  if (Object.values(session.results).some(({ unsuccessful }) => unsuccessful))
    badges.push(game.badges.bounceBack);
  if (
    game.skills.every(({ id }) => skillStatus(game, session, id) === 'secure')
  )
    badges.push(game.badges.secure);
  return badges;
}
