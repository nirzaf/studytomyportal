import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileLearningRepository } from '../lib/iprimary/files';
import { gamePages } from '../lib/iprimary/game-pages';

export async function buildGameCards() {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  return gamePages(catalogue).map((page) => {
    const cover = new URL(
      `../../../packages/game-player/covers/${page.gameId}-480.webp`,
      import.meta.url,
    );
    return {
      id: page.gameId,
      title: page.title,
      mission: page.mission,
      subject: page.subjectId === 'maths' ? 'Mathematics' : page.subjectTitle,
      group: page.group.slice(0, -(page.subjectTitle.length + 1)),
      topic: page.unitTitle,
      version: createHash('sha256')
        .update(readFileSync(cover))
        .digest('hex')
        .slice(0, 12),
    };
  });
}
