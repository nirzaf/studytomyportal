import { expect, test } from 'bun:test';
import {
  circuit,
  circuitTown,
  glowReading,
} from '@studytomy/game-engine/circuit-town';
import { everySetup } from '../../tests/game-settings';
import { allLevels } from './engine';

test('Circuit Town describes the same glow reading and on/off observation as its visible meter, only after testing', () => {
  for (const level of allLevels(circuitTown).filter(
    (l) => l.mode === 'circuit',
  )) {
    for (const setup of everySetup(circuitTown, level)) {
      const actual = circuit(level, setup).glow;
      const before = circuitTown.describe(level, setup, false);
      expect(before).toContain('Target glow: ' + level.goal.want);
      expect(before).not.toContain('Glow meter:');
      expect(before).toContain('has not been tested');
      const after = circuitTown.describe(level, setup, true);
      expect(after).toContain('Glow meter: ' + glowReading(actual) + '.');
      expect(after).toContain(
        actual > 0 ? 'The lamps light up.' : 'The lamps stay off.',
      );
    }
  }
});
