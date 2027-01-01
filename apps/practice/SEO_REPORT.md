# Technical SEO & GEO Implementation Report

> **Historical record.** This report describes work finished on 9 December 2026. Page counts and the hosting setup have changed since then. See the [README](README.md) for the project as it is now.

**Branch:** `seo/organic-optimization`  
**Target Origin:** `https://practice.studytomy.com/`  
**Audit Baseline:** [SEO_AUDIT.md](./SEO_AUDIT.md)  
**Architecture Decisions:** [SEO_DECISIONS.md](./SEO_DECISIONS.md)

---

## Executive Summary

Implemented white-hat technical SEO, Schema.org structured data, SSR privacy/hydration cleanup, crawlable internal linking, and AI-engine discovery (`/llms.txt`, `/llms-full.txt`, visible answer-first objectives) across Studytomy's TanStack Start application.

All implementation claims below are **Confirmed** by code edits, automated unit tests (`lib/seo/seo.test.ts`), Playwright end-to-end checks (`tests/e2e/seo.pw.ts` and regression suites), `tsc --noEmit`, `eslint .`, production `vite build`, and live `curl.exe` inspection against the local SSR/server build. Local Lighthouse CLI runs were **not** executed because no `lighthouse` binary is installed in this environment (noted under **Manual Actions Required**).

---

## Summary by Phase

### Phase 1: Technical Foundation, Canonicals, Robots, Sitemap & Redirects

- **Centralized Typed `seo()` Helper (`lib/seo/metadata.ts`):** Generates unique `<title>`, `<meta name="description">`, `<meta name="robots">`, Open Graph (`og:title`, `og:description`, `og:url`, `og:type`, `og:image`, `og:locale`, `og:site_name`), Twitter card (`summary`), self-referencing absolute `<link rel="canonical">`, and JSON-LD script tags under `SITE_ORIGIN = 'https://practice.studytomy.com'`.
- **Per-Route Metadata (`src/routes/__root.tsx`, `index.tsx`, `unit/$unitId.tsx`, `lesson/$lessonId.tsx`, `practice/$lessonId.tsx`, `assessment/$unitId.tsx`, `progress.tsx`, `lessons/$slug.tsx`, `learn.index.tsx`, `learn.$.tsx`, `lib/seo/learn-head.ts`):**
  - Distinct titles and descriptions for `/` (`Year 5 Maths Learning Studio | Studytomy`) and `/learn` (`Learning Library – Year 4 & Year 5 Science and Maths | Studytomy`).
  - `/unit/$unitId`, `/lesson/$lessonId`, and `/learn/*` emit self-referencing canonicals and `index, follow`.
  - `/practice/$lessonId` and `/assessment/$unitId` emit `noindex, follow`.
  - `/progress` emits `noindex, nofollow`.
  - Unknown route IDs (`/lesson/L999`, `/unit/U99`) throw `notFound()` and return true HTTP `404`.
- **301 Case-Normalizing Redirects:** Added `beforeLoad` `301` redirects on lowercase/mixed-case IDs (`/unit/u01` -> `/unit/U01`, `/lesson/l01` -> `/lesson/L01`, `/practice/l01` -> `/practice/L01`, `/assessment/u01` -> `/assessment/U01`).
- **SSR Learner State Fix & Internal Cleanup:**
  - Updated `components/ExploreLibrary.tsx` so `0 of N objectives mastered` and `<progress>` render only post-hydration (`hydrated === true`), preventing per-user state from appearing in crawler-visible SSR HTML.
  - Normalized homepage `<h1>` to `Year 5 Maths Learning Studio` with one natural `Grade 5` synonym in the intro paragraph.
  - Cleaned lesson `L35` in `lib/curriculum/manifest.ts` (and regenerated `lib/curriculum/index.generated.ts`) from `'Angles: the migrated reference lesson'` to `'Angles'`.
