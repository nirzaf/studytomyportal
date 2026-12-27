import SubjectArt from './SubjectArt';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  BookOpenText,
  Microscope,
  Calculator,
  GraduationCap,
  Users,
  Presentation,
} from 'lucide-react';
import { curricula, subjects } from '@/content/marketing';
import { track } from '@/lib/marketingAnalytics';
import { PortalLink, Enquiry } from './Links';

const icons = [Calculator, BookOpenText, Microscope];
export function Explore() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const course = curricula[index];
  const subject = course.subjects[selected];
  const portal = course.channel === 'Portal';
  return (
    <section id="subjects" className="wrap block-space subjects">
      <h2>What would you like to study?</h2>
      <div id="curriculums">
        <div>
          <label>
            Curriculum or programme
            <select
              value={index}
              onChange={(e) => {
                setIndex(Number(e.target.value));
                setSelected(0);
                track('curriculum_selected', 'curriculum-' + e.target.value);
              }}
            >
              {curricula.map((c, i) => (
                <option key={c.name} value={i}>
                  {c.name} · {c.channel}
                </option>
              ))}
            </select>
          </label>
          <SubjectArt subject={subject} />
        </div>
        <div>
          <div className="pills" role="group" aria-label="Choose a subject">
            {course.subjects.map((name, i) => {
              const Icon =
                icons[subjects.findIndex((s) => s.name === name)] ??
                (name === 'Numeracy'
                  ? Calculator
                  : ['Reading', 'Writing'].includes(name)
                    ? BookOpenText
                    : Microscope);
              return (
                <button
                  key={name}
                  aria-pressed={i === selected}
                  onClick={() => {
                    setSelected(i);
                    track('subject_selected', 'subject-' + index + '-' + i);
                  }}
                >
                  <Icon size={18} />
                  {name}
                </button>
              );
            })}
          </div>
          <div className="explore-details" aria-live="polite">
            <h3>
              {subject} · {course.channel}
            </h3>
            <p>
              {portal
                ? subjects[selected].sample + ' Sign in to browse courses and check your grade.'
                : 'Ask our tutoring team about ' +
                  subject +
                  ' for your year level and syllabus. Availability varies by tutor.'}
            </p>
            {portal ? (
              <PortalLink to="courses" className="plain" at="subjects">
                Browse after sign-in <ArrowRight size={17} />
              </PortalLink>
            ) : (
              <Enquiry at="subjects" className="plain">
                Check tutor availability <ArrowRight size={17} />
              </Enquiry>
            )}
          </div>
        </div>
      </div>
      <Link prefetch={false} className="text-link" href="/exam-boards/">
        More about exam boards and tutoring
      </Link>
    </section>
  );
}

const people = [
  [
    'Students',
    'Pick up where you left off',
    'Work through one chapter at a time. Check your answers and return to your progress page to choose what to tackle next.',
    'See my progress',
    GraduationCap,
  ],
  [
    'Parents',
    'Talk through a topic together',
    'Ask your child to show you a lesson and explain one answer. If a topic needs more time, tell us where they got stuck.',
    'Talk to our team',
    Users,
  ],
  [
    'Educators',
    'Bring your subject to life',
    'Explore the sample activity and ask us how you can support learners through online tutoring.',
    'Explore teaching opportunities',
    Presentation,
  ],
] as const;
export function Audience() {
  const [view, setView] = useState(0);
  const [, title, body, cta] = people[view];
  return (
    <section className="audience">
      <div className="wrap block-space">
        <div>
          <h2>Who’s learning with us?</h2>
          <div className="pills" role="group" aria-label="Find your perspective">
            {people.map(([name, , , , Icon], i) => (
              <button key={name} aria-pressed={view === i} onClick={() => setView(i)}>
                <Icon size={18} />
                {name}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite">
          <h3>{title}</h3>
          <p>{body}</p>
          {view === 0 ? (
            <PortalLink className="text-link" to="progress" at="students">
              {cta}
            </PortalLink>
          ) : view === 1 ? (
            <Enquiry at="parents" className="text-link">
              {cta}
            </Enquiry>
          ) : (
            <Link prefetch={false} className="text-link" href="/career/">
              {cta}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
