import { expect, test } from 'bun:test';
import {
  assertIdenticalIds,
  planShards,
  type Entry,
} from './ci-browser-shards';

const entry = (
  id: string,
  file: string,
  weight: number,
  project = '',
): Entry => ({
  id,
  project,
  file,
  titles: [id],
  weight,
});

test('weighted sharding preserves every discovered identity, including new tests', () => {
  const entries = [
    entry('a', 'remaining.pw.ts', 100),
    entry('b', 'remaining.pw.ts', 100),
    entry('c', 'games.pw.ts', 200),
    entry('d', 'games.pw.ts', 100),
    entry('e', 'games.pw.ts', 100),
    entry('f', 'new.pw.ts', 100),
    entry('g', 'games.pw.ts', 100),
  ];
  const eligible = new Set(['games.pw.ts']);
  const shards = planShards(entries, eligible);
  expect(shards).toEqual(planShards(entries, eligible));
  expect(shards).toHaveLength(4);
  expect(shards.every(({ entries }) => entries.length > 0)).toBe(true);
  assertIdenticalIds(
    entries,
    shards.flatMap(({ entries }) => entries),
  );
  const fileShard = shards.find((shard) =>
    shard.entries.some(({ id }) => id === 'a'),
  );
  expect(fileShard?.entries.some(({ id }) => id === 'b')).toBe(true);
  expect(Math.max(...shards.map(({ weight }) => weight))).toBe(200);
});

test('inventory audit rejects missing, extra or duplicate selected tests', () => {
  const one = entry('a', 'test.pw.ts', 1);
  const two = entry('b', 'test.pw.ts', 1);
  expect(() => assertIdenticalIds([one, two], [one])).toThrow();
  expect(() => assertIdenticalIds([one], [one, two])).toThrow();
  expect(() => assertIdenticalIds([one], [one, one])).toThrow();
  expect(() => assertIdenticalIds([one, two], [two, one])).not.toThrow();
});

test('planner keeps different projects and rejects ambiguous selectors', () => {
  const one = entry('1', 'a.pw.ts', 1, 'first');
  const two = { ...one, id: '2', project: 'second' };
  const many = [one, two, entry('3', 'b.pw.ts', 1), entry('4', 'c.pw.ts', 1)];
  assertIdenticalIds(
    many,
    planShards(many, new Set()).flatMap(({ entries }) => entries),
  );
  expect(() =>
    planShards([...many, { ...one, id: 'other' }], new Set()),
  ).toThrow();
});

test('long browser work is not queued behind a full shard of earlier tests', () => {
  const short = (prefix: string) =>
    Array.from({ length: 24 }, (_, i) =>
      entry(prefix + i, 'independent.pw.ts', 10),
    );
  const entries = [
    ...short('early-'),
    entry('long', 'independent.pw.ts', 90),
    ...short('late-'),
  ];
  const shards = planShards(entries, new Set(['independent.pw.ts']));
  assertIdenticalIds(
    entries,
    shards.flatMap(({ entries }) => entries),
  );
  const heavy = shards.find(({ entries }) =>
    entries.some(({ id }) => id === 'long'),
  );
  expect(
    heavy?.entries.filter(({ id }) => id.startsWith('early-')).length,
  ).toBeLessThan(3);
});
