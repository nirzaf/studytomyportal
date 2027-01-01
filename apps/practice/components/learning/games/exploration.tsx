import { agree } from '@/lib/games/words';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  validSetup,
  type GameDefinition,
  type Setup,
  type Level,
  type Value,
} from '@/lib/games/types';
import { successLine } from '@/lib/games/ending';
import { LearningButton, LearningCallout, LearningCard } from '../primitives';
import { useTomyVoice } from '../../guide/tomy-voice';
import type { LoadedGame } from '@studytomy/game-player/load';
import {
  ControlInput,
  SceneFigure,
  inputsReady,
  type View3D,
} from '@studytomy/game-player/player-parts';
import { playTrial } from './sound';

/** A replaced result panel is a new reading position, not a journey over
 * the old layout. Focus it before paint and cancel competing smooth page
 * scrolling so a second tap cannot land on a different control. Tomy's own
 * visible movement continues independently of document scrolling. */
export function focusStableResult(heading: HTMLHeadingElement | null) {
  if (!heading) return;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start', behavior: 'instant' });
}

export function Reading({
  game,
  level,
  active,
}: {
  game: GameDefinition;
  level?: Level;
  active: boolean;
}) {
  const { say, speaking, stop, failed, loading } = useTomyVoice(false);
  useEffect(() => {
    if (!active) stop();
  }, [active, stop]);
  const dialogue = [level?.story ?? game.intro[0]];
  const narration = level
    ? [level.task]
    : [...game.intro.slice(1), game.mission];
  return (
    <div className="ls-viewer-controls">
      <LearningButton variant="secondary" onClick={() => say(dialogue)}>
        Hear {game.guide.name}
      </LearningButton>
      <LearningButton variant="secondary" onClick={() => say(narration)}>
        Hear narrator
      </LearningButton>
      {(speaking || loading) && (
        <LearningButton variant="secondary" onClick={stop}>
          Stop reading
        </LearningButton>
      )}
      {failed && (
        <span role="status">
          Audio unavailable. You can read the words above.
        </span>
      )}
    </div>
  );
}

export function ResultPicture({
  game,
  Scene,
  Tools,
  level,
  setup,
  label,
}: LoadedGame & { level: Level; setup: Setup; label: string }) {
  const props = {
    level,
    setup,
    outcome: 'solved' as const,
    misconception: null,
    readOnly: true,
    onSet: () => {},
  };
  return (
    <figure className="ls-ending-still">
      <strong>{label}</strong>
      <svg
        className="ls-game-scene"
        data-tomy-avoid=""
        viewBox={game.sceneViewBox ?? '0 0 480 260'}
        aria-hidden="true"
      >
        <Scene {...props} />
      </svg>
      <figcaption>
        {level === game.design
          ? agree(game.describe(level, setup, true))
          : (game.compareEndings?.describeEnding?.(level, setup) ??
            successLine(game, level, setup))}
      </figcaption>
      {Tools && (
        <div className="ls-game-tools">
          <Tools {...props} />
        </div>
      )}
    </figure>
  );
}

interface Trial {
  setup: Setup;
  error: string | null;
  success: boolean;
  same: boolean;
}

