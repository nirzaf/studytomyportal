import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { everySetup } from '../game-settings';
import { games } from '../../lib/games';
import { levelById } from '../../lib/games/engine';
import { successLine } from '../../lib/games/ending';
import type { GameId } from '../../lib/games/ids';
import { arrange } from '../arrange-game';

const lessons: readonly (readonly [GameId, string, number])[] = [
  ['plank-bridge', 'year-4/maths/fractions/y4-compare-fractions', 320],
  ['droplet-journey', 'year-4/science/states-of-matter/y4-water-states', 390],
  ['beam-keeper', 'year-5/maths/angles/y5-measuring-angles', 768],
  [
    'greenhouse-rescue',
    'year-5/science/plant-adaptations/y5-plant-adaptations',
    1024,
  ],
  ['sliding-lab', 'year-5/science/forces/y5-friction', 1440],
  [
    'key-keepers',
    'year-4/science/variation-classification/y4-edexcel-variation-keys',
    360,
  ],
  [
    'bone-workshop',
    'year-4/science/skeleton-and-muscles/y4-edexcel-skeleton-muscles',
    414,
  ],
  [
    'sunny-patch',
    'year-4/science/growing-plants/y4-edexcel-growing-plants',
    320,
  ],
  [
    'meadow-web',
    'year-4/science/feeding-relationships/y4-edexcel-food-chains-habitats',
    768,
  ],
  [
    'weather-workshop',
    'year-4/science/states-of-matter/y4-edexcel-solids-liquids-gases',
    1024,
  ],
  [
    'circuit-town',
    'year-4/science/electricity-circuits/y4-edexcel-electricity-circuits',
    1440,
  ],
  [
    'sound-studio',
    'year-4/science/sound-vibrations/y4-edexcel-sound-vibrations',
    390,
  ],
  [
    'bloom-valley',
    'year-5/science/flower-reproduction/y5-edexcel-flower-reproduction',
    320,
  ],
  [
    'life-nursery',
    'year-5/science/animal-human-lifecycles/y5-edexcel-animal-human-lifecycles',
    360,
  ],
  [
    'salvage-lab',
    'year-5/science/mixing-separating/y5-edexcel-mixing-separating',
    414,
  ],
  [
    'undo-machine',
    'year-5/science/mixing-separating/y5-edexcel-reversible-irreversible',
    768,
  ],
  [
    'sky-sea-rescue',
    'year-5/science/forces/y5-edexcel-forces-resistance-upthrust',
    1280,
  ],
  [
    'orbit-station',
    'year-5/science/earth-and-space/y5-edexcel-earth-and-space',
    320,
  ],
  [
    'mixture-mission',
    'year-5/science/mixing-separating/y5-mixture-mission',
    390,
  ],
  ['skykeepers', 'year-5/science/earth-and-space/y5-skykeepers', 1024],
  ['lightkeepers', 'year-5/science/seeing-reflecting/y5-lightkeepers', 360],
  ['pulse-courier', 'year-6/science/circulation/y6-pulse-courier', 390],
  ['microbe-commons', 'year-6/science/microorganisms/y6-microbe-commons', 390],
  [
    'slipstream-station',
    'year-6/science/forces-air-water/y6-slipstream-station',
    390,
  ],
  [
    'aurora-switchworks',
    'year-6/science/changing-circuits/y6-aurora-switchworks',
    390,
  ],
  ['garden-of-discovery', 'year-1/science/plants/y1-garden-of-discovery', 390],
  [
    'travelling-workshop',
    'year-1/science/materials/y1-travelling-workshop',
    768,
  ],
  ['lighthouse-letter', 'year-1/science/light-dark/y1-lighthouse-letter', 390],
  ['toy-parade', 'year-1/science/pushes-pulls/y1-toy-parade', 1024],
  ['mosaic-ferry', 'lk-grade-6/maths/area/lk6-mosaic-ferry', 320],
  [
    'moonlit-puppet-post',
    'lk-grade-6/english/where-is-everything/lk6-puppet-post',
    390,
  ],
  ['firefly-freight', 'lk-grade-6/science/magnets/lk6-firefly-freight', 768],
  [
    'rainline-radio',
    'lk-grade-6/science/weather-and-climate/lk6-rainline-radio',
    1280,
  ],
  ['kites-of-wind-point', 'lk-grade-7/maths/symmetry/lk7-kites', 320],
  ['ribbon-loom', 'lk-grade-7/maths/ratios/lk7-ribbon-loom', 1280],
  [
    'shadow-archive',
    'lk-grade-7/english/wonders-around-us/lk7-shadow-archive',
    390,
  ],
  ['lotus-bend', 'lk-grade-7/science/animal-diversity/lk7-lotus-bend', 768],
  [
    'glowstep-crew',
    'lk-grade-7/science/force-and-motion/lk7-glowstep-crew',
    1024,
  ],
  [
    'lantern-arcade',
    'lk-grade-8/maths/number-patterns/lk8-lantern-arcade',
    320,
  ],
  ['windseed-park', 'lk-grade-8/maths/probability/lk8-windseed-park', 390],
  [
    'courtyard-press',
    'lk-grade-8/english/plans-and-invitations/lk8-courtyard-press',
    768,
  ],
  ['robot-games', 'lk-grade-8/english/passive-voice/lk8-robot-games', 1024],
  [
    'floating-gallery',
    'lk-grade-8/science/properties-of-matter/lk8-floating-gallery',
    1280,
  ],
  ['moon-dial', 'lk-grade-8/science/moon-phases/lk8-moon-dial', 1440],
  ['bitwing-cinema', 'lk-grade-9/maths/binary-numbers/lk9-bitwing-cinema', 320],
  [
    'rainwhale-atlas',
    'lk-grade-9/maths/loci-and-constructions/lk9-rainwhale-atlas',
    390,
  ],
  ['walking-grove', 'lk-grade-9/maths/sets/lk9-walking-grove', 768],
  [
    'paper-rainmakers',
    'lk-grade-9/english/adverbials/lk9-paper-rainmakers',
    1024,
  ],
  [
    'vanishing-carriage',
    'lk-grade-9/english/reported-speech/lk9-vanishing-carriage',
    1280,
  ],
  ['clayback-parade', 'lk-grade-9/science/pressure/lk9-clayback-parade', 390],
  ['glass-reef', 'lk-grade-9/science/reflection/lk9-glass-reef', 768],
  [
    'sugarwing-studio',
    'lk-grade-10/maths/perimeter/lk10-sugarwing-studio',
    320,
  ],
  ['city-in-a-drop', 'lk-grade-10/maths/logarithms/lk10-city-in-a-drop', 390],
  [
    'rain-graffiti-club',
    'lk-grade-10/maths/algebraic-inequalities/lk10-rain-graffiti-club',
    768,
  ],
  ['verb-foundry', 'lk-grade-10/english/affixes/lk10-verb-foundry', 1024],
  [
    'tomorrow-has-two-doors',
    'lk-grade-10/english/conditionals/lk10-tomorrow-has-two-doors',
    1280,
  ],
  [
    'ten-shirt-derby',
    'lk-grade-10/science/structure-of-matter/lk10-ten-shirt-derby',
    390,
  ],
  [
    'brass-menagerie',
    'lk-grade-10/science/turning-effect/lk10-brass-menagerie',
    768,
  ],
  ['echo-shells', 'lk-grade-10/science/inheritance/lk10-echo-shells', 1440],
  ['hollow-sea', 'lk-grade-11/maths/volume-of-solids/lk11-hollow-sea', 390],
  [
    'afterimage-harbour',
    'lk-grade-11/maths/quadratic-graphs/lk11-afterimage-harbour',
    1280,
  ],
  ['foldaway-sky', 'lk-grade-11/maths/matrices/lk11-foldaway-sky', 320],
  [
    'borrowed-minute',
    'lk-grade-11/english/time-idioms/lk11-borrowed-minute',
    768,
  ],
  ['tandem-drift', 'lk-grade-11/english/conjunctions/lk11-tandem-drift', 390],
  [
    'parcel-zero',
    'lk-grade-11/english/modal-deductions/lk11-parcel-zero',
    1024,
  ],
  ['neon-ravine', 'lk-grade-11/science/waves/lk11-neon-ravine', 390],
  [
    'hush-line',
    'lk-grade-11/science/electromagnetic-induction/lk11-hush-line',
    1280,
  ],
  [
    'last-green-roof',
    'lk-grade-11/science/biosphere/lk11-last-green-roof',
    320,
  ],
  ['sideways-city', 'lk-grade-12/maths/vectors/lk12-sideways-city', 320],
  ['coupling-yard', 'lk-grade-12/science/momentum/lk12-coupling-yard', 390],
  [
    'glass-detective',
    'lk-grade-12/science/convex-lenses/lk12-glass-detective',
    768,
  ],
  ['noon-gate', 'lk-grade-12/science/expansion/lk12-noon-gate', 1280],
  [
    'invisible-seats',
    'lk-grade-12/science/molecular-shape/lk12-invisible-seats',
    390,
  ],
  ['enthalpy-hotel', 'lk-grade-12/science/energetics/lk12-enthalpy-hotel', 320],
  [
    'carbon-tailor',
    'lk-grade-12/science/chain-isomers/lk12-carbon-tailor',
    768,
  ],
  [
    'colour-of-ash',
    'lk-grade-12/science/natural-selection/lk12-colour-of-ash',
    1280,
  ],
  [
    'midnight-leaf',
    'lk-grade-12/science/water-potential/lk12-midnight-leaf',
    390,
  ],
  [
    'room-in-words',
    'lk-grade-12/english/descriptive-language/lk12-room-in-words',
    320,
  ],
  ['tens-harbour', 'year-2/maths/place-value/y2-place-value', 320],
  [
    'market-change',
    'year-2/maths/addition-and-subtraction/y2-addition-subtraction-money',
    390,
  ],
  [
    'array-orchard',
    'year-2/maths/multiplication/y2-multiplication-arrays',
    768,
  ],
  ['picnic-sharing', 'year-2/maths/division/y2-division-sharing', 1024],
  ['quilt-quarters', 'year-2/maths/fractions/y2-fractions', 320],
  ['workshop-measures', 'year-2/maths/measure/y2-measuring', 390],
  [
    'turning-tile-yard',
    'year-2/maths/shape-and-position/y2-shapes-and-turns',
    768,
  ],
  ['birdwatch-chart', 'year-2/maths/statistics/y2-pictograms', 1024],
  [
    'rainbow-lunchbox',
    'year-2/science/health-and-growth/y2-balanced-diet',
    320,
  ],
  [
    'healthy-habits',
    'year-2/science/health-and-growth/y2-exercise-hygiene-medicines',
    390,
  ],
  [
    'growing-up-hollow',
    'year-2/science/health-and-growth/y2-offspring-and-growth',
    768,
  ],
  ['texture-trail', 'year-2/science/materials/y2-materials-properties', 1024],
  ['raincoat-workshop', 'year-2/science/materials/y2-choosing-materials', 320],
  ['hedgerow-homes', 'year-2/science/living-things/y2-habitats', 390],
  ['sprout-station', 'year-2/science/living-things/y2-seeds-and-growing', 768],
  ['season-wheel', 'year-2/science/seasons/y2-seasons-and-weather', 1024],
  [
    'meridian-relay',
    'lk-grade-13/maths/straight-lines/lk13-meridian-relay',
    390,
  ],
  ['hundreds-observatory', 'year-3/maths/place-value/y3-place-value', 390],
  [
    'parcel-post-office',
    'year-3/maths/addition-and-subtraction/y3-addition-subtraction',
    320,
  ],
  [
    'honeycomb-works',
    'year-3/maths/multiplication-and-division/y3-multiplication-division',
    768,
  ],
  [
    'expedition-supplies',
    'year-3/maths/four-operations/y3-four-operations',
    1024,
  ],
  ['potion-measures', 'year-3/maths/fractions/y3-fractions', 390],
  ['festival-grounds', 'year-3/maths/measure/y3-measure', 320],
  [
    'angle-architects',
    'year-3/maths/shape-and-position/y3-shape-position',
    768,
  ],
  ['library-data-desk', 'year-3/maths/statistics/y3-statistics', 1024],
  ['clue-lanterns', 'year-4/english/reading-inference/y4-inference', 390],
  ['story-bridge', 'year-4/english/story-structure/y4-story-structure', 320],
  ['word-garden', 'year-4/english/vocabulary/y4-vocabulary', 768],
  ['sentence-forge', 'year-4/english/grammar/y4-grammar', 1024],
  ['punctuation-post', 'year-4/english/punctuation/y4-punctuation', 390],
  [
    'noticeboard-studio',
    'year-4/english/purpose-audience/y4-purpose-audience',
    320,
  ],
  ['simile-studio', 'year-4/english/writers-language/y4-writers-language', 768],
  ['spelling-harbour', 'year-4/english/spelling/y4-spelling', 1024],
];

