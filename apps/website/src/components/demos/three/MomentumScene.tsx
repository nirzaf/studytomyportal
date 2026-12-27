import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CylinderGeometry, LatheGeometry, MeshStandardMaterial, Vector2, type Group, type Mesh } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CART_A, CART_B } from '@/content/demos/experiments';
import { useDemoState } from '@/hooks/useDemoState';
import type { CameraView } from '@/lib/demos/demoState';
import { formatNumber } from '@/lib/demos/mathematics';
import { TRACK, planRun, stateAt, type MomentumRun } from '@/lib/demos/momentumPhysics';
import type { RunClock } from '@/lib/demos/runClock';
import SceneCanvas, { type View } from './SceneCanvas';
import { KeyLight, pageFont, paint, roundedBox, useDisposable, usePainted, useWoodGrain } from './parts';
import type { SceneProps } from './SceneView';

/* One unit is one metre on the track. The bench top is at height 0. */
const RAIL_TOP = 0.2;
const WHEEL = 0.2;
const DECK = RAIL_TOP + WHEEL + 0.4;
const BODY = DECK - 0.19;
const SLAB = 0.085;
const INK = '#01304c';

const VIEWS: Record<CameraView, View> = {
  bench: { position: [2.7, 3.5, 12], target: [0.16, 1.32, 0] },
  side: { position: [0, 2.0, 12], target: [0, 1.5, 0] },
  above: { position: [0, 11.8, 4.2], target: [0, 0.2, 0] },
};

/** A wheel's metal parts in one shape, with spokes so that turning can be seen. */
function hubGeometry() {
  const rim = new CylinderGeometry(0.14, 0.14, 0.12, 40, 1, true);
  const cap = new CylinderGeometry(0.042, 0.042, 0.15, 20);
  const spokes = Array.from({ length: 5 }, (_, index) => roundedBox(0.036, 0.122, 0.12, 0.01, 2).translate(0, 0, 0.08).rotateY((index * 2 * Math.PI) / 5));
  const parts = [rim.toNonIndexed(), cap.toNonIndexed(), ...spokes];
  const merged = mergeGeometries(parts)!;
  [rim, cap, ...parts].forEach((part) => part.dispose());
  return merged.rotateX(Math.PI / 2);
}

function useBenchParts() {
  return useDisposable(() => ({
    body: roundedBox(0.9, 0.34, 0.76, 0.1, 8),
    tray: roundedBox(0.76, 0.035, 0.62, 0.014),
    slab: roundedBox(0.58, SLAB * 0.88, 0.54, 0.018),
    tyre: new CylinderGeometry(WHEEL, WHEEL, 0.12, 56).rotateX(Math.PI / 2),
    hub: hubGeometry(),
    bumper: roundedBox(0.05, 0.17, 0.54, 0.02),
    shaft: new CylinderGeometry(0.048, 0.048, 1, 24).rotateZ(-Math.PI / 2),
    head: new CylinderGeometry(0, 0.14, 0.32, 32).rotateZ(-Math.PI / 2),
    beaker: new LatheGeometry([[0, 0], [0.38, 0], [0.42, 0.04], [0.42, 1.02], [0.46, 1.07], [0.44, 1.08], [0.395, 1.03], [0.395, 0.06], [0, 0.05]].map(([x, y]) => new Vector2(x, y)), 48),
    steel: new MeshStandardMaterial({ color: '#e3e8eb', metalness: 0.92, roughness: 0.3 }),
    aluminium: new MeshStandardMaterial({ color: '#e6eaec', metalness: 0.75, roughness: 0.42 }),
    rubber: new MeshStandardMaterial({ color: '#23292d', roughness: 0.85 }),
    sticky: new MeshStandardMaterial({ color: '#d52927', roughness: 0.95 }),
  }));
}
type BenchParts = ReturnType<typeof useBenchParts>;

interface CartProps {
  name: 'A' | 'B';
  colour: string;
  mass: number;
  sticky: boolean;
  vectors: boolean;
  run: MomentumRun;
  clock: RunClock;
  parts: BenchParts;
}

