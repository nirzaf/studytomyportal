import { useId, useState } from 'react';
import type { QuestionProgress } from '@/lib/iprimary/catalogue';
import {
  getDistractorFeedback,
  initialOrder,
  scorePractice,
  type Response,
} from '@/lib/iprimary/scoring';
import type { PracticeBlock, PracticeQuestion } from '@/lib/iprimary/viewer';
import {
  createDefaultScienceSpec,
  ScienceManipulativeControls,
  ScienceManipulativeSvg,
  type ScienceManipulativeKind,
  type ScienceManipulativeResponse,
} from '@/components/manipulatives/registry';
import { deriveParticleState } from '@/components/manipulatives/ParticleModelLab';
import { AssessmentDiagram, hasAssessmentDiagram } from './assessment-diagrams';
import { LearningButton, LearningCard } from './primitives';
import './practise.css';

type OptionQuestion = Extract<
  PracticeQuestion,
  { kind: 'multiple_choice' | 'true_false' }
>;

function ChoiceInput({
  question,
  choose,
}: {
  question: OptionQuestion;
  choose: (value: Response) => void;
}) {
  const name = useId();
  const options =
    question.kind === 'multiple_choice'
      ? question.options.map(({ id, label }) => ({ id, label, value: id }))
      : [
          { id: 'yes', label: 'True', value: true },
          { id: 'no', label: 'False', value: false },
        ];
  return (
    <div className="ls-practice-options">
      {options.map(({ id, label, value }) => (
        <label key={id} className="ls-practice-choice" data-tomy-avoid="">
          <input
            type="radio"
            name={name}
            value={id}
            onChange={() => choose(value)}
          />
          {label}
        </label>
      ))}
    </div>
  );
}

type MatchingQuestion = Extract<PracticeQuestion, { kind: 'matching' }>;

