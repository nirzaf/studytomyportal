import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Box, Square } from 'lucide-react';
import { useDemoState } from '@/hooks/useDemoState';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useReducedMotion, useRenderQuality } from '@/hooks/useRenderQuality';
import type { RenderQuality } from '@/lib/demos/renderingCapabilities';
import DemoErrorBoundary from '../DemoErrorBoundary';

export interface SceneProps {
  quality: RenderQuality;
  /** False while the scene is out of view, when it must not draw. */
  running: boolean;
  reducedMotion: boolean;
  onReady: () => void;
  onFail: () => void;
}

/* Each scene is its own download, and none is requested before a visitor starts a preview. */
const SCENES = {
  momentum: () => import('./MomentumScene'),
  circuit: () => import('./CircuitScene'),
  refraction: () => import('./RefractionScene'),
  cell: () => import('./PlantCellScene'),
} satisfies Record<string, () => Promise<{ default: ComponentType<SceneProps> }>>;
export type SceneName = keyof typeof SCENES;

const REASONS: Partial<Record<string, string>> = {
  'no-webgl2': 'This browser can’t draw in 3D, so here is the diagram. Use the controls below the diagram.',
  'reduced-motion': 'Showing the diagram because your device asks for less motion.',
  'save-data': 'Showing the diagram to save data.',
  failed: 'The 3D view stopped working, so here is the diagram. Your settings are unchanged.',
};

/** After this long, the diagram takes over until the 3D view is ready. */
const PATIENCE_MS = 4000;

interface LiveProps {
  name: SceneName;
  quality: RenderQuality;
  running: boolean;
  cover: ReactNode;
  flat: ReactNode;
  onUsable: (usable: boolean) => void;
  onFail: () => void;
}

/** Fetches and shows one 3D scene behind a cover that lifts after its first frame. */
function LiveScene({ name, quality, running, cover, flat, onUsable, onFail }: LiveProps) {
  const [Scene, setScene] = useState<ComponentType<SceneProps> | null>(null);
  const [drawn, setDrawn] = useState(false);
  const [slow, setSlow] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let current = true;
    SCENES[name]().then(
      (code) => current && setScene(() => code.default),
      () => current && onFail(),
    );
    const timer = window.setTimeout(() => {
      setSlow(true);
      onUsable(true);
    }, PATIENCE_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [name, onFail, onUsable]);

  const ready = useCallback(() => {
    setDrawn(true);
    onUsable(true);
  }, [onUsable]);

  return (
    <>
      {/* One frame is drawn even out of view, so the scene is ready when the visitor reaches it. */}
      {Scene && <Scene quality={quality} running={running || !drawn} reducedMotion={reducedMotion} onReady={ready} onFail={onFail} />}
      {!drawn && (
        <div className="absolute inset-0 z-10 bg-[#e9eff3]">
          {slow ? flat : cover}
          <p role="status" className="absolute bottom-3 left-3 rounded-lg bg-navy px-3 py-1.5 text-sm font-medium text-white">Setting up the 3D view…</p>
        </div>
      )}
    </>
  );
}

interface Props {
  scene: SceneName;
  /** Describes the picture for people who cannot see it. */
  label: string;
  /** The working diagram. It shows while 3D loads, and stays if 3D is unavailable. */
  flat: ReactNode;
  /** A still of the 3D scene, shown until the visitor starts. */
  poster?: ReactNode;
  className?: string;
  /** Controls that only make sense in 3D, such as the camera. */
  tools?: ReactNode;
  /** What dragging the picture does. Without it, the 3D view says that a drag turns it. */
  dragHint?: string;
  /** Drawn over the picture, such as a timer. */
  children?: ReactNode;
  /** Whether the picture can show an experiment yet. */
  onUsable?: (usable: boolean) => void;
}

const ignore = () => {};

/** Shows an experiment in 3D when it can, and as a diagram when it cannot. */
export default function SceneView({ scene, label, flat, poster, className = '', tools, dragHint, children, onUsable = ignore }: Props) {
  const { state, dispatch } = useDemoState();
  const { plan, attempt, fail, retry } = useRenderQuality(state.picture);
  const frame = useRef<HTMLDivElement>(null);
  const running = useOnScreen(frame);
  const wants3d = plan.picture === '3d';
  const live = wants3d && state.activated;

  useEffect(() => {
    onUsable(!live);
  }, [live, attempt, onUsable]);

  const failed = useCallback(() => {
    fail();
    onUsable(true);
  }, [fail, onUsable]);

  return (
    <div>
      <div ref={frame} data-guide={wants3d ? 'scene turnable' : 'scene'} className={`relative isolate overflow-hidden rounded-xl bg-[#e9eff3] ${className}`} role="group" aria-label={label}>
        {live ? (
          <DemoErrorBoundary key={`${scene}-${attempt}`} fallback={null} onError={failed}>
            <LiveScene name={scene} quality={plan.quality} running={running} cover={poster ?? flat} flat={flat} onUsable={onUsable} onFail={failed} />
          </DemoErrorBoundary>
        ) : (
          (wants3d && poster) || flat
        )}
        {children}
      </div>
      <div className="mt-1.5 flex min-h-9 flex-wrap items-center justify-between gap-x-4 text-[13px] text-navy-soft">
        {wants3d ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1"><span className="font-medium text-navy">{dragHint ?? 'Drag the picture to turn it.'}</span>{tools}</div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {dragHint && <span className="font-medium text-navy">{dragHint}</span>}
            <span role={plan.reason === 'failed' ? 'status' : undefined}>{REASONS[plan.reason]}</span>
          </div>
        )}
        {plan.canUse3d && (
          <button
            type="button"
            className="demo-press -mr-2 inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 font-semibold text-navy underline-offset-4 hover:underline"
            onClick={() => {
              if (plan.reason === 'failed') retry();
              dispatch({ type: 'picture', picture: wants3d ? 'flat' : '3d' });
            }}
          >
            {wants3d ? <Square size={15} aria-hidden="true" /> : <Box size={15} aria-hidden="true" />}
            {wants3d ? 'Show the diagram' : plan.reason === 'failed' ? 'Try 3D again' : 'Show in 3D'}
          </button>
        )}
      </div>
    </div>
  );
}
