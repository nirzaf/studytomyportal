import { useRef, useState, type ReactNode } from 'react';
import type { ReadableBlock } from '@/lib/iprimary/viewer';
import { LearningButton, LearningCallout, LearningCard } from './primitives';

type ReadProps = { hear: (text: string) => void; canHear: boolean };
type BlockOf<K extends ReadableBlock['kind']> = Extract<
  ReadableBlock,
  { kind: K }
>;

function WorkedExample({ block }: { block: BlockOf<'worked_example'> }) {
  const [revealed, setRevealed] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  return (
    <LearningCard className="ls-reading-block">
      <h3>{block.title}</h3>
      <p>{block.prompt}</p>
      <ol className="ls-worked-steps">
        {block.steps.slice(0, revealed).map((step) => (
          <li key={step.id}>
            <strong>{step.title}</strong>
            <p>{step.explanation}</p>
          </li>
        ))}
      </ol>
      <p role="status">
        {revealed} of {block.steps.length} steps shown.
      </p>
      <div className="ls-viewer-controls">
        <LearningButton
          variant="secondary"
          ref={next}
          aria-disabled={revealed === block.steps.length}
          onClick={() =>
            setRevealed((n) => Math.min(n + 1, block.steps.length))
          }
        >
          Show next step
        </LearningButton>
        {revealed > 0 && (
          <LearningButton
            variant="secondary"
            onClick={() => {
              setRevealed(0);
              next.current?.focus();
            }}
          >
            Hide steps
          </LearningButton>
        )}
      </div>
    </LearningCard>
  );
}

const registry = {
  text: (block: BlockOf<'text'>) => (
    <LearningCard className="ls-reading-block">
      <h3>{block.title}</h3>
      {block.paragraphs.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </LearningCard>
  ),
  callout: (block: BlockOf<'callout'>) => (
    <LearningCallout
      title={block.title}
      tone={block.tone === 'watch_out' ? 'attention' : 'info'}
    >
      {block.text}
    </LearningCallout>
  ),
  worked_example: (block: BlockOf<'worked_example'>) => (
    <WorkedExample block={block} />
  ),
  vocabulary: (block: BlockOf<'vocabulary'>, { canHear, hear }: ReadProps) => (
    <LearningCard className="ls-reading-block">
      <h3>{block.title}</h3>
      <dl className="ls-vocabulary">
        {block.terms.map((term) => (
          <div key={term.id}>
            <dt>
              <strong>{term.term}</strong>
            </dt>
            <dd>
              {term.definition}
              {term.pronunciation && <p>Say it like: {term.pronunciation}</p>}
              {canHear && (
                <LearningButton
                  variant="secondary"
                  onClick={() => hear(term.term)}
                >
                  Hear {term.term}
                </LearningButton>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {!canHear && (
        <p>
          Read the words and meanings here. An on-device English voice is not
          available in this browser.
        </p>
      )}
    </LearningCard>
  ),
} satisfies {
  [K in ReadableBlock['kind']]: (
    block: BlockOf<K>,
    props: ReadProps,
  ) => ReactNode;
};

export function ReadingBlock({
  block,
  ...props
}: ReadProps & { block: ReadableBlock }) {
  switch (block.kind) {
    case 'text':
      return registry.text(block);
    case 'callout':
      return registry.callout(block);
    case 'worked_example':
      return registry.worked_example(block);
    case 'vocabulary':
      return registry.vocabulary(block, props);
  }
}