function MatchingInput({
  question,
  choose,
}: {
  question: MatchingQuestion;
  choose: (value: Response) => void;
}) {
  const [pairs, setPairs] = useState<Record<string, string>>({});
  return (
    <div className="ls-practice-options">
      <p>Choose one match for each item. Use each answer once.</p>
      {question.left.map((left) => (
        <label key={left.id} className="ls-match-field">
          <span>{left.label}</span>
          <select
            value={Object.hasOwn(pairs, left.id) ? pairs[left.id] : ''}
            onChange={(event) => {
              const next = { ...pairs, [left.id]: event.currentTarget.value };
              setPairs(next);
              choose(next);
            }}
          >
            <option value="">Choose a match</option>
            {question.right.map((right) => (
              <option key={right.id} value={right.id}>
                {right.label}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}

type OrderingQuestion = Extract<
  PracticeQuestion,
  { kind: 'ordering' | 'sequence_order' }
>;

function OrderingInput({
  question,
  choose,
}: {
  question: OrderingQuestion;
  choose: (value: Response) => void;
}) {
  const [ids, setIds] = useState(() => initialOrder(question));
  const [announcement, setAnnouncement] = useState('');
  function move(index: number, offset: number, label: string) {
    if (index + offset < 0 || index + offset >= ids.length) return;
    const next = [...ids];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    setIds(next);
    choose(next);
    setAnnouncement(
      `${label} moved to position ${index + offset + 1} of ${ids.length}.`,
    );
  }
  return (
    <>
      <p>Use Move up and Move down to put the items in order.</p>
      <ol className="ls-practice-order">
        {ids.map((id, index) => {
          const item = question.items.find((entry) => entry.id === id);
          if (!item) return null;
          return (
            <li key={id}>
              <p>
                <strong>{index + 1}.</strong> {item.label}
              </p>
              <div className="ls-viewer-controls">
                <LearningButton
                  variant="secondary"
                  aria-label={`Move up: ${item.label}`}
                  aria-disabled={index === 0}
                  onClick={() => move(index, -1, item.label)}
                >
                  Move up
                </LearningButton>
                <LearningButton
                  variant="secondary"
                  aria-label={`Move down: ${item.label}`}
                  aria-disabled={index === ids.length - 1}
                  onClick={() => move(index, 1, item.label)}
                >
                  Move down
                </LearningButton>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="ls-viewer-status" role="status">
        {announcement}
      </p>
    </>
  );
}

function ClassifySortInput({
  question,
  choose,
}: {
  question: Extract<PracticeQuestion, { kind: 'classify_sort' }>;
  choose: (value: Response) => void;
}) {
  const [bucketsByItem, setBucketsByItem] = useState<Record<string, string>>(
    {},
  );
  return (
    <div className="ls-practice-options">
      <p>Sort each item into the correct category.</p>
      {question.items.map((item) => (
        <div key={item.id} className="ls-classify-row">
          <span>
            <strong>{item.label}</strong>
          </span>
          <div className="ls-viewer-controls">
            {question.buckets.map((bucket) => (
              <button
                key={bucket.id}
                type="button"
                className="ls-filter-pill"
                aria-pressed={bucketsByItem[item.id] === bucket.id}
                onClick={() => {
                  const next = { ...bucketsByItem, [item.id]: bucket.id };
                  setBucketsByItem(next);
                  choose(next);
                }}
              >
                {bucket.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DiagramLabelInput({
  question,
  choose,
}: {
  question: Extract<PracticeQuestion, { kind: 'diagram_label' }>;
  choose: (value: Response) => void;
}) {
  const [labels, setLabels] = useState<Record<string, string>>({});
  const spec = createDefaultScienceSpec(
    'anatomy-diagram-labeler',
    question.diagramKind,
  );
  const illustrated = hasAssessmentDiagram(question.diagramKind)
    ? question.diagramKind
    : null;
  const svgLabels: Record<string, string> = {};
  for (const [hotspotId, termId] of Object.entries(labels)) {
    const term = question.terms.find((t) => t.id === termId);
    if (term) svgLabels[hotspotId] = term.label;
  }

  return (
    <div className="ls-practice-options">
      {illustrated ? (
        <AssessmentDiagram
          kind={illustrated}
          spots={question.hotspots}
          labels={svgLabels}
          prompt={question.prompt}
        />
      ) : (
        <svg
          viewBox="80 80 1120 560"
          className="ls-science-svg"
          role="img"
          aria-label={question.prompt}
        >
          <ScienceManipulativeSvg
            spec={spec}
            response={svgLabels}
            onChange={() => {}}
            onSpecChange={() => {}}
            disabled={true}
            idPrefix={`diag-${question.id}`}
            reducedMotion={false}
            renderMode="live"
          />
        </svg>
      )}
      {question.hotspots.map((spot, index) => (
        <label key={spot.id} className="ls-match-field">
          <span>
            {illustrated && String(index + 1) + '. '}
            {spot.label}
          </span>
          <select
            value={labels[spot.id] ?? ''}
            onChange={(e) => {
              const next = { ...labels, [spot.id]: e.currentTarget.value };
              setLabels(next);
              choose(next);
            }}
          >
            <option value="">Choose label</option>
            {question.terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.label}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}

function FairTestInput({
  question,
  choose,
}: {
  question: Extract<PracticeQuestion, { kind: 'fair_test_designer' }>;
  choose: (value: Response) => void;
}) {
  const [roles, setRoles] = useState<Record<string, string>>({});
  return (
    <div className="ls-practice-options">
      <p>{question.scenario}</p>
      {question.variables.map((variable) => (
        <label key={variable.id} className="ls-match-field">
          <span>{variable.label}</span>
          <select
            value={roles[variable.id] ?? ''}
            onChange={(e) => {
              const next = { ...roles, [variable.id]: e.currentTarget.value };
              setRoles(next);
              choose(next);
            }}
          >
            <option value="">Choose role in investigation</option>
            <option value="independent">
              Independent variable (change this)
            </option>
            <option value="dependent">Dependent variable (measure this)</option>
            <option value="control">Control variable (keep the same)</option>
          </select>
        </label>
      ))}
    </div>
  );
}

function ManipulativeTaskInput({
  question,
  choose,
}: {
  question: Extract<PracticeQuestion, { kind: 'manipulative_task' }>;
  choose: (value: Response) => void;
}) {
  const [spec] = useState(() =>
    createDefaultScienceSpec(
      question.manipulativeId as ScienceManipulativeKind,
      question.scenario,
    ),
  );
  const [state, setState] = useState<ScienceManipulativeResponse>(
    (): ScienceManipulativeResponse => {
      // The exploration preset opens at full Moon. Start the task at new Moon.
      if (
        spec.kind === 'earth-orbit-and-layers' &&
        question.expectedKey === 'moonDay'
      )
        return { moonDay: '0' };
      return {};
    },
  );

  function updateState(next: ScienceManipulativeResponse) {
    if (spec.kind === 'particle-model-lab') {
      // The initial liquid is already selected. Submit what the diagram shows,
      // including on a first tap of Dissolve or after moving the thermometer.
      const phase = deriveParticleState(
        Number(next.tempC ?? spec.tempC),
        false,
      ).state;
      if (next.tempC !== state.tempC || !next.state)
        next = { ...next, state: phase };
      else if (next.state !== phase)
        next = {
          ...next,
          tempC:
            next.state === 'solid'
              ? '-10'
              : next.state === 'gas'
                ? '100'
                : '20',
        };
    }
    setState(next);
    choose(next);
  }

  return (
    <div className="ls-practice-options">
      <svg
        viewBox="80 80 1120 560"
        className="ls-science-svg"
        role="img"
        aria-label={spec.label}
      >
        <ScienceManipulativeSvg
          spec={spec}
          response={state}
          onChange={updateState}
          onSpecChange={() => {}}
          disabled={false}
          idPrefix={`task-${question.id}`}
          reducedMotion={false}
          renderMode="live"
        />
      </svg>
      <ScienceManipulativeControls
        spec={spec}
        response={state}
        onChange={updateState}
      />
    </div>
  );
}

function DataInterpretationInput({
  question,
  choose,
}: {
  question: Extract<PracticeQuestion, { kind: 'data_interpretation' }>;
  choose: (value: Response) => void;
}) {
  const name = useId();
  const [selectedOption, setSelectedOption] = useState('');
  const [selectedAnomaly, setSelectedAnomaly] = useState('');

  const maxVal = Math.max(1, ...question.rows.map((r) => r.value));
  const chartW = 560;
  const chartH = 220;
  const padL = 60;
  const padB = 42;
  const plotW = chartW - padL - 24;
  const plotH = chartH - padB - 24;
  // Ages need a continuous axis. Two years and six years must span different distances.
  const positions = question.rows.map((row) => Number.parseFloat(row.label));
  const numeric = positions.every(
    (x, i) => Number.isFinite(x) && (i === 0 || x > positions[i - 1]),
  );
  const lineX = (i: number) => {
    const last = positions.length - 1;
    const fraction = numeric
      ? (positions[i] - positions[0]) / (positions[last] - positions[0])
      : i / last;
    return padL + fraction * (plotW - 20) + 10;
  };

  function emit(optionId: string, anomalyId: string) {
    if (question.anomalyRowId) {
      choose({ optionId, anomalyId });
    } else {
      choose(optionId);
    }
  }

  return (
    <div className="ls-practice-options">
      <p>
        <strong>{question.title}</strong> ({question.unit})
      </p>
      {question.chartType === 'table' ? (
        <table className="ls-data-table">
          <thead>
            <tr>
              <th>{question.xLabel}</th>
              <th>
                {question.yLabel} ({question.unit})
              </th>
            </tr>
          </thead>
          <tbody>
            {question.rows.map((row) => (
              <tr key={row.id}>
                <td>{row.label}</td>
                <td>{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="ls-science-svg"
          role="img"
          aria-label={[
            question.title,
            ...question.rows.map(
              (row) => row.label + ' ' + row.value + ' ' + question.unit,
            ),
          ].join(', ')}
        >
          <rect
            width={chartW}
            height={chartH}
            rx="10"
            fill="#ffffff"
            stroke="#cbd5e1"
          />
          <line
            x1={padL}
            y1="20"
            x2={padL}
            y2={chartH - padB}
            stroke="#475569"
            strokeWidth="2"
          />
          <line
            x1={padL}
            y1={chartH - padB}
            x2={chartW - 20}
            y2={chartH - padB}
            stroke="#475569"
            strokeWidth="2"
          />
          {question.chartType === 'bar' ? (
            question.rows.map((row, idx) => {
              const slotW = plotW / question.rows.length;
              const barW = Math.min(48, slotW * 0.6);
              const barH = (row.value / maxVal) * plotH;
              const x = padL + idx * slotW + (slotW - barW) / 2;
              const y = chartH - padB - barH;
              return (
                <g key={row.id}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="4"
                    fill="#0284c7"
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {row.value}
                  </text>
                  <text
                    x={x + barW / 2}
                    y={chartH - 18}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#334155"
                  >
                    {row.label}
                  </text>
                </g>
              );
            })
          ) : (
            <>
              <polyline
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                points={question.rows
                  .map((row, idx) => {
                    const x = lineX(idx);
                    const y = chartH - padB - (row.value / maxVal) * plotH;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
              {question.rows.map((row, idx) => {
                const x = lineX(idx);
                const y = chartH - padB - (row.value / maxVal) * plotH;
                return (
                  <g key={row.id}>
                    <circle cx={x} cy={y} r="5" fill="#0f172a" />
                    <text
                      x={x}
                      y={y - 9}
                      textAnchor="middle"
                      fontSize="15"
                      fontWeight="700"
                      fill="#0f172a"
                    >
                      {row.value}
                    </text>
                    <text
                      x={x}
                      y={chartH - 18}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#334155"
                    >
                      {row.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      )}

      {question.anomalyRowId && (
        <label className="ls-match-field">
          <span>Which reading is anomalous (does not fit the pattern)?</span>
          <select
            value={selectedAnomaly}
            onChange={(e) => {
              const nextAnomaly = e.currentTarget.value;
              setSelectedAnomaly(nextAnomaly);
              emit(selectedOption, nextAnomaly);
            }}
          >
            <option value="">Choose anomalous result</option>
            {question.rows.map((row) => (
              <option key={row.id} value={row.id}>
                {row.label} ({row.value} {question.unit})
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="ls-practice-options">
        {question.options.map((opt) => (
          <label key={opt.id} className="ls-practice-choice" data-tomy-avoid="">
            <input
              type="radio"
              name={name}
              value={opt.id}
              onChange={() => {
                setSelectedOption(opt.id);
                emit(opt.id, selectedAnomaly);
              }}
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}

function PracticeCard({
  question,
  saved,
  onResult,
}: {
  question: PracticeQuestion;
  saved?: QuestionProgress;
  onResult: (outcome: 'correct' | 'incorrect') => void;
}) {
  const [answer, setAnswer] = useState<Response>(() =>
    question.kind === 'ordering' || question.kind === 'sequence_order'
      ? initialOrder(question)
      : undefined,
  );
  const [submittedAnswer, setSubmittedAnswer] = useState<Response>();
  const [message, setMessage] = useState('');
  const [unsubmitted, setUnsubmitted] = useState(false);
  const feedbackId = useId();

  function choose(next: Response) {
    setAnswer(next);
    setMessage('');
    setUnsubmitted(true);
  }

  const distractorFeedback =
    saved?.last === 'incorrect' && !unsubmitted
      ? getDistractorFeedback(question, submittedAnswer)
      : undefined;

  return (
    <LearningCard>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const outcome = scorePractice(question, answer);
          if (outcome === 'incomplete') {
            setMessage(
              question.kind === 'matching'
                ? 'Choose a different match for each item before checking.'
                : 'Choose or enter an answer before checking.',
            );
            return;
          }
          setMessage('');
          setUnsubmitted(false);
          setSubmittedAnswer(answer);
          onResult(outcome);
        }}
      >
        <fieldset className="ls-practice-field" aria-describedby={feedbackId}>
          <legend data-tomy-avoid="">{question.prompt}</legend>
          {(question.kind === 'multiple_choice' ||
            question.kind === 'true_false') && (
            <ChoiceInput question={question} choose={choose} />
          )}
          {question.kind === 'fill_blank' && (
            <label className="ls-match-field">
              Your answer
              <input
                type="text"
                autoComplete="off"
                maxLength={160}
                onChange={(event) => choose(event.currentTarget.value)}
              />
            </label>
          )}
          {question.kind === 'matching' && (
            <MatchingInput question={question} choose={choose} />
          )}
          {(question.kind === 'ordering' ||
            question.kind === 'sequence_order') && (
            <OrderingInput question={question} choose={choose} />
          )}
          {question.kind === 'classify_sort' && (
            <ClassifySortInput question={question} choose={choose} />
          )}
          {question.kind === 'diagram_label' && (
            <DiagramLabelInput question={question} choose={choose} />
          )}
          {question.kind === 'fair_test_designer' && (
            <FairTestInput question={question} choose={choose} />
          )}
          {question.kind === 'manipulative_task' && (
            <ManipulativeTaskInput question={question} choose={choose} />
          )}
          {question.kind === 'data_interpretation' && (
            <DataInterpretationInput question={question} choose={choose} />
          )}

          <LearningButton type="submit">Check answer</LearningButton>
          <div
            id={feedbackId}
            role="status"
            className="ls-practice-feedback"
            data-tomy-avoid=""
          >
            {message ? (
              <p>{message}</p>
            ) : saved?.last === 'correct' && !unsubmitted ? (
              <p>
                <strong>Correct.</strong> {question.correctFeedback}
              </p>
            ) : saved?.last === 'incorrect' ? (
              <>
                <p>
                  <strong>Not quite yet.</strong>{' '}
                  {distractorFeedback ?? 'Have another go when you’re ready.'}
                </p>
                {saved.wrong === 1 && (
                  <p>
                    <strong>Hint:</strong> {question.hint}
                  </p>
                )}
                {saved.wrong >= 2 && (
                  <p>
                    <strong>Worked solution:</strong> {question.workedSolution}
                  </p>
                )}
              </>
            ) : null}
          </div>
        </fieldset>
      </form>
    </LearningCard>
  );
}

export function PractisePanel({
  blocks,
  checks,
  onResult,
}: {
  blocks: readonly PracticeBlock[];
  checks: Readonly<Record<string, QuestionProgress>>;
  onResult: (question: string, outcome: 'correct' | 'incorrect') => void;
}) {
  return (
    <div className="ls-viewer-stack">
      <h2>Practise what you learned</h2>
      <p>Try each question. You can have as many goes as you need.</p>
      {blocks.map((block) => (
        <section key={block.id} className="ls-viewer-stack">
          <h3>{block.title}</h3>
          {block.questions.map((question) => (
            <PracticeCard
              key={question.id}
              question={question}
              saved={
                Object.hasOwn(checks, question.id)
                  ? checks[question.id]
                  : undefined
              }
              onResult={(outcome) => onResult(question.id, outcome)}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
