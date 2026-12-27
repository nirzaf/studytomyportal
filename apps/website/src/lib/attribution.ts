export type Touchpoint = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  landingPage?: string;
  referrer?: string;
  referralCode?: string;
  capturedAt?: string;
};

export type AttributionContext = Touchpoint & {
  firstTouch: Touchpoint;
  lastTouch: Touchpoint;
  anonymousVisitorId: string;
  sessionId: string;
};

const STORAGE_KEY = 'studytomy_attribution_v1';
const SESSION_KEY = 'studytomy_session_v1';
const VISITOR_KEY = 'studytomy_visitor_v1';

const clean = (value: string | null | undefined, max = 240) => {
  const normalized = value?.trim();
  return normalized ? normalized.slice(0, max) : undefined;
};

const id = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  return `anon-${Date.now().toString(36)}`;
};

const read = <T>(storage: Storage, key: string): T | null => {
  try { return JSON.parse(storage.getItem(key) || 'null') as T | null; } catch { return null; }
};

const write = (storage: Storage, key: string, value: unknown) => {
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ }
};

const hasPersistentAttributionConsent = (storage: Storage) => {
  const cookieConsent = read<{ analytics?: boolean; functional?: boolean }>(storage, 'cookie-consent');
  const preferences = read<{ analytics_consent?: boolean; functional_consent?: boolean }>(storage, 'consentPreferences');
  return cookieConsent?.analytics === true || cookieConsent?.functional === true
    || preferences?.analytics_consent === true || preferences?.functional_consent === true;
};

export const parseAttributionUrl = (url: string, referrer = ''): Touchpoint => {
  const parsed = new URL(url, 'https://studytomy.com');
  const query = parsed.searchParams;
  return {
    utmSource: clean(query.get('utm_source')),
    utmMedium: clean(query.get('utm_medium')),
    utmCampaign: clean(query.get('utm_campaign')),
    utmTerm: clean(query.get('utm_term')),
    utmContent: clean(query.get('utm_content')),
    referralCode: clean(query.get('ref') || query.get('referral')),
    landingPage: clean(`${parsed.pathname}${parsed.search}`, 500),
    referrer: clean(referrer, 500),
    capturedAt: new Date().toISOString(),
  };
};

export const captureAttribution = (pathname?: string): AttributionContext | null => {
  if (typeof window === 'undefined') return null;
  let sessionStorage: Storage, localStorage: Storage;
  try {
    sessionStorage = window.sessionStorage;
    localStorage = window.localStorage;
  } catch { return null; }
  const persistentConsent = hasPersistentAttributionConsent(localStorage);
  const visitorStorage = persistentConsent ? localStorage : sessionStorage;
  if (!persistentConsent) {
    try { localStorage.removeItem(VISITOR_KEY); } catch { /* private browsing */ }
  }
  const anonymousVisitorId = read<string>(visitorStorage, VISITOR_KEY) || id();
  const sessionId = read<string>(sessionStorage, SESSION_KEY) || id();
  write(visitorStorage, VISITOR_KEY, anonymousVisitorId);
  write(sessionStorage, SESSION_KEY, sessionId);
  const touchpoint = parseAttributionUrl(
    pathname || window.location.href,
    document.referrer && document.referrer.startsWith(window.location.origin) ? '' : document.referrer,
  );
  const stored = read<{ firstTouch: Touchpoint; lastTouch: Touchpoint }>(sessionStorage, STORAGE_KEY);
  const firstTouch = stored?.firstTouch || touchpoint;
  const lastTouch = touchpoint.landingPage === pathname && Object.values(touchpoint).filter(Boolean).length <= 2
    ? stored?.lastTouch || touchpoint
    : touchpoint;
  write(sessionStorage, STORAGE_KEY, { firstTouch, lastTouch });
  return { ...lastTouch, firstTouch, lastTouch, anonymousVisitorId, sessionId };
};

export const getAttributionContext = (): AttributionContext => {
  if (typeof window === 'undefined') {
    return { firstTouch: {}, lastTouch: {}, anonymousVisitorId: '', sessionId: '' };
  }
  return captureAttribution(window.location.href) || { firstTouch: {}, lastTouch: {}, anonymousVisitorId: '', sessionId: '' };
};