/** The two workbenches deliberately have no dispatch function, session or save. */
export function Exploration({
  game,
  Scene,
  model,
  Tools,
  mode,
  original,
  level,
  sound,
  view,
  active,
  back,
}: LoadedGame & {
  mode: 'compare' | 'design';
  original: Setup;
  level: Level;
  sound: boolean;
  view: View3D;
  active: boolean;
  back: () => void;
}) {
  const comparison = mode === 'compare' ? game.compareEndings : undefined;
  const locked = comparison?.lockedKeys ?? [];
  const [setup, setSetup] = useState<Setup>(() => {
    const copy = {
      ...(comparison?.initialSetup?.(original, level) ?? level.start),
    };
    for (const key of locked) copy[key] = original[key];
    return copy;
  });
  const [trial, setTrial] = useState<Trial>();
  const [accepted, setAccepted] = useState<Setup>();
  const [count, setCount] = useState(0);
  const [predict, setPredict] = useState(!!comparison && !!game.design);
  const heading = useRef<HTMLHeadingElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const stableComparison = game.id === 'slipstream-station';
  useLayoutEffect(() => {
    if (stableComparison) focusStableResult(heading.current);
  }, [predict, stableComparison]);
  useEffect(() => {
    if (!stableComparison) heading.current?.focus();
  }, [predict, stableComparison]);
  const tested = trial?.setup === setup;
  const solved = tested && !!trial?.success;
  function edit(key: string, value: Value) {
    if (locked.includes(key) || solved) return;
    setSetup((now) => {
      const draft = { ...now, [key]: value };
      const next = game.settle?.(level, draft) ?? draft;
      return validSetup(game.controls(level, now), next) ? next : now;
    });
  }
  function preview() {
    if (
      !inputsReady(controls.current) ||
      !validSetup(game.controls(level, level.start), setup)
    )
      return;
    const verdict = game.evaluate(level, setup);
    const same =
      !!comparison && verdict.ok && !comparison.isDifferent(original, setup);
    const success = verdict.ok && !same;
    const error = verdict.ok ? null : verdict.misconception;
    setTrial({ setup, error, success, same });
    setCount((n) => n + 1);
    if (sound) playTrial(game, level, setup, success);
  }
  const failure = tested ? trial?.error : null;
  const exit = (
    <LearningButton variant="secondary" onClick={back}>
      {game.design ? 'Back to recap' : 'Back to summary'}
    </LearningButton>
  );
  const reference = comparison ? original : accepted;
  return (
    <LearningCard
      className="ls-game"
      data-tomy-rail={
        game.id === 'slipstream-station' ? 'comparison' : undefined
      }
    >
      <div className="ls-game-bar">
        <h3>{game.title}</h3>
        <strong className="ls-ending-tag">Unscored exploration</strong>
      </div>
      <h4 ref={heading} tabIndex={-1}>
        {comparison?.buttonLabel ?? level.name}
      </h4>
      <p className="ls-game-task">{comparison?.prompt ?? level.story}</p>
      {!comparison && (
        <>
          <p>{level.task}</p>
          <Reading game={game} level={level} active={active} />
        </>
      )}
      <div className={reference ? 'ls-ending-grid' : 'ls-ending-work'}>
        {reference && (
          <ResultPicture
            game={game}
            Scene={Scene}
            Tools={Tools}
            level={level}
            setup={reference}
            label={comparison ? 'Your first ending' : 'Last accepted design'}
          />
        )}
        {predict ? (
          <div className="ls-ending-work">
            <strong>Make a prediction</strong>
            <p>
              {comparison?.predictionInvite ??
                'Look at your first result. What will change when you try another route? What will stay the same?'}
            </p>
            <div className="ls-viewer-controls">
              <LearningButton onClick={() => setPredict(false)}>
                Test my prediction
              </LearningButton>
              <LearningButton
                variant="secondary"
                onClick={() => setPredict(false)}
              >
                Skip prediction
              </LearningButton>
              {exit}
            </div>
          </div>
        ) : (
          <div className="ls-ending-work">
            <SceneFigure
              {...{ game, Scene, Tools, model, view, level, setup }}
              outcome={solved ? 'solved' : tested ? 'try-again' : 'none'}
              misconception={failure}
              previous={trial?.setup}
              comparison={comparison ? original : undefined}
              supported={false}
              runs={count}
              onSet={edit}
            />
            <div className="ls-game-controls" ref={controls}>
              {game.controls(level, setup).map((control) => (
                <ControlInput
                  key={control.key}
                  control={control}
                  value={setup[control.key]}
                  numeric={game.id === 'glass-detective'}
                  disabled={solved || locked.includes(control.key)}
                  onSet={(v) => edit(control.key, v)}
                />
              ))}
            </div>
            <div role="status" className="ls-viewer-stack">
              {solved && (
                <LearningCallout
                  tone="success"
                  title={
                    comparison ? 'Second valid ending found' : 'Design accepted'
                  }
                >
                  {comparison ? successLine(game, level, setup) : level.success}
                </LearningCallout>
              )}
              {solved && comparison && (
                <>
                  <strong>Another valid ending</strong>
                  <p>
                    {comparison.describeEnding?.(level, setup) ??
                      agree(game.describe(level, setup, true))}
                  </p>
                  <LearningCallout title="Think about this">
                    {comparison.reflection}
                  </LearningCallout>
                </>
              )}
              {tested && trial?.same && (
                <LearningCallout title="Matches your first ending">
                  {comparison?.sameEnding ??
                    'That setup works, and it matches your first ending. Change the setup to find another valid ending.'}
                </LearningCallout>
              )}
              {failure && (
                <LearningCallout tone="attention" title="Look at the result">
                  {game.designMisconceptions?.[failure] ??
                    game.feedback?.(level, setup, failure) ??
                    game.misconceptions[failure]}
                </LearningCallout>
              )}
            </div>
            <div className="ls-viewer-controls">
              {!solved && (
                <LearningButton onClick={preview}>
                  {comparison ? game.testLabel : 'Preview'}
                </LearningButton>
              )}
              {solved && !comparison && (
                <LearningButton
                  onClick={() => {
                    setAccepted(setup);
                    setTrial(undefined);
                    setSetup({ ...setup });
                    if (stableComparison) focusStableResult(heading.current);
                    else heading.current?.focus();
                  }}
                >
                  Change one thing
                </LearningButton>
              )}
              {exit}
            </div>
          </div>
        )}
      </div>
    </LearningCard>
  );
}
