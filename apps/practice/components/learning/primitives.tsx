import type {
  ComponentPropsWithoutRef,
  ComponentPropsWithRef,
  ReactNode,
} from 'react';
import {
  BookOpen,
  Calculator,
  CircleAlert,
  CloudOff,
  FlaskConical,
  Globe2,
  Info,
  LayoutGrid,
  LoaderCircle,
  Monitor,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type { Subject } from '@/lib/iprimary/schema';
import './system.css';

const icons = {
  calculator: Calculator,
  flask: FlaskConical,
  book: BookOpen,
  computer: Monitor,
  globe: Globe2,
  sparkles: Sparkles,
} satisfies Record<Subject['icon'], typeof Calculator>;

function classNames(base: string, extra?: string) {
  return extra ? `${base} ${extra}` : base;
}

/** Apply to the layout boundary for new learning pages only. */
export function LearningSurface({
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={classNames('learning-surface', className)} {...props} />
  );
}

export function LearningButton({
  className,
  variant = 'primary',
  type = 'button',
  ...props
}: ComponentPropsWithRef<'button'> & { variant?: 'primary' | 'secondary' }) {
  return (
    <button
      {...props}
      className={classNames('ls-button', className)}
      type={type}
      data-variant={variant}
    />
  );
}

export function LearningCard({
  className,
  ...props
}: ComponentPropsWithRef<'div'>) {
  return <div className={classNames('ls-card', className)} {...props} />;
}

export function SubjectBadge({
  subject,
}: {
  subject: Pick<Subject, 'icon' | 'accent' | 'title'>;
}) {
  const Icon = icons[subject.icon];
  return (
    <span className="ls-subject" data-accent={subject.accent}>
      <Icon aria-hidden="true" />
      {subject.title}
    </span>
  );
}

const feedbackIcons = {
  info: Info,
  success: CheckCircle2,
  attention: CircleAlert,
};

export function LearningCallout({
  title,
  tone = 'info',
  announce = false,
  children,
}: {
  title: string;
  tone?: keyof typeof feedbackIcons;
  /** Opt in for feedback that changes after a learner action. */
  announce?: boolean;
  children: ReactNode;
}) {
  const Icon = feedbackIcons[tone];
  return (
    <div
      className="ls-callout"
      data-tone={tone}
      role={announce ? 'status' : undefined}
    >
      <Icon aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <div className="ls-callout-detail">{children}</div>
      </div>
    </div>
  );
}

const stateDefaults = {
  loading: [LoaderCircle, 'Getting things ready', 'This may take a moment.'],
  empty: [
    LayoutGrid,
    'Nothing here yet',
    'There are no lessons to show in this section.',
  ],
  error: [
    CircleAlert,
    'This did not load',
    'Try again to pick up where you left off.',
  ],
  offline: [
    CloudOff,
    'Media unavailable offline',
    'You can keep reading while you are offline.',
  ],
} as const;

export function LearningState({
  state,
  title,
  children,
  retry,
}: {
  state: keyof typeof stateDefaults;
  title?: string;
  children?: ReactNode;
  retry?: () => void;
}) {
  const [Icon, defaultTitle, defaultDetail] = stateDefaults[state];
  return (
    <LearningCard className="ls-state" data-state={state}>
      <div role={state === 'loading' ? 'status' : undefined}>
        <Icon aria-hidden="true" className="ls-state-icon" />
        <p>
          <strong>{title ?? defaultTitle}</strong>
        </p>
        <p>{children ?? defaultDetail}</p>
      </div>
      {retry && (
        <LearningButton variant="secondary" onClick={retry}>
          Try again
        </LearningButton>
      )}
    </LearningCard>
  );
}

export function LearningProgress({
  id,
  label,
  completed,
  total,
}: {
  id: string;
  label: string;
  completed: number;
  total: number;
}) {
  const maximum = Number.isFinite(total) ? Math.max(0, Math.trunc(total)) : 0;
  const value = Number.isFinite(completed)
    ? Math.min(maximum, Math.max(0, Math.trunc(completed)))
    : 0;
  if (!maximum) {
    return (
      <div className="ls-progress">
        <strong>{label}</strong>
        <p>No lessons yet</p>
      </div>
    );
  }
  return (
    <div className="ls-progress">
      <label htmlFor={id}>
        <strong data-tomy-avoid="">{label}</strong>
      </label>
      <progress
        data-tomy-avoid=""
        id={id}
        value={value}
        max={maximum}
        aria-describedby={`${id}-count`}
      />
      <p id={`${id}-count`}>
        <span data-tomy-avoid="">
          {value} of {maximum} complete
        </span>
      </p>
    </div>
  );
}
