# Technical SEO & AI-Engine Optimization (GEO) Baseline Audit

> **Historical record.** This audit describes the site on 9 December 2026, before the fixes in the [report](SEO_REPORT.md). See the [README](README.md) for the project as it is now.

**Target Site:** `https://practice.studytomy.com/`  
**Audit Date:** 2026-12-09  
**Stack (Confirmed):** TanStack Start (`@tanstack/react-start` `^1.170.1`), TanStack Router (`@tanstack/react-router` `^1.171.0`), Vite 8, React 19, Cloudflare Workers (`cloudflare.config.ts`).

---

## Executive Summary of Findings

| ID  | Category                          | Finding                                                                                                                                                                                                                                                                                                                                  | Severity                                                                                                                                 | Effort | Status    |
| --- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------ | --------- |
| A1  | Head / Canonical                  | `/`, `/unit/$unitId`, `/lesson/$lessonId`, `/practice/$lessonId`, `/assessment/$unitId`, `/progress` inherit `__root.tsx` generic meta (`Explore Year 4 and Year 5 lessons...`), generic `og:title`/`og:description`, and lack self-referencing `<link rel="canonical">` and `twitter:*` tags.                                           | Critical                                                                                                                                 | M      | Confirmed |
| A2  | Sitemap & Indexation              | Live `/sitemap.xml` only lists `/learn/*` routes and omits `/` plus all 16 `/unit/U01`–`U16` and 48 `/lesson/L01`–`L48` pages.                                                                                                                                                                                                           | Critical                                                                                                                                 | S      | Confirmed |
| A3  | SSR Per-User Leak                 | `/` SSR HTML leaks user-zero progress strings 16 times (`0 of 9 objectives mastered`, `<progress>`) before client hydration.                                                                                                                                                                                                             | High                                                                                                                                     | S      | Confirmed |
| A4  | AI-Readiness (`/llms.txt`)        | `/llms.txt` returns `404 Not Found`. `/.well-known/search?q=fractions` returns HTTP 200 but states _"Search for Agents is turned on for this zone, but no AI Search instance is configured to serve this hostname."_                                                                                                                     | High                                                                                                                                     | S      | Confirmed |
| A5  | Structured Data                   | Zero `application/ld+json` (`Organization`, `WebSite`, `BreadcrumbList`, `ItemList`, `LearningResource`) on any route.                                                                                                                                                                                                                   | High                                                                                                                                     | M      | Confirmed |
| A6  | Robots.txt                        | Live `/robots.txt` is minimal (`User-agent: * / Allow: /`) with no `/progress` disallow, no `/api/` disallow, and no explicit AI crawler policy block.                                                                                                                                                                                   | Medium                                                                                                                                   | S      | Confirmed |
| A7  | Terminology & Leftovers           | Homepage H1 says `Grade 5 Mathematics Learning Studio` while badge/copy say `Year 5 Maths` and `<title>` says `Studytomy                                                                                                                                                                                                                 | Learning Library and Practice`. `L35`in`lib/curriculum/manifest.ts`has internal leftover title`"Angles: the migrated reference lesson"`. | Medium | S         | Confirmed |
| A8  | Case-Variant URLs                 | `/unit/u01` and `/lesson/l01` return `404 Not Found` instead of redirecting (`301`) to `/unit/U01` and `/lesson/L01`.                                                                                                                                                                                                                    | Medium                                                                                                                                   | S      | Confirmed |
| A9  | Practice Indexation               | `/practice/$lessonId` renders deterministic seed-101 generated drills (`noindex` missing), competing with `/lesson/$lessonId` without unique editorial copy.                                                                                                                                                                             | Medium                                                                                                                                   | S      | Confirmed |
| A10 | Internal Linking & Extractability | `ExploreLibrary.tsx` renders 48 `"Practice"` buttons (good `aria-label` on Practice, but generic `"Unit Check"` / `"Open Unit"` text without context). `UnitOverview.tsx` lacks Previous/Next Unit links; `LessonStudio.tsx` lacks Previous/Next Lesson links and collapses core teaching explanations inside a `Study Notes` accordion. | Medium                                                                                                                                   | M      | Confirmed |

---

## Detailed Findings by Audit Area

### 1. Rendering & Hydration

- **Confirmed:** `/`, `/unit/U01`, `/lesson/L01`, `/practice/L01`, `/assessment/diagnostic`, `/progress`, and `/learn` all return full SSR HTML (`HTTP/1.1 200 OK`) with `<h1>` and primary content on first byte.
- **Confirmed (SSR Leak):** Live `/` HTML (`112,723` bytes) contains 16 occurrences of `0 of N objectives mastered` and `<progress>` bars rendered prior to hydration (`components/ExploreLibrary.tsx` lines 270–278).
- **Confirmed:** `/lesson/L01` (`84,551` bytes) renders the lesson title, short description, SVG scene, 9 chapters, and objectives in SSR HTML, while deep explanations (`lesson.coreConcept`, `lesson.workedExamples`, `lesson.misconceptions`) sit inside `<details>` (`Study Notes`).

