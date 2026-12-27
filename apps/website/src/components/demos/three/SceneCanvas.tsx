/* eslint-disable react-hooks/immutability -- three.js cameras, controls and scenes are changed in place by design */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Minus, Plus } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import {
  BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, NeutralToneMapping, PMREMGenerator, PerspectiveCamera, Scene, Vector3,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { adaptPixelRatio } from '@/lib/demos/renderingCapabilities';
import type { SceneProps } from './SceneView';

export interface View {
  position: [number, number, number];
  target: [number, number, number];
}

interface CameraProps {
  view: View;
  /** The camera travels to the view again whenever this changes. */
  viewKey: string | number;
  /** The width-to-height ratio the views were composed for. Narrower pictures step back to fit. */
  composedFor: number;
  /** Closest and furthest the visitor can go, as a share of the view's own distance. */
  zoom?: [number, number];
  /** Lowest and highest camera tilt, in radians from straight up. */
  tilt?: [number, number];
  /** Furthest turn to either side, in radians. */
  turn?: number;
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const TRAVEL_MS = 700;

/** Turns with a drag, zooms once the visitor has taken hold of the scene, and travels between set views. */
function CameraRig({ view, viewKey, composedFor, zoom = [0.6, 1.25], tilt = [0.25, 1.5], turn = Infinity, reducedMotion, controls }: CameraProps & {
  reducedMotion: boolean; controls: RefObject<OrbitControls | null>;
}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const aspect = useThree((state) => state.size.width / Math.max(1, state.size.height));
  const travel = useRef<{ start: number; from: Vector3; fromTarget: Vector3; to: Vector3; toTarget: Vector3 } | null>(null);
  const shownAt = useRef<number | null>(null);

  useLayoutEffect(() => {
    const orbit = new OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.enableZoom = false;
    orbit.enableDamping = !reducedMotion;
    orbit.rotateSpeed = 0.7;
    // Sideways drags turn the scene, and up-and-down swipes still scroll the page.
    canvas.style.touchAction = 'pan-y';
    controls.current = orbit;
    const changed = () => invalidate();
    // The wheel scrolls the page until the visitor presses on the scene.
    const hold = () => {
      orbit.enableZoom = true;
      travel.current = null;
    };
    const release = () => (orbit.enableZoom = false);
    orbit.addEventListener('change', changed);
    canvas.addEventListener('pointerdown', hold);
    canvas.addEventListener('pointerleave', release);
    return () => {
      orbit.removeEventListener('change', changed);
      canvas.removeEventListener('pointerdown', hold);
      canvas.removeEventListener('pointerleave', release);
      orbit.dispose();
      controls.current = null;
    };
  }, [camera, canvas, controls, invalidate, reducedMotion]);

  useLayoutEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const toTarget = new Vector3(...view.target);
    const offset = new Vector3(...view.position).sub(toTarget).multiplyScalar(Math.max(1, composedFor / aspect));
    const to = toTarget.clone().add(offset);
    const angle = Math.atan2(offset.x, offset.z);
    orbit.minDistance = offset.length() * zoom[0];
    orbit.maxDistance = offset.length() * zoom[1];
    [orbit.minPolarAngle, orbit.maxPolarAngle] = tilt;
    [orbit.minAzimuthAngle, orbit.maxAzimuthAngle] = turn === Infinity ? [-Infinity, Infinity] : [angle - turn, angle + turn];
    // Only a change of view travels. The first picture and a resize go straight there.
    if (shownAt.current === aspect && !reducedMotion) {
      travel.current = { start: performance.now(), from: camera.position.clone(), fromTarget: orbit.target.clone(), to, toTarget };
    } else {
      travel.current = null;
      camera.position.copy(to);
      orbit.target.copy(toTarget);
      orbit.update();
    }
    shownAt.current = aspect;
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- viewKey stands for the view and its limits
  }, [viewKey, aspect, camera, reducedMotion]);

  useFrame(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const move = travel.current;
    if (move) {
      const amount = Math.min(1, (performance.now() - move.start) / TRAVEL_MS);
      camera.position.lerpVectors(move.from, move.to, ease(amount));
      orbit.target.lerpVectors(move.fromTarget, move.toTarget, ease(amount));
      camera.lookAt(orbit.target);
      if (amount === 1) travel.current = null;
      invalidate();
      return;
    }
    orbit.update();
  });
  return null;
}

