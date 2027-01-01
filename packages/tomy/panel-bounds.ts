import { useLayoutEffect, type RefObject } from 'react';

interface Point { x: number; y: number }
interface Box { left: number; top: number; width: number; height: number }

/** Clamp the actual presented rectangle, not the dock's future landing.
 * Remove our previous translation before calculating the next one. */
export function presentedPanelCorrection(box: Box, viewport: Box, previous: Point): Point {
  const left = box.left - previous.x, top = box.top - previous.y;
  const within = (value: number, lower: number, upper: number) =>
    Math.min(Math.max(lower, upper), Math.max(lower, value));
  return {
    x: within(left, viewport.left, viewport.left + viewport.width - box.width) - left,
    y: within(top, viewport.top, viewport.top + viewport.height - box.height) - top,
  };
}

/** Preserve the host placement's existing vertical reserve, but never let
 * that reserve exceed the actual available visual viewport. */
export function boundedPanelStyle<T extends { maxHeight: number }>(
  { maxHeight, ...style }: T,
): Omit<T, 'maxHeight'> & { maxHeight: string } {
  return { ...style, maxHeight: `min(${Math.max(0, maxHeight)}px, var(--tg-panel-max-height, 100dvh))` };
}

/**
 * The dock walks using a separate WAAPI translate. A panel aligned to the
 * future landing can otherwise extend offscreen while its avatar is still
 * on the opposite edge. Correct only the panel's own independent translate,
 * before paint and on presented travel/entry frames; no new game/page
 * obstacle reads, no layout state rerenders, no stationary RAF loop.
 */
export function usePresentedPanelBounds(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  moving: boolean,
  placementKey: string,
) {
  useLayoutEffect(() => {
    const panel = ref.current;
    const view = panel?.ownerDocument.defaultView;
    if (!open || !panel || !view) return;
    let applied = { x: 0, y: 0 };
    let bounds = '', frame = 0;
    const style = panel.style;
    const measure = () => {
      if (!panel.isConnected || !panel.getClientRects().length) return;
      const visual = view.visualViewport;
      const width = Math.min(panel.ownerDocument.documentElement.clientWidth || view.innerWidth, visual?.width ?? view.innerWidth);
      const height = Math.min(view.innerHeight, visual?.height ?? view.innerHeight);
      if (width < 24 || height < 24) return;
      const viewport = { left: (visual?.offsetLeft ?? 0) + 12, top: (visual?.offsetTop ?? 0) + 12,
        width: width - 24, height: height - 24 };
      const key = `${viewport.width}x${viewport.height}`;
      if (bounds !== key) {
        bounds = key;
        style.setProperty('--tg-panel-max-width', viewport.width + 'px');
        style.setProperty('--tg-panel-max-height', viewport.height + 'px');
      }
      const box = panel.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const next = presentedPanelCorrection(box, viewport, applied);
      if (Math.abs(next.x - applied.x) > 0.01 || Math.abs(next.y - applied.y) > 0.01) {
        applied = next;
        style.setProperty('--tg-panel-clamp-x', next.x + 'px');
        style.setProperty('--tg-panel-clamp-y', next.y + 'px');
      }
    };
    const animating = () => moving || (panel.getAnimations?.() ?? []).some(a => a.playState === 'running' || a.pending);
    const tick = () => {
      frame = 0;
      measure();
      if (animating()) frame = view.requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!frame) frame = view.requestAnimationFrame(tick);
    };
    measure();
    if (animating()) schedule();
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    resize?.observe(panel);
    view.addEventListener('resize', schedule);
    view.visualViewport?.addEventListener('resize', schedule);
    view.visualViewport?.addEventListener('scroll', schedule);
    return () => {
      if (frame) view.cancelAnimationFrame(frame);
      resize?.disconnect();
      view.removeEventListener('resize', schedule);
      view.visualViewport?.removeEventListener('resize', schedule);
      view.visualViewport?.removeEventListener('scroll', schedule);
      for (const key of ['--tg-panel-clamp-x', '--tg-panel-clamp-y', '--tg-panel-max-width', '--tg-panel-max-height'])
        style.removeProperty(key);
    };
  }, [ref, open, moving, placementKey]);
}
