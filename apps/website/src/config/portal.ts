export const portal = {
  home: 'https://lms.studytomy.com/',
  login: 'https://lms.studytomy.com/login',
  signup: 'https://lms.studytomy.com/signup',
  courses: 'https://lms.studytomy.com/courses',
  progress: 'https://lms.studytomy.com/trail',
} as const;

export type Destination = keyof typeof portal;
export function destination(key: Destination) {
  const url = new URL(portal[key]);
  if (url.origin !== 'https://lms.studytomy.com' || url.username || url.password || url.search || url.hash) {
    throw new Error('Invalid Portal destination');
  }
  return url.href;
}
