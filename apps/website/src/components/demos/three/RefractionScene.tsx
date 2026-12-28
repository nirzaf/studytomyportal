import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, CylinderGeometry, EdgesGeometry, MeshStandardMaterial, RingGeometry, BoxGeometry, type Texture } from 'three';
import { useDemoState } from '@/hooks/useDemoState';
import { formatNumber } from '@/lib/demos/mathematics';
import { traceRay } from '@/lib/demos/opticsPhysics';
import SceneCanvas from './SceneCanvas';
import { KeyLight, pageFont, roundedBox, useDisposable, usePainted } from './parts';
import type { SceneProps } from './SceneView';

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const RADIUS = 2.35;
const REACH = 2.8;
const RED = '#ff3b30';

/** One straight beam from the meeting point, with a soft glow around it. */
function Beam({ angle, length, strength, glow }: { angle: number; length: number; strength: number; glow: Texture }) {
  // `angle` is measured clockwise from straight up.
  if (strength <= 0) return null;
  const direction = [Math.sin(angle), Math.cos(angle)] as const;
  const at: [number, number, number] = [(direction[0] * length) / 2, (direction[1] * length) / 2, 0];
  return (
    <group position={at} rotation-z={-angle}>
      <mesh renderOrder={6}><cylinderGeometry args={[0.026, 0.026, length, 12]} /><meshBasicMaterial color={RED} transparent opacity={0.25 + strength * 0.75} toneMapped={false} /></mesh>
      <mesh renderOrder={5}><planeGeometry args={[0.85, length]} /><meshBasicMaterial map={glow} color={RED} transparent opacity={strength * 0.8} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
    </group>
  );
}

function Beams({ angle, out, reflectedShare }: { angle: number; out: number | null; reflectedShare: number }) {
  const glow = usePainted(128, 4, (pen, width, height) => {
    const across = pen.createLinearGradient(0, 0, width, 0);
    for (let step = 0; step <= 16; step += 1) across.addColorStop(step / 16, `rgb(255 255 255 / ${Math.exp(-(((step - 8) / 2.9) ** 2)).toFixed(3)})`);
    pen.fillStyle = across;
    pen.fillRect(0, 0, width, height);
  });
  return (
    <>
      <Beam angle={-angle} length={REACH} strength={1} glow={glow} />
      <Beam angle={angle} length={REACH * 1.18} strength={reflectedShare} glow={glow} />
      {out !== null && <Beam angle={Math.PI - out} length={REACH * 1.18} strength={1 - reflectedShare} glow={glow} />}
    </>
  );
}

