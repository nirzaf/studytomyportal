import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ZoomIn, ZoomOut } from 'lucide-react';
import { LearningButton } from '../primitives';

const SIZE_KEY = 'studytomy:game-picture';

/**
 * Holds a level's picture. On a narrow screen the whole picture fits but its
 * words become small, so the learner can make it bigger and move along it.
 * Buttons move it as well as a swipe, because parts that can be dragged keep
 * the swipe for themselves.
 */
export function PictureFrame({
  hidden = false,
  children,
}: {
  /** The 3D view is showing. The picture stays mounted and keeps its state. */
  hidden?: boolean;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [big, setBig] = useState(false);
  useEffect(() => {
    try {
      // The saved choice is only known after the first render.
      if (localStorage.getItem(SIZE_KEY) === 'big') setBig(true);
    } catch {
      // Without storage the picture starts at its usual size.
    }
  }, []);
  const choose = (on: boolean) => {
    try {
      localStorage.setItem(SIZE_KEY, on ? 'big' : 'whole');
    } catch {
      // The choice still applies to this visit.
    }
    setBig(on);
  };
  const move = (way: 1 | -1) => {
    const box = frame.current;
    if (!box) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollBy({
      left: way * box.clientWidth * 0.6,
      behavior: still ? 'auto' : 'smooth',
    });
  };
  return (
    <div
      className="ls-game-picture"
      data-big={big || undefined}
      style={hidden ? { display: 'none' } : undefined}
    >
      <div
        ref={frame}
        className="ls-game-frame"
        {...(big && {
          role: 'region',
          'aria-label': 'Bigger picture. Scroll sideways to see all of it.',
          tabIndex: 0,
        })}
      >
        {children}
      </div>
      <div className="ls-game-size">
        {big && (
          <LearningButton
            variant="secondary"
            aria-label="Move the picture left"
            onClick={() => move(-1)}
          >
            <ArrowLeft aria-hidden="true" size={20} />
          </LearningButton>
        )}
        <LearningButton variant="secondary" onClick={() => choose(!big)}>
          {big ? (
            <ZoomOut aria-hidden="true" size={20} />
          ) : (
            <ZoomIn aria-hidden="true" size={20} />
          )}
          {big ? 'Whole picture' : 'Bigger picture'}
        </LearningButton>
        {big && (
          <LearningButton
            variant="secondary"
            aria-label="Move the picture right"
            onClick={() => move(1)}
          >
            <ArrowRight aria-hidden="true" size={20} />
          </LearningButton>
        )}
      </div>
    </div>
  );
}
