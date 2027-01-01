# Studytomy website

This Next.js static website shares the Bun workspace with Studytomy Portal in `apps/web`, Practice Ground in `apps/practice` and the shared [Tomy package](../../packages/tomy/README.md). Each app has its own build output, hosting, data and authentication. The Portal Docker images use the separate `apps/web/bun.lock`. Keep the root and standalone lockfiles synchronised when changing shared packages.

From the repository root with Bun 1.5.0, run the following commands.

```sh
bun install --frozen-lockfile
bun run check:shared
bun run test:website
bun run --cwd apps/website lint
bun run --cwd apps/website typecheck
bun run build:website
bun scripts/ci/check-tomy-boundaries.mjs apps/website/out
```

Run `bun run dev:website` for development on port 3002. The static build outputs to `apps/website/out`. Next.js downloads public fonts during the build. The export covers the homepage, About, contact, consent preferences, terms and an error page.

The website has no staff, tutor or administration routes, database migrations or backend implementations. Portal links use fixed public URLs, with no credentials or session transfer. No service configuration is required for local browsing, the sample lesson or the [interactive previews](INTERACTIVE_PREVIEWS.md) on the homepage. The contact page offers email and WhatsApp links. Visitors decide whether to send a message in their own app. The default export collects no form details.

## Optional website forms

Leave `NEXT_PUBLIC_WEBSITE_FORMS` unset for static hosting. Set it to `true` at build time only if the website host provides the [submission endpoint](src/lib/api.ts) and has appropriate validation and spam controls. The static export provides no server handlers.

`POST /api/lead-intake` accepts the JSON contact payload. A successful response includes `publicCode`, `whatsappUrl` (HTTPS on wa.me or api.whatsapp.com), `messageText` and `reusedExistingLead` in `data`.

The endpoint must return a 2xx JSON response with `ok: true` and the matching `data` object. The browser omits credentials and refuses redirects. Keep private credentials, user data, and production settings outside this repository. Values prefixed with `NEXT_PUBLIC_` are visible to every visitor.

A deployment of this export over a full site would remove any routes maintained elsewhere. Review routing, asset rights, legal copy, contact details, consent, spam controls and the website service before release.
