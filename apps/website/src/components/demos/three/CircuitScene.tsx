import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  AdditiveBlending, CatmullRomCurve3, ConeGeometry, CylinderGeometry, LatheGeometry, MathUtils, Matrix4, MeshStandardMaterial, Quaternion, TubeGeometry, Vector2, Vector3,
  type Group, type InstancedMesh,
} from 'three';
import { useDemoState } from '@/hooks/useDemoState';
import { CIRCUIT_LIMITS, readCircuit, type VoltmeterPlace } from '@/lib/demos/circuitPhysics';
import { formatNumber } from '@/lib/demos/mathematics';
import SceneCanvas from './SceneCanvas';
import { KeyLight, pageFont, roundedBox, useDisposable, usePainted, useWoodGrain } from './parts';
import type { SceneProps } from './SceneView';

type Point = [number, number, number];
const INK = '#01304c';
const GRAIN: [number, number] = [0.3, 0.3];

/* Where a wire can be joined to each part. Heights are the tops of the brass terminals. */
const JOIN = {
  batteryPlus: [-0.62, 0.98, 1.62], batteryMinus: [0.62, 0.98, 1.62],
  ammeterIn: [-3.12, 0.3, 1.02], ammeterOut: [-3.12, 0.3, -0.82],
  switchIn: [-2.22, 0.3, -1.75], switchOut: [-0.82, 0.3, -1.75],
  rheostatIn: [0.42, 0.34, -1.75], rheostatOut: [2.38, 0.34, -1.75],
  bulbIn: [3.05, 0.3, -0.62], bulbOut: [3.05, 0.3, 0.72],
} satisfies Record<string, Point>;

/** The loop in the direction of conventional current, from the battery's positive terminal. */
const WIRES: { from: Point; to: Point; bend: Point[]; colour: string }[] = [
  { from: JOIN.batteryPlus, to: JOIN.ammeterIn, bend: [[-1.05, 1.08, 1.72], [-1.75, 0.1, 1.95], [-2.75, 0.08, 1.7]], colour: '#c92a22' },
  { from: JOIN.ammeterOut, to: JOIN.switchIn, bend: [[-3.16, 0.28, -1.2], [-2.85, 0.1, -1.72]], colour: '#c92a22' },
  { from: JOIN.switchOut, to: JOIN.rheostatIn, bend: [[-0.55, 0.3, -1.8], [-0.2, 0.08, -1.95], [0.12, 0.3, -1.8]], colour: '#c92a22' },
  { from: JOIN.rheostatOut, to: JOIN.bulbIn, bend: [[2.72, 0.32, -1.8], [3.1, 0.08, -1.45], [3.08, 0.26, -0.95]], colour: '#1d2a33' },
  { from: JOIN.bulbOut, to: JOIN.batteryMinus, bend: [[3.06, 0.24, 1.1], [2.6, 0.08, 1.85], [1.6, 0.1, 1.98], [1.02, 1.08, 1.72]], colour: '#1d2a33' },
];

const LEADS: Record<VoltmeterPlace, [Point, Point]> = {
  battery: [JOIN.batteryPlus, JOIN.batteryMinus],
  switch: [JOIN.switchIn, JOIN.switchOut],
  resistor: [JOIN.rheostatIn, JOIN.rheostatOut],
  bulb: [JOIN.bulbIn, JOIN.bulbOut],
};

const curve = (points: Point[]) => new CatmullRomCurve3(points.map((point) => new Vector3(...point)), false, 'centripetal');

