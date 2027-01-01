import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { raincoatWorkshop as game } from '@studytomy/game-engine/raincoat-workshop';
import type { Setup } from '@/lib/games/types';
import type { SceneProps } from '@studytomy/game-player/scene-kit';
import { Scene } from '@studytomy/game-player/scenes/raincoat-workshop.tsx';

function picture(id: string, patch: Setup, outcome: SceneProps['outcome']) {
  const level = [...game.levels, ...game.reviews].find((l) => l.id === id)!;
  const setup = { ...level.solution, ...patch };
  return renderToStaticMarkup(
    <svg>
      <Scene
        level={level}
        setup={setup}
        outcome={outcome}
        misconception={null}
        onSet={() => {}}
      />
    </svg>,
  );
}

test('zero water leaves an absorbent or waterproof sample dry', () => {
  for (const material of ['cotton', 'plastic']) {
    const svg = picture('rw-guided', { material, amount: 0 }, 'try-again');
    const trayB = svg.slice(svg.indexOf('Tray B'));
    expect(trayB).toContain('No water added');
    expect(trayB).not.toMatch(/Soaked up|Runs off| opacity="0.6"/);
    expect(svg.slice(0, svg.indexOf('Tray B'))).toContain('Runs off');
  }
});

test('observations appear only after testing a sample with water', () => {
  for (const [material, result] of [
    ['cotton', 'Soaked up'],
    ['plastic', 'Runs off'],
  ]) {
    for (const amount of [5, 10, 30]) {
      const setup = { material, amount };
      expect(picture('rw-guided', setup, 'none')).not.toContain(result);
      const svg = picture('rw-guided', setup, 'try-again');
      expect(svg.slice(svg.indexOf('Tray B'))).toContain(result);
    }
  }
});

test('the final experiment fixes both swatches at the same 10 cm square', () => {
  for (const amount of [0, 20, 40]) {
    const svg = picture('rw-final', { amount }, 'try-again');
    const dims = [
      ...svg.matchAll(
        /data-part="square"[^>]*?width="([\d.]+)" height="([\d.]+)"/g,
      ),
    ].map(([, width, height]) => [Number(width), Number(height)]);
    expect(dims).toEqual([
      [40, 40],
      [40, 40],
    ]);
    const level = game.levels.find((l) => l.id === 'rw-final')!;
    expect(game.describe(level, { ...level.solution, amount })).toContain(
      '10 centimetres',
    );
  }
});
