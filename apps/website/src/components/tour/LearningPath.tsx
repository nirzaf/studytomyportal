import { useCallback, useState } from 'react';
import { ArrowRight, Check, CircleDot, Lock } from 'lucide-react';
import { START, finish, nextStop, statusOf, type Branch, type CourseId, type Route, type Status, type StopId } from '@/lib/tour/route';
import Railway, { NAMES } from './Railway';
import { useTour } from './TourProvider';

const WORDS: Record<Status, string> = { finished: 'Finished', open: 'Open now', locked: 'Locked' };
const action = 'demo-press on-dark inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-brand px-7 text-lg font-bold text-navy hover:bg-[#ff8d35]';

function StatusIcon({ status }: { status: Status }) {
  const Icon = { finished: Check, open: CircleDot, locked: Lock }[status];
  return <Icon size={18} aria-hidden="true" className={status === 'locked' ? 'text-white/70' : 'text-[#ffb27a]'} />;
}

function Certificate({ courses }: { courses: readonly CourseId[] }) {
  return (
    <div data-guide="path-certificate" className="demo-arrive relative rounded-md bg-white px-7 py-6 text-navy outline-2 -outline-offset-10 outline-brand/60 sm:px-10">
      <p className="text-base font-semibold text-navy-soft">Sample certificate</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight">First steps in Science</p>
      <p className="mt-1.5 pr-16 text-lg leading-snug sm:pr-24">{courses.map((course) => NAMES[course]).join(', ')}</p>
      <svg aria-hidden="true" viewBox="0 0 60 78" className="absolute -bottom-4 right-7 h-20 w-16">
        <path d="M17 42 L10 76 L30 65 L50 76 L43 42 Z" fill="#d52927" /><circle cx={30} cy={28} r={26} fill="#f27b1f" /><circle cx={30} cy={28} r={19} fill="none" stroke="#fff" strokeWidth={2.5} /><path d="M21 28.500 L28 35.500 L40 21.500" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** A sample path. Courses open one after another, the last one is a choice, and a certificate waits at the end. */
export default function LearningPath() {
  const [route, setRoute] = useState<Route>(START);
  const [arrived, setArrived] = useState<StopId>('forces');
  const { record } = useTour();
  const stop = nextStop(route);
  const choosing = route.done.includes('floating') && !route.branch;
  const arrive = useCallback((at: StopId) => setArrived(at), []);

  const complete = (course: CourseId) => {
    const next = finish(route, course);
    setRoute(next);
    const done = nextStop(next) === 'certificate';
    record('path', done ? 'You took a learning path all the way to its certificate.' : `You finished ${next.done.length} of 3 courses on a learning path.`, done);
  };
  const choose = (branch: Branch) => setRoute({ ...route, branch });

  const last = route.branch ?? 'light';
  const list: { name: string; status: Status; hint?: string }[] = [
    { name: NAMES.forces, status: statusOf('forces', route) },
    { name: NAMES.floating, status: statusOf('floating', route), hint: 'Finish Forces first' },
    { name: route.branch ? NAMES[route.branch] : 'Light or Electricity', status: statusOf(last, route), hint: 'Choose one of the two' },
    { name: NAMES.certificate, status: statusOf('certificate', route), hint: 'Finish all three courses' },
  ];

  return (
    <div>
      <Railway route={route} stop={stop} onArrive={arrive} />
      <div className="relative -mt-px bg-[#1d5a3a] pb-14 pt-8 text-white lg:pb-20">
        <div className="mx-auto grid w-[min(89%,1260px)] items-start gap-x-16 gap-y-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <div role="status" className="min-h-[9.5rem]">
            {stop === 'certificate' ? (
              arrived === 'certificate' ? <Certificate courses={route.done} /> : <p className="text-2xl font-bold tracking-tight">All three done. Next stop: your certificate.</p>
            ) : choosing ? (
              <>
                <p className="text-2xl font-bold tracking-tight">The line splits here. Which way?</p>
                <div data-guide="path-fork" className="mt-5 flex w-fit flex-wrap gap-3">
                  <button type="button" className={action} onClick={() => choose('light')}>Light</button>
                  <button type="button" className={action} onClick={() => choose('electricity')}>Electricity</button>
                </div>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold tracking-tight">{arrived === stop ? `You’re at ${NAMES[stop]}.` : `On the way to ${NAMES[stop]}.`}</p>
                <button type="button" data-guide="path-go" className={`${action} mt-5`} onClick={() => complete(stop)}>Finish this course <ArrowRight size={20} aria-hidden="true" /></button>
              </>
            )}
          </div>
          <div>
            <ol aria-label="Courses on this path" className="grid border-t border-white/25 sm:grid-cols-2 sm:gap-x-10">
              {list.map(({ name, status, hint }, i) => (
                <li key={i} className="flex items-start gap-3 border-b border-white/25 py-3.5">
                  <span className="mt-1"><StatusIcon status={status} /></span>
                  <span>
                    <span className="block text-lg font-semibold leading-snug">{name}</span>
                    <span className="block text-[15px] text-[#d3e6da]">{WORDS[status]}{status === 'locked' && hint ? `. ${hint}.` : i === 2 && !route.branch ? `. ${hint}.` : ''}</span>
                  </span>
                </li>
              ))}
            </ol>
            {route.done.length > 0 && (
              <button type="button" className="demo-focus on-dark mt-4 min-h-11 text-[15px] font-semibold underline underline-offset-4" onClick={() => setRoute(START)}>Start again</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
