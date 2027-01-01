import { useState } from 'react';
import type { Support } from '@/lib/guide/advice';
import { destinations } from '@/packages/tomy/core';

/** An independent example. Never touch a live question or game setup. */
function Boards() {
  const [split, setSplit] = useState(1);
  return (
    <div className="tg-example">
      <p>
        Cut every third of a plank into equal pieces. Does the orange length
        change?
      </p>
      {[1, split].map((factor, row) => (
        <div key={row} className="tg-plank">
          <span aria-hidden="true">
            {Array.from({ length: factor * 3 }, (_, i) => (
              <i
                key={i}
                style={{ background: i < factor * 2 ? '#F27B1F' : '#e2ecf1' }}
              />
            ))}
          </span>
          <strong>
            {factor * 2}/{factor * 3}
          </strong>
        </div>
      ))}
      <label>
        Pieces per third · {split}
        <input
          aria-label="Pieces per third"
          type="range"
          min="1"
          max="4"
          value={split}
          onChange={(e) => setSplit(e.currentTarget.valueAsNumber)}
        />
      </label>
    </div>
  );
}

export function NextIdeas({ support }: { support: Support | undefined }) {
  const [step, advance] = useState(0);
  const lesson = support?.lesson,
    steps = support?.steps;
  return (
    <div className="tg-next">
      {support?.note && <p>{support.note}</p>}
      {!!steps?.length && (
        <details>
          <summary>Review the worked steps</summary>
          <p aria-live="polite">{steps[step]}</p>
          {steps.length > 1 && (
            <button
              type="button"
              className="tg-button"
              onClick={() => advance((step + 1) % steps.length)}
            >
              {step + 1 === steps.length ? 'Start again' : 'Next step'}
            </button>
          )}
        </details>
      )}
      {(support?.game === 'bridge' || !support) && (
        <details>
          <summary>Show me how cuts work</summary>
          <Boards />
        </details>
      )}
      {lesson && <a href={'/lesson/' + lesson}>Revisit the lesson</a>}
      {lesson && support?.level && (
        <a
          href={
            '/practice/' + lesson + '?mode=' + support.level + '&round=quick'
          }
        >
          Try {support.level} practice
        </a>
      )}
      {support?.game === 'bridge' && (
        <a href={destinations.bridge}>Play Plank Bridge</a>
      )}
      {support?.game === 'circuits' && (
        <a href="/games/circuit-town">Play Circuit Town</a>
      )}
      {!support && (
        <>
          <a href={destinations.fractions}>Practise equivalent fractions</a>
          <a href={destinations.daily}>Take the daily challenge</a>
          <a href="/progress">Review my progress</a>
        </>
      )}
    </div>
  );
}
