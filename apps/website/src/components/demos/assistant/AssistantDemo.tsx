import { ArrowUp, FlaskConical, Shapes } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { GREETING, topicById, type Topic } from '@/content/demos/conversations';
import { useDemoState } from '@/hooks/useDemoState';
import { useReducedMotion } from '@/hooks/useRenderQuality';
import { MAX_QUESTION_LENGTH, sampleAnswers, type AssistantAction } from '@/lib/demos/assistantEngine';
import { DEFAULT_MOMENTUM } from '@/lib/demos/momentumPhysics';
import { Button } from '../controls';
import ChatMessage, { AssistantMark } from './ChatMessage';
import SuggestedQuestions from './SuggestedQuestions';

const FOLLOW_UPS: { action: AssistantAction; label: string }[] = [
  { action: 'simpler', label: 'Explain more simply' },
  { action: 'example', label: 'Show another example' },
  { action: 'steps', label: 'Work through it in steps' },
  { action: 'quiz', label: 'Give me a question' },
  { action: 'flashcards', label: 'Create flashcards' },
];

/** The study assistant preview. Every answer is a fixed sample chosen in the browser. */
export default function AssistantDemo() {
  const { state, dispatch } = useDemoState();
  const { entries, topic: topicId } = state.assistant;
  const topic = topicId ? topicById(topicId) : null;
  const [text, setText] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const answered = entries.filter((entry) => entry.from === 'assistant' && entry.kind === 'answer').length;

  // Brings the newest question to the top of the conversation, with its answer below it.
  const newest = entries.at(-2)?.id;
  useEffect(() => {
    const box = log.current;
    const question = newest === undefined ? null : box?.querySelector<HTMLElement>(`[data-entry="${newest}"]`);
    if (!box) return;
    box.scrollTo({ top: question ? question.offsetTop - 16 : 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [newest, reducedMotion]);

  useEffect(() => {
    if (answered >= 2) dispatch({ type: 'finish', demo: 'assistant', cta: state.finished.assistant ?? 'assistant' });
  }, [answered, dispatch, state.finished.assistant]);

  const askTopic = (next: Topic) => dispatch({ type: 'ask', text: next.question, reply: { kind: 'answer', topic: next.id, action: 'explain' } });

  const send = (event: FormEvent) => {
    event.preventDefault();
    const question = text.trim();
    if (!question) return;
    dispatch({ type: 'ask', text: question, reply: sampleAnswers.reply(question, topicId) });
    setText('');
  };

  return (
    <div className="flex h-[min(720px,82svh)] min-h-[520px] flex-col lg:h-full lg:min-h-[720px]">
      <div className="relative min-h-0 flex-1 lg:h-0">
        <div ref={log} className="demo-scroll absolute inset-0 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6" role="log" aria-label="Conversation" tabIndex={0}>
          <div className="mx-auto max-w-[720px]">
            <div className="flex gap-3">
              <AssistantMark />
              <div className="min-w-0 flex-1 pt-1.5">
                <h3 className="text-xl font-bold tracking-tight text-navy">{GREETING}</h3>
                <p className="mb-3 mt-1 text-[15px] text-navy-soft">Choose a question, or type your own about one of these topics.</p>
                <SuggestedQuestions onAsk={askTopic} />
              </div>
            </div>
            <ul className="mt-6 space-y-6">
              {entries.map((entry) => (
                <ChatMessage key={entry.id} entry={entry} onAsk={askTopic} onRight={() => dispatch({ type: 'finish', demo: 'assistant', cta: 'check' })} />
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-navy/12 bg-soft px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-[720px]">
          {topic && (
            <div className="demo-hide-scrollbar -mx-4 mb-2.5 flex gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:px-0.5" role="group" aria-label={`More about ${topic.lesson.title}`}>
              {topic.playground && (
                <Button look="accent" className="shrink-0" onClick={() => dispatch({ type: 'open', demo: 'playground', playground: topic.playground })}>
                  <Shapes size={17} aria-hidden="true" />
                  {topic.playground === 'momentum' ? 'Try it in the Playground' : 'Open in Playground'}
                </Button>
              )}
              {topic.lab && (
                <Button className="shrink-0" onClick={() => dispatch({ type: 'take-to-lab', setup: DEFAULT_MOMENTUM })}>
                  <FlaskConical size={17} aria-hidden="true" />
                  Run a Virtual Experiment
                </Button>
              )}
              {FOLLOW_UPS.map(({ action, label }) => (
                <Button key={action} data-guide={`follow-${action}`} className="shrink-0" onClick={() => dispatch({ type: 'ask', text: label, reply: { kind: 'answer', topic: topic.id, action } })}>{label}</Button>
              ))}
            </div>
          )}
          <form onSubmit={send} className="flex gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Your question</span>
              <input
                type="text" value={text} maxLength={MAX_QUESTION_LENGTH} autoComplete="off" enterKeyHint="send" data-clarity-mask="true"
                placeholder="Ask about cells, bonds, collisions, fractions or “is, am, are”"
                onChange={(event) => setText(event.currentTarget.value)}
                className="h-12 w-full rounded-lg border border-navy/30 bg-white px-4 text-base text-navy placeholder:text-navy-soft"
              />
            </label>
            <Button look="primary" type="submit" className="min-h-12 px-4" aria-label="Send" disabled={!text.trim()}><ArrowUp size={20} aria-hidden="true" /></Button>
          </form>
          <p className="mt-2 text-[13px] text-navy-soft">Sample answers written for this page, not a live AI. Your question stays in this browser.</p>
        </div>
      </div>
    </div>
  );
}
