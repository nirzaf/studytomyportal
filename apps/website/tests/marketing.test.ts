import { afterEach, describe, expect, it, vi } from 'vitest';
import { destination, portal, type Destination } from '@/config/portal';
import { phoneSchema } from '@/lib/leadValidation';
import { faq, plans, subjectList, subjects } from '@/content/marketing';
import { about } from '@/content/about';
import { choices, correct, feedback } from '@/lib/lesson';
import { readConsent, saveConsent, essential } from '@/lib/consent';
import { actions, track } from '@/lib/marketingAnalytics';
import { captureAttribution } from '@/lib/attribution';

afterEach(() => vi.unstubAllGlobals());

describe('Studytomy public site', () => {
  it('counts digits, not formatting, when checking a WhatsApp number', () => {
    expect(phoneSchema.safeParse('-------').success).toBe(false);
    expect(phoneSchema.safeParse('+12 (34) 56').success).toBe(false);
    expect(phoneSchema.safeParse('+12 345-6789').success).toBe(true);
  });
  it('limits handoff to the verified, signed-out routes without forwarding any data', () => {
    expect(Object.keys(portal).map((k) => destination(k as Destination))).toEqual(
      ['/', '/login', '/signup', '/courses', '/trail'].map((path) => 'https://lms.studytomy.com' + path),
    );
    expect(() => destination('https://example.com' as Destination)).toThrow();
    expect(actions.signup).toBe('portal_signup_click');
  });
  it('lists the Portal subjects, plan prices and distinct questions', () => {
    expect(subjects.map((s) => s.name)).toEqual(['English', 'Mathematics', 'Science', 'Biology', 'Physics', 'Chemistry']);
    expect(subjectList).toBe('English, Mathematics, Science, Biology, Physics and Chemistry');
    expect(about.mission).toContain(subjectList);
    expect(faq.find(([question]) => question === 'Which subjects can I study?')?.[1]).toContain(subjectList);
    expect(plans.map((p) => p.price)).toEqual(['0', '7,000', '12,000']);
    expect(new Set(faq.map(([q]) => q)).size).toBe(faq.length);
  });
  it('explains the three-quarter journey and supports another attempt', () => {
    expect(choices.filter(correct)).toEqual(['3/4']);
    expect(correct(null)).toBe(false);
    expect(feedback(null)).toContain('markers');
    expect(feedback('1/4')).toContain('ahead');
    expect(feedback('2/4')).toContain('halfway');
    expect(feedback('3/4')).toContain('three');
  });
  it('fails closed with inaccessible or invalid storage', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw new Error('blocked');
      },
    });
    expect(saveConsent({ ...essential, analytics: true })).toBe(false);
    expect(captureAttribution('/')).toBeNull();
    expect(() => track('demo_started', 'voyage')).not.toThrow();
    vi.stubGlobal('window', { localStorage: { getItem: () => 'invalid' } });
    expect(readConsent()).toBeNull();
  });
  it('requires explicit consent, limits payloads and handles revocation and blocked scripts', () => {
    let raw = '{"analytics":"true"}';
    const dataLayer: unknown[] = [];
    const localStorage = {
      getItem: () => raw,
      setItem: (_: string, v: string) => {
        raw = v;
      },
      removeItem: vi.fn(),
    };
    vi.stubGlobal('window', {
      localStorage,
      dataLayer,
      clarity: () => {
        throw new Error('blocked');
      },
    });
    track('demo_started', 'voyage');
    expect(dataLayer).toHaveLength(0);
    expect(saveConsent({ ...essential, analytics: true })).toBe(true);
    track('demo_completed', '3/4');
    track('demo_completed', 'example@example.org');
    track('demo_completed', 'voyage');
    saveConsent(essential);
    track('faq_opened', 'question-1');
    expect(dataLayer).toEqual([{ event: 'demo_completed', component: 'voyage' }]);
  });
});
