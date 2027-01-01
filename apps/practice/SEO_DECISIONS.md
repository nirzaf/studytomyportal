# SEO & GEO Architecture Decisions

Every technical SEO and AI-engine optimization (GEO) decision made on branch `seo/organic-optimization` follows the project's decision defaults, white-hat rules, and repository constraints. Each decision records its rationale and how to reverse it cleanly.

These decisions still apply. The branch has since been merged, and the site now runs on a Hostinger VPS. See the [README](README.md).

---

## 1. Market, Language & Grade Terminology (`en-GB` / "Year 5 Maths")

- **Decision:** Standardize HTML `<html lang="en-GB">`, Open Graph `og:locale="en_GB"`, homepage `<h1>` (`Year 5 Maths Learning Studio`), `<title>` patterns, and assessment labels to British English (**"Year 5 Maths"**), retaining one natural synonym mention of **"Grade 5"** in the homepage introductory copy (`Explore all 16 Year 5 (Grade 5) units across 8 core Maths strands.`). Also preserve existing multi-board Grade 4 / Grade 5 labels on `/learn/*` where learners toggle Edexcel Year 4/5 and Cambridge Stage 4/5.
- **Reason:** Primary navigation, strand names, and Learning Library narration already use British English (`en-GB`, `Maths`, `Year 5`). Normalizing the stray homepage `<h1>` (`Grade 5 Mathematics Learning Studio`) eliminates `<title>` vs `<h1>` mismatch while preserving international search matching with one non-stuffed body-copy mention.
- **How to reverse:** Update `homeTitle` in `src/routes/index.tsx`, the `<h1>` in `components/ExploreLibrary.tsx`, and the `seo()` title strings in `src/routes/unit/$unitId.tsx`, `lesson/$lessonId.tsx`, `practice/$lessonId.tsx`, and `assessment/$unitId.tsx`.

## 2. Curriculum & Exam-Board Claims

- **Decision:** Do not add new `educationalAlignment` Schema.org properties, trademarked exam-board endorsements, organization contact details, founding dates, or aggregate ratings on Maths routes unless already visible on-page.
- **Reason:** White-hat structured data rules require zero fabricated business facts and structured data strictly matching visible page content.
- **How to reverse:** Once verified alignment statements and organizational metadata are visibly published on-page, extend `learningResourceJsonLd` and `organizationJsonLd` in `lib/seo/jsonld.ts`.

## 3. AI Crawler Policy in `public/robots.txt`

