/**
 * The unscored ending comparison. It offers, at recap, a practice copy of the
 * finale that starts from the other ending. It keeps its own small state and
 * never touches the scored session, XP, badges, reviews or saved progress.
 */
import { agree } from '@/lib/games/words';
import {
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import { Lightbulb } from 'lucide-react';
import { SUPPORT_AFTER } from '@/lib/games/engine';
import {
  finaleOf,
  reducePractice,
  startPractice,
  successLine,
  type Practice,
  type PracticeAction,
} from '@/lib/games/ending';
import type { GameDefinition, Level, Setup } from '@/lib/games/types';
import type { Model3D } from '@studytomy/game-player/three-d/model.ts';
import { audienceForGame } from '@/lib/guide/copy';
import { useGuideTask } from '../../guide/guide-provider';
import { LearningButton, LearningCallout, LearningCard } from '../primitives';
import { GuidePicture } from './guides';
import {
  ControlInput,
  SceneFigure,
  type View3D,
} from '@studytomy/game-player/player-parts';
import type { ModelProps, SceneProps } from '@studytomy/game-player/scene-kit';
import { playNote, playTone } from './sound';

const ignore = () => {};

/** A still, read-only picture of a solved ending, with its name and line. */
function EndingStill({
  game,
  Scene,
  level,
  setup,
  heading,
}: {
  game: GameDefinition;
  Scene: ComponentType<SceneProps>;
  level: Level;
  setup: Setup;
  heading: string;
}) {
  const id = useId();
  const name = game.ending?.name(level, setup);
  return (
    <section className="ls-ending-still" aria-labelledby={id}>
      <h5 id={id}>
        {heading}
        {name && <span className="ls-ending-name">{name}</span>}
      </h5>
      <svg
        viewBox={game.sceneViewBox ?? '0 0 480 260'}
        className="ls-game-scene"
        data-tomy-avoid=""
        role="img"
        aria-label={agree(game.describe(level, setup, true))}
      >
        <Scene
          level={level}
          setup={setup}
          outcome="solved"
          misconception={null}
          onSet={ignore}
          runs={1}
        />
      </svg>
      <p>{successLine(game, level, setup)}</p>
    </section>
  );
}

/** At recap: the learner’s own ending, with the comparison beside Finish. */
export function EndingOffer({
  game,
  Scene,
  solved,
  onCompare,
  onFinish,
}: {
  game: GameDefinition;
  Scene: ComponentType<SceneProps>;
  solved: Setup;
  onCompare: () => void;
  onFinish: () => void;
}) {
  if (!game.ending) return null;
  return (
    <div className="ls-ending-offer">
      <EndingStill
        game={game}
        Scene={Scene}
        level={finaleOf(game)}
        setup={solved}
        heading="Your ending"
      />
      <p>
        Your mission is complete. You can also look at another ending. It is
        just for fun and does not change your XP, badges or progress.
      </p>
      <div className="ls-viewer-controls ls-ending-choices">
        <LearningButton onClick={onCompare}>{game.ending.label}</LearningButton>
        <LearningButton onClick={onFinish}>Finish</LearningButton>
      </div>
    </div>
  );
}

/** A practice copy of the finale that starts from the other ending. */
export function EndingPractice({
  game,
  Scene,
  model,
  view,
  solved,
  sound,
  active,
  gradeLevel,
  onBack,
}: {
  game: GameDefinition;
  Scene: ComponentType<SceneProps>;
  model?: (props: ModelProps) => Model3D;
  view: View3D;
  /** The learner’s own solved finale, kept as the reference. */
  solved: Setup;
  sound: boolean;
  active: boolean;
  gradeLevel?: number;
  onBack: () => void;
}) {
  const ending = game.ending;
  const finale = finaleOf(game);
  const [step, setStep] = useState<'predict' | 'practice'>('predict');
  const [practice, dispatch] = useReducer(
    (state: Practice, action: PracticeAction) =>
      reducePractice(game, state, action),
    solved,
    (first) => startPractice(game, first),
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  const done = practice.outcome === 'solved';
  const guideTask = useMemo(
    () =>
      active && step === 'practice'
        ? {
            key: `${game.id}:ending`,
            kind: 'game' as const,
            gradeLevel,
            audience: audienceForGame(game.id),
            action: game.testLabel,
            solved: done,
            wrongStreak: practice.unsuccessful,
            afterMistake: practice.outcome === 'try-again',
            clues: finale.hints,
            cluesShown: practice.hints,
            showClue: () => dispatch({ type: 'hint' }),
            anchor: controlsRef,
          }
        : null,
    [
      active,
      gradeLevel,
      step,
      game.id,
      game.testLabel,
      done,
      practice.unsuccessful,
      practice.outcome,
      practice.hints,
      finale.hints,
    ],
  );
  useGuideTask(guideTask);

  if (!ending) return null;

  const back = (
    <LearningButton variant="secondary" onClick={onBack}>
      Back to results
    </LearningButton>
  );

  if (step === 'predict')
    return (
      <LearningCard className="ls-game ls-ending">
        <h3>{game.title}</h3>
        <h4 ref={heading} tabIndex={-1}>
          {ending.label}
        </h4>
        <div className="ls-game-says">
          <GuidePicture game={game.id} />
          <div className="ls-game-speech">
            <strong>{game.guide.name}</strong>
            <p>{ending.invite}</p>
          </div>
        </div>
        <p>
          Make a guess in your head first. You don’t need to type or say
          anything.
        </p>
        <div className="ls-viewer-controls">
          <LearningButton onClick={() => setStep('practice')}>
            Show me
          </LearningButton>
          <LearningButton
            variant="secondary"
            onClick={() => setStep('practice')}
          >
            Skip
          </LearningButton>
          {back}
        </div>
      </LearningCard>
    );

  const test = () => {
    const next = reducePractice(game, practice, { type: 'test' });
    if (sound && (next.outcome === 'solved' || next.outcome === 'try-again')) {
      const note = game.tone?.(finale, practice.setup);
      if (note) playNote(note.frequency, note.volume);
      playTone(next.outcome, note ? 0.8 : 0);
    }
    dispatch({ type: 'test' });
  };
  const supported = !done && practice.unsuccessful >= SUPPORT_AFTER;

  return (
    <LearningCard className="ls-game ls-ending">
      <div className="ls-game-bar">
        <h3>{game.title}</h3>
        <span className="ls-ending-tag">Practice copy · not scored</span>
      </div>
      <div>
        <p>{ending.label}</p>
        <h4 ref={heading} tabIndex={-1}>
          {finale.name}
        </h4>
      </div>
      <div className="ls-ending-grid">
        <EndingStill
          game={game}
          Scene={Scene}
          level={finale}
          setup={solved}
          heading="Your first ending"
        />
        <div className="ls-ending-work">
          <p className="ls-game-task">{finale.task}</p>
          <SceneFigure
            game={game}
            Scene={Scene}
            model={model}
            view={view}
            level={finale}
            setup={practice.setup}
            outcome={practice.outcome}
            misconception={practice.misconception}
            supported={supported}
            runs={practice.runs}
            onSet={(key, value) => dispatch({ type: 'set', key, value })}
          />
          <div className="ls-game-controls" ref={controlsRef}>
            {game.controls(finale, practice.setup).map((control) => (
              <ControlInput
                key={`ending-${control.key}`}
                control={control}
                value={practice.setup[control.key]}
                disabled={done}
                onSet={(value) =>
                  dispatch({ type: 'set', key: control.key, value })
                }
              />
            ))}
          </div>
          <div role="status" className="ls-viewer-stack">
            {done && (
              <LearningCallout
                tone="success"
                title={`It works! Your second ending: ${ending.name(finale, practice.setup)}`}
              >
                {successLine(game, finale, practice.setup)}
              </LearningCallout>
            )}
            {done && (
              <LearningCallout title="Compare your two endings">
                {ending.question}
              </LearningCallout>
            )}
            {practice.outcome === 'try-again' && practice.misconception && (
              <LearningCallout
                tone="attention"
                title="Good test. Let’s look closer."
              >
                {game.misconceptions[practice.misconception]}
              </LearningCallout>
            )}
            {practice.sameEnding && (
              <LearningCallout
                tone="attention"
                title="That’s the ending you already made"
              >
                It works, but it gives the same ending as before. Change your
                choice to find the other one.
              </LearningCallout>
            )}
            {practice.outcome === 'unchanged' && (
              <LearningCallout title="Same setup">
                You’ve just tested this one. Change something, then test again.
              </LearningCallout>
            )}
            {supported && (
              <LearningCallout title="Another way to picture it">
                {finale.support}
              </LearningCallout>
            )}
            {practice.hints > 0 && !done && (
              <div>
                <strong>Hints</strong>
                <ol className="ls-game-list">
                  {finale.hints.slice(0, practice.hints).map((hint) => (
                    <li key={hint}>{hint}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
          <div className="ls-viewer-controls">
            {!done && (
              <>
                <LearningButton onClick={test}>{game.testLabel}</LearningButton>
                <LearningButton
                  variant="secondary"
                  disabled={practice.hints >= finale.hints.length}
                  onClick={() => dispatch({ type: 'hint' })}
                >
                  <Lightbulb size={20} aria-hidden="true" />
                  Hint
                </LearningButton>
              </>
            )}
            {done ? (
              <LearningButton onClick={onBack}>Back to results</LearningButton>
            ) : (
              back
            )}
          </div>
        </div>
      </div>
    </LearningCard>
  );
}
