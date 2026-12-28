import { BookOpen, ChevronDown } from 'lucide-react';
import type { Walkthrough } from '@/content/demos/walkthroughs';

/** Keep the instructions open across topic changes, but hide the next answer until requested. */
export default function DemoWalkthrough({ guide, className = '' }: { guide: Walkthrough; className?: string }) {
  return (
    <details className={`group/guide bg-soft text-left text-navy ${className}`}>
      <summary className="demo-press flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-navy/5 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-6 [&::-webkit-details-marker]:hidden">
        <BookOpen size={18} className="shrink-0" aria-hidden="true" />
        <span>Guided walkthrough <span className="font-normal text-navy-soft">· {guide.title}</span></span>
        <ChevronDown size={18} className="ml-auto shrink-0 group-open/guide:rotate-180" aria-hidden="true" />
      </summary>
      <div key={guide.title} className="max-w-[76ch] px-4 pb-2 text-[15px] leading-relaxed sm:px-6">
        <ol className="list-decimal space-y-1.5 pl-5 marker:font-bold">
          {guide.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
        </ol>
        <details className="mt-1">
          <summary className="demo-press min-h-11 w-fit cursor-pointer py-2.5 text-sm font-semibold underline decoration-navy/40 underline-offset-4">Check your result</summary>
          <p className="mb-2 border-l-4 border-brand pl-3">{guide.check}</p>
        </details>
      </div>
    </details>
  );
}
