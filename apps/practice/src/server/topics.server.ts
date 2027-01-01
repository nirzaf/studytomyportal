import type { LearningCatalogue } from '@/lib/iprimary/catalogue';

import { games } from '@/lib/games';
import { GAME_IDS } from '@/lib/games/ids';

/** Words a learner might search for to find a game: its story, skills and levels. */
function gameWords(id: keyof typeof games) {
  const game = games[id];
  return [
    game.genre,
    game.role,
    game.setting,
    ...game.skills.map((skill) => skill.label),
    ...[...game.levels, game.bonus].map((level) => level.name),
  ].join(' ');
}
export function describe(catalogue: LearningCatalogue) {
  return catalogue.allLessons().map((entry) => {
    const { lesson } = entry;
    const game = lesson.blocks.find((b) => b.kind === 'game');
    const questions = lesson.blocks.flatMap((b) =>
      b.kind === 'practice' ? [...b.questions] : [],
    );
    return {
      id: lesson.id,
      title: lesson.title,
      unitTitle: entry.unitTitle,
      subjectId: entry.subjectId,
      board: entry.board,
      boards: [...entry.boards],
      gradeLevel: entry.gradeLevel ?? 4,
      strand: entry.strand,
      path: [entry.yearId, entry.subjectId, entry.unitId, lesson.id].join('/'),
      objectivePreview: lesson.objectives[0]?.text ?? entry.unitTitle,
      objectiveCodes: [...entry.objectiveCodes],
      keywords: [
        ...lesson.objectives.map((o) => o.text),
        ...lesson.blocks.flatMap((b) =>
          b.kind === 'vocabulary' ? b.terms.map((t) => t.term) : [],
        ),
        ...(lesson.manipulativeIds ?? []),
      ].join(' '),
      questions: questions.length,
      formats: [...new Set(questions.map((q) => q.kind.replaceAll('_', ' ')))],
      game: game
        ? {
            id: game.gameId,
            title: games[game.gameId].title,
            mission: games[game.gameId].mission,
            words: gameWords(game.gameId),
            added: GAME_IDS.indexOf(game.gameId),
          }
        : null,
    };
  });
}
export type HomeLibraryTopic = ReturnType<typeof describe>[number];