/** Opens a game's page. Each game lives at /games/<id>; the path is its lesson in the content. */
async function open(page: Page, path: string): Promise<Locator> {
  const id = lessons.find(([, lesson]) => lesson === path)?.[0];
  await page.goto(`/games/${id}`);
  await expect(page.locator('[data-learning-ready]')).toBeVisible();
  const viewer = page.getByRole('region', { name: 'Lesson viewer' });
  await viewer.getByRole('button', { name: 'Play', exact: true }).click();
  await viewer.getByRole('button', { name: 'Start the game' }).click();
  return viewer;
}

test('Tomy stays reachable beside a phone full of answers without covering feedback', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const game = games['lighthouse-letter'];
  const viewer = await open(page, lessons.find(([id]) => id === game.id)![1]);
  await expect(viewer.locator('.ls-game figcaption')).toHaveAttribute(
    'data-tomy-avoid',
    '',
  );
  await expect(
    viewer.locator('.ls-game-control > strong[data-tomy-avoid]'),
  ).toHaveCount(6);
  const level = game.levels[0];
  await arrange(viewer, game, level, level.solution);
  await viewer.getByRole('button', { name: game.testLabel }).click();
  const feedback = viewer.locator('.ls-game [role=status].ls-viewer-stack');
  await feedback.evaluate((node) => {
    window.scrollBy({
      top: node.getBoundingClientRect().bottom - innerHeight + 12,
      behavior: 'instant',
    });
  });
  await expect(feedback).toBeInViewport({ ratio: 1 });
  const avatar = page.locator('.tg-avatar');
  // Tomy moves to a free place, or shrinks into the margin if there is none.
  await expect
    .poll(async () => {
      const tomy = (await avatar.boundingBox())!;
      const covered: string[] = [];
      for (const part of [
        feedback,
        ...(await viewer.locator('.ls-game').getByRole('button').all()),
      ]) {
        const box = await part.boundingBox();
        if (
          box &&
          box.x < tomy.x + tomy.width &&
          box.x + box.width > tomy.x &&
          box.y < tomy.y + tomy.height &&
          box.y + box.height > tomy.y
        )
          covered.push(await part.innerText());
      }
      return covered;
    })
    .toEqual([]);
  expect((await avatar.boundingBox())!.width).toBeGreaterThanOrEqual(24);
  await avatar.click();
  await expect(page.locator('.tg-bubble')).toBeInViewport();
  await page.keyboard.press('Escape');
  await viewer.getByRole('button', { name: 'Next level' }).click();
  await expect(
    viewer.getByRole('heading', { name: game.levels[1].name }),
  ).toBeVisible();
});

