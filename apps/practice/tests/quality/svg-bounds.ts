import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import type { GameId } from '../../lib/games/ids';

// The site's own fonts are wider than a computer's plain ones.
const FONTS = [
  ['Outfit Variable', 'outfit/files/outfit-latin-wght-normal.woff2'],
  [
    'Plus Jakarta Sans Variable',
    'plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2',
  ],
]
  .map(([name, file]) => {
    const path = new URL(
      '../../node_modules/@fontsource-variable/' + file,
      import.meta.url,
    );
    return `@font-face{font-family:'${name}';font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(path).toString('base64')})}`;
  })
  .join('');

// Compare glyph bounds after SVG transforms, including tilted scales and
// supported views. DOM overflow on the surrounding page misses clipped text.
export async function svgBounds(page: Page, id: GameId): Promise<string[]> {
  return [
    ...(await measure(page, id, render('./render-game.ts', id))),
    ...(await covered(page)),
  ];
}

/** The same check with every control at its limits. */
export async function extremeBounds(page: Page, id: GameId): Promise<string[]> {
  const frames = JSON.parse(render('./render-extremes.ts', id)) as string[];
  const issues: string[] = [];
  // A few games have over a thousand frames, too many for one page.
  for (let i = 0; i < frames.length; i += 150)
    issues.push(
      ...(await measure(page, id, frames.slice(i, i + 150).join(''))),
      ...(await crowded(page)),
      ...(await covered(page)),
    );
  return issues;
}

/**
 * Pictures a learner counts must not hide one another. A scene marks such a
 * group with data-count, and no two of its children may overlap.
 */
const crowded = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const issues: string[] = [];
    for (const row of document.querySelectorAll('[data-count]')) {
      const items = [...row.children].map((el) => el.getBoundingClientRect());
      items.forEach((a, i) => {
        for (const b of items.slice(i + 1)) {
          const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (width > 1.5 && height > 1.5)
            issues.push(
              row.closest('svg')!.id +
                ' hides a counted ' +
                row.getAttribute('data-count'),
            );
        }
      });
    }
    return [...new Set(issues)];
  });

/**
 * Words and counted pictures must not lie behind a later part of the drawing.
 * A label fails when more than one of its letters is covered, when it is too pale
 * to read, or when it touches the edge of the card it stands on. Labels of up to
 * three characters may be covered, because a pointer, pin or clock hand rests
 * on the number it shows. Confetti and sparks fall past and do not count.
 */
