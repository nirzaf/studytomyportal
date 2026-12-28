import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import type { Flashcard, Topic } from '@/content/demos/conversations';
import { Button } from '../controls';

/** Flashcards that turn over. The hidden side is hidden from screen readers too. */
export function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [turned, setTurned] = useState(false);
  const card = cards[index];
  const move = (by: number) => {
    setTurned(false);
    setIndex((index + by + cards.length) % cards.length);
  };
  const face = 'demo-card-face absolute inset-0 flex flex-col items-center justify-center rounded-xl px-6 text-center';
  return (
    <div className="max-w-md">
      <button type="button" data-guide="flashcard" onClick={() => setTurned(!turned)} aria-expanded={turned} className="demo-card block h-44 w-full rounded-xl">
        <span key={index} className="demo-card-inner relative block size-full" style={{ transform: turned ? 'rotateY(180deg)' : undefined }}>
          <span className={`${face} bg-navy text-white`} aria-hidden={turned}>
            <span className="text-lg font-semibold leading-snug">{card.front}</span>
            <span className="absolute bottom-3 text-[13px] text-white/80">Tap to see the answer</span>
          </span>
          <span className={`${face} bg-cream text-navy ring-1 ring-brand/50`} style={{ transform: 'rotateY(180deg)' }} aria-hidden={!turned}>
            <span className="text-lg font-semibold leading-snug">{card.back}</span>
            <span className="absolute bottom-3 text-[13px] text-navy-soft">Tap to turn back</span>
          </span>
        </span>
      </button>
      <div className="mt-2.5 flex items-center justify-between">
        <Button onClick={() => move(-1)}><ArrowLeft size={17} aria-hidden="true" />Previous</Button>
        <p className="text-sm font-medium tabular-nums text-navy" aria-live="polite">Card {index + 1} of {cards.length}</p>
        <Button onClick={() => move(1)}>Next<ArrowRight size={17} aria-hidden="true" /></Button>
      </div>
    </div>
  );
}

/** A worked solution shown one step at a time, so there is a moment to think before each. */
export function StepByStep({ steps }: { steps: Topic['steps'] }) {
  const [shown, setShown] = useState(1);
  const finished = shown === steps.items.length;
  return (
    <div>
      <h4 className="text-[17px] font-semibold text-navy">{steps.title}</h4>
      <ol className="mt-3" aria-live="polite">
        {steps.items.slice(0, shown).map((step, index) => (
          <li key={step} className={`relative flex gap-3.5 pb-4 text-[15px] leading-relaxed text-navy last:pb-0 ${index ? 'demo-arrive' : ''}`}>
            {index < shown - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[13px] top-7 w-0.5 bg-navy/15" />}
            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
              {finished && index === shown - 1 ? <Check size={16} /> : index + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      {!finished && <Button className="mt-4" onClick={() => setShown(shown + 1)}>Show the next step</Button>}
    </div>
  );
}