for (const [id, path, width] of lessons) {
  const game = games[id];
  test(`${game.title} can be played to the end, with a bonus, at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    // Focusing each level heading starts a smooth scroll. Keep the controls
    // still while Playwright moves from the heading to the answers below it.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 960 });
    const viewer = await open(page, path);
    const accessible = async () => {
      const scan = await new AxeBuilder({ page })
        .include('.ls-game')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(scan.violations).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    };
    const boatRays: number[] = [];
    for (const [index, level] of game.levels.entries()) {
      const heading = viewer.getByRole('heading', { name: level.name });
      await expect(heading).toBeVisible();
      if (index > 0) await expect(heading).toBeFocused();
      await arrange(viewer, game, level, level.solution);
      if (id === 'beam-keeper') {
        const ray = viewer.locator('[data-beam="ray"]');
        if (level.mode === 'read') {
          boatRays.push(
            await ray.evaluate((el) => (el as SVGLineElement).getTotalLength()),
          );
        }
        if (level.id === 'bk-draw-2') {
          await expect(
            viewer.getByRole('slider', { name: 'Turn the beam' }),
          ).toHaveAttribute('aria-valuetext', '75°');
          const degrees = await ray.evaluate((el) => {
            const { x1, y1, x2, y2 } = el as SVGLineElement;
            return (
              (Math.atan2(
                y1.baseVal.value - y2.baseVal.value,
                x1.baseVal.value - x2.baseVal.value,
              ) *
                180) /
              Math.PI
            );
          });
          expect(degrees).toBeCloseTo(75, 3);
        }
      }
      await viewer.getByRole('button', { name: game.testLabel }).click();
      await expect(
        viewer
          .getByRole('status')
          .getByText(successLine(game, level, level.solution), { exact: true }),
      ).toBeVisible();
      if (index === 0 || index === 4) await accessible();
      await viewer
        .getByRole('button', { name: /^(Next level|Finish the mission)$/ })
        .click();
    }
    if (id === 'beam-keeper') {
      expect(boatRays).toHaveLength(3);
      expect(boatRays[2]).toBeCloseTo(2 * boatRays[0], 3);
    }
    await expect(
      viewer.getByRole('heading', { name: 'Mission complete!' }),
    ).toBeFocused();
    await expect(
      viewer
        .getByRole('group', { name: 'Badges earned' })
        .getByText(game.badges.secure, { exact: true }),
    ).toBeVisible();
    await accessible();

    if (game.design && game.compareEndings) {
      const finale = game.levels.at(-1)!;
      const compare = game.compareEndings;
      const first = finale.solution;
      const other = everySetup(game, finale).find(
        (s) => game.evaluate(finale, s).ok && compare.isDifferent(first, s),
      );
      if (!other) throw Error('Missing alternative for ' + id);
      const press = (name: string) =>
        viewer.getByRole('button', { name, exact: true }).click();
      const save = () =>
        page.evaluate((key) => {
          const record = JSON.parse(
            sessionStorage.getItem('practice.recovery.v3') ?? 'null',
          );
          return record?.entries.find(([k]: [string]) => k === key)?.[1];
        }, 'studytomy.games.v1.' + id);
      const before = await save();
      expect(JSON.parse(before)).toMatchObject({
        bestXp: 240,
        finishes: 1,
        revise: [],
      });
      await press(compare.buttonLabel);
      await expect(
        viewer.getByText('Your first ending', { exact: true }),
      ).toBeVisible();
      await press('Skip prediction');
      await arrange(
        viewer,
        game,
        finale,
        other,
        compare.initialSetup?.(first, finale) ?? finale.start,
        compare.lockedKeys,
      );
      await press(game.testLabel);
      await expect(
        viewer.getByText('Second valid ending found', { exact: true }),
      ).toBeVisible();
      await expect(
        viewer.getByText(compare.reflection, { exact: true }),
      ).toBeVisible();
      await accessible();
      await press('Back to recap');
      await press('Design your own');
      await press('Preview');
      await expect(
        viewer.getByText('Look at the result', { exact: true }),
      ).toBeVisible();
      await arrange(viewer, game, game.design, game.design.solution);
      await press('Preview');
      await expect(
        viewer.getByText('Design accepted', { exact: true }),
      ).toBeVisible();
      await press('Change one thing');
      await expect(
        viewer.getByText('Last accepted design', { exact: true }),
      ).toBeVisible();
      await accessible();
      await press('Back to recap');
      await expect(viewer.getByText('You earned 240 XP')).toBeVisible();
      expect(await save()).toEqual(before);
    }
    await viewer.getByRole('button', { name: 'Try the bonus mission' }).click();
    await arrange(viewer, game, game.bonus, game.bonus.solution);
    await viewer.getByRole('button', { name: game.testLabel }).click();
    await expect(
      viewer
        .getByRole('status')
        .getByText(successLine(game, game.bonus, game.bonus.solution), {
          exact: true,
        }),
    ).toBeVisible();
    await viewer.getByRole('button', { name: 'Finish the mission' }).click();
    await page.reload();
    await expect(
      viewer.getByText('Your personal best is 270 XP.'),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('mistakes get specific feedback, extra support and one review level', async ({
  page,
}) => {
  const game = games['plank-bridge'];
  const viewer = await open(page, lessons[0][1]);
  const test = viewer.getByRole('button', { name: game.testLabel });
  for (const level of game.levels.slice(0, 2)) {
    await arrange(viewer, game, level, level.solution);
    await test.click();
    await viewer.getByRole('button', { name: 'Next level' }).click();
  }
  const level = game.levels[2];
  await test.click();
  await expect(
    viewer.getByText(game.misconceptions['wrong-cut']),
  ).toBeVisible();
  await test.click();
  await expect(viewer.getByText('Same setup')).toBeVisible();
  await expect(viewer.getByText(level.support)).toHaveCount(0);
  await arrange(viewer, game, level, { cut: 6, take: 6 });
  await test.click();
  await expect(viewer.getByText(game.misconceptions['too-long'])).toBeVisible();
  await expect(viewer.getByText(level.support)).toBeVisible();
  await viewer.getByRole('button', { name: 'Hint' }).click();
  await expect(viewer.getByText(level.hints[0])).toBeVisible();
  // The keyboard works without the slider being dragged.
  await viewer.getByRole('button', { name: 'Pieces to lay: less' }).focus();
  await page.keyboard.press('Enter');
  await test.click();
  await expect(
    viewer.getByText(
      game.successLine?.(level, level.solution) ?? level.success,
    ),
  ).toBeVisible();
  await expect(viewer.getByLabel('Progress map')).toContainText(
    levelById(game, 'pb-compare-review').name,
  );
});

test('Tomy leaves phone feedback clear and gives praise on request', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  const viewer = await open(page, lessons[2][1]);
  await expect(page.locator('.tg-avatar')).toBeVisible();
  await expect(page.locator('.tg-bubble')).toBeHidden();
  await viewer.getByRole('slider', { name: 'Turn the beam' }).fill('40');
  await viewer.getByRole('button', { name: 'Shine the light' }).click();
  await expect(viewer.getByText('It works!', { exact: true })).toBeVisible();
  const avatar = page.getByRole('button', {
    name: 'Tomy, your helper: ask for help',
  });
  const bubble = page.locator('.tg-bubble');
  await expect(page.locator('.tg-dock')).toHaveAttribute(
    'data-expression',
    'celebrating',
  );
  await expect(bubble).toBeHidden();
  await avatar.click();
  await expect(bubble).toHaveAttribute('data-kind', 'praise');
  await expect(bubble).toBeVisible();
  await avatar.click();
  await viewer.getByRole('button', { name: 'Next level' }).click();
  await expect(
    viewer.getByRole('heading', { name: 'The first boat' }),
  ).toBeFocused();
});

test('the lighthouse beam can be dragged', async ({ page }) => {
  const viewer = await open(page, lessons[2][1]);
  const scene = viewer.locator('.ls-game-scene');
  await scene.scrollIntoViewIfNeeded();
  const box = await scene.boundingBox();
  if (!box) throw new Error('The scene is not visible');
  const at = (degrees: number) => {
    const a = (degrees * Math.PI) / 180;
    return [
      box.x + ((240 + 150 * Math.cos(a)) / 480) * box.width,
      box.y + ((232 - 150 * Math.sin(a)) / 260) * box.height,
    ] as const;
  };
  await page.mouse.move(...at(10));
  await page.mouse.down();
  await page.mouse.move(...at(40), { steps: 5 });
  await page.mouse.up();
  await expect(
    viewer.getByRole('slider', { name: 'Turn the beam' }),
  ).toHaveValue('40');
});

test('the picture can be made bigger on a phone, and still be dragged', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const viewer = await open(page, lessons[2][1]);
  const scene = viewer.locator('svg.ls-game-scene');
  const whole = await scene.boundingBox();
  await viewer.getByRole('button', { name: 'Bigger picture' }).click();
  const frame = viewer.getByRole('region', { name: /^Bigger picture/ });
  await expect(frame).toBeVisible();
  const big = await scene.boundingBox();
  if (!whole || !big) throw new Error('The scene is not visible');
  expect(big.width).toBeGreaterThanOrEqual(whole.width * 1.9);
  // The page itself must not scroll sideways, only the picture.
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  // Both edges of the picture can be reached.
  const edges = await frame.evaluate((box) => {
    const picture = box.querySelector('svg')!;
    const at = (left: number) => {
      box.scrollLeft = left;
      const outer = box.getBoundingClientRect();
      const inner = picture.getBoundingClientRect();
      return [inner.left - outer.left, inner.right - outer.right];
    };
    const end = at(box.scrollWidth)[1];
    return [at(0)[0], end];
  });
  for (const gap of edges) expect(Math.abs(gap)).toBeLessThan(2);
  await viewer.getByRole('button', { name: 'Move the picture right' }).click();
  await expect
    .poll(() => frame.evaluate((box) => box.scrollLeft))
    .toBeGreaterThan(100);

  await scene.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const box = await scene.boundingBox();
  if (!box) throw new Error('The scene is not visible');
  const at = (degrees: number) => {
    const a = (degrees * Math.PI) / 180;
    return [
      box.x + ((240 + 60 * Math.cos(a)) / 480) * box.width,
      box.y + ((232 - 60 * Math.sin(a)) / 260) * box.height,
    ] as const;
  };
  await page.mouse.move(...at(10));
  await page.mouse.down();
  await page.mouse.move(...at(40), { steps: 5 });
  await page.mouse.up();
  await expect(
    viewer.getByRole('slider', { name: 'Turn the beam' }),
  ).toHaveValue('40');

  await viewer.getByRole('button', { name: 'Whole picture' }).click();
  await expect(frame).toHaveCount(0);
  expect((await scene.boundingBox())?.width).toBeCloseTo(whole.width, 0);
});

test('a game with a 3D model can switch views and falls back to the flat picture', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const viewer = await open(
    page,
    'year-5/science/mixing-separating/y5-mixture-mission',
  );
  const picture = viewer.getByRole('group', { name: 'Picture' });
  // Browsers without WebGL 2 only ever see the flat picture.
  if ((await picture.count()) === 0) {
    await expect(viewer.locator('svg.ls-game-scene')).toBeVisible();
    return;
  }
  await picture.getByRole('button', { name: '3D model' }).click();
  const model = viewer.getByRole('img', { name: /turn the 3D model/ });
  const fallback = viewer.getByText('Showing the flat picture instead.');
  // The view downloads on demand and draws in software on a CI machine.
  await expect(model.or(fallback)).toBeVisible({ timeout: 20_000 });
  await picture.getByRole('button', { name: 'Flat picture' }).click();
  await expect(viewer.locator('svg.ls-game-scene')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a 3D view that cannot download shows the flat picture, and can be tried again', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let blocked = 0;
  await page.route(/stage-3d/, (route) => {
    blocked += 1;
    return route.abort();
  });
  const viewer = await open(
    page,
    'year-5/science/mixing-separating/y5-mixture-mission',
  );
  const picture = viewer.getByRole('group', { name: 'Picture' });
  test.skip((await picture.count()) === 0, 'This browser has no WebGL 2');
  await picture.getByRole('button', { name: '3D model' }).click();
  await expect(
    viewer.getByText(
      'The 3D view could not open. Showing the flat picture instead.',
    ),
  ).toBeVisible();
  expect(blocked).toBeGreaterThan(0);
  await expect(viewer.locator('svg.ls-game-scene')).toBeVisible();
  await expect(
    viewer.getByRole('button', { name: games['mixture-mission'].testLabel }),
  ).toBeEnabled();
  expect(errors).toEqual([]);
});

/** Short and long titles, tall pictures, story openings and many controls. */
const layoutGames: GameId[] = [
  'mixture-mission',
  'array-orchard',
  'sideways-city',
  'meridian-relay',
  'lighthouse-letter',
];
for (const [width, height] of [
  [320, 640],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1440, 900],
])
  test(`the start, test and hint buttons stay in reach at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const id of layoutGames) {
      const game = games[id];
      await page.goto(`/games/${id}`);
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      await page.getByRole('link', { name: 'Play now' }).click();
      const viewer = page.getByRole('region', { name: 'Lesson viewer' });
      const start = viewer.getByRole('button', { name: 'Start the game' });
      await expect(start).toBeInViewport({ ratio: 1 });
      await start.click();

      // The level opens with its title, and the main buttons are on screen.
      await expect(
        viewer.getByRole('heading', { name: game.levels[0].name }),
      ).toBeInViewport({ ratio: 1 });
      const test = viewer.getByRole('button', { name: game.testLabel });
      const hint = viewer.getByRole('button', { name: 'Hint', exact: true });
      const controls = viewer.locator('.ls-game-control');
      // Buttons can be pushed below a short screen only until the first scroll.
      await controls.last().scrollIntoViewIfNeeded();
      await expect(test).toBeInViewport({ ratio: 1 });
      await expect(hint).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.tg-bubble')).toBeHidden();

      // The picture stays in view with the controls.
      const scene = viewer.locator('.ls-game-scene');
      await expect(scene).toBeInViewport({ ratio: 0.9 });

      await test.click();
      const reply = viewer.locator('.ls-game [role=status].ls-viewer-stack');
      await expect(reply).toBeInViewport({ ratio: 0.9 });
      // Tomy settles after the page stops moving. He never covers a button or
      // the progress words under the game.
      const avatar = page.locator('.tg-avatar');
      await expect
        .poll(async () => {
          const tomy = (await avatar.boundingBox())!;
          const boxes = await Promise.all(
            [
              test,
              hint,
              viewer.getByText('In progress', { exact: true }),
              viewer.getByText('Required practice checks', { exact: true }),
            ].map((item) => item.boundingBox()),
          );
          return boxes.some(
            (box) =>
              box!.x < tomy.x + tomy.width &&
              box!.x + box!.width > tomy.x &&
              box!.y < tomy.y + tomy.height &&
              box!.y + box!.height > tomy.y,
          );
        })
        .toBe(false);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  });

