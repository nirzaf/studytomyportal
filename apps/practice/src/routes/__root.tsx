import { PlayNav } from '@/components/PlayNav';
import '../styles/play.css';
import '../styles/home.css';
import '../styles/games.css';
import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '../styles/globals.css';
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from '@tanstack/react-router';

import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/jsonld';
import { SITE_ORIGIN, serializeJsonLd } from '@/lib/seo/metadata';
import { useProfile } from '@/lib/progress/account';
function ActivityOutlet() {
  const p = useProfile();
  return <Outlet key={p.enabled ? p.account : 'guest'} />;
}
import { RecordSync } from '@/components/RecordSettings';
import { GuideProvider } from '@/components/guide/guide-provider';

const pageTitle = 'Studytomy | Year 5 Maths & Primary Learning Library';
const pageDescription =
  'Free primary Year 4 and Year 5 Science and Maths lessons, interactive practice, and assessments.';

export const Route = createRootRoute({
  head: () => ({
    links: [
      { rel: 'icon', type: 'image/png', href: '/studytomy-logo.png' },
      {
        rel: 'alternate',
        type: 'application/json',
        title: 'Public activity catalogue',
        href: SITE_ORIGIN + '/catalogue.json',
      },
      {
        rel: 'sitemap',
        type: 'application/xml',
        href: SITE_ORIGIN + '/sitemap.xml',
      },
      {
        rel: 'alternate',
        type: 'text/plain',
        href: `${SITE_ORIGIN}/llms.txt`,
        title: 'LLMs Index',
      },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: serializeJsonLd(organizationJsonLd()),
      },
      {
        type: 'application/ld+json',
        children: serializeJsonLd(websiteJsonLd()),
      },
    ],
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: pageTitle },
      { name: 'description', content: pageDescription },
    ],
  }),
  component: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument() {
  return (
    <html lang="en-GB">
      <head>
        <HeadContent />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-slate-50 text-slate-900 antialiased selection:bg-sky-200 selection:text-slate-900"
      >
        <GuideProvider>
          <div id="app-shell-root" className="min-h-screen flex flex-col">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-slate-900 focus:text-white focus:text-xs"
            >
              Skip to main content
            </a>
            <PlayNav />
            <main
              id="main-content"
              className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-5 pb-24 sm:pt-7 sm:pb-28"
            >
              <ActivityOutlet />
            </main>
          </div>
        </GuideProvider>
        <RecordSync />
        <Scripts />
      </body>
    </html>
  );
}

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6 py-12 text-slate-900">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
        <p className="text-sm font-semibold text-sky-600">Page not found</p>
        <h1 className="text-2xl font-bold font-display text-slate-900">
          Let’s find another topic
        </h1>
        <p className="text-sm text-slate-600">
          This address does not match a lesson, unit or assessment.
        </p>
        <Link
          to="/games"
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
        >
          See all games
        </Link>
      </div>
    </div>
  );
}