function Cart({ name, colour, mass, sticky, vectors, run, clock, parts }: CartProps) {
  const cart = useRef<Group>(null);
  const wheels = useRef<Group>(null);
  const arrow = useRef<Group>(null);
  const shaft = useRef<Mesh>(null);
  const head = useRef<Mesh>(null);
  const written = useRef('');
  const letter = usePainted(256, 160, (pen, width, height) => {
    pen.fillStyle = '#fff';
    pen.font = pageFont(800, 132);
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText(name, width / 2, height / 2 + 6);
  });
  const speed = usePainted(512, 128, () => {});
  const slabs = Math.ceil(mass);
  const above = DECK + slabs * SLAB + 0.34;

  useFrame(() => {
    const state = stateAt(run, clock.time);
    const [position, velocity, start] = name === 'A' ? [state.positionA, state.velocityA, TRACK.startA] : [state.positionB, state.velocityB, TRACK.startB];
    if (cart.current) cart.current.position.x = position;
    // A wheel that rolls without slipping turns by the distance travelled over its radius.
    wheels.current?.children.forEach((wheel) => (wheel.rotation.z = -(position - start) / WHEEL));
    if (!arrow.current || !shaft.current || !head.current) return;
    arrow.current.visible = vectors && velocity !== 0;
    const length = 0.28 + Math.abs(velocity) * 0.1;
    const way = Math.sign(velocity) || 1;
    shaft.current.scale.x = length;
    shaft.current.position.x = (way * length) / 2;
    head.current.position.x = way * (length + 0.1);
    head.current.rotation.z = way > 0 ? 0 : Math.PI;
    const text = `${formatNumber(velocity)} m/s`;
    if (text !== written.current) {
      written.current = text;
      paint(speed, (pen, width, height) => {
        pen.font = pageFont(700, 78);
        pen.textAlign = 'center';
        pen.textBaseline = 'middle';
        pen.lineJoin = 'round';
        pen.lineWidth = 12;
        pen.strokeStyle = '#fff';
        pen.strokeText(text, width / 2, height / 2);
        pen.fillStyle = INK;
        pen.fillText(text, width / 2, height / 2);
      });
    }
  });

  const inner = name === 'A' ? 1 : -1;
  return (
    <group ref={cart}>
      <mesh geometry={parts.body} position-y={BODY} castShadow receiveShadow>
        <meshPhysicalMaterial color={colour} roughness={0.42} clearcoat={0.7} clearcoatRoughness={0.18} />
      </mesh>
      <mesh geometry={parts.tray} material={parts.steel} position-y={DECK - 0.005} castShadow receiveShadow />
      <mesh position={[0, BODY, 0.3815]}>
        <planeGeometry args={[0.42, 0.2625]} />
        <meshStandardMaterial map={letter} transparent roughness={0.5} />
      </mesh>
      {Array.from({ length: slabs }, (_, index) => {
        const share = Math.min(1, mass - index);
        return <mesh key={index} geometry={parts.slab} material={parts.steel} position-y={DECK + 0.012 + (index + 0.5) * SLAB} scale-x={share} castShadow receiveShadow />;
      })}
      <mesh geometry={parts.bumper} material={sticky ? parts.sticky : parts.rubber} position={[inner * 0.475, BODY, 0]} castShadow />
      <mesh geometry={parts.bumper} material={parts.rubber} position={[inner * -0.475, BODY, 0]} castShadow />
      <group ref={wheels}>
        {[-0.27, 0.27].flatMap((x) => [-0.4, 0.4].map((z) => (
          <group key={`${x}${z}`} position={[x, RAIL_TOP + WHEEL, z]}>
            <mesh geometry={parts.tyre} material={parts.rubber} castShadow />
            <mesh geometry={parts.hub} material={parts.steel} />
          </group>
        )))}
      </group>
      <group ref={arrow} position={[0, above, 0]}>
        <mesh ref={shaft} geometry={parts.shaft}><meshStandardMaterial color={colour} roughness={0.5} /></mesh>
        <mesh ref={head} geometry={parts.head}><meshStandardMaterial color={colour} roughness={0.5} /></mesh>
        <sprite position={[0, 0.4, 0]} scale={[2.1, 0.525, 1]}><spriteMaterial map={speed} depthTest={false} toneMapped={false} /></sprite>
      </group>
    </group>
  );
}

