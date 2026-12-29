import { useEffect, useRef, type PointerEvent } from 'react';
import { LABS } from '@/content/demos/learningActivities';
import { useDemoState } from '@/hooks/useDemoState';
import type { DemoState } from '@/lib/demos/demoState';
import { clamp, formatNumber } from '@/lib/demos/mathematics';
import { MEDIA, OPTICS_LIMITS, mediumName, traceRay } from '@/lib/demos/opticsPhysics';
import { ActivityHeading, Button, Choice, Feedback, Reading, Slider } from '../controls';
import SceneView from '../three/SceneView';
import RefractionDiagram from './RefractionDiagram';

const INFO = LABS.find(({ id }) => id === 'refraction')!;
const MATERIALS = Object.values(MEDIA).map(({ index, name }) => ({ value: index, label: name }));
const sine = (degrees: number) => Math.sin((degrees * Math.PI) / 180);

export default function RefractionLab() {
  const { state, dispatch } = useDemoState();
  const { optics } = state;
  const result = traceRay(optics);
  const view = useRef<HTMLDivElement>(null);
  const change = (value: Partial<DemoState['optics']>) => dispatch({ type: 'patch', slice: 'optics', value });
  const done = optics.challenge && result.totalInternalReflection;
  const from = mediumName(optics.fromIndex).toLowerCase();
  const to = mediumName(optics.toIndex).toLowerCase();

  useEffect(() => {
    if (done) dispatch({ type: 'finish', demo: 'labs', cta: 'lab' });
  }, [done, dispatch]);

  /** Dragging anywhere in the upper half swings the light source round to that angle. */
  const aim = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const across = Math.abs(event.clientX - (box.left + box.width / 2));
    const up = box.top + box.height / 2 - event.clientY;
    if (up <= 0) return;
    const { min, max } = OPTICS_LIMITS.angle;
    const angle = clamp(Math.round((Math.atan2(across, up) * 180) / Math.PI), min, max);
    if (angle !== optics.angle) change({ angle });
  };

  const what = result.totalInternalReflection
    ? 'All the light is reflected back. This is total internal reflection.'
    : { 'towards-normal': `The ray bends towards the normal, because light travels more slowly in the ${to}.`, 'away-from-normal': `The ray bends away from the normal, because light travels faster in the ${to}.`, straight: optics.angle === 0 ? 'The ray meets the surface at right angles. The transmitted light continues in the same direction.' : 'Both materials have the same refractive index, so the ray goes straight on.', none: '' }[result.bends];

  const hint = optics.fromIndex === optics.toIndex
    ? 'Choose different materials. Light must travel from a higher to a lower refractive index.'
    : result.criticalAngle === null
      ? 'It only works when light starts in the material with the higher refractive index. Try swapping the materials.'
      : 'Some light still gets out. Tilt the ray further from the normal.';

  const product = optics.fromIndex * sine(optics.angle);
  const left = formatNumber(product, 5);
  const reflected = result.reflectedShare * 100;

  return (
    <div className="p-4 sm:p-6">
      <ActivityHeading title={INFO.name} goal={INFO.goal}>
        <Button data-guide="challenge" look={optics.challenge ? 'quiet' : 'accent'} onClick={() => change({ challenge: !optics.challenge })}>{optics.challenge ? 'Back to exploring' : 'Try a challenge'}</Button>
      </ActivityHeading>
      {optics.challenge && <p className="mt-4 rounded-xl bg-navy px-4 py-3.5 text-lg font-semibold leading-snug text-white sm:px-5">Can you trap the light, so that none of it crosses the surface?</p>}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <SceneView
            scene="refraction" className="aspect-[4/3]"
            label={`A ray of light in ${from} meets ${to} at ${optics.angle} degrees from the normal. ${what}`}
            flat={<RefractionDiagram optics={optics} result={result} />}
            dragHint="Drag across the picture to aim the light."
          >
            <div
              ref={view} data-guide="light" className="absolute inset-0 z-[5] cursor-grab touch-pan-y active:cursor-grabbing"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                aim(event);
              }}
              onPointerMove={(event) => event.buttons === 1 && aim(event)}
            />
          </SceneView>
          <Slider guide="angle" label="Angle of incidence" unit="°" value={optics.angle} {...OPTICS_LIMITS.angle} colour="#d52927" onChange={(angle) => change({ angle })} />
          {optics.challenge && <div className="mt-3">{done ? <Feedback tone="right">Past the critical angle of {formatNumber(result.criticalAngle!, 1)}°, no light can leave the {from}. Optical fibres carry light this way.</Feedback> : <Feedback tone="hint">{hint}</Feedback>}</div>}
        </div>
        <div className="space-y-4">
          <div className="space-y-2.5">
            <Choice label="Light starts in" options={MATERIALS} value={optics.fromIndex} onChange={(fromIndex) => change({ fromIndex })} />
            <Slider label="Refractive index, n₁" value={optics.fromIndex} {...OPTICS_LIMITS.index} onChange={(fromIndex) => change({ fromIndex })} />
          </div>
          <div className="space-y-2.5">
            <Choice label="and meets" options={MATERIALS} value={optics.toIndex} onChange={(toIndex) => change({ toIndex })} />
            <Slider label="Refractive index, n₂" value={optics.toIndex} {...OPTICS_LIMITS.index} onChange={(toIndex) => change({ toIndex })} />
          </div>
          <Button data-guide="swap" className="w-full" onClick={() => change({ fromIndex: optics.toIndex, toIndex: optics.fromIndex })}>Swap the materials</Button>
          <section aria-label="Mathematics of refraction" className="border-l-4 border-brand pl-4 text-[15px] leading-relaxed tabular-nums text-navy">
            <h4 className="font-bold">Snell’s law</h4>
            <p>n₁ sin θ₁ = n₂ sin θ₂</p>
            <p>{formatNumber(optics.fromIndex)} × sin {formatNumber(optics.angle)}° ≈ {left}</p>
            {result.refraction === null ? (
              <p>sin θ₂ would be {left} ÷ {formatNumber(optics.toIndex)}, which exceeds 1. No angle has a sine above 1, so no light gets through.</p>
            ) : (
              <p>sin θ₂ ≈ {left} ÷ {formatNumber(optics.toIndex)}, so <strong>θ₂ ≈ {formatNumber(result.refraction, 1)}°</strong></p>
            )}
          </section>
        </div>
        <div className="border-t border-navy/12 pt-4 lg:col-span-2">
          <p className="text-[15px] font-medium text-navy" aria-live="polite">{what}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            <Reading label="Reflected at" value={reflected ? `${formatNumber(result.reflection, 1)}°` : 'No ray'} note={reflected ? 'equal to the angle of incidence' : 'matching indices'} />
            <Reading label="Refracted at" value={result.refraction === null ? 'No ray' : `${formatNumber(result.refraction, 1)}°`} />
            <Reading label="Light reflected" value={reflected > 0 && reflected < 0.05 ? '<0.05%' : `${formatNumber(reflected, 1)}%`} />
            <Reading label="Critical angle" value={result.criticalAngle === null ? 'None' : `${formatNumber(result.criticalAngle, 1)}°`} />
          </dl>
          <p className="mt-4 text-[13px] text-navy-soft">Measure angles from the normal, perpendicular to the surface. We use approximate refractive indices of 1 for air, 1.33 for water and 1.5 for glass. The reflected percentage models unpolarised light.</p>
        </div>
      </div>
    </div>
  );
}
