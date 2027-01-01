import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import {
  curriculumManifest,
  isLessonId,
  validateCurriculumManifest,
} from '../lib/curriculum/manifest';
import { getLesson, unitLoaders } from '../lib/curriculum/registry';
import {
  ensureAllGenerators,
  ensureUnitGenerators,
} from '../lib/practice/registry';
import type {
  LessonDefinition,
  LessonId,
  UnitId,
  ValidationIssue,
} from '../lib/curriculum/types';
import {
  validateLessonDefinition,
  validatePrerequisiteDag,
} from '../lib/curriculum/validate';

const ALLOWED_LEGACY_ANGLES_IMPORTERS = new Set([
  'lib/curriculum/legacy-angles.ts',
  'lib/lesson-timeline.ts',
  'lib/angles-math.test.ts',
  'lib/curriculum/lessons/u11.ts',
  'components/scenes/registry.tsx',
  'components/scenes/Scene1WhatIsAngle.tsx',
  'components/scenes/Scene2TypesOfAngles.tsx',
  'components/scenes/Scene3ProtractorAnatomy.tsx',
  'components/scenes/Scene4MeasuringAngles.tsx',
  'components/scenes/Scene5DrawingAngles.tsx',
  'components/scenes/Scene6ReflexAngles.tsx',
  'components/scenes/Scene7CommonMistakes.tsx',
  'components/scenes/Scene8KnowledgeCheck.tsx',
  'components/scenes/Scene9Summary.tsx',
]);

async function collectTsFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      out.push(...(await collectTsFiles(full)));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

async function checkImportBoundaries(root: string): Promise<ValidationIssue[]> {
  const issues: ValidationIssue[] = [];
  const dirs = ['components', 'hooks', 'lib', 'src'];
  for (const d of dirs) {
    let files: string[] = [];
    try {
      files = await collectTsFiles(join(root, d));
    } catch {
      continue;
    }
    for (const file of files) {
      const rel = relative(root, file).replace(/\\/g, '/');
      if (ALLOWED_LEGACY_ANGLES_IMPORTERS.has(rel)) continue;
      const content = await readFile(file, 'utf8');
      if (
        /from\s+['"][^'"]*(?:lesson-timeline|legacy-angles)['"]/.test(content)
      ) {
        issues.push({
          path: rel,
          code: 'forbidden-legacy-import',
          message: `${rel} must not import legacy Angles constants or lesson-timeline directly.`,
        });
      }
    }
  }
  return issues;
}

function parseLessonArg(argv: string[]): LessonId | null {
  const idx = argv.indexOf('--lesson');
  if (idx === -1) return null;
  const val = argv[idx + 1];
  if (!val || !isLessonId(val)) {
    throw new Error(`Invalid --lesson argument: ${String(val)}`);
  }
  return val;
}

async function main() {
  const issues: ValidationIssue[] = [];
  const root = process.cwd();
  const scopedLesson = parseLessonArg(process.argv.slice(2));

  issues.push(...validateCurriculumManifest(curriculumManifest));
  issues.push(...validatePrerequisiteDag(curriculumManifest));
  issues.push(...(await checkImportBoundaries(root)));

  if (scopedLesson) {
    const lesson = await getLesson(scopedLesson);
    await ensureUnitGenerators(lesson.unitId);
    issues.push(...validateLessonDefinition(lesson));
    console.log(
      `Validated lesson ${scopedLesson} (${lesson.objectives.length} objectives, ${lesson.scenes.length} scenes).`,
    );
  } else {
    await ensureAllGenerators();
    const allLessons: LessonDefinition[] = [];
    for (const unitId of Object.keys(unitLoaders) as UnitId[]) {
      const mod = await unitLoaders[unitId]();
      allLessons.push(...mod.lessons);
    }
    if (allLessons.length !== 48) {
      issues.push({
        path: 'lessons',
        code: 'incomplete-lessons',
        message: `Expected 48 loaded lessons, found ${allLessons.length}.`,
      });
    }
    issues.push(...validatePrerequisiteDag(curriculumManifest, allLessons));
    for (const lesson of allLessons) {
      issues.push(...validateLessonDefinition(lesson));
    }
    console.log(
      `Validated ${allLessons.length} lessons across ${Object.keys(unitLoaders).length} units.`,
    );
  }

  if (issues.length > 0) {
    for (const issue of issues) {
      console.error(`[${issue.code}] ${issue.path}: ${issue.message}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