function Wire({ points, colour, thickness = 0.045 }: { points: Point[]; colour: string; thickness?: number }) {
  const geometry = useMemo(() => new TubeGeometry(curve(points), 72, thickness, 12), [points, thickness]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow receiveShadow><meshPhysicalMaterial color={colour} roughness={0.42} clearcoat={0.3} /></mesh>;
}

function Terminal({ at, material }: { at: Point; material: MeshStandardMaterial }) {
  return (
    <group position={[at[0], at[1] - 0.09, at[2]]}>
      <mesh material={material} castShadow><cylinderGeometry args={[0.085, 0.095, 0.14, 24]} /></mesh>
      <mesh material={material} position-y={0.09}><cylinderGeometry args={[0.055, 0.055, 0.07, 20]} /></mesh>
    </group>
  );
}

interface DialProps { at: Point; turn: number; letter: string; most: number; steps: number; minor: number; value: number; unit: string; still: boolean; terminals: Point[]; brass: MeshStandardMaterial }

/** A panel meter with a needle. The needle settles on the calculated reading. */
function Dial({ at, turn, letter, most, steps, minor, value, unit, still, terminals, brass }: DialProps) {
  const needle = useRef<Group>(null);
  const shown = useRef(value);
  const invalidate = useThree((state) => state.invalidate);
  const shape = useDisposable(() => ({ case: roundedBox(1.3, 1.12, 0.42, 0.1, 6), foot: roundedBox(1.42, 0.14, 0.86, 0.05) }));
  const SWEEP = 1.7;
  const face = usePainted(512, 416, (pen, width, height) => {
    pen.fillStyle = '#fffdf7';
    pen.fillRect(0, 0, width, height);
    pen.translate(width / 2, height * 0.83);
    pen.strokeStyle = pen.fillStyle = INK;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.lineWidth = 5;
    pen.beginPath();
    pen.arc(0, 0, 236, -Math.PI / 2 - SWEEP / 2, -Math.PI / 2 + SWEEP / 2);
    pen.stroke();
    for (let index = 0; index <= steps * minor; index += 1) {
      const angle = -SWEEP / 2 + (index / (steps * minor)) * SWEEP;
      const long = index % minor === 0;
      pen.save();
      pen.rotate(angle);
      pen.lineWidth = long ? 7 : 3;
      pen.beginPath();
      pen.moveTo(0, -236);
      pen.lineTo(0, long ? -206 : -220);
      pen.stroke();
      if (long) {
        pen.font = pageFont(700, 54);
        pen.fillText(formatNumber((index / (steps * minor)) * most), 0, -164);
      }
      pen.restore();
    }
    pen.font = pageFont(800, 72);
    pen.fillText(letter, 0, -74);
    pen.setTransform(1, 0, 0, 1, 0, 0);
  });
  useEffect(() => invalidate(), [value, invalidate]);
  useFrame((_, delta) => {
    if (shown.current !== value) {
      shown.current = still || Math.abs(shown.current - value) < most * 0.001 ? value : MathUtils.damp(shown.current, value, 9, Math.min(delta, 0.05));
      invalidate();
    }
    if (needle.current) needle.current.rotation.z = SWEEP / 2 - (shown.current / most) * SWEEP;
  });
  return (
    <group>
      <group position={at} rotation-y={turn}>
        <mesh geometry={shape.foot} position={[0, 0.07, 0.06]} castShadow receiveShadow><meshStandardMaterial color="#22343f" roughness={0.6} /></mesh>
        <group position={[0, 0.66, 0]} rotation-x={-0.24}>
          <mesh geometry={shape.case} castShadow receiveShadow><meshPhysicalMaterial color="#2f4a5a" roughness={0.45} clearcoat={0.4} /></mesh>
          <mesh position={[0, 0.03, 0.214]}><planeGeometry args={[1.12, 0.91]} /><meshStandardMaterial map={face} roughness={0.6} /></mesh>
          <group ref={needle} position={[0, -0.27, 0.232]}>
            <mesh position-y={0.245}><boxGeometry args={[0.022, 0.5, 0.008]} /><meshStandardMaterial color="#d52927" roughness={0.4} /></mesh>
            <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.05, 0.05, 0.03, 24]} /><meshStandardMaterial color="#22343f" roughness={0.4} /></mesh>
          </group>
        </group>
      </group>
      {terminals.map((point) => <Terminal key={point.join()} at={point} material={brass} />)}
      <Readout at={[at[0], at[1] + 1.52, at[2]]} text={`${formatNumber(value, unit === 'A' ? 3 : 2)} ${unit}`} />
    </group>
  );
}

function Readout({ at, text, size = 1 }: { at: Point; text: string; size?: number }) {
  const map = usePainted(384, 112, (pen, width, height) => {
    pen.font = pageFont(700, 62);
    const wide = pen.measureText(text).width + 52;
    pen.fillStyle = INK;
    pen.beginPath();
    pen.roundRect((width - wide) / 2, 10, wide, height - 20, 22);
    pen.fill();
    pen.fillStyle = '#fff';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText(text, width / 2, height / 2 + 3);
  }, text);
  return <sprite position={at} scale={[1.1 * size, 0.32 * size, 1]} renderOrder={5}><spriteMaterial map={map} depthTest={false} toneMapped={false} /></sprite>;
}

