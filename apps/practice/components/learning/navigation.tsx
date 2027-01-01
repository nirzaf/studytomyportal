import { useRouter } from '@tanstack/react-router';
import { ChevronRight, Play } from 'lucide-react';
import {
  BOARD_LABELS,
  type LearningNavigation,
} from '@/lib/iprimary/navigation';
import type { LessonViewerData } from '@/lib/iprimary/viewer';
import type { GameId } from '@/lib/games/ids';
import { GameCover } from './games/game-cover';
import { LessonViewer } from './lesson-viewer';
import { LearningState, LearningSurface } from './primitives';
import './navigation.css';

const STRAND_LABELS: Record<string, string> = {
  biology: 'Biology',
  chemistry: 'Chemistry',
  physics: 'Physics',
  'earth-and-space': 'Earth & Space',
  'scientific-enquiry': 'Scientific Enquiry',
  'science-in-context': 'Science in Context',
};

export type GameLessonView = LearningNavigation & {
  gameId: GameId;
  viewer?: LessonViewerData;
  /** The lesson's content address, which learner progress is stored against. */
  lessonPath?: string;
};

/** One game page: its short lesson, the game itself and the games beside it. */
export function GameLessonPage({ view }: { view: GameLessonView }) {
  const currentPath = view.breadcrumbs.at(-1)?.path ?? '';
  const badges =
    view.metadata?.board ||
    view.metadata?.strand ||
    (view.metadata?.objectiveCodes?.length ?? 0) > 0;

  return (
    <LearningSurface className="ls-library">
      {view.breadcrumbs.length > 1 && (
        <nav aria-label="Breadcrumb">
          <ol className="ls-breadcrumbs">
            {view.breadcrumbs.map((item, index) => (
              <li
                key={item.path}
                data-current={index === view.breadcrumbs.length - 1}
              >
                {index > 0 && <ChevronRight aria-hidden="true" />}
                {index === view.breadcrumbs.length - 1 ? (
                  <span aria-current="page">{item.label}</span>
                ) : (
                  <a className="ls-route-link" href={item.path}>
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="ls-library-hero">
        <div className="ls-library-intro">
          <p>{view.eyebrow}</p>
          <h1 tabIndex={-1} data-tomy-avoid>
            {view.title}
          </h1>
          <p>{view.introduction}</p>
          {view.viewer && (
            <a
              className="ls-button ls-play-link"
              href="#play"
              onClick={() => {
                // The browser says nothing when the hash is already #play.
                if (location.hash === '#play')
                  dispatchEvent(new HashChangeEvent('hashchange'));
              }}
            >
              <Play size={20} aria-hidden="true" />
              Play now
            </a>
          )}
        </div>
        <GameCover game={view.gameId} featured />
      </div>

      {view.viewer && (
        <LessonViewer
          key={view.viewer.id}
          data={view.viewer}
          path={view.lessonPath ?? currentPath}
          title={view.title}
        />
      )}
      {view.objectives && (
        <section
          className="ls-library-objectives"
          aria-labelledby="learning-objectives"
          data-tomy-avoid
        >
          <h2 id="learning-objectives">What you will learn</h2>
          <ul>
            {view.objectives.map((objective, index) => (
              <li key={index}>{objective}</li>
            ))}
          </ul>
          {badges && (
            <div className="ls-meta-badges">
              {view.metadata?.board && (
                <span className="ls-meta-badge">
                  {BOARD_LABELS[view.metadata.board]}
                </span>
              )}
              {view.metadata?.strand && (
                <span className="ls-meta-badge">
                  {STRAND_LABELS[view.metadata.strand] ?? view.metadata.strand}
                </span>
              )}
              {view.metadata?.objectiveCodes?.map((code) => (
                <span key={code} className="ls-meta-code">
                  {code}
                </span>
              ))}
            </div>
          )}
        </section>
      )}
      {(view.previous || view.next) && (
        <nav className="ls-library-neighbours" aria-label="Other games">
          {view.previous && (
            <a className="ls-route-link" href={view.previous.path}>
              Previous: {view.previous.label}
            </a>
          )}
          {view.next && (
            <a className="ls-route-link" href={view.next.path}>
              Next: {view.next.label}
            </a>
          )}
        </nav>
      )}
    </LearningSurface>
  );
}

export function LearningNavLoading() {
  return (
    <LearningSurface className="ls-library">
      <LearningState state="loading" />
    </LearningSurface>
  );
}

export function LearningNavError() {
  const router = useRouter();
  return (
    <LearningSurface className="ls-library">
      <h1 tabIndex={-1}>This game didn’t load</h1>
      <LearningState state="error" retry={() => void router.invalidate()} />
      <a className="ls-route-link" href="/games">
        See all games
      </a>
    </LearningSurface>
  );
}
