import { useId, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import type { Formula as FormulaParts } from '@/content/demos/conversations';
import { formatNumber } from '@/lib/demos/mathematics';

export const buttonStyle = {
  primary: 'demo-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-[#024469] disabled:cursor-not-allowed disabled:opacity-50',
  accent: 'demo-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-navy hover:bg-[#ff8d35] disabled:cursor-not-allowed disabled:opacity-50',
  quiet: 'demo-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-navy/20 bg-white px-3.5 text-sm font-semibold text-navy hover:border-navy/50 hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50',
} as const;

export function Button({ look = 'quiet', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof buttonStyle }) {
  return <button type="button" className={`${buttonStyle[look]} ${className}`} {...rest} />;
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  places?: number;
  colour?: string;
  disabled?: boolean;
  /** Replaces the number for screen readers, when words say more. */
  valueText?: string;
  /** The name a visual guide finds this slider by. */
  guide?: string;
  onChange: (value: number) => void;
}

/** A labelled native slider. Arrow keys, Page Up and Page Down work without extra code. */
export function Slider({ label, value, min, max, step, unit = '', places = 2, colour, disabled, valueText, guide, onChange }: SliderProps) {
  const id = useId();
  const reading = `${formatNumber(value, places)}${unit ? ` ${unit}` : ''}`;
  return (
    <div data-tomy-avoid>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="font-medium text-navy">{label}</label>
        <output htmlFor={id} className="font-bold tabular-nums text-navy">{reading}</output>
      </div>
      <input
        id={id}
        data-guide={guide}
        type="range"
        className="demo-range"
        style={{ '--range-fill': `${((value - min) / (max - min)) * 100}%`, ...(colour ? { '--range-colour': colour } : {}) } as CSSProperties}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={valueText ?? reading}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}

interface ChoiceProps<T extends string | number> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  hideLabel?: boolean;
  className?: string;
  /** A visual guide finds each option by this name, a hyphen and its value. */
  guide?: string;
}

/** One choice from a few. Native radio buttons, so arrow keys move between them. */
export function Choice<T extends string | number>({ label, options, value, onChange, hideLabel, className = '', guide }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 text-sm font-medium text-navy'}>{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-xl bg-navy/[0.07] p-1">
        {options.map((option) => (
          <label
            key={option.value}
            data-guide={guide && `${guide}-${option.value}`}
            className="demo-press relative flex min-h-10 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-center text-sm font-semibold text-navy has-checked:bg-white has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-brand"
          >
            <input type="radio" name={name} className="absolute inset-0 cursor-pointer opacity-0" checked={value === option.value} onChange={() => onChange(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Toggle({ label, checked, guide, onChange }: { label: string; checked: boolean; guide?: string; onChange: (value: boolean) => void }) {
  return (
    <label data-guide={guide} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-navy">
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(event) => onChange(event.currentTarget.checked)} />
      <span aria-hidden="true" className="relative h-6 w-10 shrink-0 rounded-full bg-[#8ba0ac] transition-colors duration-150 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform after:duration-150 peer-checked:bg-navy peer-checked:after:translate-x-4 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
      {label}
    </label>
  );
}

/** A reading with its unit. */
export function Reading({ label, value, colour, note }: { label: string; value: ReactNode; colour?: string; note?: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-[13px] text-navy-soft">
        {colour && <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ background: colour }} />}
        {label}
      </dt>
      <dd className="text-lg font-bold leading-snug tabular-nums text-navy">{value}</dd>
      {note && <dd className="text-[13px] text-navy-soft">{note}</dd>}
    </div>
  );
}

/** Says whether an attempt worked. Announced politely, and never by colour alone. */
export function Feedback({ tone, children }: { tone: 'right' | 'wrong' | 'hint' | 'plain'; children: ReactNode }) {
  const look = { right: 'border-[#1c7a4a] bg-[#e9f7ef]', wrong: 'border-signal bg-[#fdecec]', hint: 'border-brand bg-cream', plain: 'border-navy/20 bg-soft' }[tone];
  return (
    <div role="status" className={`rounded-r-lg border-l-4 px-3.5 py-2.5 text-sm leading-relaxed text-navy ${look}`}>
      {tone === 'wrong' && <strong className="mr-1.5">Incorrect.</strong>}
      {tone === 'hint' && <strong className="mr-1.5">Not there yet.</strong>}
      {tone === 'right' && <strong className="mr-1.5">Correct.</strong>}
      {children}
    </div>
  );
}

/** Maths drawn by the browser itself, so no typesetting library has to be downloaded. */
export function Formula({ parts, label, className = '' }: { parts: FormulaParts; label: string; className?: string }) {
  return (
    <span data-tomy-avoid className={`demo-formula inline-block text-navy ${className}`}>
      <math aria-label={label}>
        <mrow>
          {parts.map((part, index) =>
            typeof part === 'string' ? (
              <mtext key={index}>{part.replace(/ /g, '\u00a0')}</mtext>
            ) : (
              <mfrac key={index}>
                <mtext>{part.over[0]}</mtext>
                <mtext>{part.over[1]}</mtext>
              </mfrac>
            ),
          )}
        </mrow>
      </math>
    </span>
  );
}

/** The heading and one-line goal shared by every activity. */
export function ActivityHeading({ title, goal, children }: { title: string; goal: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h3 className="text-xl font-bold tracking-tight text-navy">{title}</h3>
        <p className="mt-0.5 text-[15px] text-navy-soft">{goal}</p>
      </div>
      {children}
    </div>
  );
}
