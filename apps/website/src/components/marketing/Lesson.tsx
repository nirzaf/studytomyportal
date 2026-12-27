import { useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, RotateCcw, ChevronRight, Compass, CirclePlay } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { choices, correct, feedback, type Answer } from '@/lib/lesson';
import { track } from '@/lib/marketingAnalytics';
import { PortalLink } from './Links';
import Voyage from './Voyage';

const steps = ['Learn', 'Practise', 'Understand', 'Track', 'Explore'] as const;
export default function Lesson() {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [tab, setTab] = useState(0);
  const [distance, setDistance] = useState(2);
  const started = useRef(false);
  const completed = useRef(false);
  const reduce = useReducedMotion();
  const ok = correct(answer);

  function start() {
    if (!started.current) track('demo_started', 'voyage');
    started.current = true;
  }
  function choose(value: Answer) {
    start();
    setAnswer(value);
  }
  // Count the tour's final step independently of the learner's answer.
  function reachedEnd() {
    if (!completed.current) {
      track('demo_completed', 'voyage');
      completed.current = true;
    }
  }
  function reset() {
    setTab(0);
    setAnswer(null);
    setDistance(2);
    started.current = completed.current = false;
  }
  function visit(index: number, focus = false) {
    start();
    setTab(index);
    if (index === steps.length - 1) reachedEnd();
    if (focus) document.getElementById('step-' + index)?.focus();
  }
  function follow(index: number) {
    visit(index);
    document.getElementById('lesson')?.scrollIntoView({ block: 'start' });
    document.getElementById('step-' + index)?.focus({ preventScroll: true });
  }
  const quiz = (
    <div className="quiz" data-clarity-mask="true">
      <p className="question">What fraction of the journey is complete?</p>
      <div role="group" aria-label="Choose the fraction" className="choices">
        {choices.map((value) => (
          <button
            key={value}
            aria-pressed={answer === value}
            onClick={() => choose(value)}
            className={answer === value ? (ok ? 'right' : 'retry') : ''}
          >
            {value}
            {ok && answer === value && <Check size={17} />}
          </button>
        ))}
      </div>
      <p className="feedback" role="status">
        {feedback(answer)}
      </p>
    </div>
  );

  return (
    <>
      <section className="hero" aria-labelledby="intro">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <BookOpen size={18} />
              Studytomy Portal
            </div>
            <h1 id="intro">
              Learn it.
              <br />
              Try it.
              <br />
              <span>
                Make it stick.
                <svg viewBox="0 0 370 18" aria-hidden="true">
                  <path d="M4 14Q148-6 366 10Q172 6 6 18Z" fill="currentColor" />
                </svg>
              </span>
            </h1>
            <p>
              Build your skills in Maths, English and Science with guided lessons, interactive quizzes and a
              clear view of your progress.
            </p>
            <div className="actions">
              <PortalLink className="cta" at="hero">
                Explore Studytomy Portal <ArrowRight size={19} />
              </PortalLink>
              <a className="plain" href="#how">
                <CirclePlay size={20} /> See how it works
              </a>
            </div>
            <div className="signin">
              Already learning with us?{' '}
              <PortalLink to="login" at="hero">
                Sign in
              </PortalLink>
            </div>
          </div>
          <div className="preview" aria-label="Interactive lesson preview" role="group">
            <div className="lesson-bar">
              <button onClick={() => follow(0)}>
                <span className="book">
                  <BookOpen size={17} />
                </span>{' '}
                Maths <ChevronRight size={14} /> Fractions
              </button>
              <span>Lesson preview</span>
            </div>
            <Voyage />
            <div className="quiz-body">
              {quiz}
              <div className="lesson-base">
                <div>
                  <progress value={ok ? 3 : answer ? 2 : 1} max="3" aria-label="Sample lesson progress" />
                  <small>{ok ? 3 : answer ? 2 : 1} of 3</small>
                </div>
                <button className="next" onClick={() => follow(answer ? 2 : 0)}>
                  {answer ? 'See explanation' : 'Continue learning'} <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="lesson" className="wrap block-space">
        <div className="section-title">
          <div>
            <p className="eyebrow">
              <Compass size={18} />
              Try a sample lesson
            </p>
            <h2>Fractions at sea</h2>
          </div>
          <button className="plain" onClick={reset}>
            <RotateCcw size={16} /> Reset lesson
          </button>
        </div>
        <div className="tabs" role="tablist" aria-label="Lesson steps">
          {steps.map((s, i) => (
            <button
              key={s}
              id={'step-' + i}
              aria-selected={tab === i}
              tabIndex={tab === i ? 0 : -1}
              role="tab"
              aria-controls="lesson-panel"
              onClick={() => visit(i)}
              onKeyDown={(e) => {
                const keys: Record<string, number> = {
                  ArrowRight: (i + 1) % 5,
                  ArrowLeft: (i + 4) % 5,
                  Home: 0,
                  End: 4,
                };
                if (e.key in keys) {
                  e.preventDefault();
                  visit(keys[e.key], true);
                }
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id="lesson-panel"
          tabIndex={0}
          aria-labelledby={'step-' + tab}
          data-clarity-mask="true"
        >
          <motion.div
            key={tab}
            className="demo-panel"
            initial={false}
            animate={{ opacity: reduce ? 1 : [0.7, 1] }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          >
            <Voyage quarters={tab === 4 ? distance : 3} />
            <div>
              {tab === 0 && (
                <>
                  <h3>What is a quarter?</h3>
                  <p>
                    Imagine the whole journey split into four equal parts. Each part is one quarter. Count the
                    stretches of water the boat has already crossed.
                  </p>
                </>
              )}
              {tab === 1 && quiz}
              {tab === 2 && (
                <>
                  <h3>Three parts out of four</h3>
                  <p>
                    The bottom number counts all four equal parts. The top number counts the three already
                    travelled. That’s 3/4 of the journey, with 1/4 left to sail.
                  </p>
                </>
              )}
              {tab === 3 && (
                <>
                  <h3>Sample progress</h3>
                  <p>
                    {ok
                      ? 'You found three quarters. Try moving the boat to a different point.'
                      : 'Try the practice question to complete the lesson.'}{' '}
                    This example stays in this tab.
                  </p>
                  <progress value={ok ? 3 : answer ? 2 : 1} max={3} aria-label="Illustrative progress" />
                </>
              )}
              {tab === 4 && (
                <>
                  <h3>Take the helm</h3>
                  <label>
                    Distance travelled — {distance}/4
                    <input
                      type="range"
                      min={0}
                      max={4}
                      value={distance}
                      onChange={(e) => setDistance(Number(e.target.value))}
                    />
                  </label>
                  <p>{4 - distance} of the four parts left to sail.</p>
                </>
              )}
              {tab < 4 ? (
                <button className="next" onClick={() => visit(tab === 3 && !ok ? 1 : tab + 1, true)}>
                  {tab === 3 && !ok ? 'Practise again' : steps[tab + 1]} <ArrowRight size={17} />
                </button>
              ) : (
                <PortalLink at="demo" className="next">
                  Continue to the Portal <ArrowRight size={17} />
                </PortalLink>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