test('the other ending is a practice copy that leaves the results alone', async ({
  page,
}) => {
  const game = games['bitwing-cinema'];
  const ending = game.ending;
  if (!ending) throw new Error('Bitwing Cinema offers a second ending');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const viewer = await open(
    page,
    'lk-grade-9/maths/binary-numbers/lk9-bitwing-cinema',
  );
  for (const level of game.levels) {
    await arrange(viewer, game, level, level.solution);
    await viewer.getByRole('button', { name: game.testLabel }).click();
    await viewer
      .getByRole('button', { name: /^(Next level|Finish the mission)$/ })
      .click();
  }
  const finale = game.levels[game.levels.length - 1];
  await expect(viewer.getByText('You earned 240 XP')).toBeVisible();
  await expect(
    viewer.getByText(successLine(game, finale, finale.solution)),
  ).toBeVisible();
  await viewer.getByRole('button', { name: ending.label }).click();
  await expect(viewer.getByText(ending.invite)).toBeVisible();
  await viewer.getByRole('button', { name: 'Show me' }).click();
  await expect(viewer.getByText('Practice copy · not scored')).toBeVisible();
  await viewer.getByRole('button', { name: game.testLabel }).click();
  await expect(viewer.getByText('Good test. Let’s look closer.')).toBeVisible();
  await viewer.getByRole('button', { name: 'Back to results' }).first().click();
  await expect(viewer.getByText('You earned 240 XP')).toBeVisible();
});

