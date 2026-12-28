import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import {
  CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, LatheGeometry, MathUtils, Matrix4, Path, Quaternion, Shape,
  SphereGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry, type Group, type InstancedMesh, type Object3D,
} from 'three';
import { CELL_PARTS } from '@/content/demos/cell';
import { useDemoState } from '@/hooks/useDemoState';
import type { CellPart } from '@/lib/demos/demoState';
import { choosePart } from '../playground/PlantCellExplorer';
import SceneCanvas from './SceneCanvas';
import { KeyLight, seeded, useDisposable } from './parts';
import type { SceneProps } from './SceneView';

type Point = [number, number, number];
const WALL_HEIGHT = 1.12;
const JELLY = 0.66;

/* How far each part travels when the cell is pulled apart. */
const APART: Record<CellPart, Point> = {
  wall: [0, -1.35, 0], membrane: [0, -0.6, 0], cytoplasm: [0, 0, 0], vacuole: [0.2, 1.5, 0.2], nucleus: [-1, 1.15, -0.3],
  er: [-0.25, 1.6, -0.6], golgi: [1, 1.3, -0.4], chloroplast: [0, 0.95, 0], mitochondrion: [0, 1.35, 0], ribosome: [0, 0.6, 0],
};

/* Where each label points, inside its own part, and how high its flag stands. */
const FLAGS: Record<CellPart, { at: Point; rise: number }> = {
  wall: { at: [-2.5, WALL_HEIGHT, 2.38], rise: 0.42 },
  membrane: { at: [2.2, WALL_HEIGHT, 2.17], rise: 0.42 },
  nucleus: { at: [-2.1, 1.6, -1.2], rise: 0.6 },
  cytoplasm: { at: [-1.2, JELLY + 0.17, 0.95], rise: 0.6 },
  chloroplast: { at: [0.3, 1.0, 1.72], rise: 0.62 },
  mitochondrion: { at: [2.5, 1.0, 0.45], rise: 0.8 },
  vacuole: { at: [0.7, 1.72, 0.2], rise: 0.6 },
  ribosome: { at: [-2.86, 0.9, -0.35], rise: 0.75 },
  er: { at: [-0.5, 1.3, -1.5], rise: 1.05 },
  golgi: { at: [1.6, 1.3, -1.35], rise: 0.95 },
};

interface Look { selected: CellPart | null; groups: RefObject<Map<CellPart, Group>> }
const LookContext = createContext<Look>({ selected: null, groups: { current: new Map() } });
const PartContext = createContext<CellPart>('wall');
const HIGHLIGHT = new Color('#ffb15e');
const FADE = new Color('#c7d6dc');

interface SkinProps { colour: string; opacity?: number; roughness?: number; clearcoat?: number; bothSides?: boolean }

/** The material of a part. It glows when chosen and steps back when another part is. */
function Skin({ colour, opacity = 1, roughness = 0.45, clearcoat = 0.35, bothSides }: SkinProps) {
  const { selected } = useContext(LookContext);
  const part = useContext(PartContext);
  const chosen = selected === part;
  const shown = useMemo(() => {
    const base = new Color(colour);
    return selected && !chosen ? base.lerp(FADE, 0.5) : base;
  }, [colour, selected, chosen]);
  return (
    <meshPhysicalMaterial
      color={shown} roughness={roughness} clearcoat={clearcoat} clearcoatRoughness={0.3}
      emissive={HIGHLIGHT} emissiveIntensity={chosen ? 0.26 : 0}
      transparent={opacity < 1} opacity={chosen && opacity < 1 ? Math.min(1, opacity + 0.2) : opacity} depthWrite={opacity === 1}
      side={bothSides ? DoubleSide : undefined}
    />
  );
}

