import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Slider, Toggle } from '@/components/demos/controls';
import { labelSize, MATERIALS, type MaterialId } from '@/content/tour/materials';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import { formatNumber } from '@/lib/demos/mathematics';
import { MAX_SALT, outcome, saltWaterDensity } from '@/lib/tour/buoyancy';
import { FORCE } from './FloatPicture';
import { DEPTH, FloatScene, type Reading, type TankSize } from './floatScene';
import { useTour } from './TourProvider';

/** Flat drawings with one light from the upper left. Each fills its own box. */
function Picture({ id, w, h }: { id: MaterialId; w: number; h: number }) {
  const { name, label } = MATERIALS.find((item) => item.id === id)!;
  const text = (colour: string) => <text x={w / 2} y={h * label} textAnchor="middle" fontSize={labelSize(h)} fontWeight={700} fill={colour}>{name}</text>;
  switch (id) {
    case 'cork':
      return (
        <>
          <path d={`M0 ${h * 0.12} V${h * 0.88} A${w / 2} ${h * 0.12} 0 0 0 ${w} ${h * 0.88} V${h * 0.12} Z`} fill="#cf9a62" />
          <path d={`M${w * 0.72} ${h * 0.12} V${h * 0.97} A${w / 2} ${h * 0.12} 0 0 0 ${w} ${h * 0.88} V${h * 0.12} Z`} fill="#b98450" />
          <ellipse cx={w / 2} cy={h * 0.12} rx={w / 2} ry={h * 0.12} fill="#e6bb8a" />
          <g fill="#a06c3d">{[[0.16, 0.42], [0.34, 0.8], [0.8, 0.46], [0.62, 0.84], [0.22, 0.68], [0.88, 0.74]].map(([x, y]) => <ellipse key={x} cx={w * x} cy={h * y} rx={w * 0.035} ry={h * 0.02} />)}</g>
          {text('#4b2c10')}
        </>
      );
    case 'teak':
      return (
        <>
          <rect width={w} height={h} rx={h * 0.06} fill="#9a6234" />
          <path d={`M0 ${h * 0.2} C${w * 0.3} ${h * 0.12} ${w * 0.6} ${h * 0.28} ${w} ${h * 0.18} M0 ${h * 0.84} C${w * 0.35} ${h * 0.76} ${w * 0.7} ${h * 0.92} ${w} ${h * 0.8} M0 ${h * 0.4} C${w * 0.12} ${h * 0.36} ${w * 0.12} ${h * 0.62} 0 ${h * 0.6}`} stroke="#7a4920" strokeWidth={2.5} fill="none" />
          <rect width={w} height={h * 0.1} rx={h * 0.05} fill="#b87b46" />
          {text('#fff')}
        </>
      );
    case 'ice':
      return (
        <>
          <rect x={1} y={1} width={w - 2} height={h - 2} rx={h * 0.13} fill="#eaf7fd" fillOpacity={0.86} stroke="#fff" strokeWidth={2} />
          <path d={`M${w * 0.14} ${h * 0.4} L${w * 0.4} ${h * 0.14} M${w * 0.14} ${h * 0.24} L${w * 0.24} ${h * 0.14} M${w * 0.6} ${h * 0.88} L${w * 0.88} ${h * 0.6}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <circle cx={w * 0.74} cy={h * 0.26} r={w * 0.035} fill="#a9d6e8" /><circle cx={w * 0.3} cy={h * 0.8} r={w * 0.045} fill="#a9d6e8" />
          {text('#0b4a6c')}
        </>
      );
    case 'egg':
      return (
        <>
          <path d={`M0 ${h * 0.5} C0 ${h * 0.12} ${w * 0.32} 0 ${w * 0.58} 0 C${w * 0.86} 0 ${w} ${h * 0.24} ${w} ${h * 0.5} C${w} ${h * 0.76} ${w * 0.86} ${h} ${w * 0.58} ${h} C${w * 0.32} ${h} 0 ${h * 0.88} 0 ${h * 0.5} Z`} fill="#e8b184" />
          <path d={`M${w * 0.24} ${h * 0.3} C${w * 0.34} ${h * 0.16} ${w * 0.5} ${h * 0.12} ${w * 0.62} ${h * 0.14}`} stroke="#f9dcc1" strokeWidth={h * 0.09} strokeLinecap="round" fill="none" />
          {text('#5a2d10')}
        </>
      );
    case 'granite':
      return (
        <>
          <path d={`M${w * 0.06} ${h} L0 ${h * 0.58} L${w * 0.2} ${h * 0.14} L${w * 0.56} 0 L${w * 0.88} ${h * 0.2} L${w} ${h * 0.66} L${w * 0.92} ${h} Z`} fill="#8b929b" />
          <path d={`M${w * 0.2} ${h * 0.14} L${w * 0.56} 0 L${w * 0.88} ${h * 0.2} L${w * 0.5} ${h * 0.3} Z`} fill="#a9b0b8" />
          <g fill="#5d646d">{[[0.14, 0.62], [0.3, 0.9], [0.8, 0.5], [0.9, 0.82], [0.62, 0.92], [0.44, 0.4]].map(([x, y]) => <circle key={x} cx={w * x} cy={h * y} r={w * 0.022} />)}</g>
          {text('#fff')}
        </>
      );
  }
}

const LADDER = { top: 10, height: 190, from: 0.15, to: 1.24 };
const rung = (density: number) => LADDER.top + ((Math.min(density, LADDER.to) - LADDER.from) / (LADDER.to - LADDER.from)) * LADDER.height;

/** Everything in order of density. Whatever is above the water's line floats. */
function Ladder({ liquid }: { liquid: number }) {
  const line = rung(liquid);
  return (
    <svg viewBox="0 0 320 236" className="block h-auto w-full" role="img" aria-label={`Densities in grams per cubic centimetre: ${MATERIALS.map(({ name, density }) => `${name} ${density}`).join(', ')}. The water is ${formatNumber(liquid, 3)}.`}>
      <rect x={0} y={0} width={320} height={236} rx={10} fill="#eef6fa" />
      <path d={`M0 ${line} H320 V226 a10 10 0 0 1 -10 10 H10 a10 10 0 0 1 -10 -10 Z`} fill="#b9dcea" className="tour-level" />
      <text x={306} y={22} textAnchor="end" fontSize={13} fill="#47616f">less dense: floats</text>
      <text x={306} y={225} textAnchor="end" fontSize={13} fill="#24485b">denser: sinks</text>
      <path d={`M0 ${line} H320`} stroke="#1f7ea6" strokeWidth={3} />
      <text x={306} y={line - 7} textAnchor="end" fontSize={14.5} fontWeight={700} fill="#0b4a6c">Water {liquid.toFixed(3)}</text>
      {MATERIALS.map(({ id, name, density }) => {
        const beyond = density > LADDER.to;
        const y = beyond ? 220 : rung(density);
        return (
          <g key={id}>
            <circle cx={18} cy={y} r={6} fill={{ cork: '#cf9a62', teak: '#9a6234', ice: '#ffffff', egg: '#e8b184', granite: '#8b929b' }[id]} stroke="#01304c" strokeWidth={1.5} />
            <text x={34} y={y + 5} fontSize={14.5} fontWeight={600} fill="#01304c">{name}<tspan fontWeight={400} fill="#24485b"> {density}{beyond ? ', far below' : ''}</tspan></text>
          </g>
        );
      })}
    </svg>
  );
}

const EGG = MATERIALS.find(({ id }) => id === 'egg')!;

/** A band of water. Things dropped in it float or sink by their density. */
export default function FloatTank() {
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const scene = useRef<FloatScene | null>(null);
  const [size, setSize] = useState<TankSize | null>(null);
  const [salt, setSalt] = useState(0);
  const [forces, setForces] = useState(false);
  const [reading, setReading] = useState<Reading>({});
  const calm = useReducedMotion();
  const visible = useOnScreen(stage, '0px');
  const { record } = useTour();
  const liquid = saltWaterDensity(salt);
  const floats = outcome(EGG, liquid).floats;

  useEffect(() => {
    const element = stage.current!;
    const measure = () => {
      const box = element.getBoundingClientRect();
      const wide = box.width >= 1024;
      const scale = wide ? 14 : Math.max(7.5, Math.min(12, box.width / 41));
      // On a wide screen the controls stand in the water, so nothing drifts behind them.
      const tank = wide && card.current ? card.current.getBoundingClientRect().left - box.left - 12 : box.width;
      setSize((old) => (old?.width === box.width && old.tank === tank ? old : { width: box.width, tank, scale, air: wide ? 170 : 104 }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!size) return;
    scene.current ??= new FloatScene(stage.current!, { liquid: saltWaterDensity(0), forces: false, calm: false }, setReading);
    scene.current.resize(size);
  }, [size]);
  useEffect(() => scene.current?.set({ liquid, forces, calm }), [liquid, forces, calm, size]);
  useEffect(() => scene.current?.run(visible), [visible, size]);
  useEffect(() => () => scene.current?.run(false), []);

  const note = (what: string, up = floats) => record('tank', up ? 'You made an egg float by adding salt.' : what, up);

  const pour = (next: number) => {
    if (next > salt) scene.current?.pour(next - salt);
    setSalt(next);
    note('You added salt to the water.', outcome(EGG, saltWaterDensity(next)).floats);
  };

  const height = size ? size.air + DEPTH * size.scale + 30 : undefined;

  return (
    <div className="lg:relative">
      <div ref={stage} data-guide-scroll-frame="" className="relative h-[352px] touch-pan-y select-none overflow-hidden lg:h-[564px]" style={{ height }}>
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="tour-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#74c0da" /><stop offset="0.45" stopColor="#2f86ad" /><stop offset="1" stopColor="#0f5478" />
            </linearGradient>
          </defs>
          <path data-part="back" fill="url(#tour-water)" />
        </svg>
        {MATERIALS.map((material, i) => (
          <button
            key={material.id}
            data-object={material.id}
            data-guide={`tank-${material.id}`}
            type="button"
            aria-label={`${material.name}. Lift it and drop it in.`}
            aria-describedby={`tank-${material.id}`}
            className="on-dark absolute left-0 top-0 cursor-grab touch-none will-change-transform active:cursor-grabbing"
            style={size ? { width: material.width * size.scale, height: material.height * size.scale } : { visibility: 'hidden' }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              scene.current?.take(i, event.nativeEvent);
            }}
            onPointerMove={(event) => scene.current?.carry(i, event.nativeEvent)}
            onPointerUp={(event) => { if (scene.current?.release(i, event.nativeEvent)) note('You dropped something into the tank.'); }}
            onPointerCancel={(event) => scene.current?.release(i, event.nativeEvent)}
            onClick={() => { if (scene.current?.lift(i)) note('You dropped something into the tank.'); }}
          >
            {size && <svg aria-hidden="true" width="100%" height="100%" className="block overflow-visible"><Picture id={material.id} w={material.width * size.scale} h={material.height * size.scale} /></svg>}
          </button>
        ))}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <path data-part="front" fill="#1d739b" fillOpacity={0.26} />
          {size && <rect y={size.air + DEPTH * size.scale - 2} width="100%" height={34} fill="#e3bd86" />}
          <path data-part="line" fill="none" stroke="#e8f8ff" strokeWidth={3} />
          <path data-part="specks" fill="#f4fbff" fillOpacity={0.9} />
          <path data-part="weights" fill={FORCE.weight} stroke="#fff" strokeWidth={2} paintOrder="stroke" />
          <path data-part="lifts" fill={FORCE.upthrust} stroke="#fff" strokeWidth={2} paintOrder="stroke" />
        </svg>
      </div>

      <ul className="sr-only">
        {MATERIALS.map((material) => {
          const result = outcome(material, liquid);
          return (
            <li key={material.id} id={`tank-${material.id}`}>
              {material.name}, {material.density} grams per cubic centimetre. {result.floats ? `Floats with ${result.percentUnder}% under water.` : 'Sinks.'}
            </li>
          );
        })}
      </ul>

      <div className="bg-navy lg:pointer-events-none lg:absolute lg:inset-0 lg:bg-transparent">
        <div className="mx-auto w-[min(89%,1260px)] lg:flex lg:h-full lg:items-end lg:justify-end lg:pb-11">
          <div ref={card} className="relative -top-4 mx-auto max-w-[460px] rounded-2xl bg-white p-4 shadow-[0_18px_44px_-18px_rgb(1_48_76/0.6)] sm:p-5 lg:pointer-events-auto lg:top-0 lg:mx-0 lg:w-[372px]">
            <h3 className="text-xl font-bold tracking-tight text-navy">Make the egg float</h3>
            <p role="status" className="mt-1 min-h-[3.2rem] text-[15px] leading-snug text-navy-soft">
              {floats ? <strong>Correct! </strong> : salt > 0 && <strong>Not floating yet. </strong>}
              {floats
                ? `The water is now denser than the egg (${liquid.toFixed(3)} vs ${EGG.density} g/cm³), so up it comes.`
                : 'It sits on the bottom because it’s denser than fresh water. Add salt and watch the line move.'}
            </p>
            <div className="mt-2"><Slider guide="salt" label="Salt in the water" value={salt} min={0} max={MAX_SALT} step={1} unit="%" places={0} colour="#f27b1f" onChange={pour} /></div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <Toggle guide="forces" label="Show forces" checked={forces} onChange={setForces} />
              <Button onClick={() => { setSalt(0); scene.current?.fill(); }}><RotateCcw size={16} aria-hidden="true" /> Start again</Button>
            </div>
            <p className="mb-2 text-[13px] text-navy-soft">Salt is a percentage of the solution’s mass. Densities are in g/cm³.</p>
            <Ladder liquid={liquid} />
            <p className="mt-2 min-h-5 text-sm text-navy-soft">
              {forces
                ? <><strong className="text-navy">Navy</strong> is weight. <strong className="text-[#a94a08]">Orange</strong> is upthrust. Drag and support from the bottom are omitted.</>
                : <>Volume under water: teak {reading.teak ?? 65}%, ice {reading.ice ?? 92}%, egg {reading.egg ?? 100}%.</>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
