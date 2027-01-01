import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Weather and water that look right when they stand still. */
const STILL_LIFE = new Set([
  'cy-steam',
  'fg-bubble',
  'hs-drip',
  'room-filter',
  'sc-mote',
]);

/** Keyframes whose last frame is invisible, so the effect is meant to vanish. */
function vanishing(css: string): string[] {
  const names: string[] = [];
  for (const start of css.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    let depth = 1;
    let end = start.index + start[0].length;
    const from = end;
    while (depth && end < css.length) {
      if (css[end] === '{') depth++;
      if (css[end] === '}') depth--;
      end++;
    }
    const last = [...css.slice(from, end).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, when]) => /100%|\bto\b/.test(when))
      .at(-1);
    if (last && /opacity:\s*0(?![.\d])/.test(last[2])) names.push(start[1]);
  }
  return names;
}

const folder = dirname(
  fileURLToPath(
    import.meta.resolve('@studytomy/game-player/scenes/sideways-city.tsx'),
  ),
);
for (const file of readdirSync(folder).filter((name) =>
  /(?<!\.test)\.tsx$/.test(name),
)) {
  const css = readFileSync(join(folder, file), 'utf8');
  const effects = vanishing(css)
    .flatMap((name) =>
      [
        ...css.matchAll(
          new RegExp(
            `\\.([\\w-]+)\\s*\\{[^{}]*animation:\\s*(${name}\\b(?!-)[^;}]*)`,
            'g',
          ),
        ),
      ].map(([, style, timing]) => ({ style, timing })),
    )
    .filter(({ style }) => !STILL_LIFE.has(style));
  if (effects.length)
    test(`${file}: a burst that fades away never stays on the words`, () => {
      const calm = [
        ...css.matchAll(
          /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{((?:[^{}]*\{[^{}]*\})*)/g,
        ),
      ]
        .flatMap(([, rules]) => [...rules.matchAll(/([^{}]*)\{([^{}]*)\}/g)])
        .filter(([, , rule]) => /display:\s*none|opacity:\s*0/.test(rule))
        .map(([, styles]) => styles)
        .join();
      for (const { style, timing } of effects) {
        // Without motion it would freeze in place, so it is not shown.
        expect(calm).toMatch(new RegExp(`\\.${style}\\b(?!-)`));
        // With motion it ends, and stays gone when it has ended.
        expect(timing).toMatch(/both|forwards/);
        expect(timing).not.toContain('infinite');
      }
    });
}