- **`public/robots.txt`:** Explicitly allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, and `*`, while disallowing `/progress` and `/api/`, and referencing `Sitemap: https://practice.studytomy.com/sitemap.xml`.
- **Unified Sitemap (`lib/seo/sitemap.ts`, `src/routes/sitemap[.]xml.ts`):** Emits **146** canonical, indexable URLs (`/`, all 16 `/unit/U01–U16`, all 48 `/lesson/L01–L48`, and all public `/learn/*` pages) with deterministic `<lastmod>2026-12-09</lastmod>` and `Cache-Control: public, max-age=3600`, excluding `/progress`, `/practice/*`, `/assessment/*`, and `/api/*`.

### Phase 2: Server-Rendered Structured Data (`lib/seo/jsonld.ts`)

- Implemented Schema.org helpers populated exclusively from visible page data:
  - Root (`src/routes/__root.tsx`): `Organization` and `WebSite` (omitted `SearchAction` because on-site AI search serves Markdown for agents rather than an HTML search results page).
  - `/`: `ItemList` of all 16 Year 5 Maths units.
  - `/unit/$unitId` & `/learn` hub pages: `BreadcrumbList` + `ItemList` of child lessons/units.
  - `/lesson/$lessonId` & `/learn/*` lesson pages: `BreadcrumbList` + `LearningResource` (`isAccessibleForFree: true`, `inLanguage: 'en-GB'`, `educationalLevel`, `teaches`, `isPartOf`).

### Phase 3: AI-Engine Optimization (GEO)

- **`/llms.txt` & `/llms-full.txt` (`lib/seo/llms.ts`, `src/routes/llms[.]txt.ts`, `src/routes/llms-full[.]txt.ts`):** Dynamically generated from `curriculumManifest` and `learningRepository`, linking to `https://practice.studytomy.com/.well-known/search?q={query}` and indexing all 8 Maths strands, 16 units, 48 lessons, and Learning Library Year 4/5 Science & Maths lessons (`Cache-Control: public, max-age=3600`).
- **Head Discovery:** Added `<link rel="alternate" type="text/plain" href="https://practice.studytomy.com/llms.txt" title="LLMs Index" />` in `src/routes/__root.tsx`.
- **Answer-First Extractability (`components/LessonStudio.tsx`):** Rendered visible `"What you will learn"` learning objectives and `"Builds on earlier lessons"` prerequisite links cleanly inside semantic HTML at the top of every Maths lesson page, alongside the lesson's `shortDescription`.

### Phase 4 & 5: Performance & Internal Linking

- Added `fetchPriority="high"` on the `40x40` header logo image (`src/routes/__root.tsx`) and `Cache-Control: public, max-age=3600` on `/sitemap.xml`, `/llms.txt`, and `/llms-full.txt`.
- Converted `LessonStudio.tsx` top unit/practice links from raw `<a>` tags to TanStack `<Link>` components to enable router intent preloading.
- Added descriptive `aria-label` attributes to `"Unit Check"`, `"Open Unit"` (`components/ExploreLibrary.tsx`), `"Practice"` (`components/UnitOverview.tsx`), and `"Practice Lab"` (`components/LessonStudio.tsx`) links.
- Added crawlable Previous/Next Unit and same-strand peer links in `components/UnitOverview.tsx`, and Previous/Next Lesson and Unit hub links in `components/LessonStudio.tsx`.

---

## Verification Evidence (Confirmed)

### 1. Live SSR & Route Verification (`curl.exe` against `http://127.0.0.1:4174`)

