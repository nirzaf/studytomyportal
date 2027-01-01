import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { allLevels } from '@/lib/games/engine';
import { chainOf, meadowWeb } from '@studytomy/game-engine/meadow-web';
import { Scene } from '@studytomy/game-player/scenes/meadow-web.tsx';

test('Food-chain arrows connect organisms and sunlight reaches only a tested producer', () => {
  for (const level of allLevels(meadowWeb).filter((l) => l.mode === 'chain')) {
    for (const outcome of ['none', 'try-again', 'solved'] as const) {
      const setup = outcome === 'solved' ? level.solution : level.start;
      const svg = renderToStaticMarkup(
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
      const links = svg.match(/<line\b[^>]+>/g) ?? [];
      assert.equal(links.length, chainOf(setup).length - 1, level.id);
      for (const link of links) assert.match(link, /y1="140".*y2="140"/);
      const producer = ['clover', 'grass', 'oak', 'pondweed'].includes(
        String(setup.s1),
      );
      assert.equal(
        svg.includes('Sunlight reaching the plant'),
        producer && outcome !== 'none',
        level.id,
      );
    }
  }
});