/** A photographer's light box around the scene, so metal and glass have something to reflect. */
function StudioReflections({ strength }: { strength: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useLayoutEffect(() => {
    const room = new Scene();
    const box = new BoxGeometry();
    const parts: Mesh[] = [];
    const add = (colour: string, brightness: number, size: [number, number, number], at: [number, number, number], inside = false) => {
      const mesh = new Mesh(box, new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(brightness), ...(inside ? { side: BackSide } : {}) }));
      mesh.scale.set(...size);
      mesh.position.set(...at);
      room.add(mesh);
      parts.push(mesh);
    };
    add('#b4c2ca', 0.8, [20, 12, 20], [0, 0, 0], true);
    add('#8a7a68', 0.6, [20, 0.1, 20], [0, -5.9, 0]);
    add('#fff4e4', 11, [6, 0.1, 3], [-3, 5.8, 2]);
    add('#ffffff', 8, [0.1, 4, 4], [-9.8, 2.5, 3]);
    add('#dcebf5', 6, [0.1, 5, 2], [9.8, 1.5, -1]);
    add('#ffffff', 5, [7, 1.4, 0.1], [2, 3.5, 9.8]);
    const generator = new PMREMGenerator(gl);
    const map = generator.fromScene(room, 0.03);
    scene.environment = map.texture;
    scene.environmentIntensity = strength;
    return () => {
      scene.environment = null;
      map.dispose();
      generator.dispose();
      box.dispose();
      parts.forEach((part) => (part.material as MeshBasicMaterial).dispose());
    };
  }, [gl, scene, strength]);
  return null;
}

/** Reports the first finished frame, and trades sharpness for smoothness while frames run late. */
function FrameWatch({ onReady, maxPixelRatio }: { onReady: () => void; maxPixelRatio: number }) {
  const setDpr = useThree((state) => state.setDpr);
  const invalidate = useThree((state) => state.invalidate);
  const watch = useRef({ frames: 0, last: 0, total: 0, count: 0, ratio: 0 });
  useFrame((state) => {
    const now = performance.now();
    const seen = watch.current;
    seen.frames += 1;
    if (seen.frames === 1) invalidate();
    if (seen.frames === 2) requestAnimationFrame(onReady);
    const gap = now - seen.last;
    seen.last = now;
    // Frames drawn on demand can be seconds apart. Only a steady run says anything about speed.
    if (gap > 120) {
      seen.total = seen.count = 0;
      return;
    }
    seen.total += gap;
    seen.count += 1;
    if (seen.count < 24) return;
    seen.ratio ||= state.viewport.dpr;
    const next = adaptPixelRatio(seen.ratio, seen.total / seen.count, { min: 0.75, max: Math.min(window.devicePixelRatio, maxPixelRatio) });
    seen.total = seen.count = 0;
    if (next !== seen.ratio) {
      seen.ratio = next;
      setDpr(next);
    }
  });
  return null;
}

function ContextGuard({ running, onFail }: { running: boolean; onFail: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      onFail();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [canvas, onFail]);
  useEffect(() => {
    if (running) invalidate();
  }, [running, invalidate]);
  return null;
}

interface Props extends SceneProps {
  camera: CameraProps;
  background: string;
  reflections?: number;
  /** Shows buttons for zooming, as an alternative to the wheel and pinching. */
  zoomButtons?: boolean;
  children: ReactNode;
  /** Drawn over the picture with ordinary page elements. */
  overlay?: ReactNode;
}

/** The canvas shared by every 3D scene. It draws only when something has changed. */
export default function SceneCanvas({ quality, running, reducedMotion, onReady, onFail, camera, background, reflections = 0.7, zoomButtons, children, overlay }: Props) {
  const controls = useRef<OrbitControls | null>(null);
  const start = useMemo(() => ({ fov: 30, near: 0.1, far: 80, position: camera.view.position }), []); // eslint-disable-line react-hooks/exhaustive-deps -- only for the first frame
  const dolly = (factor: number) => {
    const orbit = controls.current;
    if (!orbit) return;
    const offset = orbit.object.position.clone().sub(orbit.target);
    offset.setLength(Math.min(orbit.maxDistance, Math.max(orbit.minDistance, offset.length() * factor)));
    orbit.object.position.copy(orbit.target).add(offset);
    orbit.dispatchEvent({ type: 'change' });
  };
  return (
    <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
      <Canvas
        frameloop={running ? 'demand' : 'never'}
        shadows={quality.shadows ? 'percentage' : false}
        dpr={[1, quality.maxPixelRatio]}
        camera={start}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
        aria-hidden="true"
      >
        <color attach="background" args={[background]} />
        <StudioReflections strength={reflections} />
        <CameraRig {...camera} reducedMotion={reducedMotion} controls={controls} />
        <ContextGuard running={running} onFail={onFail} />
        {children}
        <FrameWatch onReady={onReady} maxPixelRatio={quality.maxPixelRatio} />
      </Canvas>
      {overlay}
      {zoomButtons && (
        <div className="absolute bottom-3 right-3 z-20 flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-navy/20">
          <button type="button" aria-label="Zoom in" className="demo-press grid size-11 place-items-center text-navy hover:bg-soft" onClick={() => dolly(0.85)}><Plus size={19} aria-hidden="true" /></button>
          <button type="button" aria-label="Zoom out" className="demo-press grid size-11 place-items-center border-t border-navy/15 text-navy hover:bg-soft" onClick={() => dolly(1.18)}><Minus size={19} aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}
