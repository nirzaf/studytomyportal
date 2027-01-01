import { resolve } from 'node:path';
import { fileLearningRepository } from '../lib/iprimary/files';
import { validateScienceCatalogue } from '../lib/iprimary/science-validator';

const strictScience = process.argv.includes('--strict-science');

try {
  const catalogue = await fileLearningRepository(
    resolve('content/iprimary'),
    resolve('public'),
  ).load();
  const scienceIssues = validateScienceCatalogue(catalogue, {
    strictCoverage: strictScience,
  });
  if (scienceIssues.length > 0) {
    for (const issue of scienceIssues) {
      console.error(
        `[science-validation] ${issue.lessonId}:${issue.field}: ${issue.message}`,
      );
    }
    process.exitCode = 1;
  } else {
    const subjects = catalogue.years.flatMap(({ id }) =>
      catalogue.subjectsForYear(id),
    );
    const units = subjects.flatMap(({ units }) => units);
    const lessons = units.flatMap(({ lessons }) => lessons);
    console.log(
      `Validated iPrimary content: ${catalogue.years.length} years, ${subjects.length} subject entries, ${units.length} units, ${lessons.length} lessons.`,
    );
  }
} catch (error) {
  console.error(
    error instanceof Error
      ? error.message
      : 'Unable to validate iPrimary content.',
  );
  process.exitCode = 1;
}
