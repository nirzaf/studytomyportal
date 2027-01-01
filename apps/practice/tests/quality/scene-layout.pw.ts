import { expect, test } from '@playwright/test';
import { GAME_IDS } from '../../lib/games/ids';
import { extremeBounds, svgBounds } from './svg-bounds';

/**
 * Overlaps drawn on purpose. In Parcel Zero a wrong report shows the parcel
 * lying on a door that is stamped CLOSED. In Glowstep Crew the robot stands on
 * the place where its route ended. In Courtyard Press four jobs dropped on one
 * diary square cover the square's own MORNING sign, but never each other.
 * In Moon Dial the Moon passes in front of a lens name on its way round.
 */
const DELIBERATE =
  /^parcel-zero.* (overlaps CLOSED and [A-D]|covers CLOSED)$|^glowstep-crew.* covers (start|lamp)$|^courtyard-press-(l1|l3|l6|r1).* (covers|overlaps) (MORNING|AFTERNOON)|^moon-dial.* covers (Ordinary|Eclipse)$/;
const problems = (issues: string[]) =>
  issues.filter((issue) => !DELIBERATE.test(issue));

for (const id of GAME_IDS) {
  test(
    id + ' · scene labels stay inside the picture without crowding',
    async ({ page }) => {
      expect(problems(await svgBounds(page, id))).toEqual([]);
    },
  );
  test(
    id + ' · labels and counted pictures fit at every limit',
    async ({ page }) => {
      expect(problems(await extremeBounds(page, id))).toEqual([]);
    },
  );
}