/** One part of the cell. It slides to its place in the pulled-apart view. */
function Part({ id, travelsWith, apart, still, children }: { id: CellPart; travelsWith?: CellPart; apart: boolean; still: boolean; children: ReactNode }) {
  const { groups } = useContext(LookContext);
  const group = useRef<Group>(null);
  const amount = useRef(apart ? 1 : 0);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    const parts = groups.current;
    if (!group.current || travelsWith) return;
    parts.set(id, group.current);
    return () => {
      parts.delete(id);
    };
  }, [id, travelsWith, groups]);
  useEffect(() => invalidate(), [apart, invalidate]);
  useFrame((_, delta) => {
    const goal = apart ? 1 : 0;
    if (amount.current !== goal) {
      amount.current = still || Math.abs(goal - amount.current) < 0.002 ? goal : MathUtils.damp(amount.current, goal, 5.5, Math.min(delta, 0.05));
      invalidate();
    }
    const [x, y, z] = APART[travelsWith ?? id];
    group.current?.position.set(x * amount.current, y * amount.current, z * amount.current);
  });
  return <PartContext.Provider value={id}><group ref={group} userData={{ part: id }}>{children}</group></PartContext.Provider>;
}

function roundedOutline<T extends Shape | Path>(path: T, width: number, depth: number, radius: number): T {
  const x = width / 2;
  const y = depth / 2;
  path.moveTo(-x + radius, -y);
  path.lineTo(x - radius, -y).quadraticCurveTo(x, -y, x, -y + radius);
  path.lineTo(x, y - radius).quadraticCurveTo(x, y, x - radius, y);
  path.lineTo(-x + radius, y).quadraticCurveTo(-x, y, -x, y - radius);
  path.lineTo(-x, -y + radius).quadraticCurveTo(-x, -y, -x + radius, -y);
  return path;
}

/** An upright rounded box. With `inner` it is hollow, like a tray without a base. */
function tray(width: number, depth: number, height: number, radius: number, inner?: number, bevel = 0.05): BufferGeometry {
  const shape = roundedOutline(new Shape(), width, depth, radius);
  if (inner) shape.holes.push(roundedOutline(new Path(), width - inner * 2, depth - inner * 2, Math.max(0.1, radius - inner)));
  return new ExtrudeGeometry(shape, { depth: height - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20 })
    .translate(0, 0, bevel).rotateX(-Math.PI / 2);
}

