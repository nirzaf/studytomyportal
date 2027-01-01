import { describe, expect, test } from 'bun:test';
import { boundedPanelStyle, presentedPanelCorrection } from './panel-bounds';

const desktop = { left: 12, top: 12, width: 1256, height: 696 };
describe('actual presented Tomy help panel bounds', () => {
  test('first right-to-left greeting frame stays on screen before landing', () => {
    const box = { left: 1156, top: 280, width: 320, height: 312 };
    const first = presentedPanelCorrection(box, desktop, { x: 0, y: 0 });
    expect(first).toEqual({ x: -208, y: 0 });
    const painted = { ...box, left: box.left + first.x };
    expect(presentedPanelCorrection(painted, desktop, first)).toEqual(first);
    const mid = { ...painted, left: 736 + first.x };
    expect(presentedPanelCorrection(mid, desktop, first)).toEqual({ x: 0, y: 0 });
  });

  test('clamps both axes through a portrait-to-landscape visual viewport', () => {
    const portrait = { left: 12, top: 12, width: 296, height: 616 };
    expect(presentedPanelCorrection({ left: 298, top: 580, width: 296, height: 280 }, portrait, { x: 0, y: 0 }))
      .toEqual({ x: -286, y: -232 });
    const landscape = { left: 12, top: 12, width: 696, height: 300 };
    expect(presentedPanelCorrection({ left: -24, top: -36, width: 320, height: 270 }, landscape, { x: 0, y: 0 }))
      .toEqual({ x: 36, y: 48 });
  });

  test('respects shifted visual viewport and rejects previous-offset drift', () => {
    const viewport = { left: 52, top: 100, width: 366, height: 444 };
    const box = { left: 290, top: 350, width: 320, height: 200 };
    const correction = presentedPanelCorrection(box, viewport, { x: 0, y: 0 });
    expect(correction).toEqual({ x: -192, y: -6 });
    expect(presentedPanelCorrection({ ...box, left: box.left + correction.x, top: box.top + correction.y }, viewport, correction))
      .toEqual(correction);
    expect(boundedPanelStyle({ left: 12, top: 'auto', maxHeight: 280 }))
      .toEqual({ left: 12, top: 'auto', maxHeight: 'min(280px, var(--tg-panel-max-height, 100dvh))' });
  });
});
