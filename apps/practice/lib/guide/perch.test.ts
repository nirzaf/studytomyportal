import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { bodyBox, findPerch, type Box } from '@/packages/tomy/perch';

const view = { width: 1440, height: 900 };
const size = 130;
const bubbles = [
  { width: 264, height: 110 },
  { width: 184, height: 150 },
];
const overlaps = (a: Box, b: Box) =>
  a.left < b.left + b.width &&
  a.left + a.width > b.left &&
  a.top < b.top + b.height &&
  a.top + a.height > b.top;

test('Tomy stands level with a lone target and his bubble stays on screen', () => {
  const target = { left: 600, top: 400, width: 240, height: 60 };
  const perch = findPerch({ target, size, bubbles, obstacles: [], view });
  assert.ok(perch);
  const body = bodyBox(perch.left, perch.top, size);
  assert.ok(!overlaps(body, target));
  assert.ok(
    body.top < target.top + target.height &&
      body.top + body.height > target.top,
  );
  // He faces what he points at.
  assert.equal(perch.dir, perch.left + size / 2 > 720 ? -1 : 1);
  const bubble = {
    left: perch.left + perch.bubble.left,
    top: perch.top + perch.bubble.top,
    width: perch.bubble.width,
    height: perch.bubble.height,
  };
  assert.ok(!overlaps(bubble, target) && !overlaps(bubble, body));
  assert.ok(bubble.left >= 8 && bubble.top >= 8);
  assert.ok(bubble.left + bubble.width <= view.width - 8);
  assert.ok(bubble.top + bubble.height <= view.height - 8);
});

test('neither Tomy nor his bubble covers a control or a line of text', () => {
  const target = { left: 600, top: 400, width: 240, height: 60 };
  const obstacles: Box[] = [
    { left: 300, top: 380, width: 290, height: 120 },
    { left: 850, top: 300, width: 400, height: 40 },
    { left: 600, top: 300, width: 240, height: 90 },
  ];
  const perch = findPerch({ target, size, bubbles, obstacles, view });
  assert.ok(perch);
  const body = bodyBox(perch.left, perch.top, size);
  const bubble = {
    left: perch.left + perch.bubble.left,
    top: perch.top + perch.bubble.top,
    width: perch.bubble.width,
    height: perch.bubble.height,
  };
  for (const box of obstacles) {
    assert.ok(!overlaps(body, box));
    assert.ok(!overlaps(bubble, box));
  }
});

test('no perch when the target is boxed in, so he does an antic instead', () => {
  const target = { left: 600, top: 400, width: 240, height: 60 };
  const wall: Box = { left: 0, top: 0, width: 1440, height: 900 };
  assert.equal(
    findPerch({
      target,
      size,
      bubbles,
      obstacles: [
        { ...wall, height: 395 },
        { ...wall, top: 465, height: 435 },
      ],
      view,
    }),
    null,
  );
});

test('his bubble may cover the corner of a big picture but not most of a small one', () => {
  const target = { left: 900, top: 500, width: 160, height: 56 };
  const small = { left: 700, top: 300, width: 600, height: 400 };
  const perch = findPerch({
    target,
    size,
    bubbles,
    obstacles: [],
    soft: [small],
    view,
  });
  assert.ok(perch);
  const bubble = {
    left: perch.left + perch.bubble.left,
    top: perch.top + perch.bubble.top,
    width: perch.bubble.width,
    height: perch.bubble.height,
  };
  const w =
    Math.min(bubble.left + bubble.width, small.left + small.width) -
    Math.max(bubble.left, small.left);
  const h =
    Math.min(bubble.top + bubble.height, small.top + small.height) -
    Math.max(bubble.top, small.top);
  assert.ok(
    Math.max(0, w) * Math.max(0, h) <= small.width * small.height * 0.1,
  );
});