### 2. Head Management & Title/H1 Alignment

- **Confirmed:** `__root.tsx` sets `Studytomy | Learning Library and Practice` and `Explore Year 4 and Year 5 lessons, interactive Maths practice, and assessments.`.
- **Confirmed:** `/` inherits `__root.tsx`'s title and description verbatim, mismatching its H1 (`Grade 5 Mathematics Learning Studio`).
- **Confirmed:** `/unit/U01` (`title: "U01: Whole numbers | Studytomy"`), `/lesson/L01` (`title: "L01: Read, write and partition whole numbers | Studytomy"`), `/practice/L01`, `/assessment/diagnostic`, and `/progress` only override `<title>` (and `noindex, follow` on `/progress` & `/assessment/$unitId`); they inherit `/`’s `og:title`, `og:description`, and lack `<link rel="canonical">` and Twitter card meta tags.
- **Confirmed:** `/learn` and `/learn/*` already emit `<link rel="canonical">`, `og:title`, `og:description`, and `og:url` via `lib/iprimary/discovery.ts`, though missing `og:image`, `og:locale`, `og:site_name`, `twitter:*`, and JSON-LD.

### 3. URL Quality & Canonicalization

- **Confirmed:** Maths routes use uppercase IDs (`/unit/U01`, `/lesson/L01`, `/practice/L01`). Lowercase `/unit/u01` and `/lesson/l01` return `404 Not Found`.
- **Confirmed:** Legacy `/lessons/$slug` redirects (`301`) cleanly to `/lesson/$lessonId` or `/practice/$lessonId`.
- **Confirmed:** `/lesson/L35` carries internal leftover title `"Angles: the migrated reference lesson"` in `lib/curriculum/manifest.ts` and `lib/curriculum/index.generated.ts`.

### 4. Crawlability, Sitemap & Indexation

- **Confirmed:** `/lesson/L999` returns a real `HTTP/1.1 404 Not Found` (not a soft 404).
- **Confirmed:** `/sitemap.xml` (`Content-Type: application/xml; charset=utf-8`, `Cache-Control: public, max-age=300`) omits `/`, all 16 `/unit/*` routes, and all 48 `/lesson/*` routes, and omits `<lastmod>`.
- **Confirmed:** `/progress` uses `noindex, follow` instead of `noindex, nofollow` and is not disallowed in `/robots.txt`.

### 5. Cloudflare Layer & Bot Access

- **Confirmed (`curl -sI` & `curl -A`):** Live site serves `Server: cloudflare`. All 6 tested crawlers (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `PerplexityBot`) receive `HTTP 200` on `/`. No Cloudflare bot-fight/WAF challenge observed.
- **Confirmed:** `/.well-known/search?q=fractions` returns `HTTP 200` (`Content-Type: text/markdown; charset=utf-8`) with a Cloudflare dashboard configuration notice (_"no AI Search instance is configured to serve this hostname"_). Documented under Manual Actions Required.

### 6. Structured Data

- **Confirmed:** Zero `application/ld+json` scripts exist in live HTML across all tested routes.

### 7. Semantic HTML

- **Confirmed:** One `<h1>` per page on `/`, `/learn`, `/unit/U01`, `/lesson/L01`, `/practice/L01`, `/assessment/diagnostic`, `/progress`. `<html lang="en-GB">` is set in `__root.tsx`.
- **Confirmed:** `ExploreLibrary.tsx` repeats bare `"Unit Check"` and `"Open Unit"` link text 16 times without unit-specific `aria-label`s.

### 8. Performance Baseline

- **Confirmed:** Local `lighthouse` CLI is not installed (`bunx --no-install lighthouse --version` failed: no binary present). Real measured SSR HTML & production Vite bundle baseline:
  - Live SSR HTML sizes: `/` = `112,723 B`, `/unit/U01` = `14,939 B`, `/lesson/L01` = `84,551 B`.
  - Production bundle (`vite build`): `router` chunk `779.76 kB` (`163.63 kB` gzip), `viewer` chunk `517.08 kB` (`98.34 kB` gzip), `LessonStudio` `230.24 kB` (`43.03 kB` gzip).
  - Self-hosted `@fontsource` fonts are bundled directly (`woff2`), avoiding third-party Google Fonts round-trips.
  - Header logo `<img src="/studytomy-logo.png" width={40} height={40}>` lacks `fetchPriority="high"`.

### 9. AI-Readiness (GEO)

- **Confirmed:** `/llms.txt` and `/llms-full.txt` return `404`.
- **Confirmed:** Learning library `/learn/*` lessons expose clean extractable HTML text and objectives, while `/lesson/L01`–`L48` hide `Core Concept`, `Worked Examples`, and `Misconceptions` behind collapsed `<details>` unless toggled open.

### 10. Terminology Consistency

- **Confirmed:** Navigation and badges use `"Year 5"` and `"Maths"`, while `/` H1 uses `"Grade 5 Mathematics Learning Studio"`, and `/assessment/diagnostic` uses `"Grade 5 Diagnostic Assessment"`.
