import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Print } from './model';

/*
 * Prints words or ruled lines onto a see-through picture that lies on one face
 * of a box. Letters are made as large as the face allows, so signs stay
 * readable on a phone.
 */

export const PRINT_FONT = "700 48px 'Outfit Variable'";
const INK = '#172b3a';
const PIXELS_PER_METRE = 360;
const LONGEST_SIDE = 1024;

/** Breaks words into lines no wider than the limit, keeping any set breaks. */
export function wrapWords(
  text: string,
  limit: number,
  measure: (line: string) => number,
): string[] {
  return text.split('\n').flatMap((part) => {
    const lines: string[] = [];
    let line = '';
    for (const word of part.split(' ')) {
      const longer = line ? `${line} ${word}` : word;
      if (line && measure(longer) > limit) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    return [...lines, line];
  });
}

/** The largest letters, in pixels, whose wrapped lines fit the space. */
export function fitWords(
  text: string,
  width: number,
  height: number,
  largest: number,
  measure: (line: string, size: number) => number,
): { size: number; lines: string[] } {
  for (let size = Math.floor(largest); ; size--) {
    const lines = wrapWords(text, width, (line) => measure(line, size));
    const fits =
      lines.length * size * 1.18 <= height &&
      lines.every((line) => measure(line, size) <= width);
    if (fits || size <= 8) return { size: Math.max(8, size), lines };
  }
}

export function printTexture(
  print: Print,
  width: number,
  height: number,
): { map: CanvasTexture; redraw: () => void } | null {
  const canvas = document.createElement('canvas');
  const scale = Math.min(
    PIXELS_PER_METRE,
    LONGEST_SIDE / Math.max(width, height),
  );
  canvas.width = Math.max(8, Math.round(width * scale));
  canvas.height = Math.max(8, Math.round(height * scale));
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;

  const redraw = () => {
    const { width: w, height: h } = canvas;
    pen.clearRect(0, 0, w, h);
    pen.fillStyle = pen.strokeStyle = print.ink ?? INK;
    if (print.grid) {
      const [columns, rows] = print.grid;
      pen.lineWidth = Math.max(1.5, Math.min(w / columns, h / rows) * 0.07);
      pen.beginPath();
      for (let i = 1; i < columns; i++) {
        pen.moveTo((i * w) / columns, 0);
        pen.lineTo((i * w) / columns, h);
      }
      for (let i = 1; i < rows; i++) {
        pen.moveTo(0, (i * h) / rows);
        pen.lineTo(w, (i * h) / rows);
      }
      pen.stroke();
    }
    if (print.text) {
      const font = (size: number) =>
        `700 ${size}px 'Outfit Variable', Outfit, Arial, sans-serif`;
      const { size, lines } = fitWords(
        print.text,
        w * 0.9,
        h * 0.9,
        Math.min(h * 0.72, (print.letters ?? Infinity) * scale),
        (line, px) => {
          pen.font = font(px);
          return pen.measureText(line).width;
        },
      );
      pen.font = font(size);
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      lines.forEach((line, i) =>
        pen.fillText(
          line,
          w / 2,
          h / 2 + (i - (lines.length - 1) / 2) * size * 1.18 + size * 0.04,
        ),
      );
    }
    map.needsUpdate = true;
  };
  redraw();
  return { map, redraw };
}