function TrackAndRuler({ parts, detail }: { parts: BenchParts; detail: number }) {
  const width = detail < 0.7 ? 2048 : 4096;
  const ruler = usePainted(width, width / 24, (pen, w, h) => {
    pen.fillStyle = '#fdfcf8';
    pen.fillRect(0, 0, w, h);
    pen.fillStyle = INK;
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
    pen.font = pageFont(800, h * 0.5);
    const metre = w / 10.6;
    for (let tick = -50; tick <= 50; tick += 1) {
      const x = w / 2 + (tick / 10) * metre;
      const long = tick % 10 === 0;
      const thick = (long ? 0.055 : 0.03) * h;
      pen.fillRect(x - thick / 2, 0, thick, h * (long ? 0.38 : tick % 5 === 0 ? 0.3 : 0.19));
      if (long) pen.fillText(`${formatNumber(tick / 10)}${tick === 50 ? ' m' : ''}`, x, h * 0.88);
    }
  });
  return (
    <group>
      <mesh position={[0, 0.075, 0]} material={parts.aluminium} castShadow receiveShadow><boxGeometry args={[10.6, 0.15, 0.7]} /></mesh>
      {[-0.4, 0.4].map((z) => (
        <mesh key={z} position={[0, RAIL_TOP / 2, z]} material={parts.aluminium} castShadow receiveShadow><boxGeometry args={[10.6, RAIL_TOP, 0.15]} /></mesh>
      ))}
      <mesh position={[0, 0.165, 0.68]} rotation-x={-0.88} receiveShadow castShadow>
        <planeGeometry args={[10.6, 10.6 / 24]} />
        <meshStandardMaterial map={ruler} roughness={0.55} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 5.17, 0, 0]}>
          <mesh position-y={0.45} material={parts.steel} castShadow receiveShadow><boxGeometry args={[0.24, 0.78, 0.92]} /></mesh>
          <mesh geometry={parts.bumper} material={parts.rubber} position={[side * -0.145, BODY, 0]} />
        </group>
      ))}
    </group>
  );
}

/** A digital timer on the bench, showing the experiment's own clock. */
function Timer({ clock }: { clock: RunClock }) {
  const written = useRef('');
  const screen = usePainted(512, 176, () => {});
  useFrame(() => {
    const text = clock.time.toFixed(2);
    if (text === written.current) return;
    written.current = text;
    paint(screen, (pen, width, height) => {
      pen.fillStyle = '#0a1d28';
      pen.fillRect(0, 0, width, height);
      pen.fillStyle = '#ffab5c';
      pen.font = '700 138px ui-monospace, Menlo, Consolas, monospace';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.fillText(text, width / 2 - 26, height / 2 + 6);
      pen.font = '600 58px ui-monospace, Menlo, Consolas, monospace';
      pen.fillText('s', width - 44, height / 2 + 30);
    });
  });
  const shell = useDisposable(() => ({ box: roundedBox(2.05, 0.86, 0.5, 0.09, 6) }));
  return (
    <group position={[0, 0.6, -1.55]} rotation-x={-0.1} scale={1.25}>
      <mesh geometry={shell.box} castShadow receiveShadow><meshPhysicalMaterial color="#2c4756" roughness={0.45} clearcoat={0.4} /></mesh>
      <mesh position={[0, 0.02, 0.256]}><planeGeometry args={[1.76, 0.605]} /><meshStandardMaterial color="#000" emissive="#fff" emissiveMap={screen} emissiveIntensity={1.15} roughness={0.25} /></mesh>
    </group>
  );
}

const GRAIN: [number, number] = [0.35, 0.35];

