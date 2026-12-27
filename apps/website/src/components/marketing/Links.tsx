import Link from 'next/link';
import type { ReactNode } from 'react';
import { destination, type Destination } from '@/config/portal';
import { actions, track } from '@/lib/marketingAnalytics';

type Props = { children: ReactNode; className?: string; at: string };
export function PortalLink({ to = 'home', children, className, at }: Props & { to?: Destination }) {
  return (
    <a
      href={destination(to)}
      referrerPolicy="no-referrer"
      className={className}
      onClick={() => track(actions[to], at)}
    >
      {children}
    </a>
  );
}

export function Enquiry({ trial, children, className, at }: Props & { trial?: boolean }) {
  return (
    <Link
      prefetch={false}
      href={trial ? '/book-trial/' : '/contact/'}
      className={className}
      onClick={() => track(trial ? 'tutoring_trial_click' : 'contact_click', at)}
    >
      {children}
    </Link>
  );
}