| Route             | HTTP Status | `<title>`                                                                                | Robots Meta         | Canonical                                     | JSON-LD Scripts                              | `<h1>` Count                                    | Key Change / Verified Behaviour                                                                           |
| ----------------- | ----------- | ---------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------- | -------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `/`               | `200`       | `Year 5 Maths Learning Studio \| Studytomy`                                              | `index, follow`     | `https://practice.studytomy.com/`             | `3` (`Organization`, `WebSite`, `ItemList`)  | `1` (`Year 5 Maths Learning Studio`)            | SSR progress leak count: `0` occurrences of `objectives mastered`, `0` `<progress` tags (`114,627` bytes) |
| `/learn`          | `200`       | `Learning Library – Year 4 & Year 5 Science and Maths \| Studytomy`                      | `index, follow`     | `https://practice.studytomy.com/learn`        | `4`                                          | `1` (`Learning library`)                        | Distinct title/desc from `/` (`10,131` bytes)                                                             |
| `/unit/U01`       | `200`       | `Whole numbers – Year 5 Maths Unit \| Studytomy`                                         | `index, follow`     | `https://practice.studytomy.com/unit/U01`     | `4` (`+BreadcrumbList`, `+ItemList`)         | `1` (`Whole numbers`)                           | 155-char description + Prev/Next unit links (`20,149` bytes)                                              |
| `/lesson/L01`     | `200`       | `Read, write and partition whole numbers – Year 5 Maths Lesson \| Studytomy`             | `index, follow`     | `https://practice.studytomy.com/lesson/L01`   | `4` (`+BreadcrumbList`, `+LearningResource`) | `1` (`Read, write and partition whole numbers`) | Visible `"What you will learn"` + Prev/Next lesson links (`88,031` bytes)                                 |
| `/practice/L01`   | `200`       | `Read, write and partition whole numbers Practice Questions – Year 5 Maths \| Studytomy` | `noindex, follow`   | `https://practice.studytomy.com/practice/L01` | `2`                                          | `1`                                             | Excluded from sitemap (`68,001` bytes)                                                                    |
| `/progress`       | `200`       | `Mastery & Progress – Year 5 Maths \| Studytomy`                                         | `noindex, nofollow` | `https://practice.studytomy.com/progress`     | `2`                                          | `1`                                             | Disallowed in `/robots.txt` + excluded from sitemap (`117,143` bytes)                                     |
| `/lesson/L999`    | `404`       | Root fallback title                                                                      | _(none)_            | _(none)_                                      | `2`                                          | `1` (`Let’s find another topic`)                | True HTTP `404` (not a soft 404)                                                                          |
| `/unit/u01`       | `301`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | `Location: /unit/U01`                                                                                     |
| `/lesson/l01`     | `301`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | `Location: /lesson/L01`                                                                                   |
| `/practice/l01`   | `301`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | `Location: /practice/L01`                                                                                 |
| `/assessment/u01` | `301`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | `Location: /assessment/U01`                                                                               |
| `/robots.txt`     | `200`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | `1,287` bytes, explicit AI + search crawler allows, disallows `/progress` & `/api/`                       |
| `/sitemap.xml`    | `200`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | **146** `<loc>` entries (`2026-12-09` `<lastmod>`), zero `/progress` or `/practice/` entries              |
| `/llms.txt`       | `200`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | `3,826` bytes Markdown index referencing `/.well-known/search?q={query}`                                  |
| `/llms-full.txt`  | `200`       | —                                                                                        | —                   | —                                             | —                                            | —                                               | `22,602` bytes full unit & lesson Markdown catalogue                                                      |

### 2. Automated Test & Build Results

- **ESLint (`bun run lint`):** Passed (`0` errors).
- **Curriculum Validators (`bun run curriculum:check`):** Validated 48 Maths lessons across 16 units + 4 years, 6 subject entries, 31 units, 39 Learning Library lessons.
- **Unit & Integration Tests (`bun test`):** Ran after final code & audit fixes — **139 pass, 0 fail** across **49** test files (including `lib/seo/seo.test.ts` validating metadata, sitemap, `robots.txt`, JSON-LD, `/learn/*` breadcrumb deduplication & `isPartOf`, and `/llms.txt`).
- **TypeScript (`bun run typecheck`):** `tsc --noEmit` passed with `0` errors.
- **Production Bundle (`bun run build`):** Built cleanly in `1.77s` (`LessonStudio` `234.53 kB` / `43.71 kB` gzip; `router` `797.80 kB` / `168.32 kB` gzip).
- **Independent Audit Fixes Applied & Re-Verified:** Fixed `/learn/*` `BreadcrumbList` duplicate final item & self-referential `LearningResource.isPartOf` (now points to parent unit), forwarded URL search parameters on lowercase 301 redirects, and returned HTTP `404` on unknown `/lessons/$slug` paths.
- **Playwright E2E (`PLAYWRIGHT_CHANNEL=chrome`):** Ran `tests/e2e/seo.pw.ts`, `tests/e2e/public-discovery.pw.ts`, `tests/e2e/curriculum.pw.ts`, `tests/e2e/science-curriculum.pw.ts`, and `tests/e2e/accessibility.pw.ts`: **20 passed (0 failed)**, including `axe-core` accessibility audits with zero critical/serious violations.
- **Lighthouse Baseline / Post-Change Note:** No `lighthouse` binary is installed in this environment (`bunx --no-install lighthouse --version` failed in Phase 0), so real Lighthouse scores could not be measured locally and are logged under Manual Actions Required rather than fabricated.

