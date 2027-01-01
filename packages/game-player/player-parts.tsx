/**
 * Pieces shared by the scored game player and the unscored ending practice,
 * so both draw the same picture, 3D view and controls.
 */
import { agree, minus } from '@studytomy/game-engine/words';
import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Minus, Plus } from 'lucide-react';
import type {
  Control,
  GameDefinition,
  Level,
  Setup,
  Value,
} from '@studytomy/game-engine/types';
import type { Session } from '@studytomy/game-engine';
import type { Model3D } from './three-d/model';
import { LearningButton } from './button';
import { canShow3D } from './can-show-3d';
import { PictureFrame } from './picture-frame';
import type { ModelProps, SceneProps } from './scene-kit';

const loadStage = () =>
  lazy(() =>
    import('./stage-3d').then(({ Stage3D }) => ({ default: Stage3D })),
  );
let Stage3D = loadStage();

/**
 * Shows the flat picture again if the 3D view cannot be downloaded or drawn.
 * It stands outside the 3D chunk, because that chunk may be what is missing.
 */
class Stage3DBoundary extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    // React keeps a failed download, so choosing 3D again needs a new one.
    Stage3D = loadStage();
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ControlInput({
  control,
  value,
  disabled,
  numeric,
  onSet,
}: {
  control: Control;
  value: Value;
  disabled: boolean;
  numeric?: boolean;
  onSet: (value: Value) => void;
}) {
  const label = useId();
  if (control.kind === 'choice')
    return (
      <div className="ls-game-control" role="group" aria-labelledby={label}>
        <strong id={label} data-tomy-avoid="">
          {control.label}
        </strong>
        <div className="ls-viewer-controls">
          {control.options.map((option, index) => (
            <LearningButton
              key={option.value}
              variant="secondary"
              aria-pressed={value === option.value}
              disabled={disabled}
              onClick={() => onSet(option.value)}
              onKeyDown={(event) => {
                const by =
                  event.key === 'ArrowLeft' || event.key === 'ArrowUp'
                    ? -1
                    : event.key === 'ArrowRight' || event.key === 'ArrowDown'
                      ? 1
                      : 0;
                if (!by) return;
                event.preventDefault();
                const next =
                  (index + by + control.options.length) %
                  control.options.length;
                // Move the focus and selection together, including in wrapping groups.
                const button =
                  event.currentTarget.parentElement?.querySelectorAll('button')[
                    next
                  ];
                button?.focus();
                button?.click();
              }}
            >
              {option.label}
            </LearningButton>
          ))}
        </div>
        <span className="sr-only" aria-live="polite">
          {control.label},{' '}
          {control.options.find((o) => o.value === value)?.label}
        </span>
      </div>
    );
  const current = Number(value);
  const display = control.format?.(current) ?? String(current) + control.unit;
  const move = (by: number) =>
    onSet(Math.min(control.max, Math.max(control.min, current + by)));
  return (
    <div className="ls-game-control">
      <label htmlFor={label} data-tomy-avoid="">
        <strong>
          {control.label}: {display}
        </strong>
      </label>
      {numeric && (
        <IntegerEntry
          control={control}
          value={current}
          disabled={disabled}
          onSet={onSet}
        />
      )}
      <div className="ls-game-range">
        <LearningButton
          variant="secondary"
          aria-label={`${control.label}: less`}
          disabled={disabled || current <= control.min}
          onClick={() => move(-control.step)}
        >
          <Minus size={20} aria-hidden="true" />
        </LearningButton>
        <input
          id={label}
          type="range"
          aria-label={control.label}
          min={control.min}
          max={control.max}
          step={control.step}
          value={current}
          aria-valuetext={display}
          disabled={disabled}
          onChange={(event) => onSet(Number(event.currentTarget.value))}
        />
        <LearningButton
          variant="secondary"
          aria-label={`${control.label}: more`}
          disabled={disabled || current >= control.max}
          onClick={() => move(control.step)}
        >
          <Plus size={20} aria-hidden="true" />
        </LearningButton>
      </div>
    </div>
  );
}

function IntegerEntry({
  control,
  value,
  disabled,
  onSet,
}: {
  control: Extract<Control, { kind: 'range' }>;
  value: number;
  disabled: boolean;
  onSet: (value: Value) => void;
}) {
  const [draft, setDraft] = useState<{ at: number; text: string }>();
  const id = useId();
  if (draft && draft.at !== value) setDraft(undefined);
  return (
    <div className="ls-number-entry">
      <input
        type="number"
        inputMode="numeric"
        min={control.min}
        max={control.max}
        step={control.step}
        aria-label={control.label + ' in whole steps'}
        disabled={disabled}
        aria-invalid={!!draft}
        aria-describedby={draft ? id : undefined}
        required
        value={draft?.text ?? value}
        onChange={(e) => {
          const input = e.currentTarget;
          if (input.validity.valid && Number.isInteger(input.valueAsNumber)) {
            setDraft(undefined);
            onSet(input.valueAsNumber);
          } else setDraft({ at: value, text: input.value });
        }}
      />
      {draft && (
        <span id={id} role="alert">
          Enter {control.label} from {control.min} to {control.max} in steps of{' '}
          {control.step}. The picture still uses {minus(value)}.
        </span>
      )}
    </div>
  );
}

