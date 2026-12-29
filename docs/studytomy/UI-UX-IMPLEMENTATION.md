# Studytomy Portal UI/UX implementation log

> Historical evidence. See the [implementation dashboard](12-project-status/README.md) for the current review and remaining acceptance checks.

**Status:** Active, incremental work. Organisation entry, mobile organisation navigation, learner trail states, course catalogue recovery, and course outline completion have completed their implementation slices; portal-wide UI/UX work remains in progress.

## Baseline

Implementation started from `1c7a01c313b30d408b34e41d6b8653cdec321142` on `codex/design-system-and-learning-journeys`. The repository already had a source-derived design system in `DESIGN.md`, referenced by `AGENTS.md`; this work extends its patterns rather than adding another UI framework.

Before the code change, the frontend production build generated 41 static pages, the web suite passed 894 tests, lint reported 0 errors and 976 existing warnings, and all configured JavaScript route budgets passed. Responsive baseline checks covered 320, 390, 768, 1024 and 1440 CSS pixels; retained baseline screenshots are available at 320, 390 and 1440. The first development-server LCP attempt was invalid: Next.js blocked its cross-origin HMR connection, the page did not hydrate, and the local API was unavailable. Those timings are not performance evidence.

## Completed slice: organization-entry recovery

The organisation-entry page now identifies **Studytomy Portal**, provides a persistent visible label and format guidance, keeps the tenant suffix separate from the editable slug, and uses shared semantic colour and button tokens. The input trims whitespace and normalises case but reports invalid characters instead of silently deleting them. Invalid values receive an inline error and focus; the existing tenant URL construction and safe redirect check remain intact. The brand mark loads eagerly because it is above the fold.

English and Arabic both include the validation message. The error page uses a section rather than nesting a second `main` element inside the existing login layout. The design pattern is recorded in `DESIGN.md`.

## Verification

| Check | Result |
|---|---|
| Focused organisation tests | 3 passed; covers label, instructions, slug normalisation and markup semantics. |
| Full web suite | **896 passed, 0 failed**, 19,263 assertions across 123 files. The first run exposed the missing Arabic key; the translation was added before this passing run. |
| ESLint on changed component and test | Passed. |
| Full frontend lint | **0 errors, 976 warnings**, the same warning count as the baseline. |
| Next.js production build | Passed with `NODE_OPTIONS=--max-old-space-size=6144`; TypeScript completed and all 41 static pages were generated. The default 2 GB heap run failed during TypeScript checking, so it was retried with the larger heap. |
| JavaScript route budgets | Passed. Login route: 589.71 KiB gzip at baseline, 590.89 KiB after (+1.18 KiB). Other listed routes remained within their configured budgets. This is a bundle-size check, not evidence of faster runtime performance. |
| Production browser acceptance | Playwright against Next standalone output at 320, 390, 768, 1024 and 1440 px: HTTP 200, no horizontal overflow, no input/suffix overlap, 48 px submit target, invalid slugs show the inline error, and no browser page errors. The route was the local organisation-recovery state; no backend, account or real tenant was available. |
| Accessibility spot checks | Visible label and described-by relationship present; keyboard focus ring visible; computed enabled-button foreground/background contrast was 13.58:1. This is a focused check, not a portal-wide WCAG audit. |
| Performance | No valid before/after LCP comparison is available. The active Chrome DevTools MCP process still starts headed and cannot connect without an X server; Playwright's LCP entries were inconsistent in headless mode. No LCP improvement is claimed. |
| Database, API and policy | No database, API contract, permission, curriculum, assessment, or learner record changed. |

The first visual baseline was taken from the development server; the final screenshots use the production standalone server. They show the layout change but are not a controlled performance comparison.

## Completed slice: mobile organization navigation contrast

The shared mobile tab bar keeps its destinations and selected-state behaviour while improving text contrast. Inactive labels use `text-neutral-600`; tenant accent colours are preserved when readable and darkened only enough to meet 4.5:1 against the conservative `#d9d9d9` surface produced by the 85% white bar over black. Invalid or missing values use the existing teal accent. The active icon and label still expose the selected state through fill, weight, and `aria-current`.