---

## Manual Actions Required (Outside the Repository)

1. **Configure Cloudflare AI Search Instance for `/.well-known/search`:**
   - **Confirmed Evidence:** `curl -s "https://practice.studytomy.com/.well-known/search?q=fractions"` currently returns `HTTP 200` with Cloudflare's notice: _"Search for Agents is turned on for this zone, but no AI Search instance is configured to serve this hostname."_
   - **Action:** In Cloudflare Dashboard -> AI -> AI Search (AutoRAG), create/attach an AI Search instance targeting `practice.studytomy.com` so agent queries return real lesson snippets.
2. **Verify Cloudflare Dashboard Crawler & Managed `robots.txt` Settings:**
   - Confirm Cloudflare's **Scrapers / AI Bots / Bot Fight Mode** settings do not override `public/robots.txt` or challenge `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Googlebot`, or `Bingbot` in production after deploying.
3. **Verify Domain & Submit Sitemap in Search Consoles:**
   - Verify `practice.studytomy.com` in **Google Search Console** and **Bing Webmaster Tools**.
   - Submit `https://practice.studytomy.com/sitemap.xml`.
   - Consider enabling **IndexNow** if you want faster Bing/Copilot re-crawl notifications after content releases.
4. **Run External Structured Data, Lighthouse Mobile & AI Referral Checks Post-Deploy:**
   - Test representative URLs (`/`, `/unit/U01`, `/lesson/L01`, `/learn/year-4/science/states-of-matter/y4-water-states`) in **Google Rich Results Test** / **Schema.org Validator**.
   - Run **PageSpeed Insights / Lighthouse (Mobile)** against live deployed URLs to record production LCP, CLS, and INP/TBT.
   - Monitor search impressions, Core Web Vitals, and AI-engine referrers (`chatgpt.com`, `perplexity.ai`, `claude.ai`) in analytics/logs.

---

## Non-Code SEO / GEO Backlog (Follow-Up Recommendations)

1. **Maths Slug Migration (`/unit/U01`, `/lesson/L01` -> Descriptive Slugs):** When ready to map legacy IDs and storage keys safely, migrate `/lesson/L01` -> `/lesson/read-write-partition-whole-numbers` (keeping 301s and preserving `localStorage` mastery keys).
2. **Per-Lesson Markdown Twins (`/lesson/L01.md` + `<link rel="alternate" type="text/markdown">`):** Add clean Markdown twin endpoints for individual lessons if AI agent fetch analytics show demand beyond `/llms-full.txt` and `/.well-known/search`.
3. **Dedicated Strand Hub Pages (`/strand/S1`..`S8`):** Publish indexable strand landing pages aggregating related Maths units and Science strands cleanly from existing manifest metadata.
4. **Visible Question & Answer Previews on `/practice/*`:** If indexing practice pages becomes desirable, author unique static worked explanations visible in SSR HTML before removing `noindex` from `/practice/$lessonId`.
5. **External Authority & Backlinks:** Earn editorial links from UK primary teacher directories, homeschooling resources, and open educational resource (OER) indexes; collect genuine educator testimonials/reviews before considering `Course` / `Review` markup.