function Battery({ voltage, brass }: { voltage: number; brass: MeshStandardMaterial }) {
  const shape = useDisposable(() => ({ body: roundedBox(1.95, 0.8, 0.98, 0.1, 6), band: roundedBox(1.97, 0.2, 1, 0.1, 6) }));
  const label = usePainted(768, 288, (pen, width, height) => {
    pen.fillStyle = '#f27b1f';
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = INK;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.font = pageFont(800, 170);
    pen.fillText(`${formatNumber(voltage)} V`, width / 2, height / 2 + 8);
    pen.font = pageFont(800, 130);
    pen.fillText('+', 86, height / 2);
    pen.fillText('−', width - 86, height / 2);
  }, voltage);
  return (
    <group position={[0, 0, 1.62]}>
      <mesh geometry={shape.body} position-y={0.4} castShadow receiveShadow><meshPhysicalMaterial color="#f27b1f" roughness={0.4} clearcoat={0.6} /></mesh>
      <mesh geometry={shape.band} position-y={0.72} castShadow><meshPhysicalMaterial color="#17303f" roughness={0.45} clearcoat={0.4} /></mesh>
      <mesh position={[0, 0.33, 0.494]}><planeGeometry args={[1.6, 0.53]} /><meshStandardMaterial map={label} roughness={0.5} /></mesh>
      <Terminal at={[-0.62, 0.98, 0]} material={brass} />
      <Terminal at={[0.62, 0.98, 0]} material={brass} />
    </group>
  );
}

const showHand = ({ nativeEvent }: ThreeEvent<PointerEvent>, on: boolean) => {
  if (nativeEvent.target instanceof HTMLElement) nativeEvent.target.style.cursor = on ? 'pointer' : '';
};

function KnifeSwitch({ closed, still, brass, onToggle }: { closed: boolean; still: boolean; brass: MeshStandardMaterial; onToggle: () => void }) {
  const blade = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const shape = useDisposable(() => ({ base: roundedBox(1.75, 0.16, 0.62, 0.05), grip: roundedBox(0.3, 0.13, 0.15, 0.05) }));
  useEffect(() => invalidate(), [closed, invalidate]);
  useFrame((_, delta) => {
    const lever = blade.current;
    const goal = closed ? 0 : 0.95;
    if (!lever || lever.rotation.z === goal) return;
    lever.rotation.z = still || Math.abs(goal - lever.rotation.z) < 0.004 ? goal : MathUtils.damp(lever.rotation.z, goal, 14, Math.min(delta, 0.05));
    invalidate();
  });
  return (
    <group
      position={[-1.52, 0, -1.75]}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta <= 6) onToggle();
      }}
      onPointerOver={(event) => showHand(event, true)}
      onPointerOut={(event) => showHand(event, false)}
    >
      <mesh geometry={shape.base} position-y={0.08} castShadow receiveShadow><meshStandardMaterial color="#f5f1e8" roughness={0.5} /></mesh>
      <Terminal at={[-0.7, 0.3, 0]} material={brass} />
      <Terminal at={[0.7, 0.3, 0]} material={brass} />
      {[-0.46, 0.4].map((x) => [-0.075, 0.075].map((z) => <mesh key={`${x}${z}`} material={brass} position={[x, 0.27, z]} castShadow><boxGeometry args={[0.12, 0.26, 0.03]} /></mesh>))}
      <group ref={blade} position={[-0.46, 0.33, 0]}>
        <mesh material={brass} position-x={0.46} castShadow><boxGeometry args={[0.98, 0.1, 0.06]} /></mesh>
        <mesh geometry={shape.grip} position-x={1.06} castShadow><meshPhysicalMaterial color="#d52927" roughness={0.35} clearcoat={0.6} /></mesh>
      </group>
    </group>
  );
}

