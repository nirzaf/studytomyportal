import Image from 'next/image';
import { BookOpenText } from 'lucide-react';
import type { ReactNode } from 'react';
import { topicById, type SampleAnswer, type Topic } from '@/content/demos/conversations';
import { nextQuizIndex } from '@/lib/demos/assistantEngine';
import type { ChatEntry } from '@/lib/demos/demoState';
import { Formula } from '../controls';
import AnswerVisual from './AnswerVisuals';
import InteractiveQuiz from './InteractiveQuiz';
import { FlashcardDeck, StepByStep } from './StudyCards';
import SuggestedQuestions from './SuggestedQuestions';

export function AssistantMark() {
  return (
    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-navy/15">
      <Image src="/apple-touch-icon.png" alt="" width={26} height={26} />
    </span>
  );
}

/** Names the sample lesson behind an answer and shows exactly which points it used. */
function Sources({ topic, used }: { topic: Topic; used: number[] }) {
  return (
    <details className="group mt-4 text-sm text-navy-soft">
      <summary className="demo-press inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md font-medium text-navy underline decoration-navy/30 underline-offset-4 hover:decoration-navy [&::-webkit-details-marker]:hidden">
        <BookOpenText size={16} aria-hidden="true" />
        From the sample lesson “{topic.lesson.title}”
      </summary>
      <ul className="mt-1 list-disc space-y-1 pb-1 pl-5 leading-relaxed">
        {used.map((position) => <li key={position}>{topic.lesson.points[position]}</li>)}
      </ul>
    </details>
  );
}

function Written({ answer }: { answer: SampleAnswer }) {
  const blocks: ReactNode[] = answer.paragraphs.map((text) => <p key={text}>{text}</p>);
  if (answer.visual) blocks.push(<AnswerVisual key="visual" id={answer.visual} />);
  if (answer.formula) blocks.push(<div key="formula" className="demo-scroll overflow-x-auto py-1"><Formula parts={answer.formula} label={answer.formulaLabel ?? ''} /></div>);
  return (
    <div className="space-y-3.5">
      {blocks.map((block, index) => <div key={index} className="demo-arrive" style={{ animationDelay: `${index * 90}ms` }}>{block}</div>)}
    </div>
  );
}

function Answer({ entry, onRight }: { entry: Extract<ChatEntry, { kind: 'answer' }>; onRight: () => void }) {
  const topic = topicById(entry.topic);
  switch (entry.action) {
    case 'explain':
    case 'simpler':
    case 'example':
      return <><Written answer={topic[entry.action]} /><Sources topic={topic} used={topic[entry.action].sources} /></>;
    case 'steps':
      return <><StepByStep steps={topic.steps} /><Sources topic={topic} used={topic.steps.sources} /></>;
    case 'quiz':
      return <InteractiveQuiz question={topic.quiz[nextQuizIndex(topic.id, entry.quizIndex)]} onRight={onRight} />;
    case 'flashcards':
      return <FlashcardDeck cards={topic.flashcards} />;
  }
}

interface Props {
  entry: ChatEntry;
  onAsk: (topic: Topic) => void;
  onRight: () => void;
}

export default function ChatMessage({ entry, onAsk, onRight }: Props) {
  if (entry.from === 'visitor') {
    return (
      <li data-entry={entry.id} className="flex justify-end pl-12">
        <p className="break-words rounded-2xl rounded-br-md bg-navy px-4 py-2.5 text-[15px] leading-relaxed text-white [overflow-wrap:anywhere]"><span className="sr-only">You asked: </span>{entry.text}</p>
      </li>
    );
  }
  return (
    <li data-entry={entry.id} className="flex gap-3">
      <AssistantMark />
      <div className="min-w-0 flex-1 pt-1.5 text-[16px] leading-relaxed text-navy">
        {entry.kind === 'unsupported' ? (
          <>
            <p className="mb-3">This preview only has a few sample lessons, and that question isn’t in them. Here is what you can ask:</p>
            <SuggestedQuestions onAsk={onAsk} />
          </>
        ) : (
          <Answer entry={entry} onRight={onRight} />
        )}
      </div>
    </li>
  );
}
