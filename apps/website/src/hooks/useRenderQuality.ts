import { useCallback, useState, useSyncExternalStore } from 'react';
import { chooseQuality, planRendering, readDevice, type DeviceFacts, type RenderPlan } from '@/lib/demos/renderingCapabilities';

const UNKNOWN: DeviceFacts = { webgl2: true, reducedMotion: false, saveData: false, coarsePointer: false };
let facts: DeviceFacts | null = null;

function watch(changed: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => {
    facts = null;
    changed();
  };
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}

/** What this device can do. The server assumes a capable one until the browser answers. */
export function useDevice(): { device: DeviceFacts; known: boolean } {
  const device = useSyncExternalStore(watch, () => (facts ??= readDevice()), () => UNKNOWN);
  return { device, known: device !== UNKNOWN };
}

export function useReducedMotion(): boolean {
  return useDevice().device.reducedMotion;
}

/** How to draw one scene, including recovery when its renderer stops working. */
export function useRenderQuality(choice: '3d' | 'flat' | null) {
  const { device, known } = useDevice();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const plan: RenderPlan = known
    ? planRendering(device, choice, failed)
    : { picture: '3d', reason: 'ok', canUse3d: true, quality: chooseQuality(UNKNOWN) };
  const fail = useCallback(() => setFailed(true), []);
  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((count) => count + 1);
  }, []);
  return { plan, attempt, fail, retry };
}
