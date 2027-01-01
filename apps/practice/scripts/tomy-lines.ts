/**
 * Every fixed line Tomy can say, for recording and for the tests. Practice
 * Lab hints that change with the question's numbers are left out: Tomy
 * reads those with the device's own voice.
 *
 * Run on its own, it prints what scripts/record-tomy.py should record.
 */
import { pathToFileURL } from 'node:url';
import { games } from '../lib/games';
import { allLevels } from '../lib/games/engine';
import type { GameId } from '../lib/games/ids';
import type { GameDefinition } from '../lib/games/types';
import {
  audienceForGame,
  clueTitle,
  greetLine,
  dialogueLines,
  noCluesLine,
  nudgeLine,
  offerClueLine,
  type ActivityKind,
  type Audience,
} from '../lib/guide/copy';
import { clipName, spokenForm } from '@studytomy/tomy/voice';
import { unitGeneratorLoaders } from '../lib/practice/registry';
import { learningRepository } from '../src/server/learning-catalogue.server';

const AUDIENCES: readonly Audience[] = ['young', 'older'];
const DEMANDS = ['fluency', 'application', 'reasoning'] as const;
const SAMPLES = 12;

/**
 * Games whose scripts explicitly requested review and bonus hints to be
 * recorded. Every game now records all core, review and bonus hints.
 */
export const FULL_HINT_GAMES: ReadonlySet<GameId> = new Set<GameId>([
  'bitwing-cinema',
  'rainwhale-atlas',
  'walking-grove',
  'paper-rainmakers',
  'vanishing-carriage',
  'clayback-parade',
  'glass-reef',
]);

/**
 * Games whose lines are not recorded yet. Tomy reads them with the device
 * voice until `bun run tomy:record` adds their clips; remove a game from
 * this set once its clips are recorded and committed.
 */
export const UNRECORDED_GAMES: ReadonlySet<GameId> = new Set<GameId>([
  'hollow-sea',
  'afterimage-harbour',
  'foldaway-sky',
  'borrowed-minute',
  'tandem-drift',
  'parcel-zero',
  'neon-ravine',
  'hush-line',
  'last-green-roof',
  'tens-harbour',
  'market-change',
  'array-orchard',
  'picnic-sharing',
  'quilt-quarters',
  'workshop-measures',
  'turning-tile-yard',
  'birdwatch-chart',
  'rainbow-lunchbox',
  'healthy-habits',
  'growing-up-hollow',
  'pulse-courier',
  'microbe-commons',
  'aurora-switchworks',
  'slipstream-station',
  'digit-lift-depot',
  'twin-sample-studio',
  'texture-trail',
  'raincoat-workshop',
  'hedgerow-homes',
  'sprout-station',
  'season-wheel',
  'meridian-relay',
  'hundreds-observatory',
  'parcel-post-office',
  'honeycomb-works',
  'expedition-supplies',
  'potion-measures',
  'festival-grounds',
  'angle-architects',
  'library-data-desk',
  'clue-lanterns',
  'story-bridge',
  'word-garden',
  'sentence-forge',
  'punctuation-post',
  'noticeboard-studio',
  'simile-studio',
  'spelling-harbour',
]);

/** The levels whose hints Tomy speaks from recordings, for one game. */
export function recordedLevels(game: GameDefinition) {
  return UNRECORDED_GAMES.has(game.id) ? [] : allLevels(game);
}

/** Hints that are fixed, or that come up often. */
async function fixedPracticeHints() {
  // Read the units themselves: a test may have put stand-ins in the registry.
  const units = await Promise.all(
    Object.values(unitGeneratorLoaders).map((load) => load()),
  );
  const lines: string[] = [];
  for (const generator of units.flatMap((unit) => unit.generators)) {
    const seen = new Map<string, number>();
    for (let index = 0; index < SAMPLES; index += 1) {
      const { hints } = generator.generate({
        seed: 1,
        index,
        mode: 'guided',
        difficulty: 'standard',
        demand: DEMANDS[index % DEMANDS.length],
        contentVersion: 'tomy',
      });
      for (const hint of hints) seen.set(hint, (seen.get(hint) ?? 0) + 1);
    }
    for (const [hint, count] of seen)
      if (count >= SAMPLES / 4) lines.push(hint);
  }
  return lines;
}

export async function tomyLines(): Promise<readonly string[]> {
  const lines = new Set<string>(dialogueLines());
  const add = (audience: Audience, kind: ActivityKind, action: string) => {
    for (const afterMistake of [false, true])
      lines.add(nudgeLine({ audience, kind, action, afterMistake }));
    lines.add(noCluesLine(audience, action, kind));
  };
  for (const audience of AUDIENCES) {
    lines.add(greetLine(audience));
    for (const stuck of [false, true])
      lines.add(offerClueLine(audience, stuck));
  }
  for (const audience of AUDIENCES) add(audience, 'question', '');
  for (const total of [1, 2, 3])
    for (let number = 1; number <= total; number += 1)
      for (const audience of AUDIENCES)
        lines.add(clueTitle(audience, number, total));
  for (const game of Object.values(games)) {
    if (UNRECORDED_GAMES.has(game.id)) continue;
    add(audienceForGame(game.id), 'game', game.testLabel);
    if (game.design) {
      for (const line of [...game.intro, game.mission]) lines.add(line);
      for (const level of [...allLevels(game), game.design]) {
        lines.add(level.story);
        lines.add(level.task);
      }
    }
    for (const level of recordedLevels(game))
      for (const hint of level.hints) lines.add(hint);
  }
  const catalogue = await learningRepository.load();
  for (const {
    lesson,
    gradeLevel,
    yearId,
    subjectId,
  } of catalogue.allLessons())
    // Year 3 and Year 4 English practice hints join the unrecorded set
    // until clips are made.
    if (
      gradeLevel !== 1 &&
      gradeLevel !== 2 &&
      gradeLevel !== 3 &&
      gradeLevel !== 11 &&
      !lesson.blocks.some(
        (block) => block.kind === 'game' && UNRECORDED_GAMES.has(block.gameId),
      ) &&
      !(yearId === 'year-4' && subjectId === 'english')
    )
      for (const block of lesson.blocks)
        if (block.kind === 'practice')
          for (const question of block.questions)
            if (question.kind === 'multiple_choice' && question.hint)
              lines.add(question.hint);
  for (const hint of await fixedPracticeHints()) lines.add(hint);
  return [...lines];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(
    JSON.stringify(
      (await tomyLines()).map((line) => ({
        clip: clipName(line),
        say: spokenForm(line),
      })),
    ),
  );
