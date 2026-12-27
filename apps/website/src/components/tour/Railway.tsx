import { useCallback, useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import { statusOf, trainStep, type Branch, type Route, type Status, type StopId, type Train } from '@/lib/tour/route';

export const NAMES: Record<StopId, string> = { forces: 'Forces', floating: 'Floating and sinking', light: 'Light', electricity: 'Electricity', certificate: 'Certificate' };

const WIDTH = 1800;
const TOP = 96;
const HEIGHT = 470;
const MAIN = 'M-260 440 H270 C360 440 410 380 500 380 H1050';
const LINES: Record<Branch, string> = {
  light: `${MAIN} C1120 380 1160 322 1230 322 H1410 C1480 322 1510 380 1580 380 H1790`,
  electricity: `${MAIN} C1120 380 1160 438 1230 438 H1410 C1480 438 1510 380 1580 380 H1790`,
};
const STATIONS: Record<StopId, { x: number; y: number }> = {
  forces: { x: 170, y: 440 }, floating: { x: 930, y: 380 }, light: { x: 1320, y: 322 }, electricity: { x: 1320, y: 438 }, certificate: { x: 1662, y: 380 },
};
const CAR = { long: 70, gap: 5, axle: 23 };
/** From the middle of a platform to the front of a train standing at it. */
const FRONT = (CAR.long * 3 + CAR.gap * 2) / 2;

const FAR = 'M0 262 C80 226 128 190 196 202 C262 214 300 244 362 228 C424 210 470 156 522 136 C562 122 592 154 632 184 C692 228 762 232 832 208 C902 184 962 192 1022 218 C1092 242 1152 202 1212 164 C1262 132 1292 126 1332 154 C1392 198 1452 228 1532 212 C1622 194 1702 174 1800 204';
const MIDDLE = 'M0 330 C80 286 176 270 270 290 C372 312 440 356 530 376 C612 394 690 396 768 374 C850 350 912 300 1012 292 C1092 286 1150 262 1230 252 C1330 240 1420 268 1500 298 C1590 330 1700 312 1800 290';
const BACK = 'M850 420 C930 392 1000 387 1050 387 C1120 387 1160 329 1230 329 H1410 C1480 329 1510 387 1580 387 H1800';
const NEAR = 'M0 447 H270 C360 447 410 387 500 387 H506 C522 432 546 508 602 522 H738 C794 508 816 432 834 387 H1050 C1120 387 1160 445 1230 445 H1410 C1480 445 1510 387 1580 387 H1800';
const down = (edge: string, left = 0) => `${edge} V570 H${left} Z`;

/** Tea bushes planted in rows that follow the shape of the hill. */
function Rows({ edge, left, colour, count, step }: { edge: string; left?: number; colour: string; count: number; step: number }) {
  const id = useId();
  return (
    <g clipPath={`url(#${id})`} fill="none" stroke={colour} strokeWidth={7} strokeLinecap="round" strokeDasharray="9 13">
      <clipPath id={id}><path d={down(edge, left)} /></clipPath>
      {Array.from({ length: count }, (_, i) => <path key={i} d={edge} transform={`translate(${(i % 2) * 11} ${20 + i * step})`} />)}
    </g>
  );
}

function Tree({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M0 0 V-52" stroke="#6b4a2f" strokeWidth={5} strokeLinecap="round" />
      <circle cx={-10} cy={-52} r={15} fill="#2c7049" /><circle cx={11} cy={-56} r={17} fill="#2c7049" /><circle cx={0} cy={-71} r={16} fill="#3a8558" />
    </g>
  );
}

function Track({ d, faint }: { d: string; faint?: boolean }) {
  return (
    <g fill="none" className="tour-fade" opacity={faint ? 0.42 : 1}>
      <path d={d} transform="translate(0 5)" stroke="#a89a86" strokeWidth={9} />
      <path d={d} transform="translate(0 3)" stroke="#5a4636" strokeWidth={6} strokeDasharray="4 8" />
      <path d={d} stroke="#01304c" strokeWidth={3} />
    </g>
  );
}

const ARCHES = Array.from({ length: 9 }, (_, i) => `M${510 + i * 36} 560 V424 a14 14 0 0 1 28 0 V560 Z`).join(' ');

/** Nine arches across the valley. */
function Viaduct() {
  return (
    <>
      <path d={`M500 386 H838 V560 H500 Z ${ARCHES}`} fillRule="evenodd" fill="#d3b18a" />
      <path d={Array.from({ length: 9 }, (_, i) => `M${510 + i * 36} 560 V424 a14 14 0 0 1 28 0`).join(' ')} fill="none" stroke="#a9835a" strokeWidth={3} />
      <path d="M498 387 H840 V396 H498 Z" fill="#b8906a" />
    </>
  );
}

function Sign({ name, y, finished }: { name: string; y: number; finished: boolean }) {
  const wide = name.length * 9.6 + 34;
  return (
    <g transform={`translate(0 ${y})`}>
      <path d={`M${-wide / 2 + 14} 0 v30 M${wide / 2 - 14} 0 v30`} stroke="#01304c" strokeWidth={4} />
      <rect x={-wide / 2} y={-17} width={wide} height={34} rx={4} fill="#fff" stroke="#01304c" strokeWidth={2.5} />
      <text y={6.5} textAnchor="middle" fontSize={19} fontWeight={700} fill="#01304c">{name}</text>
      {finished && (
        <g transform={`translate(${wide / 2 + 2} -16)`} className="demo-arrive">
          <circle r={13} fill="#1c7a4a" stroke="#fff" strokeWidth={2.5} />
          <path d="M-5.5 0.5 L-1.5 4.5 L6 -4" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}

function Station({ stop, status }: { stop: StopId; status: Status }) {
  const { x, y } = STATIONS[stop];
  const end = stop === 'certificate';
  return (
    <g transform={`translate(${x} ${y})`}>
      <Sign name={NAMES[stop]} y={stop === 'electricity' ? 46 : end ? -132 : -108} finished={status === 'finished'} />
      <rect x={-52} y={-56} width={104} height={54} fill="#fff8ec" />
      <path d="M-64 -53 L-47 -78 H47 L64 -53 Z" fill="#c8452f" />
      <path d="M-64 -53 H64" stroke="#9c3322" strokeWidth={3} />
      {end && <><path d="M-17 -74 V-104 H17 V-74 Z" fill="#fff8ec" /><path d="M-22 -102 L0 -118 L22 -102 Z" fill="#c8452f" /><circle cy={-88} r={9} fill="#fff" stroke="#01304c" strokeWidth={2.5} /><path d="M0 -93 V-88 H4" fill="none" stroke="#01304c" strokeWidth={2} strokeLinecap="round" /></>}
      <g fill="#24566f">{[-40, -18, 6, 28].map((left) => <path key={left} d={`M${left} -26 V-41 a6 6 0 0 1 12 0 V-26 Z`} />)}</g>
      <path d="M-104 6 V-5 H104 V6 Z" fill="#c4ccce" /><path d="M-104 -5 H104" stroke="#fff" strokeWidth={3} />
    </g>
  );
}

/** Green once the course ahead is open. The list below the picture says the same in words. */
function Signal({ x, y, go }: { x: number; y: number; go: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 V-62" stroke="#01304c" strokeWidth={4.5} />
      <rect x={-10} y={-94} width={20} height={38} rx={6} fill="#01304c" />
      <circle cy={-83.5} r={6} fill={go ? '#4b2a2c' : '#ff5a46'} /><circle cy={-67} r={6} fill={go ? '#4be08e' : '#1e4a3c'} />
    </g>
  );
}

function Car({ first }: { first?: boolean }): ReactNode {
  return (
    <>
      <path d="M-30 -5 H30" stroke="#22323b" strokeWidth={5} />
      <g fill="#22323b">{[-28, -18, 18, 28].map((x) => <circle key={x} cx={x} cy={-4.5} r={4.5} />)}</g>
      <path d={first ? 'M-35 -8 V-31 q0 -6 6 -6 H15 C26 -37 34 -25 36 -13 V-8 Z' : 'M-35 -8 V-31 q0 -6 6 -6 H29 q6 0 6 6 V-8 Z'} fill="#1b68ad" />
      <path d={first ? 'M-35 -31 q0 -6 6 -6 H15 q6 0 10.500 6 Z' : 'M-35 -31 q0 -6 6 -6 H29 q6 0 6 6 Z'} fill="#d5e1e7" />
      <path d={first ? 'M-35 -13.500 H35.500' : 'M-35 -13.500 H35'} stroke="#f27b1f" strokeWidth={3} />
      <g fill="#eaf6fb">{(first ? [-31, -18, -5] : [-31, -18, -5, 8, 21]).map((x) => <rect key={x} x={x} y={-28} width={10} height={9.500} rx={1.500} />)}</g>
      {first && <><path d="M12 -28 H26 C29.500 -25 31 -22 32.300 -18.500 H12 Z" fill="#0b3552" /><circle cx={34} cy={-10.500} r={2.400} fill="#fff3c4" /></>}
    </>
  );
}

/** The whole route as a hill-country railway. The train runs to wherever the learner has got to. */
export default function Railway({ route, stop, onArrive }: { route: Route; stop: StopId; onArrive: (stop: StopId) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const lines = useRef<Partial<Record<Branch, SVGPathElement | null>>>({});
  const trail = useRef<SVGPathElement>(null);
  const cars = useRef<(SVGGElement | null)[]>([]);
  const train = useRef<Train | null>(null);
  const calm = useReducedMotion();
  const visible = useOnScreen(svg, '0px');
  const branch = route.branch ?? 'light';

  /** Puts the train on the line, and on a narrow screen turns the view to follow it. */
  const show = useCallback(() => {
    const line = lines.current[branch];
    const scene = svg.current;
    if (!line || !scene || !train.current) return;
    const { at } = train.current;
    let middle = 0;
    cars.current.forEach((car, i) => {
      const centre = at - CAR.long / 2 - i * (CAR.long + CAR.gap);
      const front = line.getPointAtLength(centre + CAR.axle);
      const back = line.getPointAtLength(centre - CAR.axle);
      const x = (front.x + back.x) / 2;
      if (i === 1) middle = x;
      car?.setAttribute('transform', `translate(${x.toFixed(2)} ${((front.y + back.y) / 2).toFixed(2)}) rotate(${((Math.atan2(front.y - back.y, front.x - back.x) * 180) / Math.PI).toFixed(2)})`);
    });
    trail.current?.setAttribute('stroke-dasharray', `${at.toFixed(1)} 4000`);
    const { width, height } = scene.getBoundingClientRect();
    const wide = Math.min(WIDTH, (width / height) * HEIGHT);
    const left = Math.max(0, Math.min(WIDTH - wide, middle - wide * 0.5));
    scene.setAttribute('viewBox', `${left.toFixed(1)} ${TOP} ${wide.toFixed(1)} ${HEIGHT}`);
  }, [branch]);

  /** How far along the line the front of the train is when it stands at a station. */
  const platform = useCallback((name: StopId) => {
    const line = lines.current[branch]!;
    const x = STATIONS[name].x + FRONT;
    let low = 0;
    let high = line.getTotalLength();
    for (let i = 0; i < 24; i += 1) {
      const middle = (low + high) / 2;
      if (line.getPointAtLength(middle).x < x) low = middle;
      else high = middle;
    }
    return high;
  }, [branch]);

  useLayoutEffect(() => {
    train.current ??= { at: platform('forces'), speed: 0 };
    show();
    const observer = new ResizeObserver(show);
    observer.observe(svg.current!);
    return () => observer.disconnect();
  }, [platform, show]);

  useEffect(() => {
    const target = platform(stop);
    const now = train.current!;
    // Going back to the start, a visitor who prefers less motion, or a train nobody can see: no journey.
    if (calm || !visible || target < now.at) {
      train.current = { at: target, speed: 0 };
      show();
      onArrive(stop);
      return;
    }
    let frame = 0;
    let before = performance.now();
    const tick = (time: number) => {
      train.current = trainStep(train.current!, target, Math.min(0.05, (time - before) / 1000));
      before = time;
      show();
      if (train.current.at >= target) onArrive(stop);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stop, calm, visible, platform, show, onArrive]);

  const status = (name: StopId) => statusOf(name, route);
  return (
    <svg ref={svg} viewBox={`0 ${TOP} ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="block h-[max(340px,26.1vw)] w-full">
      <path d={down(FAR)} fill="#c5dedb" />
      <path d={down(MIDDLE)} fill="#97c6a3" />
      <Rows edge={MIDDLE} colour="#7fb48e" count={9} step={17} />
      <Tree x={352} y={330} size={0.7} /><Tree x={386} y={344} size={0.6} /><Tree x={1088} y={300} size={0.7} /><Tree x={1498} y={312} size={0.75} /><Tree x={1530} y={324} size={0.6} />
      <Viaduct />
      <path d={down(BACK, 850)} fill="#6cae80" />
      <Rows edge={BACK} left={850} colour="#589b6d" count={8} step={18} />
      <Track d={LINES.light.replace(MAIN, 'M1050 380')} faint={route.branch === 'electricity'} />
      <Station stop="light" status={status('light')} />
      <Signal x={1206} y={326} go={status('light') !== 'locked'} />
      <path d={down(NEAR)} fill="#3f8f5f" />
      <Rows edge={NEAR} colour="#347e52" count={8} step={19} />
      <path d="M572 568 C616 548 640 536 652 522 H690 C702 536 726 550 772 568 Z" fill="#a5d7e8" /><path d="M640 551 h22 M676 541 h16 M690 557 h26" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <Tree x={36} y={446} size={0.95} /><Tree x={318} y={436} size={0.8} /><Tree x={1118} y={400} size={0.6} /><Tree x={1786} y={388} />
      <Track d={LINES.electricity.replace(MAIN, 'M1050 380')} faint={route.branch === 'light'} />
      <Track d={MAIN} />
      <path d="M1786 384 v-22 M1780 366 h12" stroke="#d52927" strokeWidth={6} strokeLinecap="round" />
      {(['forces', 'floating', 'electricity', 'certificate'] as const).map((name) => <Station key={name} stop={name} status={status(name)} />)}
      <Signal x={806} y={384} go={status('floating') !== 'locked'} />
      <Signal x={1206} y={442} go={status('electricity') !== 'locked'} />
      <Signal x={1548} y={386} go={status('certificate') !== 'locked'} />
      <path ref={trail} d={LINES[branch]} fill="none" stroke="#f27b1f" strokeWidth={4.5} strokeDasharray="0 4000" />
      {(Object.keys(LINES) as Branch[]).map((name) => <path key={name} ref={(element) => { lines.current[name] = element; }} d={LINES[name]} fill="none" />)}
      {[0, 1, 2].map((i) => <g key={i} ref={(element) => { cars.current[i] = element; }}><Car first={i === 0} /></g>)}
      <g fill="#1d5a3a">{Array.from({ length: 34 }, (_, i) => <ellipse key={i} cx={i * 56 - 10} cy={566 + (i % 3) * 3} rx={38} ry={17 + (i % 4) * 2} />)}</g>
    </svg>
  );
}