/** Things that make the bench a laboratory. None of them move. */
function Room({ parts }: { parts: BenchParts }) {
  const board = usePainted(1024, 420, (pen, width, height) => {
    pen.fillStyle = '#0d3b56';
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = 'rgb(255 255 255 / 0.92)';
    pen.textAlign = 'center';
    pen.font = pageFont(700, 88);
    pen.fillText('p = m₁v₁ + m₂v₂', width / 2, 178);
    pen.font = pageFont(500, 35);
    pen.fillStyle = 'rgb(255 255 255 / 0.8)';
    pen.fillText('the same before and after, if nothing outside pushes', width / 2, 292);
  });
  const wall = usePainted(256, 128, (pen, width, height) => {
    const light = pen.createRadialGradient(width * 0.46, height * 0.42, 4, width * 0.5, height * 0.5, width * 0.36);
    light.addColorStop(0, '#b9d6df');
    light.addColorStop(1, '#6f9bab');
    pen.fillStyle = light;
    pen.fillRect(0, 0, width, height);
  });
  const wood = useWoodGrain('#d9b98f', '#8a5a2b', GRAIN);
  const table = useDisposable(() => ({ top: roundedBox(14.6, 0.24, 5.2, 0.07), under: roundedBox(14.2, 0.5, 4.9, 0.04) }));
  return (
    <group>
      <mesh geometry={table.top} position={[0, -0.12, -0.35]} receiveShadow castShadow><meshPhysicalMaterial map={wood} roughness={0.5} clearcoat={0.25} clearcoatRoughness={0.35} /></mesh>
      <mesh geometry={table.under} position={[0, -0.49, -0.35]} receiveShadow><meshStandardMaterial color="#7d5633" roughness={0.75} /></mesh>
      <mesh position={[0, 3, -4.6]} receiveShadow><planeGeometry args={[60, 26]} /><meshStandardMaterial map={wall} roughness={0.95} /></mesh>
      <mesh position={[0, -4, 4]} rotation-x={-Math.PI / 2}><planeGeometry args={[46, 24]} /><meshStandardMaterial color="#9fb2bc" roughness={0.9} /></mesh>
      <group position={[-3.1, 3.05, -4.5]}>
        <mesh castShadow><boxGeometry args={[5.2, 2.22, 0.1]} /><meshStandardMaterial color="#c79a68" roughness={0.65} /></mesh>
        <mesh position-z={0.056}><planeGeometry args={[4.98, 2.03]} /><meshStandardMaterial map={board} roughness={0.9} /></mesh>
      </group>
      <group position={[3.7, 0, -1.8]} scale={1.25}>
        <mesh geometry={parts.beaker} scale={0.95} castShadow><meshPhysicalMaterial color="#eaf5f8" transparent opacity={0.3} roughness={0.04} metalness={0} side={2} depthWrite={false} /></mesh>
        <mesh position-y={0.3}><cylinderGeometry args={[0.37, 0.355, 0.5, 40]} /><meshPhysicalMaterial color="#2f8fbd" transparent opacity={0.82} roughness={0.08} /></mesh>
      </group>
      <group position={[-3.6, 0, -1.8]}>
        {[0, 1, 2, 3, 4].map((index) => <mesh key={index} geometry={parts.slab} material={parts.steel} position={[index % 2 ? 0.03 : 0, (index + 0.5) * SLAB, 0]} rotation-y={index * 0.09} castShadow receiveShadow />)}
      </group>
    </group>
  );
}

function Follow({ clock, watch }: { clock: RunClock; watch: unknown }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => clock.subscribe(() => invalidate()), [clock, invalidate]);
  useEffect(() => invalidate(), [watch, invalidate]);
  return null;
}

/** The momentum bench. Every position comes from the calculated run, never from a physics engine. */
export default function MomentumScene(props: SceneProps) {
  const { state, clock } = useDemoState();
  const { setup, camera, vectors } = state.momentum;
  const run = useMemo(() => planRun(setup), [setup]);
  return (
    <SceneCanvas {...props} background="#8fb3c1" reflections={0.8} camera={{ view: VIEWS[camera], viewKey: camera, composedFor: 16 / 9, turn: 0.9, tilt: [0.2, 1.5], zoom: [0.45, 1.05] }}>
      <Bench {...{ run, clock, vectors }} quality={props.quality} />
      <Follow clock={clock} watch={state.momentum} />
    </SceneCanvas>
  );
}

function Bench({ run, clock, vectors, quality }: { run: MomentumRun; clock: RunClock; vectors: boolean; quality: SceneProps['quality'] }) {
  const parts = useBenchParts();
  const shared = { run, clock, vectors, parts, sticky: run.setup.restitution === 0 };
  return (
    <>
      <KeyLight position={[-5, 9, 6]} reach={8} intensity={2.3} shadowMapSize={quality.shadowMapSize} />
      <Room parts={parts} />
      <TrackAndRuler parts={parts} detail={quality.detail} />
      <Timer clock={clock} />
      <Cart name="A" colour={CART_A} mass={run.setup.massA} {...shared} />
      <Cart name="B" colour={CART_B} mass={run.setup.massB} {...shared} />
    </>
  );
}
