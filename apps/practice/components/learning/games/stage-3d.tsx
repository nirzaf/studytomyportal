import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  BackSide,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  FrontSide,
  Fog,
  MathUtils,
  NeutralToneMapping,
  type Mesh,
  type MeshStandardMaterial,
  PCFShadowMap,
  PMREMGenerator,
  Quaternion,
  SphereGeometry,
  Spherical,
  Vector3,
  type DirectionalLight,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { solidFinish, solidShape } from '@/lib/three-d/geometry';
import {
  ENTRANCE_SECONDS,
  TWEEN_SECONDS,
  easeOut,
  easeOutBack,
  entranceDelay,
  glides,
  idleOffset,
  idleStrength,
  solidKeys,
  StageClock,
} from '@/lib/three-d/motion';
import {
  TIERS,
  deviceTier,
  prefersStill,
  type TierSettings,
} from '@/lib/three-d/quality';
import { planetTexture } from '@/lib/three-d/planet-texture';
import { PRINT_FONT, printTexture } from '@/lib/three-d/print-texture';
import {
  rotation,
  type Lamp,
  type Lighting,
  type Model3D,
  type Print,
  type Solid,
} from '@/lib/three-d/model';

/*
 * Draws a game's model with Three.js through React Three Fiber, on WebGL2.
 * The parent keeps the flat picture ready and shows it again if this view fails.
 * It draws only when something changes, to save phone batteries.
 */

const START = { yaw: 25, pitch: 22 };
const MIN_DISTANCE = 1.5;
const MAX_DISTANCE = 12;
/** Point lights cost every pixel a little, so a scene may use only a few. */
const MAX_LAMPS = 4;

/** What every solid in the scene shares: the clock and whether to move. */
interface Motion {
  readonly clock: StageClock;
  /** False with reduced motion: every change is instant and nothing idles. */
  readonly live: boolean;
  /** Seconds, from the stage's clock, when the first picture appeared. */
  readonly opened: number;
  /** When idle motion started and when it stops, on the same clock. */
  readonly idle: { start: number; until: number };
  readonly lowest: number;
  readonly highest: number;
}

interface Shown {
  position: Vector3;
  quaternion: Quaternion;
  size: Vector3;
  color: Color;
  opacity: number;
  glow: number;
}

const shownOf = (solid: Solid, quaternion: Quaternion): Shown => ({
  position: new Vector3(...solid.at),
  quaternion: quaternion.clone(),
  size: new Vector3(...solid.size.map((s) => Math.max(s, 0.001))),
  color: new Color(solid.color),
  opacity: 1 - Math.min(0.9, Math.max(0, solid.clear ?? 0)),
  glow: Math.min(1, Math.max(0, solid.glow ?? 0)),
});

const UP = new Vector3(0, 1, 0);
const FORWARD = new Vector3(0, 0, 1);
const spinTurn = new Quaternion();
const swayTurn = new Quaternion();

