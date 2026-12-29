import SubjectArt from './SubjectArt';
import { useState } from 'react';
import {
  ArrowRight,
  BookOpenText,
  Microscope,
  Calculator,
  Leaf,
  Atom,
  FlaskConical,
  GraduationCap,
  Users,
} from 'lucide-react';
import { curriculum, subjects, type SubjectName } from '@/content/marketing';
import { track } from '@/lib/marketingAnalytics';
import { PortalLink, Enquiry } from './Links';

const icons: Record<SubjectName, typeof Calculator> = {
  English: BookOpenText,
  Mathematics: Calculator,
  Science: Microscope,
  Biology: Leaf,
  Physics: Atom,
  Chemistry: FlaskConical,
};
export function Explore() {
  const [selected, setSelected] = useState(0);
  const subject = subjects[selected];
  return (
    <section id="subjects" className="wrap block-space subjects">
      <h2>What would you like to study?</h2>
      <div id="curriculums">
        <div>
          <p className="curriculum">{curriculum}</p>
          <SubjectArt subject={subject.name} />
        </div>
        <div>
          <div className="pills" role="group" aria-label="Choose a subject">
            {subjects.map(({ name, trackingId }, i) => {
              const Icon = icons[name];
              return (
                <button
                  key={name}
                  aria-pressed={i === selected}
                  onClick={() => {
                    setSelected(i);
                    track('subject_selected', trackingId);
                  }}
                >
                  <Icon size={18} />
                  {name}
                </button>
              );
            })}
          </div>
          <div className="explore-details" aria-live="polite">
            <h3>{subject.name}</h3>
            <p>{subject.sample} Sign in to see which courses are available for your grade.</p>
            <PortalLink to="courses" className="plain" at="subjects">
              Browse courses <ArrowRight size={17} />
            </PortalLink>
          </div>
        </div>
      </div>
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
          ) : (
            <Enquiry at="parents" className="text-link">
              {cta}
            </Enquiry>
          )}
        </div>
      </div>
    </section>
  );
}
