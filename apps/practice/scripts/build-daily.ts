import { readFileSync, writeFileSync } from 'node:fs';
import { learningRepository } from '../src/server/learning-catalogue.server';
import rewards from '../lib/progress/rewards.json';
const questions = (await learningRepository.load())
  .allLessons()
  // Grade 1 is too young for the shared challenge.
  .filter(({ gradeLevel }) => gradeLevel !== 1)
  .flatMap(({ lesson }) =>
    lesson.blocks.flatMap((b) =>
      b.kind === 'practice'
        ? b.questions.flatMap((q) =>
            q.kind === 'multiple_choice'
              ? [
                  {
                    lesson: lesson.id,
                    id: q.id,
                    answer: q.answerId,
                    options: q.options.map((o) => o.id),
                  },
                ]
              : [],
          )
        : [],
    ),
  );
const path = 'records/daily.json';
const data = JSON.stringify({ rewards, questions }, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== data)
    throw Error('Run bun scripts/build-daily.ts to refresh the challenge key');
} else writeFileSync(path, data);
