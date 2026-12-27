# Studytomy website

This Next.js static website shares the Bun workspace with Studytomy Portal in `apps/web`. Each app has its own build output, hosting, data and authentication. The Portal Docker images use the separate `apps/web/bun.lock`. Keep the root and standalone lockfiles synchronized when changing shared packages.

From the repository root with Bun 1.5.0, run the following commands.

```sh
bun install --frozen-lockfile
bun run check:shared
bun run test:website
bun run --cwd apps/website lint
bun run --cwd apps/website typecheck
bun run build:website
```

Run `bun run dev:website` for development on port 3002. The static build outputs to `apps/website/out`. Next.js downloads public fonts during the build. The export covers the homepage, About, trial booking, careers, contact, consent preferences, exam boards, home schooling, terms and an error page.

The website has no staff, tutor or administration routes, database migrations or backend implementations. Portal links use fixed public URLs, with no credentials or session transfer. No service configuration is required for local browsing, the sample lesson or the [interactive previews](INTERACTIVE_PREVIEWS.md) on the homepage. The contact, trial and career forms require an independently configured [website Supabase service](src/lib/api.ts). In an unconfigured build they cannot submit. Keep private credentials, user data, and production settings outside this repository. Values prefixed with `NEXT_PUBLIC_` are visible to every visitor.

A deployment of this export over a full site would remove any routes maintained elsewhere. Review routing, asset rights, legal copy, contact details, consent, spam controls and the website service before release.
