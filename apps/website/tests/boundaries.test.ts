import { afterEach, expect, it, vi } from 'vitest';
import { join } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

it('limits the static export to reviewed public routes', () => {
  expect(readdirSync('src/pages').sort()).toEqual([
    '404', '_app', '_document', 'about', 'consent-preferences',
    'contact', 'index', 'terms',
  ].map(name => name + '.tsx').sort());
});

it('does not offer live tutoring or trial sessions', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(name => /\.(tsx?|css)$/.test(name));
  expect(files).toContain(join('pages', 'index.tsx'));
  const offer = /book-trial|(free|tutoring) trial|(online|live|expert|group|home-school) tutor|1-on-1|one-(to|on)-one|find a tutor/i;
  expect(files.filter(name => offer.test(readFileSync('src/' + name, 'utf8')))).toEqual([]);
});

const enquiry = {
  intent: 'general_enquiry' as const, parentName: 'Test', studentName: '', whatsappNumber: '0000000000',
  email: '', subject: 'Mathematics', goal: 'Course access', country: 'Sri Lanka', timezone: 'Asia/Colombo',
  preferredDays: [], preferredTime: '', whatsappContactConsent: true,
};
const lead = { publicCode: 'TEST', whatsappUrl: 'https://wa.me/123', messageText: 'Hello', reusedExistingLead: false };

it.each([undefined, 'false', 'https://example.invalid'])(
  'does not send personal data unless website forms are explicitly enabled (%s)', async setting => {
    vi.stubEnv('NEXT_PUBLIC_WEBSITE_FORMS', setting);
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    const { submitLeadIntake, formsEnabled } = await import('@/lib/api');
    expect(formsEnabled).toBe(false);
    await expect(submitLeadIntake(enquiry)).rejects.toThrow('not configured');
    expect(send).not.toHaveBeenCalled();
  },
);

it('sends an enquiry only to a fixed same-origin path without credentials or redirects', async () => {
  vi.stubEnv('NEXT_PUBLIC_WEBSITE_FORMS', 'true');
  const send = vi.fn().mockResolvedValueOnce(Response.json({ ok: true, data: lead }));
  vi.stubGlobal('fetch', send);
  const { submitLeadIntake } = await import('@/lib/api');
  await expect(submitLeadIntake(enquiry)).resolves.toEqual(lead);
  expect(send).toHaveBeenCalledWith('/api/lead-intake', {
    method: 'POST', mode: 'same-origin', credentials: 'omit', redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...enquiry, attribution: {} }),
  });
});

it('rejects failed, incomplete or unsafe responses before showing success or opening a link', async () => {
  vi.stubEnv('NEXT_PUBLIC_WEBSITE_FORMS', 'true');
  const send = vi.fn()
    .mockResolvedValueOnce(Response.json({ ok: true, data: lead }, { status: 500 }))
    .mockResolvedValueOnce(new Response('<html>Fallback</html>'))
    .mockResolvedValueOnce(Response.json({ ok: true, data: {} }))
    .mockResolvedValueOnce(Response.json({ ok: true, data: { ...lead, whatsappUrl: 'https://wa.me.example.invalid/' } }));
  vi.stubGlobal('fetch', send);
  const { submitLeadIntake, ApiError } = await import('@/lib/api');
  for (let i = 0; i < 4; i++) await expect(submitLeadIntake(enquiry)).rejects.toBeInstanceOf(ApiError);
  expect(send).toHaveBeenCalledTimes(4);
});
