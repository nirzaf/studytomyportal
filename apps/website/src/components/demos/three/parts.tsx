import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Frees geometry, materials or textures that were made by hand, when their scene closes. */
export function useDisposable<T extends Record<string, { dispose: () => void }>>(make: () => T): T {
  const things = useMemo(() => make(), []); // eslint-disable-line react-hooks/exhaustive-deps -- made once per scene
  useEffect(() => () => Object.values(things).forEach((thing) => thing.dispose()), [things]);
  return things;
}

export const roundedBox = (width: number, height: number, depth: number, radius: number, segments = 4) => new RoundedBoxGeometry(width, height, depth, segments, radius);

/** The page's own typeface, for words drawn onto objects. */
export function pageFont(weight: number, size: number): string {
  const stage = document.querySelector('.demo-stage');
  return `${weight} ${size}px ${stage ? getComputedStyle(stage).fontFamily : 'system-ui, sans-serif'}`;
}

type Draw = (pen: CanvasRenderingContext2D, width: number, height: number) => void;

/** A texture painted with ordinary canvas calls, and painted again when `key` changes. */
export function usePainted(width: number, height: number, draw: Draw, key: string | number = ''): CanvasTexture {
  const invalidate = useThree((state) => state.invalidate);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const made = new CanvasTexture(canvas);
    made.colorSpace = SRGBColorSpace;
    made.anisotropy = 8;
    return made;
  }, [width, height]);
  useLayoutEffect(() => {
    paint(texture, draw);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key says when the drawing has changed
  }, [texture, key]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export function paint(texture: CanvasTexture, draw: Draw) {
  const canvas = texture.image as HTMLCanvasElement;
  const pen = canvas.getContext('2d')!;
  pen.clearRect(0, 0, canvas.width, canvas.height);
  draw(pen, canvas.width, canvas.height);
  texture.needsUpdate = true;
}

/** Numbers that look random and are the same every time, so a scene never changes between visits. */
export function seeded(seed: number): () => number {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/** Fine grain for a wooden top. */
export function useWoodGrain(base: string, line: string, repeat: [number, number]): CanvasTexture {
  const texture = usePainted(1024, 512, (pen, width, height) => {
    pen.fillStyle = base;
    pen.fillRect(0, 0, width, height);
    const random = seeded(7);
    for (let index = 0; index < 260; index += 1) {
      const y = random() * height;
      const sway = 2 + random() * 7;
      pen.strokeStyle = line;
      pen.globalAlpha = 0.05 + random() * 0.13;
      pen.lineWidth = 0.6 + random() * 2.2;
      pen.beginPath();
      for (let x = -10; x <= width + 10; x += 32) pen.lineTo(x, y + Math.sin(x / 170 + index) * sway);
      pen.stroke();
    }
    pen.globalAlpha = 1;
  }, `${base}${line}`);
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- a texture is set up in place
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(...repeat);
  }, [texture, repeat]);
  return texture;
}

/** A warm main light with soft shadows. `reach` is half the width it has to cover. */
export function KeyLight({ position, reach, shadowMapSize, intensity = 2.6 }: { position: [number, number, number]; reach: number; shadowMapSize: number; intensity?: number }) {
  return (
    <directionalLight
      castShadow position={position} intensity={intensity} color="#fff3e2"
      shadow-mapSize={[shadowMapSize, shadowMapSize]} shadow-radius={5} shadow-bias={-0.0004} shadow-normalBias={0.03}
      shadow-camera-left={-reach} shadow-camera-right={reach} shadow-camera-top={reach * 0.7} shadow-camera-bottom={-reach * 0.7}
      shadow-camera-near={0.5} shadow-camera-far={30}
    />
  );
}
