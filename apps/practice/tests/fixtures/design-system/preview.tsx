import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import '../../../src/styles/globals.css';
import './preview.css';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  LearningButton,
  LearningCallout,
  LearningCard,
  LearningProgress,
  LearningState,
  LearningSurface,
  SubjectBadge,
} from '../../../components/learning/primitives';

const accents = [
  { title: 'Mathematics', accent: 'maize', icon: 'calculator' },
  { title: 'Science', accent: 'prussian', icon: 'flask' },
  { title: 'English', accent: 'cinnabar', icon: 'book' },
  { title: 'Computing', accent: 'orange', icon: 'computer' },
  { title: 'Global Citizenship', accent: 'bone', icon: 'globe' },
  { title: 'New subject', accent: 'slate', icon: 'sparkles' },
] as const;

function Preview() {
  const [completed, setCompleted] = useState(1);
  const [retried, setRetried] = useState(false);
  return (
    <LearningSurface className="ls-preview">
      <main>
        <div className="ls-preview-hero">
          <img src="/studytomy-logo.png" alt="" width={56} height={56} />
          <p>Studytomy / Years 4 &amp; 5</p>
          <h1>Learning, one step at a time</h1>
          <p>A preview of the design for the new learning pages.</p>
        </div>
        <div className="ls-preview-grid">
          <LearningCard>
            <h2>Subject styles</h2>
            <ul className="ls-preview-badges">
              {accents.map((subject) => (
                <li key={subject.title}>
                  <SubjectBadge subject={subject} />
                </li>
              ))}
            </ul>
          </LearningCard>
          <LearningCard>
            <h2>Small steps add up</h2>
            <LearningProgress
              id="progress"
              label="Unit progress"
              completed={completed}
              total={3}
            />
            <div className="ls-preview-actions">
              <LearningButton
                disabled={completed === 3}
                onClick={() => setCompleted((n) => n + 1)}
              >
                Mark a step complete
              </LearningButton>
              <LearningButton
                variant="secondary"
                onClick={() => setCompleted(1)}
              >
                Reset example
              </LearningButton>
            </div>
          </LearningCard>
        </div>
        <section aria-labelledby="feedback">
          <h2 id="feedback">Learning feedback</h2>
          <div className="ls-preview-grid">
            <LearningCallout title="A useful tip">
              Break a big question into smaller parts.
            </LearningCallout>
            <LearningCallout title="Step complete" tone="success">
              You can move on when you are ready.
            </LearningCallout>
            <LearningCallout title="Try a different way" tone="attention">
              Read the example, then have another go.
            </LearningCallout>
          </div>
        </section>
        <section aria-labelledby="states">
          <h2 id="states">When something is not ready</h2>
          <div className="ls-preview-grid">
            <LearningState state="empty" />
            <LearningState state="offline" />
            <LearningState state="loading" />
            <div className="ls-retry-example">
              <LearningState
                state={retried ? 'empty' : 'error'}
                title={retried ? 'You can continue' : undefined}
                retry={() => setRetried(true)}
              >
                {retried ? 'This example has finished loading.' : undefined}
              </LearningState>
              <div role="status">{retried && <p>Example reloaded.</p>}</div>
            </div>
          </div>
        </section>
      </main>
    </LearningSurface>
  );
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<Preview />);
