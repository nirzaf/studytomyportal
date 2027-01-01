import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import { realpathSync, statSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';
import {
  makeCatalogue,
  type ContentInput,
  type LearningContentRepository,
} from './catalogue';
import { ContentValidationError } from './validation';

async function collectJsonFiles(rootDir: string): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(rootDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files: string[] = [];
  const sorted = [...entries].sort((a, b) =>
    a.name.localeCompare(b.name, 'en-GB'),
  );
  for (const entry of sorted) {
    const full = join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectJsonFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      files.push(full);
    }
  }
  return files;
}

/** Filesystem adapter for validation/build tooling only. Keep out of browser imports. */
export function fileLearningRepository(
  contentDir: string,
  publicDir: string,
  extraContentDirs: readonly string[] = [],
): LearningContentRepository {
  return {
    async load() {
      const publicRoot = await realpath(publicDir);
      const primaryFiles = await collectJsonFiles(contentDir);
      const extraFiles: string[] = [];
      for (const dir of extraContentDirs) {
        extraFiles.push(...(await collectJsonFiles(dir)));
      }
      const files = [...primaryFiles, ...extraFiles];
      const docs: ContentInput[] = [];
      for (const file of files) {
        const raw = await readFile(file, 'utf8');
        try {
          docs.push({ file, value: JSON.parse(raw) });
        } catch {
          throw new ContentValidationError(
            file,
            '$',
            'invalid JSON; check syntax and trailing commas',
          );
        }
      }
      if (!(await stat(publicRoot)).isDirectory()) {
        throw new ContentValidationError(
          publicDir,
          '$',
          'public media root must be a directory',
        );
      }
      return makeCatalogue(docs, {
        mediaExists(asset) {
          try {
            const path = realpathSync(join(publicRoot, asset.slice(1)));
            const fromRoot = relative(publicRoot, path);
            return (
              !isAbsolute(fromRoot) &&
              !/^\.\.(?:[/\\]|$)/.test(fromRoot) &&
              statSync(path).isFile()
            );
          } catch {
            return false;
          }
        },
      });
    },
  };
}