function SolidMesh({
  solid,
  index,
  motion,
}: {
  solid: Solid;
  index: number;
  motion: Motion;
}) {
  const finish = solidFinish(solid);
  const map = useMemo(
    () => (solid.surface ? planetTexture(solid.surface) : null),
    [solid.surface],
  );
  useEffect(() => () => map?.dispose(), [map]);
  const [y = 0, x = 0, z = 0] = solid.turn ?? [];
  const quaternion = useMemo(() => {
    const turn = rotation(solid.turn ? [y, x, z] : undefined);
    return turn ? new Quaternion(...turn) : new Quaternion();
    // The rotation depends only on these three numbers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [y, x, z, !!solid.turn]);
  const shape = solidShape(solid);
  const see = finish.opacity < 1;
  const mesh = useRef<Mesh>(null);
  const material = useRef<MeshStandardMaterial>(null);
  const invalidate = useThree((state) => state.invalidate);
  const clock = motion.clock;

  // What is on screen now, and the glide from it to the solid's new state.
  const shown = useRef<Shown | null>(null);
  const glide = useRef<{ from: Shown; start: number } | null>(null);
  const born = useRef<number | null>(null);
  // A new target only when what is drawn changes, not on every new array.
  const [ax, ay, az] = solid.at;
  const [sw, sh, sd] = solid.size;
  const { color, clear, glow } = solid;
  const target = useMemo(
    () =>
      shownOf(
        {
          shape: 'box',
          at: [ax, ay, az],
          size: [sw, sh, sd],
          color,
          clear,
          glow,
        },
        quaternion,
      ),
    [ax, ay, az, sw, sh, sd, color, clear, glow, quaternion],
  );
  const phase = useMemo(() => index * 1.7, [index]);

  useLayoutEffect(() => {
    const now = clock.time;
    const smooth =
      shown.current &&
      glides(
        shown.current.position.distanceTo(target.position),
        shown.current.quaternion.angleTo(target.quaternion),
        solid.glide,
      );
    if (shown.current && motion.live && !smooth) {
      // Too far, or turned too far, to glide honestly: pop into the new place.
      shown.current = {
        position: target.position.clone(),
        quaternion: target.quaternion.clone(),
        size: target.size.clone(),
        color: target.color.clone(),
        opacity: target.opacity,
        glow: target.glow,
      };
      glide.current = null;
      born.current = now;
    } else if (shown.current && motion.live) {
      glide.current = {
        from: {
          position: shown.current.position.clone(),
          quaternion: shown.current.quaternion.clone(),
          size: shown.current.size.clone(),
          color: shown.current.color.clone(),
          opacity: shown.current.opacity,
          glow: shown.current.glow,
        },
        start: now,
      };
    } else if (!shown.current) {
      shown.current = {
        position: target.position.clone(),
        quaternion: target.quaternion.clone(),
        size: target.size.clone(),
        color: target.color.clone(),
        opacity: target.opacity,
        glow: target.glow,
      };
      // Solids in the first picture build up in order; later newcomers pop in.
      born.current = motion.live
        ? now < motion.opened + 0.05
          ? motion.opened +
            entranceDelay(solid, index, motion.lowest, motion.highest)
          : now
        : null;
    } else {
      glide.current = null;
    }
    invalidate();
    // Glides start only when the target itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  useFrame((state, delta) => {
    const m = mesh.current;
    const mat = material.current;
    const now = clock.tick(state.clock.elapsedTime, delta);
    if (!m || !mat || !shown.current) return;
    const cur = shown.current;
    let busy = false;

    const g = glide.current;
    if (g) {
      const k = easeOut((now - g.start) / TWEEN_SECONDS);
      cur.position.lerpVectors(g.from.position, target.position, k);
      cur.quaternion.slerpQuaternions(g.from.quaternion, target.quaternion, k);
      cur.size.lerpVectors(g.from.size, target.size, k);
      cur.color.lerpColors(g.from.color, target.color, k);
      cur.opacity = g.from.opacity + (target.opacity - g.from.opacity) * k;
      cur.glow = g.from.glow + (target.glow - g.from.glow) * k;
      if (k >= 1) glide.current = null;
      else busy = true;
    } else {
      cur.position.copy(target.position);
      cur.quaternion.copy(target.quaternion);
      cur.size.copy(target.size);
      cur.color.copy(target.color);
      cur.opacity = target.opacity;
      cur.glow = target.glow;
    }

    // The opening build-up: each solid rises and grows into place.
    let grow = 1;
    let rise = 0;
    let fade = 1;
    if (born.current !== null) {
      const t = (now - born.current) / 0.55;
      if (t < 1) {
        grow = Math.max(0.001, easeOutBack(t));
        rise = (1 - easeOut(t)) * -0.18;
        fade = Math.min(1, Math.max(0, t * 2.5));
        busy = true;
      } else born.current = null;
    }

    // Idle motion, frozen when its time is up and faded back to rest.
    const { start, until } = motion.idle;
    const strength =
      motion.live && solid.motion ? idleStrength(now, start, until) : 0;
    const idle = idleOffset(
      solid.motion,
      Math.min(now, until) - start,
      strength,
      phase,
      cur.size.y,
    );
    if (strength > 0.0005) busy = true;

    m.position.copy(cur.position);
    m.position.y += idle.lift + rise;
    m.quaternion.copy(cur.quaternion);
    if (idle.spin)
      m.quaternion.premultiply(spinTurn.setFromAxisAngle(UP, idle.spin));
    if (idle.sway)
      m.quaternion.multiply(swayTurn.setFromAxisAngle(FORWARD, idle.sway));
    const scale = shape.scale;
    m.scale.set(
      ((scale[0] * cur.size.x) / target.size.x) * grow * idle.grow,
      ((scale[1] * cur.size.y) / target.size.y) * grow * idle.grow,
      ((scale[2] * cur.size.z) / target.size.z) * grow * idle.grow,
    );
    if (!map) mat.color.copy(cur.color);
    if (cur.glow && !map) mat.emissive.copy(cur.color);
    mat.emissiveIntensity = cur.glow * 1.4 * idle.shine;
    mat.opacity = cur.opacity * fade;
    const clear = mat.opacity < 0.999;
    if (mat.transparent !== clear) {
      mat.transparent = clear;
      mat.depthWrite = !clear;
      mat.needsUpdate = true;
    }
    if (busy) invalidate();
  });

  return (
    <mesh
      ref={mesh}
      geometry={shape.geometry}
      castShadow={solid.castShadow ?? finish.opacity > 0.5}
      receiveShadow
    >
      <meshStandardMaterial
        ref={material}
        color={map ? '#ffffff' : solid.color}
        map={map}
        emissiveMap={map}
        emissive={finish.glow ? (map ? '#ffffff' : solid.color) : '#000000'}
        emissiveIntensity={finish.glow * 1.4}
        metalness={finish.metalness}
        roughness={finish.roughness}
        flatShading={shape.flat}
        transparent={see}
        opacity={finish.opacity}
        depthWrite={!see}
        // Closed shapes only need their outside, which halves the faces drawn
        // and the shader variants a phone compiles. Flat panels, paper-thin
        // boxes and see-through solids (whose far wall should show) need both.
        side={
          solid.shape === 'plate' ||
          see ||
          (solid.shape === 'box' && Math.min(...solid.size) <= 0.004)
            ? DoubleSide
            : FrontSide
        }
      />
      {solid.print && <Printed print={solid.print} size={solid.size} />}
    </mesh>
  );
}

/** A see-through sheet of ink lying just above one face of a box. */
function Printed({
  print,
  size: [w, h, d],
}: {
  print: Print;
  size: Solid['size'];
}) {
  const invalidate = useThree((state) => state.invalidate);
  const { text, ink, letters, face } = print;
  const [columns, rows] = print.grid ?? [];
  const tall = face === 'top' ? d : h;
  const texture = useMemo(
    () =>
      printTexture(
        {
          text,
          ink,
          letters,
          grid: columns && rows ? [columns, rows] : undefined,
        },
        w,
        tall,
      ),
    [text, ink, letters, columns, rows, w, tall],
  );
  useEffect(() => {
    let live = true;
    // The site font may still be arriving. Draw the words again once it is in.
    if (text && !document.fonts.check(PRINT_FONT))
      void document.fonts.load(PRINT_FONT).then(() => {
        if (!live) return;
        texture?.redraw();
        invalidate();
      });
    return () => {
      live = false;
      texture?.map.dispose();
    };
  }, [texture, text, invalidate]);
  if (!texture) return null;
  return (
    <mesh
      position={face === 'top' ? [0, h / 2 + 0.003, 0] : [0, 0, d / 2 + 0.003]}
      rotation={face === 'top' ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[w, tall]} />
      <meshStandardMaterial
        map={texture.map}
        transparent
        depthWrite={false}
        roughness={0.8}
      />
    </mesh>
  );
}

interface Turner {
  turn: (yaw: number, pitch: number, zoom?: number) => void;
}

/** Orbit, zoom and keyboard turns around the model's focus, with no panning. */
function Controls({
  model,
  turner,
  live,
  onTouch,
  clock,
}: {
  model: Model3D;
  turner: RefObject<Turner | null>;
  live: boolean;
  onTouch: () => void;
  clock: StageClock;
}) {
  const { camera, gl, invalidate } = useThree();
  // The opening glide of the camera, from a little further out and round.
  const intro = useRef<{ from: Vector3; to: Vector3; start: number } | null>(
    null,
  );
  const controls = useMemo(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.12;
    orbit.minDistance = MIN_DISTANCE;
    orbit.maxDistance = MAX_DISTANCE;
    orbit.minPolarAngle = MathUtils.degToRad(10);
    orbit.maxPolarAngle = MathUtils.degToRad(95);
    return orbit;
  }, [camera, gl]);
  useEffect(() => {
    const wake = () => invalidate();
    // The learner's hand takes over from the opening glide at once.
    const grab = () => {
      intro.current = null;
      onTouch();
    };
    controls.addEventListener('change', wake);
    controls.addEventListener('start', grab);
    return () => {
      controls.removeEventListener('change', wake);
      controls.removeEventListener('start', grab);
      controls.dispose();
    };
  }, [controls, invalidate, onTouch]);

  // The first model sets the starting view; later ones keep the learner's angle.
  const placed = useRef(false);
  useLayoutEffect(() => {
    const focus = new Vector3(...(model.focus ?? [0, 0.4, 0]));
    const distance = model.distance ?? 4;
    if (!placed.current) {
      placed.current = true;
      const yaw = MathUtils.degToRad(START.yaw);
      const pitch = MathUtils.degToRad(START.pitch);
      const at = (d: number, turn: number, tilt: number) =>
        new Vector3(
          focus.x + d * Math.cos(tilt) * Math.sin(turn),
          focus.y + d * Math.sin(tilt),
          focus.z + d * Math.cos(tilt) * Math.cos(turn),
        );
      const to = at(distance, yaw, pitch);
      if (live) {
        const from = at(
          Math.min(MAX_DISTANCE, distance * 1.3),
          yaw + MathUtils.degToRad(16),
          pitch + MathUtils.degToRad(6),
        );
        camera.position.copy(from);
        intro.current = { from, to, start: clock.time };
      } else camera.position.copy(to);
    } else {
      camera.position.add(focus.clone().sub(controls.target));
    }
    controls.target.copy(focus);
    controls.update();
    invalidate();
    // Placed again only for a new model; the clock and motion setting are read once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, camera, controls, invalidate]);

  useEffect(() => {
    const offset = new Vector3();
    const spherical = new Spherical();
    turner.current = {
      turn(yaw, pitch, zoom = 0) {
        offset.copy(camera.position).sub(controls.target);
        spherical.setFromVector3(offset);
        spherical.theta += MathUtils.degToRad(yaw);
        spherical.phi = MathUtils.clamp(
          spherical.phi - MathUtils.degToRad(pitch),
          controls.minPolarAngle,
          controls.maxPolarAngle,
        );
        spherical.radius = MathUtils.clamp(
          spherical.radius + zoom,
          MIN_DISTANCE,
          MAX_DISTANCE,
        );
        offset.setFromSpherical(spherical);
        camera.position.copy(controls.target).add(offset);
        controls.update();
        invalidate();
      },
    };
    return () => {
      turner.current = null;
    };
  }, [camera, controls, invalidate, turner]);

  // Damping eases the camera to a stop, so keep drawing until it settles.
  useFrame((state, delta) => {
    const now = clock.tick(state.clock.elapsedTime, delta);
    const glide = intro.current;
    if (glide) {
      const k = easeOut((now - glide.start) / ENTRANCE_SECONDS);
      camera.position.lerpVectors(glide.from, glide.to, k);
      camera.lookAt(controls.target);
      if (k >= 1) intro.current = null;
      invalidate();
    }
    if (controls.update()) invalidate();
  });
  return null;
}

interface Rig {
  readonly sky: number;
  readonly ground: string;
  readonly sun: number;
  readonly sunColor: string;
  /** How strongly the soft room reflections show, or 0 for none. */
  readonly env: number;
  /** A light from behind that traces edges, so shapes stand off the backdrop. */
  readonly rim: number;
  readonly rimColor: string;
}
const RIGS: Readonly<Record<Lighting, Rig>> = {
  day: {
    sky: 1.42,
    ground: '#b89b72',
    sun: 2.35,
    sunColor: '#fff4e4',
    env: 0.22,
    rim: 0.55,
    rimColor: '#dcecff',
  },
  studio: {
    sky: 1.0,
    ground: '#a58a66',
    sun: 2.25,
    sunColor: '#fff3e2',
    env: 0.55,
    rim: 0.6,
    rimColor: '#e6efff',
  },
  stage: {
    sky: 0.55,
    ground: '#1a1526',
    sun: 0.9,
    sunColor: '#c9d4ff',
    env: 0.22,
    rim: 0.85,
    rimColor: '#9fb4ff',
  },
  night: {
    sky: 0.4,
    ground: '#141a2b',
    sun: 0.6,
    sunColor: '#b9c8ff',
    env: 0.14,
    rim: 0.7,
    rimColor: '#8fa6ff',
  },
};

/**
 * A warm key sun with soft shadows, sky light so shaded faces are never black,
 * a cool rim from behind to lift edges, and soft room reflections.
 */
function Lights({ model, tier }: { model: Model3D; tier: TierSettings }) {
  const rig = RIGS[model.lighting ?? 'day'];
  const span = model.shadowSpan ?? 3;
  const [fx, fy, fz] = model.focus ?? [0, 0.4, 0];
  const [sx, sy, sz] = model.sun ?? [2.2, 4.5, 3];
  const sun = useRef<DirectionalLight>(null);
  const rim = useRef<DirectionalLight>(null);
  useLayoutEffect(() => {
    const light = sun.current;
    if (!light) return;
    const size = span > 3 ? tier.shadowMap : Math.min(1024 * 2, tier.shadowMap);
    light.shadow.mapSize.set(size, size);
    Object.assign(light.shadow.camera, {
      left: -span,
      right: span,
      top: span,
      bottom: -span,
      far: 40,
    });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.normalBias = 0.02;
    // Blurred edges read as soft daylight rather than a hard cut-out.
    light.shadow.radius = 4;
    // Soft, lighter shadows read as contact without hiding what is underneath.
    light.shadow.intensity = model.lighting === 'stage' ? 0.75 : 0.58;
    light.target.position.set(fx, 0, fz);
    light.target.updateMatrixWorld();
    rim.current?.target.position.set(fx, fy, fz);
    rim.current?.target.updateMatrixWorld();
  }, [span, model.lighting, fx, fy, fz, tier.shadowMap]);
  const scale = Math.max(1, span / 3);
  return (
    <>
      <hemisphereLight
        args={[
          new Color(model.sky ?? '#eaf3ff'),
          new Color(rig.ground),
          rig.sky,
        ]}
      />
      <directionalLight
        ref={sun}
        position={[fx + sx * scale, sy * scale, fz + sz * scale]}
        intensity={rig.sun}
        color={rig.sunColor}
        castShadow
      />
      <directionalLight
        ref={rim}
        position={[fx - sx * scale, sy * 0.7 * scale, fz - sz * 1.4 * scale]}
        intensity={rig.rim}
        color={rig.rimColor}
      />
      {(model.lamps ?? []).slice(0, MAX_LAMPS).map((lamp, i) => (
        <LampLight key={i} lamp={lamp} />
      ))}
      {rig.env > 0 && <Reflections strength={rig.env} />}
    </>
  );
}

function LampLight({ lamp }: { lamp: Lamp }) {
  return (
    <pointLight
      position={[...lamp.at]}
      color={lamp.color}
      intensity={Math.max(0, lamp.power) * 3}
      distance={lamp.reach ?? 4}
      decay={2}
    />
  );
}

/** Soft reflections from a simple built-in room, so no image has to download. */
function Reflections({ strength }: { strength: number }) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = generator.fromScene(room, 0.04).texture;
    scene.environment = texture;
    scene.environmentIntensity = strength;
    invalidate();
    return () => {
      scene.environment = null;
      texture.dispose();
      generator.dispose();
      room.traverse((part) => {
        if ('geometry' in part && part.geometry) {
          (part.geometry as { dispose: () => void }).dispose();
        }
      });
    };
  }, [gl, scene, strength, invalidate]);
  return null;
}