export function inputsReady(container: HTMLDivElement | null) {
  const invalid = container?.querySelector<HTMLInputElement>('input:invalid');
  if (invalid) invalid.focus();
  return !invalid;
}

const VIEW_KEY = 'studytomy:game-view';

/** Remembers whether the learner prefers the 3D view, where it is offered. */
export function use3DView(offered: boolean) {
  const [state, setState] = useState<{
    possible: boolean;
    on: boolean;
    problem: string | null;
  }>({ possible: false, on: false, problem: null });
  useEffect(() => {
    if (!offered || !canShow3D()) return;
    let on = false;
    try {
      on = localStorage.getItem(VIEW_KEY) === '3d';
    } catch {
      on = false;
    }
    // The browser is only known after the first render.
    setState({ possible: true, on, problem: null });
  }, [offered]);
  const choose = (on: boolean) => {
    try {
      localStorage.setItem(VIEW_KEY, on ? '3d' : 'flat');
    } catch {
      // The choice still applies to this visit.
    }
    setState((now) => ({ ...now, on, problem: null }));
  };
  const fail = () =>
    setState((now) => ({
      ...now,
      on: false,
      problem: 'The 3D view could not open.',
    }));
  return { ...state, choose, fail };
}

export type View3D = ReturnType<typeof use3DView>;

/** The level’s picture: the flat scene, or the 3D model when it is on. */
export function SceneFigure({
  game,
  Scene,
  Tools,
  previous,
  comparison,
  model,
  view,
  level,
  setup,
  outcome,
  misconception,
  supported,
  editableAfterSuccess = false,
  runs,
  onSet,
}: {
  game: GameDefinition;
  Scene: ComponentType<SceneProps>;
  Tools?: ComponentType<SceneProps>;
  previous?: Setup;
  comparison?: Setup;
  model?: (props: ModelProps) => Model3D;
  view: View3D;
  level: Level;
  setup: Setup;
  outcome: Session['outcome'];
  misconception: string | null;
  supported: boolean;
  editableAfterSuccess?: boolean;
  runs: number;
  onSet: (key: string, value: Value) => void;
}) {
  const [inspection, setInspection] = useState<Record<string, number>>({});
  const turn = level.id + '-' + runs;
  const [inspected, setInspected] = useState(turn);
  if (inspected !== turn) {
    setInspection({});
    setInspected(turn);
  }
  const props: SceneProps = {
    level,
    setup,
    outcome,
    misconception,
    supported,
    runs,
    previous,
    comparison,
    onSet: !editableAfterSuccess && outcome === 'solved' ? () => {} : onSet,
    inspection,
    onInspect: (name, value) =>
      setInspection((now) => ({ ...now, [name]: value })),
  };
  const shape = useMemo(
    () => (view.on && model ? model({ level, setup, outcome }) : null),
    [view.on, model, level, setup, outcome],
  );
  const description = agree(game.describe(level, setup, outcome !== 'none'));
  return (
    <figure>
      {view.possible && (
        <div className="ls-game-view" role="group" aria-label="Picture">
          <LearningButton
            variant="secondary"
            aria-pressed={!view.on}
            onClick={() => view.choose(false)}
          >
            Flat picture
          </LearningButton>
          <LearningButton
            variant="secondary"
            aria-pressed={view.on}
            onClick={() => view.choose(true)}
          >
            3D model
          </LearningButton>
        </div>
      )}
      {view.problem && (
        <p className="ls-game-3d-status" role="status">
          {view.problem} Showing the flat picture instead.
        </p>
      )}
      {view.on && shape && (
        <Stage3DBoundary onFail={view.fail}>
          <Suspense
            fallback={<p className="ls-game-3d-status">Loading the 3D view…</p>}
          >
            <Stage3D
              model={shape}
              label={description}
              solved={outcome === 'solved' ? runs : 0}
            />
          </Suspense>
        </Stage3DBoundary>
      )}
      <PictureFrame hidden={Boolean(view.on && shape)}>
        <svg
          key={level.id}
          viewBox={game.sceneViewBox ?? '0 0 480 260'}
          className="ls-game-scene"
          data-tomy-avoid=""
          aria-hidden="true"
        >
          <Scene {...props} />
        </svg>
      </PictureFrame>
      {Tools && (
        <div className="ls-game-tools" data-tomy-avoid="">
          <Tools {...props} />
        </div>
      )}
      <figcaption data-tomy-avoid="">{description}</figcaption>
    </figure>
  );
}
