import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Solid } from './model';

/** Original, schematic surfaces for the observatory's miniature globes. */
export function planetTexture(body: NonNullable<Solid['surface']>) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const c = canvas.getContext('2d');
  if (!c) return null;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const base = {
    sun: '#ffaf17',
    earth: '#128ad2',
    moon: '#ccc9c0',
    jupiter: '#f1d69d',
  };
  c.fillStyle = base[body];
  c.fillRect(0, 0, 768, 384);
  let seed = 19;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    colour: string,
    tilt = 0,
  ) {
    if (!c) return;
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(x, y, w, h, tilt, 0, Math.PI * 2);
    c.fill();
  }
  if (body === 'earth') {
    // The land is a stylised silhouette, with shallow water around its edge.
    const land = new Path2D(
      'M40 67L113 55 166 74 205 64 241 98 197 113 174 140 152 144 167 177 196 188 186 199 138 171 108 145 82 98Z ' +
        'M196 185L244 195 276 222 248 251 239 281 213 301 211 333 197 324 200 268 181 222Z ' +
        'M235 41L286 27 310 46 268 93 249 80Z ' +
        'M333 163L356 133 416 132 451 152 477 181 496 181 464 214 459 248 426 284 409 278 405 243 386 208 344 205 329 189Z ' +
        'M347 127L362 103 394 99 389 80 424 56 463 70 519 46 612 50 647 66 730 73 694 96 659 100 624 145 602 162 615 199 578 169 558 209 538 162 504 142 490 169 457 136 438 114 402 107 407 131 378 116Z ' +
        'M624 246L658 224 693 233 709 262 686 289 669 271 625 281Z',
    );
    c.lineJoin = 'round';
    c.strokeStyle = '#57d3cf';
    c.lineWidth = 6;
    c.stroke(land);
    const greens = c.createLinearGradient(0, 48, 0, 310);
    for (const [at, col] of [
      [0, '#d7eeb1'],
      [0.22, '#51b47e'],
      [0.43, '#ebbd66'],
      [0.58, '#4cac69'],
      [1, '#a3ce60'],
    ] as const)
      greens.addColorStop(at, col);
    c.fillStyle = greens;
    c.fill(land);
    oval(481, 241, 5, 14, '#92ce67', 0.42);
    for (let i = 0; i < 95; i++) {
      const x = rand() * 768,
        y = rand() * 310 + 30;
      oval(
        x,
        y,
        rand() * 23 + 3,
        rand() * 4 + 0.8,
        '#f1ffff9b',
        Math.sin(x * 0.06) * 0.18,
      );
    }
    c.fillStyle = '#e3fafb';
    c.fill(
      new Path2D(
        'M0 345L130 338 230 361 310 348 450 350 570 332 710 347 768 345V384H0Z',
      ),
    );
  } else if (body === 'moon') {
    for (let i = 0; i < 140; i++) {
      const x = rand() * 768,
        y = rand() * 384,
        r = rand() ** 4 * 28 + 2;
      oval(x, y, r * 1.2, r, '#eeead68c');
      oval(x + 1, y + 2, r, r * 0.9, '#706f747d');
    }
  } else if (body === 'jupiter') {
    for (let i = 0; i < 62; i++) {
      const y = rand() * 384;
      c.fillStyle = ['#c16f4a9c', '#fff7eccc', '#b4815ba6', '#efad6b9c'][i % 4];
      c.fillRect(0, y, 768, rand() * 15 + 1);
    }
    oval(180, 233, 57, 24, '#ffdfad');
    oval(180, 233, 43, 18, '#ba512d');
    oval(180, 233, 29, 12, '#ec8953');
  } else {
    for (let i = 0; i < 5500; i++) {
      const x = rand() * 768,
        y = rand() * 384;
      oval(
        x,
        y,
        rand() * 9,
        rand() * 4,
        i % 2 ? '#fff89698' : '#ff6812a8',
        Math.sin(x / 40 + y / 28),
      );
    }
  }
  return map;
}