/** A sliding resistor. The slider sits further along as the resistance goes up. */
function Rheostat({ resistance, brass }: { resistance: number; brass: MeshStandardMaterial }) {
  const coil = useMemo(() => {
    const points = Array.from({ length: 34 * 12 + 1 }, (_, index) => {
      const turn = (index / 12) * Math.PI * 2;
      return new Vector3(-0.72 + (index / (34 * 12)) * 1.44, Math.cos(turn) * 0.215, Math.sin(turn) * 0.215);
    });
    return new TubeGeometry(new CatmullRomCurve3(points), 34 * 16, 0.0165, 6);
  }, []);
  useEffect(() => () => coil.dispose(), [coil]);
  const x = -0.66 + (resistance / CIRCUIT_LIMITS.resistance.max) * 1.32;
  return (
    <group position={[1.4, 0, -1.75]}>
      {[-0.86, 0.86].map((side) => <mesh key={side} position={[side, 0.34, 0]} castShadow receiveShadow><boxGeometry args={[0.1, 0.68, 0.56]} /><meshStandardMaterial color="#22343f" roughness={0.55} /></mesh>)}
      <mesh position-y={0.34} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.2, 0.2, 1.64, 36]} /><meshStandardMaterial color="#efe6d3" roughness={0.8} /></mesh>
      <mesh geometry={coil} position-y={0.34} castShadow><meshStandardMaterial color="#c9793a" metalness={0.85} roughness={0.32} /></mesh>
      <mesh position-y={0.66} rotation-z={Math.PI / 2} material={brass} castShadow><cylinderGeometry args={[0.028, 0.028, 1.72, 16]} /></mesh>
      <group position={[x, 0.64, 0]}>
        <mesh castShadow><boxGeometry args={[0.2, 0.17, 0.22]} /><meshPhysicalMaterial color="#d52927" roughness={0.35} clearcoat={0.6} /></mesh>
      </group>
      <Terminal at={[-0.98, 0.34, 0]} material={brass} />
      <Terminal at={[0.98, 0.34, 0]} material={brass} />
      <Readout at={[0, 1.08, 0]} text={`${formatNumber(resistance)} Ω`} />
    </group>
  );
}

function Bulb({ brightness, shadows, brass }: { brightness: number; shadows: boolean; brass: MeshStandardMaterial }) {
  const shape = useDisposable(() => ({
    glass: new LatheGeometry([[0.14, 0], [0.17, 0.08], [0.3, 0.26], [0.4, 0.46], [0.42, 0.6], [0.37, 0.78], [0.23, 0.92], [0.08, 0.975], [0, 0.98]].map(([x, y]) => new Vector2(x, y)), 48),
    base: roundedBox(0.92, 0.16, 1.62, 0.05),
    filament: new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 49 }, (_, index) => new Vector3(-0.13 + (index / 48) * 0.26, 0.5 + Math.sin((index / 48) * Math.PI) * 0.07 + Math.cos(index * 1.05) * 0.018, Math.sin(index * 1.05) * 0.018))), 160, 0.008, 6),
  }));
  const halo = usePainted(256, 256, (pen, size) => {
    const glow = pen.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    glow.addColorStop(0, 'rgb(255 255 255 / 0.95)');
    glow.addColorStop(0.18, 'rgb(255 255 255 / 0.5)');
    glow.addColorStop(0.5, 'rgb(255 255 255 / 0.12)');
    glow.addColorStop(1, 'rgb(255 255 255 / 0)');
    pen.fillStyle = glow;
    pen.fillRect(0, 0, size, size);
  });
  return (
    <group position={[3.05, 0, 0.05]}>
      <mesh geometry={shape.base} position-y={0.08} castShadow receiveShadow><meshStandardMaterial color="#f5f1e8" roughness={0.5} /></mesh>
      <Terminal at={[0, 0.3, -0.67]} material={brass} />
      <Terminal at={[0, 0.3, 0.67]} material={brass} />
      <mesh position-y={0.27} castShadow><cylinderGeometry args={[0.24, 0.27, 0.24, 36]} /><meshStandardMaterial color="#22343f" roughness={0.5} /></mesh>
      {[0, 1, 2, 3].map((ring) => <mesh key={ring} material={brass} position-y={0.41 + ring * 0.042} rotation-x={Math.PI / 2}><torusGeometry args={[0.155, 0.024, 10, 32]} /></mesh>)}
      <group position-y={0.55}>
        <mesh geometry={shape.filament}><meshStandardMaterial color="#5b4a3a" emissive="#ffb347" emissiveIntensity={brightness * 9} toneMapped={false} /></mesh>
        {[-0.13, 0.13].map((x) => <mesh key={x} material={brass} position={[x, 0.24, 0]}><cylinderGeometry args={[0.008, 0.008, 0.52, 8]} /></mesh>)}
        <mesh geometry={shape.glass} renderOrder={3}>
          <meshPhysicalMaterial color="#fff7e6" transparent opacity={0.24 + brightness * 0.3} roughness={0.03} emissive="#ffb63d" emissiveIntensity={brightness * 1.1} depthWrite={false} side={2} />
        </mesh>
        <sprite position={[0, 0.55, 0]} scale={1.1 + brightness * 2.6} renderOrder={4} visible={brightness > 0}>
          <spriteMaterial map={halo} color="#ffc55e" transparent opacity={0.25 + brightness * 0.75} blending={AdditiveBlending} depthWrite={false} depthTest={false} toneMapped={false} />
        </sprite>
        <pointLight position={[0, 0.55, 0]} color="#ffc46b" intensity={brightness * 26} distance={9} decay={2} castShadow={shadows && brightness > 0.3} shadow-mapSize={[512, 512]} shadow-bias={-0.004} />
      </group>
    </group>
  );
}

