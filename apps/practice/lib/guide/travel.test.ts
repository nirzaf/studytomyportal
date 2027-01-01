import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { poseAt, restingPose } from '../../packages/tomy/pose';
import {
  FADE_MS,
  planTravel,
  travelFrame,
  travelKeyframes,
  travelPose,
  type TravelPlan,
} from '../../packages/tomy/travel';

function plan(dx: number, dy: number, options = {}): TravelPlan {
  const result = planTravel(dx, dy, options);
  if (!result) throw new Error('Expected a journey');
  return result;
}

test('tiny moves are not animated', () => {
  assert.equal(planTravel(1, 1), null);
  assert.equal(planTravel(Number.NaN, 4), null);
});

test('the kind of journey and its length follow the distance', () => {
  assert.equal(plan(-24, 0).kind, 'scoot');
  assert.equal(plan(0, 100).kind, 'hop');
  assert.equal(plan(400, 0).kind, 'run');
  let last = 0;
  for (const distance of [20, 60, 140, 200, 400, 800]) {
    const { duration } = plan(distance, 0);
    assert.ok(duration > last, `${distance}px should take longer`);
    last = duration;
  }
  assert.ok(plan(900, 300).duration <= 1700, 'even long trips stay snappy');
  assert.ok(plan(500, 0).flip, 'long leaps get a forward roll');
  assert.ok(!plan(200, 0).flip);
});

test('Tomy faces the way he travels and keeps his facing on vertical trips', () => {
  // dx is where he starts relative to the destination.
  assert.equal(plan(300, 0).dir, -1);
  assert.equal(plan(-300, 0).dir, 1);
  assert.equal(plan(4, 300, { dir: -1 }).dir, -1);
  assert.equal(plan(4, 300, { dir: 1 }).dir, 1);
});

test('every journey starts at the old spot, never jumps and lands at rest', () => {
  for (const [dx, dy] of [
    [24, 0],
    [0, -120],
    [-260, 180],
    [600, -40],
  ]) {
    const trip = plan(dx, dy);
    const first = travelFrame(trip, 0);
    assert.ok(Math.abs(first.x - dx) < 1e-9 && Math.abs(first.y - dy) < 1e-9);
    const last = travelFrame(trip, trip.duration);
    assert.deepEqual(last, { x: 0, y: 0, lift: 0, sx: 1, sy: 1, rot: 0 });
    let previous = first;
    let highest = 0;
    for (let t = 8; t <= trip.duration; t += 8) {
      const frame = travelFrame(trip, t);
      // About one frame at 120 Hz: the path is visible, not a teleport.
      const moved = Math.hypot(frame.x - previous.x, frame.y - previous.y);
      assert.ok(moved < 0.09 * trip.distance + 6, `jump of ${moved}px`);
      assert.ok(frame.sy > 0.7 && frame.sy < 1.2, 'squash stays cartoony');
      highest = Math.max(highest, frame.lift);
      previous = frame;
    }
    assert.ok(highest >= 5, 'he leaves the ground');
  }
});

test('a crouch comes before take-off and a squash comes on landing', () => {
  const trip = plan(0, 300);
  const crouch = trip.phases.find((p) => p.kind === 'crouch')!;
  const land = trip.phases.find((p) => p.kind === 'land')!;
  assert.ok(travelFrame(trip, crouch.end - 1).sy < 0.85);
  assert.ok(travelFrame(trip, land.start + 1).sy < 0.8);
  assert.equal(travelFrame(trip, crouch.end - 1).lift, 0);
  // A journey caught mid-air keeps going without a new crouch.
  assert.ok(
    !plan(0, 300, { airborne: true }).phases.some((p) => p.kind === 'crouch'),
  );
});

test('reduced motion fades out and back in without any path between', () => {
  const trip = plan(300, -200, { reduced: true });
  assert.equal(trip.kind, 'fade');
  assert.equal(trip.duration, FADE_MS);
  const { dock, body, shadow } = travelKeyframes(trip);
  assert.equal(body.length + shadow.length, 0);
  const places = new Set(dock.map((k) => k.translate));
  assert.equal(places.size, 2);
  assert.ok(dock.some((k) => k.opacity === 0));
  assert.equal(dock.at(-1)?.opacity, 1);
});

test('keyframes end at rest and can take over from a body caught mid-hop', () => {
  const trip = plan(-400, 120);
  const caught = { lift: 30, sx: 0.9, sy: 1.1, rot: 12 };
  const { dock, body, shadow } = travelKeyframes(trip, caught);
  assert.equal(dock.length, body.length);
  assert.equal(shadow.length, body.length);
  assert.equal(body[0].translate, '0px -30.00px');
  assert.equal(body[0].rotate, '12deg');
  assert.deepEqual(body.at(-1), {
    offset: 1,
    translate: '0px 0px',
    scale: '1 1',
    rotate: `${trip.flip ? 360 * trip.dir : 0}deg`,
  });
  assert.equal(dock.at(-1)?.translate, '0px 0px');
});

test('the body hands back to the mood pose at both ends of the journey', () => {
  const base = poseAt('idle', 3);
  for (const trip of [plan(0, 90), plan(500, 0), plan(20, 0)]) {
    assert.deepEqual(travelPose(base, trip, -1), base);
    assert.deepEqual(travelPose(base, trip, trip.duration), base);
    const near = travelPose(base, trip, trip.duration - 1);
    for (const key of Object.keys(base) as (keyof typeof base)[])
      assert.ok(Math.abs(near[key] - base[key]) < 0.05, key);
  }
  const run = plan(600, 0);
  const strides = run.phases.find((p) => p.kind === 'run')!;
  const feet = new Set<number>();
  for (let t = strides.start; t < strides.end; t += 20) {
    const pose = travelPose(base, run, t);
    feet.add(Math.sign(Math.round(pose.footL * 10)));
  }
  assert.ok(feet.has(1) && feet.has(-1), 'the feet take turns while running');
  assert.equal(restingPose.footL, 0);
  assert.equal(restingPose.footR, 0);
});
