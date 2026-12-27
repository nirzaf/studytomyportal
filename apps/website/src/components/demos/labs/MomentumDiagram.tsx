import { useEffect, useRef } from 'react';
import { CART_A, CART_B } from '@/content/demos/experiments';
import { formatNumber } from '@/lib/demos/mathematics';
import { TRACK, stateAt, type MomentumRun } from '@/lib/demos/momentumPhysics';
import type { RunClock } from '@/lib/demos/runClock';

/* One metre is 100 units. The track runs from −5 m to 5 m. */
const SCALE = 100;
const RAIL = 420;

function Cart({ colour, mass, name }: { colour: string; mass: number; name: string }) {
  const slabs = Math.ceil(mass);
  return (
    <g>
      {Array.from({ length: slabs }, (_, index) => {
        const part = Math.min(1, mass - index);
        return <rect key={index} x={-30 * part} y={RAIL - 77 - index * 9} width={60 * part} height="7.5" rx="1.5" fill="#8ea1ad" />;
      })}
      <rect x="-50" y={RAIL - 68} width="100" height="38" rx="8" fill={colour} />
      <text y={RAIL - 43} textAnchor="middle" fontSize="20" fontWeight="700" fill={colour === CART_B ? '#fff' : CART_B}>{name}</text>
      {[-29, 29].map((x) => (
        <g key={x} transform={`translate(${x} ${RAIL - 17})`}>
          <g data-wheel>
            <circle r="17" fill="#22343f" />
            <circle r="9" fill="#dfe6ea" />
            <path d="M-9 0H9M0 -9V9" stroke="#22343f" strokeWidth="2.5" />
          </g>
        </g>
      ))}
    </g>
  );
}

/** The experiment as a flat drawing. It follows the same clock and results as the 3D view. */
export default function MomentumDiagram({ run, clock, vectors }: { run: MomentumRun; clock: RunClock; vectors: boolean }) {
  const cartA = useRef<SVGGElement>(null);
  const cartB = useRef<SVGGElement>(null);
  const arrowA = useRef<SVGGElement>(null);
  const arrowB = useRef<SVGGElement>(null);

  useEffect(() => {
    const draw = () => {
      const state = stateAt(run, clock.time);
      const parts = [
        [cartA.current, arrowA.current, state.positionA, state.velocityA, TRACK.startA],
        [cartB.current, arrowB.current, state.positionB, state.velocityB, TRACK.startB],
      ] as const;
      for (const [cart, arrow, position, velocity, start] of parts) {
        cart?.setAttribute('transform', `translate(${position * SCALE} 0)`);
        const turn = ((position - start) * SCALE * 180) / (Math.PI * 17);
        cart?.querySelectorAll('[data-wheel]').forEach((wheel) => wheel.setAttribute('transform', `rotate(${turn})`));
        if (!arrow) continue;
        const length = velocity * 12;
        const head = Math.sign(velocity) * 14;
        arrow.setAttribute('visibility', velocity === 0 ? 'hidden' : 'inherit');
        arrow.querySelector('path')?.setAttribute('d', `M0 0H${length - head * 0.6}M${length - head} -9L${length} 0L${length - head} 9`);
        const text = arrow.querySelector('text');
        if (text) text.textContent = `${formatNumber(velocity)} m/s`;
      }
    };
    draw();
    return clock.subscribe(draw);
  }, [run, clock, vectors]);

  return (
    <svg viewBox="-580 165 1160 345" className="size-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect x="-520" y={RAIL} width="1040" height="12" rx="3" fill="#8ea1ad" />
      <rect x="-520" y={RAIL + 12} width="1040" height="24" rx="3" fill="#fff" stroke="#b8c7d0" />
      {Array.from({ length: 101 }, (_, index) => {
        const metre = index % 10 === 0;
        const x = -500 + index * 10;
        return <path key={index} d={`M${x} ${RAIL + 12}v${metre ? 15 : index % 5 === 0 ? 10 : 6}`} stroke="#01304c" strokeWidth={metre ? 2 : 1} />;
      })}
      {Array.from({ length: 11 }, (_, index) => (
        <text key={index} x={-500 + index * 100} y={RAIL + 62} textAnchor="middle" fontSize="19" fontWeight="600" fill="#47616f">
          {formatNumber(index - 5)}{index === 10 ? ' m' : ''}
        </text>
      ))}
      {[-520, 500].map((x) => <rect key={x} x={x} y={RAIL - 62} width="20" height="62" rx="4" fill="#47616f" />)}
      <g ref={cartA}>
        <Cart colour={CART_A} mass={run.setup.massA} name="A" />
        {vectors && <g ref={arrowA} transform={`translate(0 ${RAIL - 196})`}><path fill="none" stroke={CART_A} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><text y="-20" textAnchor="middle" fontSize="22" fontWeight="700" fill="#01304c" /></g>}
      </g>
      <g ref={cartB}>
        <Cart colour={CART_B} mass={run.setup.massB} name="B" />
        {vectors && <g ref={arrowB} transform={`translate(0 ${RAIL - 196})`}><path fill="none" stroke={CART_B} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><text y="-20" textAnchor="middle" fontSize="22" fontWeight="700" fill="#01304c" /></g>}
      </g>
    </svg>
  );
}