test('Compare endings explores the other L8 reveal without changing XP or badges', async ({
  page,
}) => {
  const game = games['sugarwing-studio'];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 960 });
  const viewer = await open(
    page,
    'lk-grade-10/maths/perimeter/lk10-sugarwing-studio',
  );
  for (const level of game.levels) {
    await arrange(viewer, game, level, level.solution);
    await viewer.getByRole('button', { name: game.testLabel }).click();
    await expect(
      viewer
        .getByRole('status')
        .getByText(successLine(game, level, level.solution), { exact: true }),
    ).toBeVisible();
    await viewer
      .getByRole('button', { name: /^(Next level|Finish the mission)$/ })
      .click();
  }
  await expect(viewer.getByText('You earned 240 XP')).toBeVisible();
  await viewer.getByRole('button', { name: 'Slide the wings again' }).click();
  await expect(viewer.getByText('Unscored exploration')).toBeVisible();
  // Flip from flush to offset kept curved=8, straight=0; test reveals offset mismatch feedback
  await viewer.getByRole('button', { name: game.testLabel }).click();
  await expect(
    viewer.getByText(game.misconceptions['straight-short']),
  ).toBeVisible();
  // Solve offset ending (4 batons)
  await viewer
    .getByRole('slider', { name: 'Straight batons (7 cm each)' })
    .fill('4');
  await viewer.getByRole('button', { name: game.testLabel }).click();
  await expect(viewer.getByText('Second valid ending found')).toBeVisible();
  await expect(viewer.getByText('Your first ending')).toBeVisible();
  await expect(viewer.getByText('Another valid ending')).toBeVisible();
  await expect(viewer.getByText(game.compareEndings!.reflection)).toBeVisible();
  await viewer.getByRole('button', { name: 'Back to summary' }).click();
  await expect(viewer.getByText('You earned 240 XP')).toBeVisible();
  await expect(viewer.getByText('Your personal best is 240 XP.')).toBeVisible();
});