/** A sphere pushed gently out of shape, so nothing alive looks machined. */
function blob(size: Point, wobble: number): BufferGeometry {
  const geometry = new SphereGeometry(1, 64, 48);
  const position = geometry.attributes.position;
  const point = new Vector3();
  for (let index = 0; index < position.count; index += 1) {
    point.fromBufferAttribute(position, index);
    const bump = 1 + wobble * (Math.sin(point.x * 2.6 + 1) * Math.cos(point.z * 3.1) + 0.5 * Math.sin(point.y * 4 + point.x * 2));
    position.setXYZ(index, point.x * bump * size[0], point.y * bump * size[1], point.z * bump * size[2]);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A curved, flattened sheet with rounded edges, wrapped around a centre. */
function sheet(radius: number, height: number, thickness: number, from: number, length: number): BufferGeometry {
  const profile = Array.from({ length: 21 }, (_, index) => {
    const turn = (index / 20) * Math.PI * 2;
    return new Vector2(radius + Math.cos(turn) * thickness, Math.sign(Math.sin(turn)) * Math.abs(Math.sin(turn)) ** 0.45 * height);
  });
  return new LatheGeometry(profile, 40, from, length);
}

function cristae(): BufferGeometry {
  const points = Array.from({ length: 15 }, (_, index) => new Vector3(-0.27 + index * 0.0386, 0.03, index % 2 ? 0.1 : -0.1));
  return new TubeGeometry(new CatmullRomCurve3(points, false, 'catmullrom', 0.35), 120, 0.024, 8);
}

const CHLOROPLASTS: { at: Point; turn: number }[] = [
  { at: [-2.5, 0.78, 0.35], turn: 1.45 }, { at: [-2.0, 0.72, 1.6], turn: -0.2 }, { at: [0.3, 0.7, 1.72], turn: 0.05 },
  { at: [2.45, 0.74, 1.45], turn: 1.2 }, { at: [2.5, 0.78, -0.62], turn: 1.35 }, { at: [0.35, 0.72, -1.72], turn: 0.12 },
];
const MITOCHONDRIA: { at: Point; turn: number }[] = [
  { at: [-0.85, 0.76, 1.72], turn: 0.25 }, { at: [2.5, 0.8, 0.45], turn: 1.3 }, { at: [1.5, 0.72, 1.75], turn: -0.35 }, { at: [2.3, 0.75, -1.6], turn: 0.5 },
];
const UP = new Vector3(0, 1, 0);

/* The slice taken out of the nucleus faces the first view, so the nucleolus can be seen. */
const CUT = 1.45;
const CUT_FROM = Math.PI / 2 + 0.35 + CUT / 2;

/** Places many copies of one shape in a single draw. */
function Copies({ geometry, matrices, children, shadow }: { geometry: BufferGeometry; matrices: Matrix4[]; children: ReactNode; shadow?: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    matrices.forEach((matrix, index) => mesh.current!.setMatrixAt(index, matrix));
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [matrices]);
  return <instancedMesh ref={mesh} args={[geometry, undefined, matrices.length]} castShadow={shadow}>{children}</instancedMesh>;
}

function Organelles({ detail, apart, still }: { detail: number; apart: boolean; still: boolean }) {
  const shapes = useDisposable(() => ({
    wall: tray(7.1, 5, WALL_HEIGHT, 0.85, 0.24),
    floor: tray(7.1, 5, 0.16, 0.85),
    membrane: tray(6.56, 4.46, WALL_HEIGHT - 0.12, 0.66, 0.07, 0.02),
    jelly: tray(6.38, 4.28, JELLY, 0.6),
    vacuole: blob([1.42, 0.86, 1.02], 0.045),
    nucleus: new SphereGeometry(0.78, 64, 48, CUT_FROM, Math.PI * 2 - CUT),
    lining: new SphereGeometry(0.72, 48, 36, CUT_FROM, Math.PI * 2 - CUT),
    nucleolus: new SphereGeometry(0.27, 40, 32),
    pore: new CylinderGeometry(0.03, 0.03, 0.03, 10),
    er: sheet(0.98, 0.42, 0.05, 0.62, 1.75),
    er2: sheet(1.2, 0.4, 0.05, 0.7, 1.6),
    er3: sheet(1.42, 0.36, 0.05, 0.82, 1.4),
    er4: sheet(1.63, 0.3, 0.05, 0.95, 1.15),
    chloroplast: new SphereGeometry(1, 48, 32).scale(0.56, 0.27, 0.31),
    disc: new CylinderGeometry(0.075, 0.075, 0.024, 18),
    mitochondrion: new CapsuleGeometry(0.17, 0.34, 12, 28).rotateZ(Math.PI / 2),
    fold: cristae(),
    sac: sheet(0.9, 0.17, 0.045, -0.62, 1.24),
    ball: new SphereGeometry(1, 20, 14),
    bead: new SphereGeometry(0.042, 10, 8),
  }));

  const discs = useMemo(() => {
    const matrices: Matrix4[] = [];
    for (const { at, turn } of CHLOROPLASTS) {
      const place = new Matrix4().makeRotationY(turn).setPosition(...at);
      for (const [x, z, count] of [[-0.33, 0.02, 4], [-0.16, -0.1, 6], [-0.14, 0.11, 5], [0.03, 0.02, 7], [0.19, -0.1, 5], [0.2, 0.1, 6], [0.35, 0, 4]]) {
        for (let disc = 0; disc < count; disc += 1) matrices.push(place.clone().multiply(new Matrix4().makeTranslation(x, (disc - (count - 1) / 2) * 0.034, z)));
      }
    }
    return matrices;
  }, []);

  const pores = useMemo(() => Array.from({ length: 60 }, (_, index) => {
    // Evenly spread points on a sphere, kept to the part that has not been cut away.
    const y = 1 - (index + 0.5) / 30;
    const turn = index * 2.39996;
    const direction = new Vector3(Math.cos(turn) * Math.sqrt(1 - y * y), y, Math.sin(turn) * Math.sqrt(1 - y * y));
    return direction;
  }).filter(({ x, z }) => Math.abs(MathUtils.euclideanModulo(Math.atan2(z, -x) - (CUT_FROM - CUT / 2) + Math.PI, Math.PI * 2) - Math.PI) > CUT / 2 + 0.06).map((direction) => {
    return new Matrix4().compose(direction.clone().multiplyScalar(0.785), new Quaternion().setFromUnitVectors(UP, direction), new Vector3(1, 1, 1));
  }), []);

  const beads = useMemo(() => {
    const free: Matrix4[] = [];
    const attached: Matrix4[] = [];
    const random = seeded(11);
    // Free in the cytoplasm, clear of the vacuole and the nucleus.
    while (free.length < 170 * detail) {
      const x = (random() - 0.5) * 5.9;
      const z = (random() - 0.5) * 3.8;
      if (((x - 0.5) / 1.6) ** 2 + ((z - 0.2) / 1.2) ** 2 < 1 || Math.hypot(x + 1.9, z + 1.05) < 0.95) continue;
      free.push(new Matrix4().makeTranslation(x, 0.4 + random() * 0.45, z));
    }
    // On the rough endoplasmic reticulum.
    for (const [radius, half, from, length] of [[0.98, 0.34, 0.7, 1.55], [1.2, 0.32, 0.8, 1.4], [1.42, 0.28, 0.9, 1.2]]) {
      for (let index = 0; index < 34 * detail; index += 1) {
        const turn = from + random() * length;
        const side = random() > 0.5 ? 0.075 : -0.075;
        attached.push(new Matrix4().makeTranslation(-1.9 + Math.sin(turn) * (radius + side), 0.92 + (random() * 2 - 1) * half, -1.05 + Math.cos(turn) * (radius + side)));
      }
    }
    return { free, attached };
  }, [detail]);

  const shared = { apart, still };
  return (
    <>
      <Part id="wall" {...shared}>
        <mesh geometry={shapes.wall} castShadow receiveShadow><Skin colour="#6f9f4f" roughness={0.66} /></mesh>
        <mesh geometry={shapes.floor} receiveShadow><Skin colour="#97c274" roughness={0.7} /></mesh>
      </Part>
      <Part id="membrane" {...shared}>
        <mesh geometry={shapes.membrane} position-y={0.14} castShadow receiveShadow><Skin colour="#e8a94c" roughness={0.35} /></mesh>
      </Part>
      <Part id="cytoplasm" {...shared}>
        <mesh geometry={shapes.jelly} position-y={0.17} renderOrder={3}><Skin colour="#cfe9b8" opacity={0.42} roughness={0.12} clearcoat={0.9} /></mesh>
      </Part>
      <Part id="vacuole" {...shared}>
        <mesh geometry={shapes.vacuole} position={[0.5, 0.92, 0.2]} castShadow renderOrder={2}><Skin colour="#69b7dc" opacity={0.78} roughness={0.08} clearcoat={1} /></mesh>
      </Part>
      <Part id="nucleus" {...shared}>
        <group position={[-1.9, 0.9, -1.05]}>
          <mesh geometry={shapes.nucleus} castShadow receiveShadow><Skin colour="#8f6bb5" bothSides /></mesh>
          <mesh geometry={shapes.lining}><Skin colour="#c9aee0" bothSides /></mesh>
          <mesh geometry={shapes.nucleolus} position={[-0.08, 0.02, 0.1]} castShadow><Skin colour="#54307a" /></mesh>
          <Copies geometry={shapes.pore} matrices={pores}><Skin colour="#54307a" /></Copies>
        </group>
      </Part>
      <Part id="er" {...shared}>
        <group position={[-1.9, 0.92, -1.05]}>
          {[shapes.er, shapes.er2, shapes.er3, shapes.er4].map((geometry, index) => (
            <mesh key={index} geometry={geometry} castShadow receiveShadow><Skin colour={index % 2 ? '#e0899e' : '#d06d87'} bothSides /></mesh>
          ))}
        </group>
      </Part>
      <Part id="golgi" {...shared}>
        <group position={[1.42, 0.96, -2.12]}>
          {[0, 1, 2, 3, 4].map((index) => (
            <mesh key={index} geometry={shapes.sac} position={[0, 0, index * 0.13]} scale={[1 - Math.abs(index - 1.5) * 0.12, 1 - Math.abs(index - 1.5) * 0.08, 0.72]} castShadow receiveShadow><Skin colour={index % 2 ? '#f2c14e' : '#e2a52a'} bothSides /></mesh>
          ))}
          {([[0.72, 0.15, 0.95, 0.075], [0.6, -0.12, 1.12, 0.055], [-0.62, 0.1, 1.1, 0.065], [-0.75, -0.05, 0.86, 0.05], [0.1, 0.24, 1.42, 0.06]] as const).map(([x, y, z, size]) => (
            <mesh key={`${x}${z}`} geometry={shapes.ball} position={[x, y, z]} scale={size} castShadow><Skin colour="#f2c14e" /></mesh>
          ))}
        </group>
      </Part>
      <Part id="chloroplast" {...shared}>
        {CHLOROPLASTS.map(({ at, turn }) => (
          <mesh key={at.join()} geometry={shapes.chloroplast} position={at} rotation-y={turn} castShadow renderOrder={1}><Skin colour="#62b84f" opacity={0.6} roughness={0.2} clearcoat={0.8} /></mesh>
        ))}
        <Copies geometry={shapes.disc} matrices={discs}><Skin colour="#1f6b2c" /></Copies>
      </Part>
      <Part id="mitochondrion" {...shared}>
        {MITOCHONDRIA.map(({ at, turn }) => (
          <group key={at.join()} position={at} rotation-y={turn}>
            <mesh geometry={shapes.mitochondrion} castShadow renderOrder={1}><Skin colour="#f08a5b" opacity={0.62} roughness={0.25} /></mesh>
            <mesh geometry={shapes.fold}><Skin colour="#a83f16" /></mesh>
          </group>
        ))}
      </Part>
      <Part id="ribosome" {...shared}>
        <Copies geometry={shapes.bead} matrices={beads.free}><Skin colour="#22384a" /></Copies>
      </Part>
      <Part id="ribosome" travelsWith="er" {...shared}>
        <Copies geometry={shapes.bead} matrices={beads.attached}><Skin colour="#22384a" /></Copies>
      </Part>
    </>
  );
}

const partOf = (object: Object3D | null): CellPart | null => {
  for (let node = object; node; node = node.parent) if (node.userData.part) return node.userData.part as CellPart;
  return null;
};

/** The part someone means when they press on the picture. Jelly in front of a part does not count. */
function pick(event: ThreeEvent<MouseEvent>): CellPart | null {
  const hits = event.intersections.map(({ object }) => partOf(object)).filter((part) => part !== null);
  if (hits[0] !== 'cytoplasm') return hits[0] ?? null;
  return hits.find((part) => part !== 'cytoplasm' && part !== 'wall' && part !== 'membrane') ?? 'cytoplasm';
}

/** Moves the page's label elements to follow the parts. */
function LabelTracker({ layer, groups }: { layer: RefObject<HTMLDivElement | null>; groups: RefObject<Map<CellPart, Group>> }) {
  const { camera, size } = useThree();
  useFrame(() => {
    const point = new Vector3();
    const place = (group: Group, [x, y, z]: Point) => {
      point.set(x, y, z).applyMatrix4(group.matrixWorld).project(camera);
      return [((point.x + 1) / 2) * size.width, ((1 - point.y) / 2) * size.height] as const;
    };
    for (const { id } of CELL_PARTS) {
      const group = groups.current.get(id);
      const flag = layer.current?.querySelector<HTMLElement>(`[data-flag="${id}"]`);
      if (!group || !flag) continue;
      group.updateWorldMatrix(true, false);
      const { at, rise } = FLAGS[id];
      const [x, y] = place(group, at);
      const [topX, topY] = place(group, [at[0], at[1] + rise, at[2]]);
      flag.style.transform = `translate(${topX.toFixed(1)}px, ${topY.toFixed(1)}px)`;
      const pole = flag.firstElementChild as HTMLElement;
      pole.style.height = `${Math.hypot(x - topX, y - topY).toFixed(1)}px`;
      pole.style.transform = `rotate(${(Math.atan2(topX - x, y - topY) * 180) / Math.PI}deg)`;
    }
  });
  return null;
}

/** The plant cell with its top taken off. Every shape is made in code, so there is no model to download. */
export default function PlantCellScene(props: SceneProps) {
  const { state, dispatch } = useDemoState();
  const { cell } = state;
  const layer = useRef<HTMLDivElement>(null);
  const groups = useRef(new Map<CellPart, Group>());
  const look = useMemo(() => ({ selected: cell.selected, groups }), [cell.selected]);
  const view = cell.exploded
    ? { position: [0, 9.6, 13.2] as Point, target: [0, 1.1, -0.2] as Point }
    : { position: [0, 10, 8.4] as Point, target: [0, 0.75, -0.25] as Point };

  return (
    <SceneCanvas
      {...props} background="#e4edf1" reflections={0.85} zoomButtons
      camera={{ view, viewKey: `${cell.exploded}-${cell.cameraResets}`, composedFor: 4 / 3, zoom: [0.38, 1.2], tilt: [0.05, 1.45] }}
      overlay={
        cell.labels && (
          <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {CELL_PARTS.map((part, index) => (
              <div key={part.id} data-flag={part.id} className="absolute left-0 top-0">
                <span className="absolute left-[-0.75px] top-0 w-[1.5px] origin-top bg-navy" />
                {/* The list of parts is the keyboard route, so the tag only takes a pointer. */}
                <span
                  onClick={() => dispatch({ type: 'patch', slice: 'cell', value: choosePart(cell, part.id) })}
                  className={`pointer-events-auto absolute left-0 top-0 grid -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center whitespace-nowrap rounded-md font-semibold ring-1 ring-navy/25 max-sm:size-6 max-sm:rounded-full max-sm:text-xs sm:px-2 sm:py-0.5 sm:text-[13px] ${cell.selected === part.id ? 'bg-brand text-navy' : 'bg-white text-navy'}`}>
                  <span className="max-sm:hidden">{part.name}</span>
                  <span className="sm:hidden">{index + 1}</span>
                </span>
              </div>
            ))}
          </div>
        )
      }
    >
      <KeyLight position={[-4.5, 9, 4]} reach={6} shadowMapSize={props.quality.shadowMapSize} intensity={2} />
      <LookContext.Provider value={look}>
        <group
          onClick={(event) => {
            event.stopPropagation();
            // A drag that turned the cell is not a choice.
            const part = event.delta > 6 ? null : pick(event);
            if (part) dispatch({ type: 'patch', slice: 'cell', value: choosePart(cell, part) });
          }}
        >
          <Organelles detail={props.quality.detail} apart={cell.exploded} still={props.reducedMotion} />
        </group>
      </LookContext.Provider>
      <mesh position-y={cell.exploded ? -1.6 : -0.12} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[14, 64]} /><meshStandardMaterial color="#dfe9ed" roughness={0.95} /></mesh>
      <LabelTracker layer={layer} groups={groups} />
      <Redraw watch={cell} />
    </SceneCanvas>
  );
}

function Redraw({ watch }: { watch: unknown }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [watch, invalidate]);
  return null;
}