function AngleMark({ from, to, radius, text }: { from: number; to: number; radius: number; text: string }) {
  const length = Math.abs(to - from);
  const start = Math.PI / 2 - Math.max(from, to);
  const geometry = useMemo(() => new RingGeometry(radius - 0.022, radius + 0.022, 48, 1, start, Math.max(0.001, length)), [radius, start, length]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const map = usePainted(256, 112, (pen, width, height) => {
    pen.font = pageFont(700, 62);
    const wide = pen.measureText(text).width + 36;
    pen.fillStyle = '#fff';
    pen.beginPath();
    pen.roundRect((width - wide) / 2, 12, wide, height - 24, 20);
    pen.fill();
    pen.fillStyle = '#01304c';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText(text, width / 2, height / 2 + 3);
  }, text);
  if (length < 0.03) return null;
  // A narrow angle has no room for its label, so the label goes just outside the ray.
  const side = Math.sign(to - from);
  const place = length < radians(44) ? to + side * radians(21) : (from + to) / 2;
  const away = radius + 0.42;
  return (
    <group position-z={0.02}>
      <mesh geometry={geometry} renderOrder={7}><meshBasicMaterial color="#ffd9b8" transparent depthTest={false} toneMapped={false} /></mesh>
      <sprite position={[Math.sin(place) * away, Math.cos(place) * away, 0.1]} scale={[0.86, 0.376, 1]} renderOrder={8}><spriteMaterial map={map} depthTest={false} toneMapped={false} /></sprite>
    </group>
  );
}

const BLOCK = { width: 8.8, height: 3.3, depth: 0.9 };

/** Clear, tinted more deeply as the refractive index rises. Air has no block at all. */
function Medium({ index, side }: { index: number; side: 1 | -1 }) {
  const shape = useDisposable(() => {
    const box = new BoxGeometry(BLOCK.width, BLOCK.height, BLOCK.depth);
    return { block: roundedBox(BLOCK.width, BLOCK.height, BLOCK.depth, 0.05), box, edges: new EdgesGeometry(box) };
  });
  const sheen = usePainted(512, 256, (pen, width, height) => {
    // Light falling across a polished face, brightest near one corner.
    const fall = pen.createLinearGradient(0, 0, width, height);
    fall.addColorStop(0, 'rgb(255 255 255 / 0.5)');
    fall.addColorStop(0.32, 'rgb(255 255 255 / 0.1)');
    fall.addColorStop(0.42, 'rgb(255 255 255 / 0.24)');
    fall.addColorStop(0.5, 'rgb(255 255 255 / 0.05)');
    fall.addColorStop(1, 'rgb(255 255 255 / 0.2)');
    pen.fillStyle = fall;
    pen.fillRect(0, 0, width, height);
  });
  if (index < 1.005) return null;
  const amount = Math.min(1, (index - 1) / 1.5);
  const water = Math.abs(index - 1.33) < 0.005;
  return (
    <group position={[0, (side * BLOCK.height) / 2, 0]}>
      <mesh geometry={shape.block} renderOrder={2}>
        <meshPhysicalMaterial
          color={water ? '#2f9fd6' : '#6fd3d8'} transparent opacity={0.2 + amount * 0.34} roughness={water ? 0.14 : 0.03} ior={Math.min(2.3, index)}
          clearcoat={1} clearcoatRoughness={0.02} depthWrite={false}
        />
      </mesh>
      <mesh position-z={BLOCK.depth / 2 + 0.004} renderOrder={3}><planeGeometry args={[BLOCK.width, BLOCK.height]} /><meshBasicMaterial map={sheen} color={water ? '#8fd6f7' : '#d3fbff'} transparent opacity={0.3} depthWrite={false} toneMapped={false} /></mesh>
      <lineSegments geometry={shape.edges} renderOrder={4}><lineBasicMaterial color="#d9f8ff" transparent opacity={0.55} depthWrite={false} toneMapped={false} /></lineSegments>
    </group>
  );
}

function Protractor() {
  const map = usePainted(2048, 2048, (pen, size) => {
    const centre = size / 2;
    const outer = size * 0.485;
    pen.fillStyle = '#14475f';
    pen.beginPath();
    pen.arc(centre, centre, outer, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = pen.fillStyle = '#e6f1f6';
    pen.lineWidth = 6;
    pen.stroke();
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.translate(centre, centre);
    for (let degree = 0; degree < 360; degree += 1) {
      const long = degree % 10 === 0;
      const middle = degree % 5 === 0;
      pen.save();
      pen.rotate(radians(degree));
      pen.globalAlpha = long ? 1 : 0.7;
      pen.lineWidth = long ? 6 : 3;
      pen.beginPath();
      pen.moveTo(0, -outer);
      pen.lineTo(0, -outer + (long ? 58 : middle ? 40 : 26));
      pen.stroke();
      if (long) {
        const fromNormal = degree <= 90 ? degree : degree <= 180 ? 180 - degree : degree <= 270 ? degree - 180 : 360 - degree;
        pen.translate(0, -outer + 96);
        pen.rotate(-radians(degree));
        pen.font = pageFont(600, 44);
        pen.fillText(String(fromNormal), 0, 0);
      }
      pen.restore();
    }
    pen.globalAlpha = 0.9;
    pen.setLineDash([34, 24]);
    pen.lineWidth = 7;
    pen.beginPath();
    pen.moveTo(0, -outer + 130);
    pen.lineTo(0, outer - 130);
    pen.stroke();
    pen.setLineDash([]);
    pen.globalAlpha = 1;
    pen.setTransform(1, 0, 0, 1, 0, 0);
  });
  return (
    <mesh position-z={-0.52} receiveShadow><circleGeometry args={[RADIUS / 0.97, 96]} /><meshStandardMaterial map={map} roughness={0.7} transparent /></mesh>
  );
}

function Laser({ angle }: { angle: number }) {
  const shape = useDisposable(() => ({
    body: new CylinderGeometry(0.17, 0.17, 1, 40),
    ring: new CylinderGeometry(0.185, 0.185, 0.09, 40),
    nose: new CylinderGeometry(0.17, 0.085, 0.16, 40),
    metal: new MeshStandardMaterial({ color: '#dfe5e8', metalness: 0.9, roughness: 0.28 }),
  }));
  return (
    <group rotation-z={angle}>
      <group position-y={REACH + 0.5}>
        <mesh geometry={shape.body} castShadow><meshPhysicalMaterial color="#26414f" roughness={0.35} clearcoat={0.7} /></mesh>
        <mesh geometry={shape.ring} material={shape.metal} position-y={0.36} castShadow />
        <mesh geometry={shape.ring} material={shape.metal} position-y={-0.32} castShadow />
        <mesh geometry={shape.nose} material={shape.metal} position-y={-0.56} castShadow />
        <mesh position={[0, 0.1, 0.165]}><boxGeometry args={[0.11, 0.24, 0.05]} /><meshStandardMaterial color="#f27b1f" emissive="#f27b1f" emissiveIntensity={0.6} /></mesh>
      </group>
    </group>
  );
}

/** The light bench in a darkened room, with beams drawn from the calculated angles. */
export default function RefractionScene(props: SceneProps) {
  const { state } = useDemoState();
  const { optics } = state;
  const result = traceRay(optics);
  const angle = radians(result.incidence);
  const out = result.refraction === null ? null : radians(result.refraction);
  return (
    <SceneCanvas {...props} background="#12384d" reflections={0.45} camera={{ view: { position: [0.75, 0.5, 13.3], target: [0, 0, 0] }, viewKey: 'bench', composedFor: 4 / 3 }}>
      <KeyLight position={[-3, 6, 7]} reach={6} shadowMapSize={props.quality.shadowMapSize} intensity={1.5} />
      <mesh position-z={-1.1} receiveShadow><planeGeometry args={[40, 30]} /><meshStandardMaterial color="#1d5673" roughness={0.9} /></mesh>
      <Protractor />
      <Medium index={optics.fromIndex} side={1} />
      <Medium index={optics.toIndex} side={-1} />
      <mesh position-z={0.46} renderOrder={4}><boxGeometry args={[8.8, 0.022, 0.02]} /><meshBasicMaterial color="#e9fbff" transparent opacity={0.75} toneMapped={false} /></mesh>
      <Beams angle={angle} out={out} reflectedShare={result.reflectedShare} />
      <mesh renderOrder={7}><sphereGeometry args={[0.075, 20, 16]} /><meshBasicMaterial color="#fff1ee" toneMapped={false} /></mesh>
      <mesh renderOrder={6}><sphereGeometry args={[0.2, 20, 16]} /><meshBasicMaterial color={RED} transparent opacity={0.3} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
      <Laser angle={angle} />
      <AngleMark from={0} to={-angle} radius={0.95} text={`${formatNumber(result.incidence, 1)}°`} />
      {result.reflectedShare > 0 && <AngleMark from={0} to={angle} radius={1.15} text={`${formatNumber(result.reflection, 1)}°`} />}
      {out !== null && <AngleMark from={Math.PI} to={Math.PI - out} radius={0.95} text={`${formatNumber(out * (180 / Math.PI), 1)}°`} />}
      <Redraw watch={optics} />
    </SceneCanvas>
  );
}

function Redraw({ watch }: { watch: unknown }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [watch, invalidate]);
  return null;
}
