import {
  ArrowRight,
  Check,
  Plus,
  Waypoints,
  BookOpen,
  CircleCheck,
  Sparkles,
  MessagesSquare,
} from 'lucide-react';
import DemoChapters from '@/components/demos/DemoChapters';
import DemoHero from '@/components/demos/DemoHero';
import DemoProvider from '@/components/demos/DemoProvider';
import Lesson from '@/components/marketing/Lesson';
import Metadata from '@/components/marketing/Metadata';
import { Explore, Audience } from '@/components/marketing/Explore';
import { PortalLink, Enquiry } from '@/components/marketing/Links';
import { faq, journey, plans } from '@/content/marketing';
import { track } from '@/lib/marketingAnalytics';

function Platform() {
  return (
    <>
      <section id="how" className="tint">
        <div className="wrap block-space">
          <p className="eyebrow">
            <Waypoints size={18} />
            How it works
          </p>
          <h2>From first look to next lesson</h2>
          <ol className="journey">
            {journey.map(([name, detail], i) => (
              <li key={name}>
                <span>{i + 1}</span>
                <h3>{name}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="platform" className="wrap block-space split">
        <div>
          <h2>Study at your own pace</h2>
          <ul className="features">
            <li>
              <BookOpen />
              <div>
                <h3>Follow a chapter</h3>
                <p>Start with the main idea. Work through an example before trying a question yourself.</p>
              </div>
            </li>
            <li>
              <CircleCheck />
              <div>
                <h3>Check your understanding</h3>
                <p>
                  Use quiz results to decide which parts to revisit. Open Progress to see the activities
                  you’ve completed.
                </p>
              </div>
            </li>
            <li>
              <Sparkles />
              <div>
                <h3>Ask about a step</h3>
                <p>
                  On a paid plan, ask the AI assistant to explain a lesson in different words. Check its
                  answer against the lesson or with a teacher.
                </p>
              </div>
            </li>
          </ul>
          <PortalLink className="plain" to="courses" at="platform">
            Sign in to browse courses <ArrowRight size={17} />
          </PortalLink>
        </div>
        <div className="example">
          <p className="eyebrow">Example study plan</p>
          <h3>Maths · Fractions</h3>
          <progress aria-label="Example chapter progress" value={2} max={4} />
          <p>2 of 4 activities complete</p>
          <ol>
            {[
              'Divide a whole into equal parts',
              'Name a fraction',
              'Compare two fractions',
              'Try the chapter quiz',
            ].map((s, i) => (
              <li key={s}>
                <span>{i < 2 ? <Check size={16} aria-label="Completed" /> : i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <p>
            Still unsure about halves? Try moving the boat to the halfway point in the{' '}
            <a className="text-link" href="#lesson">
              sample lesson
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}

function Access() {
  return (
    <>
      <section className="wrap block-space split" id="tutoring">
        <div>
          <p className="eyebrow">
            <MessagesSquare size={18} /> Online tutoring
          </p>
          <h2>Work through a tricky topic with a tutor.</h2>
        </div>
        <div>
          <p>
            Bring a homework question, an exam topic or a skill you want to practise. We’ll help you find
            one-to-one or group tutoring for your curriculum.
          </p>
          <div className="actions">
            <Enquiry className="cta" trial at="tutoring">
              Book a free tutoring session <ArrowRight size={18} />
            </Enquiry>
            <Enquiry at="tutoring" className="plain">
              Contact us
            </Enquiry>
          </div>
        </div>
      </section>
      <section className="tint" id="plans">
        <div className="wrap block-space">
          <h2>Studytomy Portal plans</h2>
          <p>Browse for free. Upgrade to start learning. Tutoring is arranged separately.</p>
          <div className="plans">
            {plans.map(({ name, price, detail }, i) => (
              <article key={name}>
                <h3>{name}</h3>
                <p>
                  <strong>LKR {price}</strong> / month
                </p>
                <p>{detail}</p>
                {i === 0 ? (
                  <PortalLink at="plans" className="plain" to="signup">
                    Create a free account <ArrowRight size={16} />
                  </PortalLink>
                ) : (
                  <Enquiry at={i === 1 ? 'pro' : 'pro-plus'} className="plain">
                    Ask about {name} <ArrowRight size={16} />
                  </Enquiry>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function Home() {
  return (
    <>
      <Metadata />
      <div className="demos">
        <DemoProvider>
          <DemoHero />
          <DemoChapters />
        </DemoProvider>
      </div>
      <div className="marketing">
        <Lesson />
        <Platform />
        <Explore />
        <Audience />
        <Access />
        <section id="faq" className="wrap block-space">
          <h2>Frequently asked questions</h2>
          <div>
            {faq.map(([q, a], i) => (
              <details
                key={q}
                onToggle={(e) => {
                  if (e.currentTarget.open) track('faq_opened', 'question-' + i);
                }}
              >
                <summary>
                  {q}
                  <Plus size={20} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="closing">
          <div className="wrap block-space">
            <h2>Ready for your next lesson?</h2>
            <p>Explore a subject on your own or tackle a question with a tutor.</p>
            <div className="actions">
              <PortalLink at="closing" className="cta">
                Explore Studytomy Portal <ArrowRight size={18} />
              </PortalLink>
              <Enquiry at="closing" className="plain" trial>
                Book a free tutoring session
              </Enquiry>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
