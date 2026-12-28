import { FlaskConical } from 'lucide-react';
import { CART_A, CART_B } from '@/content/demos/experiments';
import { PLAYGROUND_ACTIVITIES } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import type { DemoState } from '@/lib/demos/demoState';
import { formatNumber, momentumOf } from '@/lib/demos/mathematics';
import { MOMENTUM_LIMITS } from '@/lib/demos/momentumPhysics';
import { ActivityHeading, Button, Slider } from '../controls';

const INFO = PLAYGROUND_ACTIVITIES.find(({ id }) => id === 'momentum')!;
const ZERO = 200;

function Block({ x, mass, velocity, colour, name, perKg, perSpeed }: {
  x: number; mass: number; velocity: number; colour: string; name: string; perKg: number; perSpeed: number;
}) {
  const width = mass * perKg;
  const height = Math.abs(velocity) * perSpeed;
  const top = velocity >= 0 ? ZERO - height : ZERO;
  return (
    <g>
      <rect x={x} y={top} width={width} height={height} fill={colour} fillOpacity="0.86" className="transition-[width,height,y] duration-200 ease-out motion-reduce:transition-none" />
      <path
        d={`${Array.from({ length: Math.ceil(mass) - 1 }, (_, index) => `M${x + (index + 1) * perKg} ${top}v${height}`).join('')}${Array.from({ length: Math.max(0, Math.ceil(Math.abs(velocity)) - 1) }, (_, index) => `M${x} ${ZERO - Math.sign(velocity) * (index + 1) * perSpeed}h${width}`).join('')}`}
        stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5"
      />
      <text x={x + width / 2} y={velocity >= 0 ? ZERO + 25 : ZERO - 13} textAnchor="middle" fontSize="19" fontWeight="700" fill="#01304c">{name}</text>
    </g>
  );
}

/** Momentum drawn as a rectangle: mass across, velocity up or down. */
export default function MomentumArea() {
  const { state, dispatch } = useDemoState();
  const { massA, massB, velocityA, velocityB } = state.area;
  const change = (value: Partial<DemoState['area']>) => dispatch({ type: 'patch', slice: 'area', value });
  const a = momentumOf(massA, velocityA);
  const b = momentumOf(massB, velocityB);
  const total = a + b;
  // Both blocks share one scale, which shrinks only when a value would not fit.
  const scale = { perKg: 330 / Math.max(5, massA, massB), perSpeed: 165 / Math.max(5, Math.abs(velocityA), Math.abs(velocityB)) };
  const direction = total === 0 ? 'The total momentum is zero.' : `The total momentum points to the ${total > 0 ? 'right' : 'left'}.`;
  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title={INFO.name} goal={INFO.goal}>
        <Button data-guide="to-lab" look="accent" onClick={() => dispatch({ type: 'take-to-lab', setup: state.area })}>
          <FlaskConical size={17} aria-hidden="true" />
          Run a Virtual Experiment
        </Button>
      </ActivityHeading>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-7 gap-y-5 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div>
          <svg viewBox="0 0 760 400" className="w-full rounded-xl bg-soft" role="img" aria-label={`Cart A has a momentum of ${formatNumber(a)} and Cart B ${formatNumber(b)} kilogram metres per second. The total is ${formatNumber(total)}.`}>
            <path d={`M20 ${ZERO}H740`} stroke="#01304c" strokeWidth="2.5" />
            <text x="22" y="28" fontSize="18" fill="#47616f">moving right</text>
            <text x="22" y="386" fontSize="18" fill="#47616f">moving left</text>
            <Block x={30} mass={massA} velocity={velocityA} colour={CART_A} name="Cart A" {...scale} />
            <Block x={390} mass={massB} velocity={velocityB} colour={CART_B} name="Cart B" {...scale} />
          </svg>
          <p className="mt-3 text-[15px] leading-relaxed text-navy">
            Width represents mass and height represents speed. The <strong>signed area represents momentum</strong>. Each full grid space represents 1 kg m/s. A block below the line counts as negative.
          </p>
          <p className="mt-3 text-xl font-bold tabular-nums text-navy" aria-live="polite">
            {formatNumber(a)} + {b < 0 ? `(${formatNumber(b)})` : formatNumber(b)} = <span className="text-signal">{formatNumber(total)} kg m/s</span>
          </p>
          <p className="text-[15px] text-navy-soft">{direction}</p>
        </div>
        <div className="space-y-5">
          <div>
            <Slider label="Cart A mass" unit="kg" colour={CART_A} value={massA} {...MOMENTUM_LIMITS.mass} onChange={(value) => change({ massA: value })} />
            <Slider guide="velocity-a" label="Cart A velocity" unit="m/s" colour={CART_A} value={velocityA} {...MOMENTUM_LIMITS.velocity} onChange={(value) => change({ velocityA: value })} />
          </div>
          <div>
            <Slider guide="mass-b" label="Cart B mass" unit="kg" colour={CART_B} value={massB} {...MOMENTUM_LIMITS.mass} onChange={(value) => change({ massB: value })} />
            <Slider label="Cart B velocity" unit="m/s" colour={CART_B} value={velocityB} {...MOMENTUM_LIMITS.velocity} onChange={(value) => change({ velocityB: value })} />
          </div>
          <p className="text-[15px] leading-relaxed text-navy-soft">The lab opens with these two carts, so you can see whether they meet before reaching the ends of the track.</p>
        </div>
      </div>
    </div>
  );
}
