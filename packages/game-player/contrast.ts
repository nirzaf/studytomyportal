const channel = (hex: string, i: number) =>
  parseInt(
    hex.length === 4
      ? hex[i + 1] + hex[i + 1]
      : hex.slice(1 + i * 2, 3 + i * 2),
    16,
  );

const brightness = (hex: string) => {
  const [r, g, b] = [0, 1, 2].map((i) => {
    const c = channel(hex, i) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** How far apart two colours are in brightness, from 1 to 21. */
export const contrast = (a: string, b: string): number => {
  const [x, y] = [brightness(a), brightness(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/**
 * The same hue, darkened just enough for small words: 4.5 to 1 against the
 * other colour. Use it for words on a pale card, or a label behind pale words.
 */
export function deepen(colour: string, against = '#ffffff'): string {
  if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(colour + '')) return colour;
  if (brightness(against) < 0.3) return colour;
  let shade = colour;
  for (
    let keep = 0.98;
    contrast(shade, against) < 4.6 && keep > 0;
    keep -= 0.02
  )
    shade =
      '#' +
      [0, 1, 2]
        .map((i) =>
          Math.round(channel(colour, i) * keep)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
  return shade;
}