const covered = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const issues = new Set<string>();
    const opacity = (from: Element) => {
      let value = 1;
      for (
        let el: Element | null = from;
        el && el.nodeName !== 'BODY';
        el = el.parentElement
      ) {
        const style = getComputedStyle(el);
        if (style.visibility === 'hidden' || style.display === 'none') return 0;
        value *= Number(style.opacity);
      }
      return value;
    };
    const alpha = (paint: string) => {
      if (paint === 'none' || paint.startsWith('url')) return 0;
      const parts = paint.match(/rgba\([^)]*,\s*([\d.]+)\)/);
      return parts ? Number(parts[1]) : 1;
    };
    const hides = (el: Element) => {
      if (el.nodeName === 'text' || el.nodeName === 'tspan') return false;
      if (
        /confetti|spark|fall|celebrate|gd-ring|burst|flare/.test(
          el.getAttribute('class') ?? '',
        )
      )
        return false;
      const style = getComputedStyle(el);
      const paint =
        style.fill === 'none'
          ? alpha(style.stroke) * Number(style.strokeOpacity)
          : alpha(style.fill) * Number(style.fillOpacity);
      return paint * opacity(el) > 0.5;
    };
    /** The later shape that hides this point of the item, if there is one. */
    const above = (item: Element, x: number, y: number) => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (item.contains(el)) return false;
        const later =
          item.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING;
        if (later && hides(el)) return true;
      }
      return false;
    };
    const light = (paint: string) => {
      const [r, g, b] = (paint.match(/[\d.]+/g) ?? []).map((part) => {
        const c = Number(part) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    /** Whether plain text has less than 4.5 to 1 contrast with the colour under it. */
    const pale = (label: Element, x: number, y: number) => {
      const style = getComputedStyle(label);
      if (style.stroke !== 'none' || opacity(label) < 0.8) return false;
      if (alpha(style.fill) < 1) return false;
      for (const el of document.elementsFromPoint(x, y)) {
        if (el.nodeName === 'text' || el.nodeName === 'tspan') continue;
        if (el.nodeName === 'svg') return false;
        // A marker drawn on top is a matter for “covers”, not for contrast.
        if (
          label.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING
        )
          continue;
        const under = getComputedStyle(el);
        const shape = el as SVGGeometryElement;
        const inside = shape.isPointInFill?.(
          new DOMPoint(x, y).matrixTransform(shape.getScreenCTM()!.inverse()),
        );
        const paint =
          inside && el.nodeName !== 'line' && under.fill !== 'none'
            ? under.fill
            : under.stroke;
        if (paint.startsWith('url')) return false;
        const solid =
          alpha(paint) *
          Number(
            paint === under.fill ? under.fillOpacity : under.strokeOpacity,
          );
        if (solid * opacity(el) < 0.1) continue;
        if (solid * opacity(el) < 0.95) return false;
        const [a, b] = [light(style.fill), light(paint)];
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5;
      }
      return false;
    };
    /** Whether words touch or cross the edge of the card they stand on. */
    const spills = (label: Element) => {
      const words = label.getBoundingClientRect();
      const y = words.top + words.height / 2;
      const x = words.left + words.width / 2;
      for (const el of document.elementsFromPoint(x, y)) {
        if (el.nodeName === 'text' || el.nodeName === 'tspan') continue;
        if (el.nodeName === 'svg') return false;
        if (alpha(getComputedStyle(el).fill) * opacity(el) < 0.9) continue;
        if (el.nodeName !== 'rect') return false;
        const card = el.getBoundingClientRect();
        // Words in the middle of a card belong to it. Others only pass over it.
        const centred =
          Math.abs(card.left + card.width / 2 - x) < card.width * 0.04;
        return (
          centred &&
          card.height > words.height * 0.8 &&
          card.width > words.width * 0.7 &&
          (words.left < card.left + 2 || words.right > card.right - 2)
        );
      }
      return false;
    };
    for (const svg of document.querySelectorAll('body>svg')) {
      svg.scrollIntoView();
      for (const label of svg.querySelectorAll('text')) {
        if (opacity(label) < 0.3) continue;
        const matrix = label.getScreenCTM()!;
        // The upper and lower half of every letter.
        const letters = [...label.textContent].flatMap((letter, i) => {
          if (!letter.trim() || i >= label.getNumberOfChars()) return [];
          const { x, y, width, height } = label.getExtentOfChar(i);
          return [
            [0.34, 0.5, 0.66].map((part) =>
              new DOMPoint(x + width / 2, y + height * part).matrixTransform(
                matrix,
              ),
            ),
          ];
        });
        const hidden = letters.filter((halves) =>
          halves.some(({ x, y }) => above(label, x, y)),
        ).length;
        if (letters.length > 3 && hidden > 1)
          issues.add(svg.id + ' covers ' + label.textContent);
        if (spills(label))
          issues.add(
            svg.id + ' is too wide for its card: ' + label.textContent,
          );
        const faint = letters.filter(([, { x, y }]) =>
          pale(label, x, y),
        ).length;
        if (faint > letters.length / 2)
          issues.add(svg.id + ' is hard to read: ' + label.textContent);
      }
      for (const row of svg.querySelectorAll('[data-count]'))
        for (const item of row.children) {
          const { left, top, width, height } = item.getBoundingClientRect();
          const spots = [0.25, 0.5, 0.75].flatMap((x) =>
            [0.25, 0.5, 0.75].map((y) => [x, y]),
          );
          if (
            spots.some(([x, y]) =>
              above(item, left + x * width, top + y * height),
            )
          )
            issues.add(
              svg.id + ' covers a counted ' + row.getAttribute('data-count'),
            );
        }
    }
    return [...issues];
  });

function render(script: string, id: GameId): string {
  return execFileSync(
    'bun',
    [fileURLToPath(new URL(script, import.meta.url)), id],
    { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
  );
}

async function measure(
  page: Page,
  id: GameId,
  frames: string,
): Promise<string[]> {
  if (!frames.includes('<svg')) throw new Error('Missing frames for ' + id);
  await page.setContent(
    '<style>' +
      FONTS +
      '*{animation:none!important;transition:none!important}svg,svg *{pointer-events:auto!important}body{font-family:"Plus Jakarta Sans Variable",Arial}</style>' +
      frames,
  );
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    const issues: string[] = [];
    for (const svg of document.querySelectorAll('body>svg')) {
      const frame = svg.getBoundingClientRect();
      const labels = [...svg.querySelectorAll('text')]
        .filter((label) => {
          if (!label.textContent.trim()) return false;
          for (let el: Element | null = label; el; el = el.parentElement)
            if (getComputedStyle(el).opacity === '0') return false;
          return true;
        })
        .map((label) => ({
          text: label.textContent,
          rect: label.getBoundingClientRect(),
        }));
      for (const [i, { text, rect: b }] of labels.entries()) {
        if (
          b.left < frame.left + 3 ||
          b.right > frame.right - 3 ||
          b.top < frame.top - 3 ||
          b.bottom > frame.bottom + 2
        )
          issues.push(svg.id + ' clips ' + text);
        for (const { text: other, rect: r } of labels.slice(i + 1)) {
          const width = Math.min(b.right, r.right) - Math.max(b.left, r.left);
          const height = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
          // Rotated text and font ascenders can share some empty space.
          if (
            width > 0 &&
            height > 0 &&
            (width * height >
              Math.min(b.width * b.height, r.width * r.height) / 3 ||
              // Words on one line that run into each other.
              (width > 2 && height > Math.min(b.height, r.height) * 0.7))
          )
            issues.push(svg.id + ' overlaps ' + text + ' and ' + other);
        }
      }
    }
    return issues;
  });
}