const SPACING = 0.42;
const FORWARD = new Vector3(0, 1, 0);

/** Arrowheads that move along the wires. Their speed follows the current. */
function Flow({ current, reversed, moving }: { current: number; reversed: boolean; moving: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  const travelled = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const cone = useDisposable(() => ({ shape: new ConeGeometry(0.082, 0.2, 16) }));
  const paths = useMemo(() => WIRES.map(({ from, bend, to }) => {
    const path = curve([from, ...bend, to]);
    path.arcLengthDivisions = 120;
    return { path, length: path.getLength(), count: Math.max(1, Math.floor(path.getLength() / SPACING)) };
  }), []);
  const total = paths.reduce((sum, { count }) => sum + count, 0);
  useEffect(() => invalidate(), [current, reversed, moving, invalidate]);
  useFrame((_, delta) => {
    if (!mesh.current || current === 0) return;
    if (moving) {
      travelled.current += Math.min(delta, 0.05) * (0.25 + current * 2.4) * (reversed ? -1 : 1);
      invalidate();
    }
    const matrix = new Matrix4();
    const turn = new Quaternion();
    const one = new Vector3(1, 1, 1);
    let index = 0;
    for (const { path, length, count } of paths) {
      for (let item = 0; item < count; item += 1) {
        const at = MathUtils.euclideanModulo(item / count + travelled.current / length, 1);
        const tangent = path.getTangentAt(at).multiplyScalar(reversed ? -1 : 1);
        matrix.compose(path.getPointAt(at), turn.setFromUnitVectors(FORWARD, tangent), one);
        mesh.current.setMatrixAt(index, matrix);
        index += 1;
      }
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[cone.shape, undefined, total]} visible={current > 0} frustumCulled={false}>
      <meshStandardMaterial color={reversed ? '#3aa0e8' : '#ffd23f'} emissive={reversed ? '#1f7fd0' : '#ffb400'} emissiveIntensity={0.85} roughness={0.4} />
    </instancedMesh>
  );
}

function Bench({ children }: { children: ReactNode }) {
  const wood = useWoodGrain('#b08a60', '#6b4220', GRAIN);
  const shape = useDisposable(() => ({ top: roundedBox(12, 0.24, 7, 0.07), board: roundedBox(7.9, 0.1, 5.1, 0.05) }));
  return (
    <group>
      <mesh geometry={shape.top} position={[0, -0.22, 0]} receiveShadow><meshPhysicalMaterial map={wood} roughness={0.5} clearcoat={0.25} /></mesh>
      <mesh geometry={shape.board} position={[0, -0.05, 0]} receiveShadow castShadow><meshStandardMaterial color="#5f7f8e" roughness={0.8} /></mesh>
      <mesh position={[0, 4, -7]}><planeGeometry args={[50, 24]} /><meshStandardMaterial color="#345868" roughness={0.95} /></mesh>
      {children}
    </group>
  );
}

/** The circuit on a bench. Readings, needle positions and brightness all come from the calculation. */
export default function CircuitScene(props: SceneProps) {
  const { state, dispatch } = useDemoState();
  const { circuit } = state;
  const readings = readCircuit(circuit);
  const still = props.reducedMotion;
  const leads = useMemo(() => {
    const [red, black] = LEADS[circuit.meter];
    const side = Math.sign(red[0] + black[0]);
    // The leads leave along the bench and rise at the far end, so they never cross the dial.
    const route = (from: Point, to: Point): Point[] => side === 0
      ? [from, [from[0] * 1.6, 0.34, 0.85], [to[0], to[1] + 0.22, to[2] - 0.35], to]
      : [from, [from[0] + side * 0.1, 0.12, 0.78], [side * 1.05, 0.08, 0.62], [(side * 1.05 + to[0]) / 2, 0.12, (0.4 + to[2]) / 2], [to[0], to[1] + 0.3, to[2] + 0.08], to];
    return { red: route([-0.36, 0.26, 0.42], red), black: route([0.36, 0.26, 0.42], black) };
  }, [circuit.meter]);

  return (
    <SceneCanvas {...props} background="#345868" reflections={0.55} camera={{ view: { position: [0, 7.1, 7.3], target: [0, 0.25, -0.05] }, viewKey: 'bench', composedFor: 16 / 9, turn: 0.8, tilt: [0.15, 1.4], zoom: [0.5, 1.1] }}>
      <KeyLight position={[-4, 8, 4]} reach={6} shadowMapSize={props.quality.shadowMapSize} intensity={1.7} />
      <Circuit
        {...{ circuit, readings, leads, still }} moving={props.running && !still} shadows={props.quality.detail > 0.7}
        onToggle={() => dispatch({ type: 'patch', slice: 'circuit', value: { closed: !circuit.closed } })}
      />
    </SceneCanvas>
  );
}

function Circuit({ circuit, readings, leads, still, moving, shadows, onToggle }: {
  circuit: { voltage: number; resistance: number; closed: boolean; meter: VoltmeterPlace; flow: string };
  readings: ReturnType<typeof readCircuit>; leads: { red: Point[]; black: Point[] }; still: boolean; moving: boolean; shadows: boolean; onToggle: () => void;
}) {
  const { brass } = useDisposable(() => ({ brass: new MeshStandardMaterial({ color: '#f0c566', metalness: 0.7, roughness: 0.3 }) }));
  const loops = useMemo(() => WIRES.map(({ from, bend, to, colour }) => ({ points: [from, ...bend, to], colour })), []);
  const plugs = useDisposable(() => ({ shape: new CylinderGeometry(0.06, 0.06, 0.2, 16) }));
  return (
    <Bench>
      <Battery voltage={circuit.voltage} brass={brass} />
      <KnifeSwitch closed={circuit.closed} still={still} brass={brass} onToggle={onToggle} />
      <Rheostat resistance={circuit.resistance} brass={brass} />
      <Bulb brightness={readings.brightness} shadows={shadows} brass={brass} />
      <Dial at={[-3.12, 0, 0.1]} turn={0.35} letter="A" most={1.2} steps={3} minor={4} value={readings.current} unit="A" still={still} terminals={[JOIN.ammeterIn, JOIN.ammeterOut]} brass={brass} />
      <Dial at={[0, 0, -0.05]} turn={0} letter="V" most={12} steps={4} minor={3} value={readings.volts[circuit.meter]} unit="V" still={still} terminals={[[-0.36, 0.28, 0.42], [0.36, 0.28, 0.42]]} brass={brass} />
      {loops.map(({ points, colour }) => <Wire key={points[0].join()} points={points} colour={colour} />)}
      <Wire points={leads.red} colour="#e8574d" thickness={0.026} />
      <Wire points={leads.black} colour="#41535e" thickness={0.026} />
      {[leads.red, leads.black].map((lead, index) => (
        <mesh key={index} geometry={plugs.shape} position={[lead.at(-1)![0], lead.at(-1)![1] + 0.12, lead.at(-1)![2]]} castShadow><meshStandardMaterial color={index ? '#1d2a33' : '#c92a22'} roughness={0.45} /></mesh>
      ))}
      <Flow current={readings.current} reversed={circuit.flow === 'electrons'} moving={moving} />
    </Bench>
  );
}
