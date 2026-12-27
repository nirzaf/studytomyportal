/** Decides whether to draw in 3D, and how much detail this device should be given. */

export interface DeviceFacts {
  webgl2: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  /** GB, as reported by Chromium. Undefined elsewhere. */
  memory?: number;
  cores?: number;
  coarsePointer: boolean;
}

export interface RenderQuality {
  /** Highest device pixel ratio to draw at. */
  maxPixelRatio: number;
  shadows: boolean;
  shadowMapSize: number;
  /** Multiplies the number of small repeated parts, such as ribosomes. */
  detail: number;
}

export interface RenderPlan {
  picture: '3d' | 'flat';
  /** Why the flat picture was chosen, so the interface can explain it. */
  reason: 'ok' | 'chosen' | 'no-webgl2' | 'reduced-motion' | 'save-data' | 'failed';
  /** Whether a "3D view" button would work. */
  canUse3d: boolean;
  quality: RenderQuality;
}

export function chooseQuality(facts: DeviceFacts): RenderQuality {
  const modest = (facts.memory !== undefined && facts.memory <= 4) || (facts.cores !== undefined && facts.cores <= 4);
  if (modest) return { maxPixelRatio: 1.25, shadows: true, shadowMapSize: 512, detail: 0.5 };
  if (facts.coarsePointer) return { maxPixelRatio: 1.75, shadows: true, shadowMapSize: 1024, detail: 0.75 };
  return { maxPixelRatio: 2, shadows: true, shadowMapSize: 2048, detail: 1 };
}

export function planRendering(facts: DeviceFacts, choice: '3d' | 'flat' | null, failed: boolean): RenderPlan {
  const quality = chooseQuality(facts);
  const flat = (reason: RenderPlan['reason'], canUse3d: boolean): RenderPlan => ({ picture: 'flat', reason, canUse3d, quality });
  if (!facts.webgl2) return flat('no-webgl2', false);
  if (failed) return flat('failed', true);
  if (choice === 'flat') return flat('chosen', true);
  if (choice === '3d') return { picture: '3d', reason: 'ok', canUse3d: true, quality };
  if (facts.saveData) return flat('save-data', true);
  if (facts.reducedMotion) return flat('reduced-motion', true);
  return { picture: '3d', reason: 'ok', canUse3d: true, quality };
}

/** Lowers the pixel ratio while frames are slow and raises it again when they recover. */
export function adaptPixelRatio(current: number, averageFrameMs: number, limits: { min: number; max: number }): number {
  if (averageFrameMs > 28) return Math.max(limits.min, current - 0.25);
  if (averageFrameMs < 18) return Math.min(limits.max, current + 0.25);
  return current;
}

let webgl2: boolean | null = null;

/** Tests once with a throwaway canvas and frees it straight away. */
function hasWebgl2(): boolean {
  if (webgl2 === null) {
    try {
      const context = document.createElement('canvas').getContext('webgl2');
      webgl2 = context !== null;
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webgl2 = false;
    }
  }
  return webgl2;
}

export function readDevice(): DeviceFacts {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return {
    webgl2: hasWebgl2(),
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: nav.connection?.saveData === true || window.matchMedia('(prefers-reduced-data: reduce)').matches,
    memory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
  };
}
