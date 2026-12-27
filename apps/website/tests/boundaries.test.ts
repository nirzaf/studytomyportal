import { afterEach, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';

const enquiry = {
  parentName: 'Example', studentName: '', whatsappNumber: '+61 400 000 000', email: '', subject: 'Maths',
  goal: 'Example', country: 'Australia', timezone: 'UTC', whatsappContactConsent: true, preferredDays: [],
  preferredTime: '', intent: 'general_enquiry' as const,
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

it('limits the static export to reviewed public routes', () => {
  expect(readdirSync('src/pages').sort()).toEqual([
    '404', '_app', '_document', 'about', 'consent-preferences',
    'contact', 'home-school', 'index', 'terms',
  ].map(name => name + '.tsx').sort());
});

it('does not offer live tutoring or trial sessions', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(name => /\.(tsx?|css)$/.test(name));
  expect(files).toContain('pages/index.tsx');
  const offer = /book-trial|(free|tutoring) trial|(online|live|expert|group|home-school) tutor|1-on-1|one-(to|on)-one|find a tutor/i;
  expect(files.filter(name => offer.test(readFileSync('src/' + name, 'utf8')))).toEqual([]);
});

it.each(['', 'http://example.invalid', 'https://example.invalid/?query=1'])(
  'never posts a form when the service address is missing or unsafe (%s)', async url => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', url);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'example');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    const { submitLeadIntake } = await import('@/lib/api');
    await expect(submitLeadIntake(enquiry)).rejects.toThrow('not configured');
    expect(send).not.toHaveBeenCalled();
  },
);
