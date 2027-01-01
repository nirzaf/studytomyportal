import { describe, expect, it } from 'vitest';
import { ASSISTANT_GUIDE, LAB_GUIDES, PAGE_GUIDES, PLAYGROUND_GUIDES } from '@/content/guide/steps';
import { alreadyThere, comfortablySeen, handleAt, overlap, placeRemote, reached, stepToResume, whoseTurn, type GuideStep } from '@/lib/guide/guide';

const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });

describe('sliders', () => {
  const volts = { min: 0, max: 12 };

  it('count once they reach the mark or go past it, from either side', () => {
    expect(reached(6, 10, 9, volts)).toBe(false);
    expect(reached(6, 10, 10, volts)).toBe(true);
    expect(reached(6, 10, 12, volts)).toBe(true);
    expect(reached(6, 2, 3, volts)).toBe(false);
    expect(reached(6, 2, 0, volts)).toBe(true);
  });

  it('forgive a near miss, but not a whole step', () => {
    expect(reached(1, 0, 0.04, { min: 0, max: 1 })).toBe(true);
    expect(reached(1, 0, 0.1, { min: 0, max: 1 })).toBe(false);
    expect(alreadyThere(11.6, 12, volts)).toBe(true);
    expect(alreadyThere(11, 12, volts)).toBe(false);
  });

  it('keep the handle inside the track', () => {
    const track = box(100, 50, 224, 24);
    expect(handleAt(track, 0, volts)).toEqual({ x: 112, y: 62 });
    expect(handleAt(track, 6, volts)).toEqual({ x: 212, y: 62 });
    expect(handleAt(track, 99, volts)).toEqual({ x: 312, y: 62 });
  });
});

describe('what can be seen', () => {
  const screen = box(0, 80, 1000, 600);
  const seen = (thing: ReturnType<typeof box>) => comfortablySeen(thing, overlap(thing, screen), screen);

  it('wants nearly all of a small control, but only most of a big picture', () => {
    expect(seen(box(10, 200, 200, 44))).toBe(true);
    expect(seen(box(10, 60, 200, 44))).toBe(false);
    expect(seen(box(10, 0, 900, 400))).toBe(true);
    expect(seen(box(10, 700, 200, 44))).toBe(false);
  });

  it('copes with something taller than the window', () => expect(seen(box(0, -200, 900, 2000))).toBe(true));
});

describe('the remote', () => {
  const size = { width: 200, height: 50 };
  const room = box(0, 0, 1000, 700);
  const thing = box(400, 300, 200, 50);

  it('sits above when nothing is in the way', () => expect(placeRemote(thing, size, room)).toMatchObject({ x: 400, y: 238 }));

  it('goes where it hides least', () => {
    const at = placeRemote(thing, size, room, [{ box: box(0, 200, 1000, 95), weight: 1 }]);
    expect(at.y).toBeGreaterThanOrEqual(300);
  });

  it('stays inside what is on screen', () => {
    for (const corner of [box(0, 0, 60, 40), box(940, 0, 60, 40), box(0, 660, 60, 40), box(940, 660, 60, 40)]) {
      const { x, y } = placeRemote(corner, size, room, [{ box: corner, weight: 12 }]);
      expect(overlap(box(x, y, 200, 50), room)).toEqual(box(x, y, 200, 50));
      expect(overlap(box(x, y, 200, 50), corner)).toMatchObject({ width: expect.any(Number) });
      const covered = overlap(box(x, y, 200, 50), corner);
      expect(covered.width * covered.height).toBe(0);
    }
  });

  it('never sacrifices a native disclosure to decorative text or sticky placement', () => {
    const first = placeRemote(thing, size, room);
    const disclosure = box(first.x, first.y, 200, 28);
    const decorative = box(0, thing.y + thing.height, room.width, 90);
    const at = placeRemote(thing, size, room, [
      { box: disclosure, weight: 1.5, interactive: true },
      { box: decorative, weight: 20 },
    ], first.spot);
    const covered = overlap(box(at.x, at.y, size.width, size.height), disclosure);
    expect(covered.width * covered.height).toBe(0);
  });

  it('keeps its spot unless another is clearly better', () => {
    const slight = [{ box: box(400, 238, 200, 8), weight: 1 }];
    const first = placeRemote(thing, size, room);
    expect(placeRemote(thing, size, room, slight, first.spot).spot).toBe(first.spot);
    expect(placeRemote(thing, size, room, [{ box: box(400, 238, 200, 50), weight: 1 }], first.spot).spot).not.toBe(first.spot);
  });
});

describe('picking up again', () => {
  const steps = (['a', 'b', 'c', 'd'] as const).map((at): GuideStep => ({ at, gesture: at === 'c' ? 'watch' : 'tap', say: at }));
  const resume = (from: number, ...there: string[]) => stepToResume(steps, from, (step) => there.includes(step.at));

  it('goes back to the nearest earlier step that is there', () => expect(resume(3, 'a', 'b', 'd')).toBe(1));
  it('goes forward when nothing earlier is there', () => expect(resume(1, 'd')).toBe(3));
  it('never lands on something to watch', () => expect(resume(3, 'c')).toBeNull());
});

describe('whose turn it is', () => {
  const at = (places: Record<string, [number, number]>, now: string | null, followed = false) =>
    whoseTurn(new Map(Object.entries(places).map(([id, [top, bottom]]) => [id, { top, bottom }])), now, 1000, followed);

  it('waits until a demo is well into the window', () => {
    expect(at({ a: [800, 1500] }, null)).toBeNull();
    expect(at({ a: [600, 1500] }, null)).toBe('a');
  });
  it('lets a guide finish before the next demo takes over', () => {
    expect(at({ a: [-300, 500], b: [600, 1500] }, 'a')).toBe('a');
    expect(at({ a: [-800, 100], b: [300, 1500] }, 'a')).toBe('b');
  });
  it('holds on longer to a guide that someone is following', () => {
    expect(at({ a: [900, 1500] }, 'a')).toBeNull();
    expect(at({ a: [900, 1500] }, 'a', true)).toBe('a');
    expect(at({ a: [-800, 100], b: [300, 1500] }, 'a', true)).toBe('a');
    expect(at({ a: [-1500, -10], b: [300, 1500] }, 'a', true)).toBe('b');
  });
});

describe('every guide', () => {
  const guides: [string, readonly GuideStep[]][] = Object.entries({ ...LAB_GUIDES, ...PLAYGROUND_GUIDES, ...PAGE_GUIDES, window: ASSISTANT_GUIDE });

  it.each(guides)('%s has what each gesture needs', (_, steps) => {
    expect(steps.length).toBeGreaterThan(1);
    for (const step of steps) {
      expect(step.say.trim()).not.toBe('');
      if (step.gesture === 'slide') expect([typeof step.to, typeof step.shows]).toEqual(['number', 'string']);
      if (step.gesture === 'drag') expect(step.path ?? step.onto).toBeDefined();
      if (step.gesture === 'type') expect(step.types).toBeTruthy();
    }
  });
});