The pre-change contrast measured 1.79:1 for `#a3a3a3` inactive labels against `#d9d9d9`, and 1.05:1 for the pale `#f9df32` tenant accent. A local browser screenshot could not provide a valid baseline: the first route was a 404 and the single-tenant home rendered an offline state with the synthetic API fixture. No visual screenshot is claimed for this slice; the focused tests verify the computed contrast and component wiring. No API, database, access, learning, or curriculum behaviour changed.

Verification for this slice: focused tests **3 passed**; full web suite **899 passed, 0 failed**; ESLint passed on the changed component, utility and test; the Next.js production build passed TypeScript and generated all 41 static pages; configured JavaScript route budgets passed. The build reported 1,055.12 KiB gzip for the organisation home route and 590.89 KiB for login; these are current bundle sizes, not a measured before/after comparison.

## Completed slice: learner trail states

The learner progress route now distinguishes sign-in, loading, request failure, an empty trail and populated progress. The empty state links to the course catalogue, failed first loads can be retried, and a failed background refresh keeps the last loaded progress visible with a retry action. The query remains token-gated and the route remains inside the existing course feature gate. English and Arabic copy is supplied; progress remains separate from course completion and mastery evidence.

Local verification: focused trail-state tests **5 passed**; full web suite **904 passed, 0 failed**; E2E TypeScript check passed; the Next.js production build passed TypeScript and generated all 41 static pages; configured JavaScript route budgets passed. Full frontend lint passed with **0 errors and 976 warnings**, matching the recorded baseline; the trail file's `console.error` warning predates this change. The organisation home route is 1,055.23 KiB gzip at this revision, with no comparable pre-change bundle measurement. The new Playwright recovery journey is included in CI and awaits its isolated browser run. A valid local trail screenshot was unavailable because the development fixture has no working authenticated API; no screenshot or performance improvement is claimed.

The isolated CI browser acceptance passed on 6 December 2026: an authenticated synthetic learner recovered from a stubbed 503, saw the successful empty state, and opened the course catalogue. No API, database, authentication, or permission behaviour changed.

## Completed slice: course catalogue recovery

The home course catalogue and `/courses` now distinguish a failed first request from a successful empty result. Learners and signed-out visitors can retry; if a background refresh fails, the last loaded catalogue remains visible with a retry notice. Existing public-course filtering, sign-in prompts, course creation controls, search, user-group filtering, and pagination remain in place. No API, database, or authorisation behaviour changed.

Local verification: focused catalogue state and accessibility tests **5 passed**; full web suite **906 passed, 0 failed**; E2E TypeScript check passed; targeted ESLint reported **0 errors** and 3 hook warnings in existing catalogue effects. The Next.js production build passed TypeScript and generated all 41 static pages. JavaScript route budgets passed: organisation home is 1,056.36 KiB gzip and `/courses` is 1,132.61 KiB gzip; these are current sizes, not before-and-after performance claims. PR CI passed the authenticated browser recovery journey with a synthetic learner and isolated API fixture. A valid local authenticated API fixture was unavailable, so no local screenshot or runtime improvement is claimed.

## Completed slice: course outline completion accuracy and accessibility

The mobile reader now calculates its completion indicator from activities still present in the current course outline, so stale completion records cannot inflate the visible percentage. Both progress bars expose a localised accessible name, percentage, and completed/total value in English and Arabic. Course order, completion persistence, learner authorisation, and mastery evidence are unchanged.

Local verification: focused navigation and progress accessibility tests **8 passed, 0 failed**; full web suite **910 passed, 0 failed**, 19,330 expectations; ESLint passed on changed source and tests; the Next.js production build passed TypeScript and generated all 41 static pages; configured JavaScript route budgets passed. The course activity page bundle was 1,098.27 KiB gzip at that revision; this is a current-size check, not a before-and-after performance claim. Browser acceptance passed in CI, and PR #57 was merged to `main` on 6 December 2026.

## Completed slice: lesson activity load recovery