// A single draw call, fixed in the sky while the learner turns the model.
function StarField() {
  const stars = useMemo(() => {
    const coords = [];
    const colours = [];
    // A spherical spiral keeps these evenly spaced, with deterministic jitter.
    for (let i = 0; i < 2800; i++) {
      const a = i * 2.399963 + Math.sin(i * 1.31) * 0.026;
      const y = (i + 0.5) / 1400 - 1;
      const r = Math.sqrt(1 - y * y);
      coords.push(45 * r * Math.cos(a), 45 * y, 45 * r * Math.sin(a));
      const light = 0.27 + 0.71 * Math.cos(71 * i) ** 4;
      colours.push(0.84 * light, 0.92 * light, light);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(coords, 3));
    geo.setAttribute('color', new Float32BufferAttribute(colours, 3));
    return geo;
  }, []);
  useEffect(() => () => stars.dispose(), [stars]);
  return (
    <points geometry={stars}>
      <pointsMaterial
        vertexColors
        fog={false}
        size={1.4}
        sizeAttenuation={false}
        toneMapped={false}
      />
    </points>
  );
}

/** A large sky that fades from the horizon colour to the sky colour overhead. */
function SkyDome({ top, horizon }: { top: string; horizon: string }) {
  const geometry = useMemo(() => {
    const dome = new SphereGeometry(60, 24, 16);
    const high = new Color(top);
    const low = new Color(horizon);
    const position = dome.getAttribute('position');
    const colours: number[] = [];
    const mix = new Color();
    for (let i = 0; i < position.count; i++) {
      const t = MathUtils.smoothstep(position.getY(i) / 60, -0.05, 0.55);
      mix.copy(low).lerp(high, t);
      colours.push(mix.r, mix.g, mix.b);
    }
    dome.setAttribute('color', new Float32BufferAttribute(colours, 3));
    return dome;
  }, [top, horizon]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} renderOrder={-1}>
      <meshBasicMaterial
        vertexColors
        fog={false}
        side={BackSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/**
 * Haze toward the horizon for parts far behind the focus. It follows the
 * camera's distance, so zooming out never fogs the model itself.
 */
function Haze({ model }: { model: Model3D }) {
  const { scene, camera } = useThree();
  const on = model.haze ?? (!!model.horizon && !model.stars);
  const colour = model.horizon ?? model.sky ?? '#e6f0f2';
  const fog = useMemo(() => new Fog(colour, 8, 30), [colour]);
  const focus = useMemo(
    () => new Vector3(...(model.focus ?? [0, 0.4, 0])),
    [model.focus],
  );
  useEffect(() => {
    scene.fog = on ? fog : null;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog, on]);
  useFrame(() => {
    if (!on) return;
    const d = camera.position.distanceTo(focus);
    fog.near = d * 1.9 + 2;
    fog.far = d * 5.5 + 10;
  });
  return null;
}

/** A soft dark pool, fading from the middle, drawn once on a small canvas. */
let contactTexture: CanvasTexture | null = null;
function contactShade() {
  if (contactTexture) return contactTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d')!;
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fill.addColorStop(0, 'rgba(0,0,0,1)');
  fill.addColorStop(0.45, 'rgba(0,0,0,0.55)');
  fill.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
  contactTexture = new CanvasTexture(canvas);
  return contactTexture;
}

/**
 * An invisible floor just under the model that shows only shadow, plus a soft
 * contact shade under its footprint, so a model on a plain sky sits on
 * something. Where the model has its own floor, that floor covers both.
 */
function Ground({ model }: { model: Model3D }) {
  const on = model.ground ?? !model.stars;
  const box = useMemo(() => {
    let low = Infinity;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const { at, size } of model.solids) {
      low = Math.min(low, at[1] - size[1] / 2);
      minX = Math.min(minX, at[0] - size[0] / 2);
      maxX = Math.max(maxX, at[0] + size[0] / 2);
      minZ = Math.min(minZ, at[2] - size[2] / 2);
      maxZ = Math.max(maxZ, at[2] + size[2] / 2);
    }
    return {
      low: Number.isFinite(low) ? low : 0,
      x: (minX + maxX) / 2 || 0,
      z: (minZ + maxZ) / 2 || 0,
      w: Math.max(0.5, maxX - minX || 1),
      d: Math.max(0.5, maxZ - minZ || 1),
    };
  }, [model.solids]);
  if (!on) return null;
  return (
    <group position={[box.x, box.low - 0.003, box.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[box.w * 1.35, box.d * 1.35]} />
        <meshBasicMaterial
          map={contactShade()}
          transparent
          opacity={0.2}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

const BURST = 70;
/** A short shower of sparks when a level is solved, in one draw call. */
function Burst({
  model,
  run,
  clock,
}: {
  model: Model3D;
  run: number;
  clock: StageClock;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const points = useRef<import('three').Points>(null);
  const started = useRef<number | null>(null);
  const [fx, fy, fz] = model.focus ?? [0, 0.4, 0];
  const reach = (model.distance ?? 4) * 0.28;
  const { geometry, paths } = useMemo(() => {
    const geo = new BufferGeometry();
    const coords = new Float32Array(BURST * 3);
    const colours: number[] = [];
    const palette = ['#ffd166', '#ef476f', '#06d6a0', '#5ab0ff', '#ffffff'];
    const way: [number, number, number][] = [];
    for (let i = 0; i < BURST; i++) {
      const a = i * 2.399963;
      const up = 0.6 + ((i * 37) % 11) / 11;
      const out = 0.5 + ((i * 53) % 7) / 7;
      way.push([Math.cos(a) * out, up, Math.sin(a) * out]);
      const c = new Color(palette[i % palette.length]);
      colours.push(c.r, c.g, c.b);
    }
    geo.setAttribute('position', new Float32BufferAttribute(coords, 3));
    geo.setAttribute('color', new Float32BufferAttribute(colours, 3));
    return { geometry: geo, paths: way };
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  // Only a solve seen while the view is open plays, not one from before.
  const first = useRef(run);
  useEffect(() => {
    if (!run || run === first.current) return;
    started.current = clock.time;
    invalidate();
  }, [run, clock, invalidate]);
  useFrame((state, delta) => {
    const now = clock.tick(state.clock.elapsedTime, delta);
    const p = points.current;
    if (!p) return;
    if (started.current === null) {
      p.visible = false;
      return;
    }
    const t = (now - started.current) / 1.4;
    if (t >= 1) {
      started.current = null;
      p.visible = false;
      invalidate();
      return;
    }
    p.visible = true;
    const at = geometry.getAttribute('position');
    const k = easeOut(t);
    paths.forEach(([px, py, pz], i) => {
      at.setXYZ(
        i,
        fx + px * reach * k,
        fy + 0.2 + py * reach * k - 1.6 * reach * t * t,
        fz + pz * reach * k,
      );
    });
    at.needsUpdate = true;
    (p.material as import('three').PointsMaterial).opacity = 1 - t * t;
    invalidate();
  });
  return (
    <points ref={points} geometry={geometry} visible={false}>
      <pointsMaterial
        vertexColors
        size={7}
        sizeAttenuation={false}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

/** The solids, the clock they share and the window for idle motion. */
function Scene({
  model,
  live,
  tier,
  wake,
  clock,
}: {
  model: Model3D;
  live: boolean;
  tier: TierSettings;
  wake: RefObject<(() => void) | null>;
  clock: StageClock;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const motion = useRef<Motion | null>(null);
  const heights = model.solids.map((solid) => solid.at[1]);
  if (!motion.current) {
    const now = clock.time;
    motion.current = {
      clock,
      live,
      opened: now,
      idle: { start: now, until: now + tier.idleSeconds },
      lowest: Math.min(...heights),
      highest: Math.max(...heights),
    };
  }
  const shared = motion.current;
  // Each new picture, and each touch, plays the idle motion again for a while.
  const restart = useMemo(
    () => () => {
      const now = clock.time;
      const { idle } = shared;
      if (now > idle.until) idle.start = now;
      idle.until = now + tier.idleSeconds;
      invalidate();
    },
    [clock, shared, tier.idleSeconds, invalidate],
  );
  useEffect(() => {
    wake.current = restart;
    return () => {
      wake.current = null;
    };
  }, [wake, restart]);
  useEffect(() => {
    restart();
  }, [model, restart]);
  // Nothing moves while the page is hidden; coming back plays it again.
  useEffect(() => {
    const back = () => {
      if (document.visibilityState === 'visible') restart();
    };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [restart]);
  const keys = solidKeys(model.solids);
  return (
    <>
      {model.solids.map((solid, i) => (
        <SolidMesh key={keys[i]} solid={solid} index={i} motion={shared} />
      ))}
    </>
  );
}

export function Stage3D({
  model,
  label,
  solved = 0,
}: {
  model: Model3D;
  label: string;
  /** Counts up each time the level is solved, to play a short celebration. */
  solved?: number;
}) {
  const [ready, setReady] = useState(false);
  const turner = useRef<Turner | null>(null);
  const wake = useRef<(() => void) | null>(null);
  const tier = useMemo(() => TIERS[deviceTier()], []);
  const live = useMemo(() => !prefersStill(), []);
  const touch = useMemo(() => () => wake.current?.(), []);
  const clock = useMemo(() => new StageClock(), []);
  return (
    <div className="ls-game-3d" data-ready={ready ? 'true' : 'false'}>
      <div
        className="ls-game-3d-canvas"
        role="img"
        aria-label={`${label} Use the arrow keys or drag to turn the 3D model.`}
        tabIndex={0}
        onKeyDown={(event) => {
          const moves: Record<string, [number, number, number]> = {
            ArrowLeft: [-15, 0, 0],
            ArrowRight: [15, 0, 0],
            ArrowUp: [0, 10, 0],
            ArrowDown: [0, -10, 0],
            '+': [0, 0, -0.5],
            '=': [0, 0, -0.5],
            '-': [0, 0, 0.5],
          };
          const move = moves[event.key];
          if (!move) return;
          event.preventDefault();
          turner.current?.turn(...move);
        }}
      >
        <Canvas
          frameloop="demand"
          dpr={[1, tier.dpr]}
          shadows={{ type: PCFShadowMap }}
          camera={{ fov: 40, near: 0.05, far: 140 }}
          gl={{
            antialias: true,
            powerPreference: 'low-power',
            toneMapping: NeutralToneMapping,
          }}
          onCreated={() => setReady(true)}
        >
          <color attach="background" args={[model.sky ?? '#e6f0f2']} />
          {model.horizon && (
            <SkyDome top={model.sky ?? '#e6f0f2'} horizon={model.horizon} />
          )}
          {model.stars && <StarField />}
          <Haze model={model} />
          <Ground model={model} />
          <Lights model={model} tier={tier} />
          <Scene
            model={model}
            live={live}
            tier={tier}
            wake={wake}
            clock={clock}
          />
          {live && <Burst model={model} run={solved} clock={clock} />}
          <Controls
            model={model}
            turner={turner}
            live={live}
            onTouch={touch}
            clock={clock}
          />
        </Canvas>
      </div>
      {!ready && <p className="ls-game-3d-status">Loading the 3D view…</p>}
    </div>
  );
}
