import { Gauge, Pause, Play, RotateCcw, StepForward, Turtle } from 'lucide-react';
import type { RunStatus } from '@/lib/demos/demoState';
import { MOMENTUM_LIMITS } from '@/lib/demos/momentumPhysics';
import { formatNumber } from '@/lib/demos/mathematics';
import { Button } from '../controls';

interface Props {
  status: RunStatus;
  playback: number;
  canStart: boolean;
  onStart: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  onPlayback: (value: number) => void;
}

const MAIN = {
  ready: { label: 'Start', Icon: Play },
  playing: { label: 'Pause', Icon: Pause },
  paused: { label: 'Resume', Icon: Play },
  finished: { label: 'Repeat', Icon: Play },
} as const;

/** Start, pause, step, reset and speed for one experiment. */
export default function ExperimentControls({ status, playback, canStart, onStart, onPause, onStep, onReset, onPlayback }: Props) {
  const { label, Icon } = MAIN[status];
  const slow = playback === MOMENTUM_LIMITS.playback.min;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button data-guide={status === 'playing' ? undefined : 'start'} look="accent" className="min-w-28" disabled={!canStart} onClick={status === 'playing' ? onPause : onStart}>
        <Icon size={17} aria-hidden="true" fill="currentColor" />
        {label}
      </Button>
      <Button onClick={onStep} disabled={!canStart || status === 'playing' || status === 'finished'}>
        <StepForward size={17} aria-hidden="true" />
        Step
      </Button>
      <Button onClick={onReset} disabled={status === 'ready'}>
        <RotateCcw size={16} aria-hidden="true" />
        Reset
      </Button>
      <Button aria-pressed={slow} className="aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white" onClick={() => onPlayback(slow ? 0.5 : MOMENTUM_LIMITS.playback.min)}>
        <Turtle size={18} aria-hidden="true" />
        Slow motion
      </Button>
      <label className="flex min-h-11 min-w-44 flex-1 items-center gap-2.5 text-sm font-medium text-navy">
        <Gauge size={18} aria-hidden="true" className="shrink-0" />
        <span className="sr-only">Playback speed</span>
        <input
          type="range"
          className="demo-range"
          style={{ '--range-fill': `${((playback - 0.25) / 1.75) * 100}%` } as React.CSSProperties}
          {...MOMENTUM_LIMITS.playback}
          value={playback}
          aria-valuetext={`${formatNumber(playback)} times normal speed`}
          onChange={(event) => onPlayback(event.currentTarget.valueAsNumber)}
        />
        <span className="w-11 shrink-0 text-right font-bold tabular-nums">{formatNumber(playback)}×</span>
      </label>
    </div>
  );
}
