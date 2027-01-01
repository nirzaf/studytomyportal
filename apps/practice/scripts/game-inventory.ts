/** Emit the audit inventory as JSON on stdout. No learner records are read. */
import { games } from '../lib/games';
import { allLevels } from '../lib/games/engine';
import { successLine } from '../lib/games/ending';
import { fileLearningRepository } from '../lib/iprimary/files';
import { gamePages } from '../lib/iprimary/game-pages';
import { everySetup } from '../tests/game-settings';

const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();
const rows = gamePages(catalogue).map((page) => {
  const game = games[page.gameId];
  const { lesson, objectiveCodes, canonicalTopicId } = catalogue
    .allLessons()
    .find((entry) =>
      entry.lesson.blocks.some(
        (b) => b.kind === 'game' && b.gameId === game.id,
      ),
    )!;
  const questions = lesson.blocks.flatMap((b) =>
    b.kind === 'practice' ? [...b.questions] : [],
  );
  const levels = allLevels(game).map((level) => {
    const setups = everySetup(game, level);
    const accepted = [];
    const feedback = new Set<string>();
    const seen = new Set<string>();
    for (const setup of setups) {
      // Linked controls can settle to the same physical arrangement.
      const signature = JSON.stringify(setup);
      if (seen.has(signature)) continue;
      seen.add(signature);
      const result = game.evaluate(level, setup);
      if (result.ok)
        accepted.push({ setup, success: successLine(game, level, setup) });
      else feedback.add(result.misconception);
    }
    return {
      ...level,
      group:
        level === game.bonus
          ? 'bonus'
          : game.reviews.includes(level)
            ? 'review'
            : 'core',
      controls: game.controls(level, level.start),
      testedCombinations: setups.length,
      distinctSetups: seen.size,
      accepted,
      feedbackKeys: [...feedback].sort(),
    };
  });
  return {
    ...page,
    mapping: lesson.mapping,
    reference: lesson.curriculumRef,
    canonicalTopicId,
    objectiveCodes,
    objectives: lesson.objectives,
    questions,
    requiredChecks: lesson.requiredChecks,
    skills: game.skills,
    simulation: game.sceneNotes,
    misconceptions: game.misconceptions,
    alternateEnding: game.ending?.label ?? game.compareEndings?.buttonLabel,
    levels,
    design: game.design && {
      ...game.design,
      controls: game.controls(game.design, game.design.start),
    },
  };
});
process.stdout.write(JSON.stringify(rows, null, 2) + '\n');
