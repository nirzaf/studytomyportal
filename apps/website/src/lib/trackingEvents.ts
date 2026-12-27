import { track } from './marketingAnalytics';

export function trackPageView(path: string) {
  track('site_page_view', path === '/' ? 'home' : path.slice(1).replaceAll('/', '-'));
}
export function trackFormSubmission(name: string, success: boolean) {
  track(success ? 'form_success' : 'form_failure', name);
}
export function trackButtonClick(name: string) {
  track('button_click', name);
}
