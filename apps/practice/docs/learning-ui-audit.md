# Studytomy UI redesign audit

> **Historical record.** This audit covers the December 2026 redesign, before the learning games were added. See the [README](../README.md) for the project as it is now.

Baseline: production commit `010aeded`, observed before source edits. The
baseline captures covered the library, Year 5 Maths subject, curriculum,
Unit U01, Angles Studio, Year 4 fractions, Practice Lab, diagnostic assessment
and progress at 390, 768 and 1440 CSS pixels. All 27 public route visits
returned 200, with no page-width overflow or automated axe violations in
these initial states. This is not a WCAG conformance claim.

| Priority | Finding                                                               | Evidence                                                                                                                 |
| -------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| High     | Assessment exposed the ungraded Explore model switch.                 | Diagnostic mobile capture and the shared QuestionView.                                                                   |
| High     | Chrome used beige and maize rather than the approved logo palette.    | Root header, legacy Tailwind mappings and scoped learning CSS.                                                           |
| High     | Several essential controls were smaller than 48 px.                   | Practice mode toggles used 40 px; several compact links and assessment actions were shorter.                             |
| Medium   | Navigation called the whole site “Grade 5 Maths”.                     | Header across Maths, Science and the library; root metadata.                                                             |
| Medium   | Interactive work, reading and data management competed for attention. | Mobile Studio, Practice and progress captures; specialist narration and destructive local reset controls surfaced early. |
| Medium   | Empty curriculum search lacked an actionable reset.                   | ExploreLibrary filter and result list.                                                                                   |

The original logo asset is preserved. Mathematical diagrams, curriculum data,
grading, and device-local storage are out of scope except for presentation and
removing the ungraded switch during assessment.

## Changes and ownership

| Area                                   | Files                                                                                                      | Result                                                                                                                                                                                                                                        |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App shell and theme                    | `src/routes/__root.tsx`, `src/styles/globals.css`, `components/learning/system.css`                        | Official logo on a navy header, cool neutral surfaces, warm active states, visible keyboard focus and reduced-motion defaults.                                                                                                                |
| Library and curriculum                 | `components/learning/navigation.{tsx,css}`, `components/ExploreLibrary.tsx`, `components/UnitOverview.tsx` | Clear year/subject context, real resume and unit mastery, larger controls, search reset and retained deep links.                                                                                                                              |
| Studio and lesson content presentation | `components/LessonStudio.tsx`, `components/learning/viewer.css`, `components/learning/practise.css`        | Secondary narration/export controls, readable measure, responsive media and current narration highlighting. Existing lesson assets and playback rules are unchanged.                                                                          |
| Practice and assessments               | `components/PracticeLab.tsx`, `components/practice/QuestionView.tsx`, `components/AssessmentPlayer.tsx`    | Model and answer panel side by side on wide screens; question, model, then answer on narrow ones. Answer and Explore remain separate. Assessments never show Explore. A question-ID boundary prevents stale diagrams during question changes. |
| Progress                               | `components/ProgressDashboard.tsx`                                                                         | Overall and strand/unit mastery, with separate expandable objectives and data-management controls. Device-local storage and the distinction from lesson completion are explicit.                                                              |
| Regression tests                       | `tests/design`, `tests/e2e`, `tests/fixtures/design-system/preview.css`, `lib/curriculum/registry.test.ts` | Expanded viewport, navigation, search, assessment and playback assertions. Fixed a test fixture that relied on the generator registry being empty; the validator itself is unchanged.                                                         |

The application’s warm accents are derived from the original logo; the
remapping is limited to application surfaces and controls. Educational diagram
colours and existing narration assets are preserved. No production dependency,
curriculum ID, content version, solver, storage key, hostname, or deployment
setting was changed.

## Verification

- Curriculum validation: 48 legacy lessons and 21 assessment definitions;
  four iPrimary lessons across the four published year/subject combinations.
- Unit tests: 120 passed. Typecheck, lint, formatting and the Cloudflare-targeted
  Vite production build passed.
- Standard Playwright run: 33 passed; 17 opt-in fixtures are skipped by this
  runner. The objective-level browser run exercised all 147 models, including
  the grading lock during Explore and restoration of the original model.
  `bun run practice:coverage` generated the 147-row evidence matrix.
- Opt-in Playwright run: 35 passed, including all 17 opt-in media and
  catalogue scenarios. This run includes overlapping standard tests. It also
  verified contrast immediately after mode changes and when video becomes ready.
- Design-system Playwright: eight passed, including keyboard focus, reduced
  motion and a tablet touch interaction. Initial-state route checks on the built
  site: nine public routes at 320, 390, 768, 1024, 1440 and 1920 px. All 54
  loaded with HTTP 200, no horizontal page overflow, no emitted page errors
  and no axe violations under the requested A/AA tags.
- Additional text-reflow check: five representative routes at a 640 px viewport
  with the root font doubled to 32 px, without horizontal page overflow.
  This is not a manual browser-zoom, screen reader or physical tablet check.

### Local performance

Lighthouse 13.7.0, Headless Chrome 158, default mobile simulated throttling,
one navigation per route against the local Cloudflare production-build preview.
These are lab results, not production field data or guarantees.

| Route                   | Performance | Accessibility |   LCP |    CLS |
| ----------------------- | ----------: | ------------: | ----: | -----: |
| Learning Library        |         100 |           100 | 1.1 s |  0.000 |
| Year 4 fractions lesson |         100 |           100 | 1.2 s |  0.019 |
| Practice Lab L01        |         100 |           100 | 1.4 s | <0.001 |

The comparison bundle contains the original and redesigned screenshots, route
checks, Lighthouse JSON, interaction coverage and the final patch. Measurements
cover Chromium, not Safari, VoiceOver, a physical iPad or a Chromebook.
