/** The painted details of the logo, in the same 100-unit space on both Tomys. */
export const orangeLobe =
  'M50 -3 C65 14 58 18 52 25 C44 32 48 43 57 45 C67 48 71 39 78 39 C88 38 91 45 91 51 L105 51 V-3 Z';
export const circuits = [
  'M3 49 C19 50 11 32 22 28',
  'M6 57 C28 57 17 31 31 24',
  'M15 64 C27 62 22 52 26 44',
  'M23 7 C29 11 30 11 36 16',
  'M72 1 C76 11 74 14 77 18',
  'M91 12 C87 16 88 22 85 23',
  'M97 49 C92 34 82 27 71 34',
  'M91 56 C86 52 82 55 78 51',
];
export const nodes = [
  [22, 28],
  [31, 24],
  [26, 44],
  [36, 16],
  [77, 18],
  [85, 23],
  [71, 34],
  [78, 51],
];
export const berry = ['#da292a', '#732d40', '#332b46', '#00324b'];
export const citrus = ['#ff8b1e', '#f25b20', '#df252a'];

/** A single small paint map, wrapped over the curved crown by the shader. */
export function crownPaint() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const brush = canvas.getContext('2d');
  if (!brush) return null;
  brush.scale(5.12, 5.12);
  const ramp = (gradient: CanvasGradient, stops: string[]) => {
    stops.forEach((colour, i) =>
      gradient.addColorStop(i / (stops.length - 1), colour),
    );
    return gradient;
  };
  brush.fillStyle = ramp(brush.createLinearGradient(12, 20, 49, 53), berry);
  brush.fillRect(0, 0, 100, 100);
  brush.lineWidth = 1.9;
  brush.strokeStyle = '#fffdf4';
  const orange = new Path2D(orangeLobe);
  brush.fillStyle = ramp(brush.createLinearGradient(53, 27, 94, 23), citrus);
  brush.fill(orange);
  brush.stroke(orange);
  brush.stroke(new Path2D(circuits.join(' ')));
  brush.fillStyle = brush.strokeStyle;
  for (const [x, y] of nodes) {
    brush.beginPath();
    brush.arc(x, y, 2.35, 0, 2 * Math.PI);
    brush.fill();
  }
  return canvas;
}