The learner activity route now distinguishes an initial request failure, a successful response without a usable activity, and a failed background refresh. First-load failures offer Retry and Back to course; background failures retain the already loaded lesson and announce that state. HTTP error responses from the activity service now reject into React Query's error state instead of being treated as activity JSON. The AI chat provider tolerates missing activity data so the recovery view can render after a failed first request. Error details remain hidden from learners, and the existing authorisation and course access checks are unchanged. English and Arabic copy and keyboard-sized actions are included.

Local verification: focused recovery tests **9 passed, 0 failed**, 31 expectations; full web suite **919 passed, 0 failed**, 19,373 expectations; E2E TypeScript check passed; ESLint reported **0 errors** and 18 existing warnings in the activity page; the Next.js production build passed TypeScript and generated all 41 static pages; configured JavaScript route budgets passed. The course activity page bundle is 1,099.06 KiB gzip at this revision, a current-size check only. The isolated browser test injects a temporary 503, verifies the recovery UI, retries, and continues the existing lesson journey; browser CI passed on PR #58. A local authenticated API is unavailable, so this route journey was not exercised in a local browser.

### Screenshot evidence

| Width | Before | After |
|---:|---|---|
| 320 px | ![Before, 320 px](ui-evidence/2026-12-06/before-320.png) | ![After, 320 px](ui-evidence/2026-12-06/after-320.png) |
| 390 px | ![Before, 390 px](ui-evidence/2026-12-06/before-390.png) | ![After, 390 px](ui-evidence/2026-12-06/after-390.png) |
| 1440 px | ![Before, 1440 px](ui-evidence/2026-12-06/before-1440.png) | ![After, 1440 px](ui-evidence/2026-12-06/after-1440.png) |

Additional after screenshots are available at 768 and 1024 px in [the evidence directory](ui-evidence/2026-12-06/).

## Remaining UI/UX work

Continue in the requested dependency order, inspecting current routes and shared components before changing each area:

1. Shared application shell, navigation, responsive behaviour and common components.
2. Student dashboard, course discovery and learning paths.
3. Course, chapter, lesson and video navigation.
4. AI-assisted learning, practice, adaptive assessment and progress evidence.
5. Teacher authoring, curriculum review, assessment marking and intervention workspaces.
6. Guardian, administration and settings workflows.

Virtual-lab interfaces remain subject to the existing scientific validation and educator approval gates. Do not add fabricated dashboard data, publish curriculum drafts, or weaken authentication, tenant isolation, safeguarding, consent or assessment controls. Measure LCP, INP and CLS only with the correct standalone production server and a functioning local API; compare the same route, fixture, browser, viewport, cache and network conditions before and after changes.

## Rollback

The organisation-entry slice has no migration or runtime configuration change. Revert its implementation commit to restore the prior component, translations, tests, design note and screenshots. Keep the separately requested design-skill installations intact.


## Login accessibility acceptance (6 December 2026)

A source-matched browser audit reproduced two login issues: the email identifier lacked username autocomplete, and the alternate-method divider used low-contrast grey text. The login now exposes `autocomplete="username"` and uses the existing `text-muted-foreground` design token. The open-signup and invitation signup dividers use the same existing token. No layout, colour token, framework or broader design-system change was made.

The new `26-login-form-accessibility.spec.ts` checks the login identifier and calculates the divider contrast in the browser against the WCAG AA 4.5:1 normal-text threshold. The source-matched six-spec Chromium selection passed. A fresh Lighthouse snapshot of the login page scored accessibility 100 with 34 audits passed and zero failures. The web suite passed 919 tests; lint had zero errors and 976 existing warnings; the production build and existing JavaScript route budgets passed. These results do not establish site-wide responsive acceptance or a performance improvement.

The six existing recovery slices remain intact. The broader ST-16 acceptance is still partial: keyboard navigation, overflow and contrast at 320, 390, 768, 1024 and 1440 CSS pixels, and the remaining learner assessment/tutor, teacher review/marking and guardian journeys still need their route-specific acceptance runs. See [Local Verification](LOCAL-VERIFICATION.md#missing-checkpoint-records).