- **Decision:** Explicitly allow traditional search engines and AI search/answer/training crawlers (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `*`) across public content, while disallowing `/progress` and `/api/` across all user-agent groups and pointing `Sitemap:` to `https://practice.studytomy.com/sitemap.xml`.
- **Reason:** The goal is maximum organic visibility in both traditional search engines and AI answer engines while keeping user progress dashboards and API endpoints out of crawler queues.
- **How to reverse:** All crawler directives are isolated in one commented block at the top of `public/robots.txt`. To opt out of AI model training while keeping live AI search citation enabled, change `Allow: /` to `Disallow: /` on `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, and `CCBot`.

## 4. Indexation Policy for `/practice/*`, `/assessment/*`, and `/progress`

- **Decision:**
  - `/practice/$lessonId`: Set `<meta name="robots" content="noindex, follow" />` and exclude from `/sitemap.xml`. Keep interactive routes navigable from internal `<Link>` elements.
  - `/assessment/$unitId`: Keep `<meta name="robots" content="noindex, follow" />` (including `/assessment/diagnostic`, `/assessment/term-*`, `/assessment/year`, `/assessment/U01–U16`) and exclude from `/sitemap.xml`.
  - `/progress`: Strengthen from `noindex, follow` to `noindex, nofollow`, disallow `/progress` in `public/robots.txt`, and exclude from `/sitemap.xml`.
- **Reason:** `/practice/$lessonId` SSR renders interactive drill scaffolds (seed 101) rather than long-form instructional text, so indexing it would risk keyword cannibalization with `/lesson/$lessonId`. `/assessment/*` renders interactive timed/scored checks with minimal unique indexable explanation text. `/progress` is strictly a client-local learner dashboard (child privacy & zero search value).
- **How to reverse:** Toggle `noindex` / `nofollow` arguments in `seo(...)` inside `src/routes/practice/$lessonId.tsx`, `src/routes/assessment/$unitId.tsx`, or `src/routes/progress.tsx`, and update `lib/seo/sitemap.ts` + `public/robots.txt` accordingly.

## 5. ID-Based URLs & Case-Normalizing 301 Redirects vs. Slug Migration

- **Decision:** Defer full descriptive slug migration (`/lesson/L01` -> `/lesson/whole-numbers`) and implement clean `301 Moved Permanently` case-normalizing redirects instead (`/unit/u01` -> `/unit/U01`, `/lesson/l01` -> `/lesson/L01`, `/practice/l01` -> `/practice/L01`, `/assessment/u01` -> `/assessment/U01`, `/assessment/DIAGNOSTIC` -> `/assessment/diagnostic`). Preserve legacy `/lessons/$slug` 301 redirects untouched.
- **Reason:** Both unit checks, progress persistence keys, `/lessons/$slug` aliases, and E2E navigation tests bind directly to `U01–U16` and `L01–L48` route parameters, while Learning Library `/learn/*` already uses descriptive hierarchy slugs (`year-4/science/states-of-matter/y4-water-states`). Deferring a Maths ID->slug rewrite prevents breaking local learner mastery keys and internal deep links, while 301 case redirects eliminate case-variant duplicates/404s. Logged as a future backlog recommendation.
- **How to reverse:** Add a canonical slug map in `lib/curriculum/manifest.ts`, map slugs to `LessonId`/`UnitId` in route loaders, add 301 redirects from `/lesson/L01–L48` and `/unit/U01–U16`, and update `lib/seo/sitemap.ts` and internal `<Link>` components.

## 6. Clean Public Title for Lesson `L35` (`Angles`)

- **Decision:** Replace the internal leftover title `'Angles: the migrated reference lesson'` in `lib/curriculum/manifest.ts` (and regenerate `lib/curriculum/index.generated.ts`) with `'Angles'` and a concise curriculum-accurate summary (`Identify, compare, measure, and draw acute, right, obtuse, and reflex angles in degrees.`).
- **Reason:** The previous string exposed an internal authoring note to search snippets and learners.
- **How to reverse:** Edit `L35` in `lib/curriculum/manifest.ts` and re-run `bun run curriculum:generate`.

## 7. SSR Learner State Isolation

- **Decision:** Hide `0 of N objectives mastered` copy and `<progress>` elements on `/` (`components/ExploreLibrary.tsx`) until client hydration (`hydrated === true`), showing static public curriculum counts (`3 lessons · 9 objectives`) during SSR instead.
- **Reason:** Prevents child/user progress state and empty `0 of N` noise from appearing in crawler-visible SSR HTML and prevents SSR/client mismatch once `localStorage` mastery data loads.
- **How to reverse:** Restore unconditional rendering in `components/ExploreLibrary.tsx`.

## 8. GEO Discovery (`/llms.txt`, `/llms-full.txt`, Answer-First Lesson Block)

- **Decision:** Publish dynamic Markdown indexes at `/llms.txt` and `/llms-full.txt` generated directly from `curriculumManifest` and `learningRepository`, advertise `<link rel="alternate" type="text/plain" href="https://practice.studytomy.com/llms.txt" />` in `__root.tsx`, preserve and link `https://practice.studytomy.com/.well-known/search?q={query}`, and surface visible `"What you will learn"` objectives and `"Builds on earlier lessons"` prerequisite links in `components/LessonStudio.tsx`. Defer per-lesson `.md` twin routes in favour of unified `/llms-full.txt`.
- **Reason:** Low-risk, zero-duplication machine-readable indexing grounded 100% in existing curriculum metadata; keeps bundle size minimal and leaves individual Markdown twins as a low-effort future enhancement if AI referrals warrant it.
- **How to reverse:** Delete `src/routes/llms[.]txt.ts`, `src/routes/llms-full[.]txt.ts`, and `lib/seo/llms.ts`, and remove the `<link rel="alternate">` entry in `src/routes/__root.tsx`.
