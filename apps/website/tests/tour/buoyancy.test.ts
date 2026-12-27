import { describe, expect, it } from 'vitest';
import { MATERIALS, type MaterialId } from '@/content/tour/materials';
import { MAX_SALT, Surface, floatingDepth, forcesOn, keepApart, moveBody, outcome, saltWaterDensity, shareUnder, type Body, type Tank } from '@/lib/tour/buoyancy';

const material = (id: MaterialId) => MATERIALS.find((item) => item.id === id)!;
const tankOf = (salt: number): Tank => ({ width: 90, depth: 26, liquid: saltWaterDensity(salt) });
const dropped = (id: MaterialId, y = -8): Body => ({ material: material(id), x: 40, y, vx: 0, vy: 0, held: false });

/** Drops something and waits for it to come to rest. */
function settle(body: Body, tank: Tank, seconds = 25, dt = 1 / 120) {
  for (let t = 0; t < seconds; t += dt) moveBody(body, tank, dt);
  return body;
}

describe('salt water', () => {
  it('passes through the published densities and rises all the way', () => {
    expect(saltWaterDensity(0)).toBeCloseTo(0.9982, 6);
    expect(saltWaterDensity(5)).toBeCloseTo(1.034, 6);
    expect(saltWaterDensity(10)).toBeCloseTo(1.0707, 6);
    expect(saltWaterDensity(20)).toBeCloseTo(1.1478, 6);
    for (let p = 0; p < MAX_SALT; p += 1) expect(saltWaterDensity(p + 1)).toBeGreaterThan(saltWaterDensity(p));
    expect(saltWaterDensity(-5)).toBe(saltWaterDensity(0));
    expect(saltWaterDensity(90)).toBe(saltWaterDensity(MAX_SALT));
  });
});

describe('floating and sinking', () => {
  it('settles where Archimedes says, whatever height it is dropped from', () => {
    for (const id of ['cork', 'teak', 'ice'] as const) {
      for (const height of [-14, -6, 12]) {
        const tank = tankOf(0);
        const body = settle(dropped(id, height), tank);
        const under = shareUnder(body.y + body.material.height / 2, body.material);
        expect(under).toBeCloseTo(body.material.density / tank.liquid, 2);
        expect(Math.abs(body.vy)).toBeLessThan(0.05);
      }
    }
  });

  it('sinks an egg in fresh water and floats it in salty water', () => {
    const fresh = settle(dropped('egg'), tankOf(0));
    expect(fresh.y).toBeCloseTo(26 - fresh.material.height / 2, 1);
    const salty = settle(dropped('egg'), tankOf(15));
    expect(salty.y).toBeLessThan(4);
    expect(outcome(material('egg'), saltWaterDensity(11)).floats).toBe(false);
    expect(outcome(material('egg'), saltWaterDensity(12)).floats).toBe(true);
  });

  it('leaves granite on the bottom even at the most salt', () => {
    const stone = settle(dropped('granite'), tankOf(MAX_SALT));
    expect(stone.y).toBeCloseTo(26 - stone.material.height / 2, 1);
  });

  it('gives the share under water that the lesson quotes', () => {
    expect(outcome(material('ice'), 1)).toEqual({ floats: true, percentUnder: 92 });
    expect(outcome(material('cork'), 1).percentUnder).toBe(24);
    expect(outcome(material('granite'), 1)).toEqual({ floats: false, percentUnder: 100 });
    for (const item of MATERIALS.filter(({ density }) => density < 1)) {
      expect(shareUnder(floatingDepth(item, 1), item)).toBeCloseTo(item.density, 6);
    }
  });

  it('balances the two forces on anything that floats at rest', () => {
    const { liquid } = tankOf(0);
    const resting = settle(dropped('teak'), tankOf(0));
    const { weight, upthrust } = forcesOn(resting, liquid);
    expect(upthrust).toBeCloseTo(weight, 1);
    const sunk = forcesOn({ ...dropped('granite'), y: 20 }, liquid);
    expect(sunk.upthrust).toBeLessThan(sunk.weight);
    expect(sunk.upthrust / sunk.weight).toBeCloseTo(liquid / 2.7, 6);
  });

  it('stays steady for light objects when frames are slow', () => {
    const body = settle(dropped('cork', -14), tankOf(0), 25, 1 / 60);
    expect(Number.isFinite(body.y)).toBe(true);
    expect(Math.abs(body.vy)).toBeLessThan(0.1);
  });

  it('keeps objects inside the tank and out of each other', () => {
    const tank = tankOf(0);
    const a: Body = { ...dropped('teak'), x: 88, vx: 90 };
    settle(a, tank, 5);
    expect(a.x).toBeLessThanOrEqual(90 - a.material.width / 2);
    const b: Body = { ...dropped('ice'), x: a.x - 2, y: a.y };
    for (let i = 0; i < 40; i += 1) keepApart(a, b);
    expect(Math.hypot((a.x - b.x) / ((a.material.width + b.material.width) * 0.46), (a.y - b.y) / ((a.material.height + b.material.height) * 0.46))).toBeGreaterThan(0.97);
  });
});

describe('the surface', () => {
  it('ripples when pushed, keeps its water, and comes to rest', () => {
    const surface = new Surface(80);
    surface.push(0.5, 0.05, 40);
    for (let i = 0; i < 24; i += 1) surface.step(1 / 120);
    expect(surface.still).toBe(false);
    const total = surface.height.reduce((sum, value) => sum + value, 0);
    expect(Math.abs(total / surface.columns)).toBeLessThan(0.6);
    for (let i = 0; i < 120 * 14; i += 1) surface.step(1 / 120);
    expect(surface.still).toBe(true);
  });
});
