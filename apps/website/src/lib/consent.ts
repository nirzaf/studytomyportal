export const essential = { analytics: false, functional: false, marketing: false };
export type Preferences = typeof essential;

export function readConsent(): Preferences | null {
  try {
    const value = JSON.parse(window.localStorage.getItem('cookie-consent') || 'null');
    if (!value || typeof value.analytics !== 'boolean') return null;
    return {
      analytics: value.analytics,
      functional: value.functional === true,
      marketing: value.marketing === true,
    };
  } catch {
    return null;
  }
}

export function saveConsent(preferences: Preferences) {
  try {
    const storage = window.localStorage;
    storage.setItem('cookie-consent', JSON.stringify({ ...preferences, necessary: true }));
    storage.removeItem('consentPreferences');
    return true;
  } catch {
    return false;
  }
}
