import { readConsent } from './consent';
import type { Destination } from '@/config/portal';
import type { DemoEvent } from './demos/demoAnalytics';

export const actions = {
  home: 'portal_cta_click',
  login: 'portal_login_click',
  signup: 'portal_signup_click',
  courses: 'course_explore_click',
  progress: 'portal_cta_click',
} as const satisfies Record<Destination, string>;

export type MarketingEvent =
  | (typeof actions)[Destination]
  | DemoEvent
  | 'demo_started'
  | 'curriculum_selected'
  | 'subject_selected'
  | 'tutoring_trial_click'
  | 'contact_click'
  | 'faq_opened'
  | 'site_page_view'
  | 'form_success'
  | 'form_failure'
  | 'button_click';

export function analyticsAllowed() {
  return readConsent()?.analytics === true;
}

// Identifiers come from static content. Never include a URL, form field or lesson response.
export function track(event: MarketingEvent, component: string) {
  if (!analyticsAllowed() || !/^[a-z][a-z0-9_-]{0,40}$/.test(component)) return;
  try {
    (window.dataLayer ??= []).push({ event, component });
    window.clarity?.('event', event);
  } catch {
    /* Keep the interaction usable when a tracker is blocked. */
  }
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    clarity?: (method: string, value: string) => void;
  }
}
