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

it.each(['', 'http://example.invalid', 'https://example.invalid/?query=1'])(
  'never posts a form when the service address is missing or unsafe (%s)', async url => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', url);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'example');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    const { invokeEdgeFunctionFormData } = await import('@/lib/api');
    await expect(invokeEdgeFunctionFormData('career-intake', new FormData())).rejects.toThrow('not configured');
    expect(send).not.toHaveBeenCalled();
  },
);
