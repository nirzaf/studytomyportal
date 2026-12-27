import { afterEach, expect, it, vi } from 'vitest';
import { readdirSync } from 'node:fs';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

it('limits the static export to reviewed public routes', () => {
  expect(readdirSync('src/pages').sort()).toEqual([
    '404', '_app', '_document', 'about', 'book-trial', 'career', 'consent-preferences',
    'contact', 'exam-boards', 'home-school', 'index', 'terms',
  ].map(name => name + '.tsx').sort());
});

const enquiry = {
  intent: 'general_enquiry' as const, parentName: 'Test', studentName: '', whatsappNumber: '0000000000',
  email: '', subject: 'Maths', goal: 'Trial', country: 'Sri Lanka', timezone: 'Asia/Colombo',
  preferredDays: [], preferredTime: '', whatsappContactConsent: true,
};

it.each([undefined, 'false', 'https://example.invalid'])(
  'does not send personal data unless website forms are explicitly enabled (%s)', async setting => {
    vi.stubEnv('NEXT_PUBLIC_WEBSITE_FORMS', setting);
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    const { submitCareerApplication, submitLeadIntake, formsEnabled } = await import('@/lib/api');
    expect(formsEnabled).toBe(false);
    await expect(submitCareerApplication(new FormData())).rejects.toThrow('not configured');
    await expect(submitLeadIntake(enquiry)).rejects.toThrow('not configured');
    expect(send).not.toHaveBeenCalled();
  },
);

it('sends JSON and multipart forms only to fixed same-origin paths without credentials or redirects', async () => {
  vi.stubEnv('NEXT_PUBLIC_WEBSITE_FORMS', 'true');
  const lead = { publicCode: 'TEST', whatsappUrl: 'https://wa.me/123', messageText: 'Hello', reusedExistingLead: false };
  const send = vi.fn()
    .mockResolvedValueOnce(Response.json({ ok: true, data: lead }))
    .mockResolvedValueOnce(Response.json({ ok: true, data: { publicCode: 'TEST' } }));
  vi.stubGlobal('fetch', send);
  const { submitCareerApplication, submitLeadIntake } = await import('@/lib/api');
  const options = { method: 'POST', mode: 'same-origin', credentials: 'omit', redirect: 'error' };
  await expect(submitLeadIntake(enquiry)).resolves.toEqual(lead);
  expect(send).toHaveBeenCalledWith('/api/lead-intake', {
    ...options, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...enquiry, attribution: {} }),
  });
  const form = new FormData();
  form.append('turnstileToken', 'test');
  await expect(submitCareerApplication(form)).resolves.toEqual({ publicCode: 'TEST' });
  expect(send).toHaveBeenCalledWith('/api/career-intake', { ...options, body: form });
});

it('rejects failed, incomplete or unsafe responses before showing success or opening a link', async () => {
  vi.stubEnv('NEXT_PUBLIC_WEBSITE_FORMS', 'true');
  const send = vi.fn()
    .mockResolvedValueOnce(Response.json({ ok: true, data: { publicCode: 'TEST' } }, { status: 500 }))
    .mockResolvedValueOnce(new Response('<html>Fallback</html>'))
    .mockResolvedValueOnce(Response.json({ ok: true, data: {} }))
    .mockResolvedValueOnce(Response.json({ ok: true, data: { publicCode: 'TEST', whatsappUrl: 'https://wa.me.example.invalid/' } }));
  vi.stubGlobal('fetch', send);
  const { submitCareerApplication, submitLeadIntake, ApiError } = await import('@/lib/api');
  for (let i = 0; i < 3; i++) await expect(submitCareerApplication(new FormData())).rejects.toBeInstanceOf(ApiError);
  await expect(submitLeadIntake(enquiry)).rejects.toBeInstanceOf(ApiError);
});
