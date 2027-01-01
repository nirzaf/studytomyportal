# GRADE5_EDEXCEL_SPEC.md

**Specification version:** 1.0.0  
**Date:** 6 December 2026  
**Repository:** https://github.com/nirzaf/just-maths  
**Audited branch and commit:** main, 341077eadba9b645c88779d432d6617892d03150  
**Deliverable:** implementation specification; this document does not represent an implemented or deployed platform.

## Execution directive

Implement this document in the existing repository as the source of truth for the requested product. Before editing, compare checkout HEAD with the audited SHA and record intervening changes; preserve legitimate newer work while satisfying these contracts. Deliver all 8 product strands, 16 units, 48 lessons, 147 objective generators, 432 scenes, 16 unit assessments, diagnostic assessment, three term assessments and a year assessment. Preserve the existing Angles experience as L35. Implement the specified architecture, content, accessibility, persistence, audio and export behaviour. Complete the dependency-ordered tasks and their acceptance checks. Do not replace the framework or infer missing Pearson codes.

The completion claim is **complete requested learning-platform scope**. Exhaustive official Year 5 alignment remains **unverified** until an authorised Year 5 objective inventory is reconciled through CoverageProof. This metadata does not make any requested lesson optional. Default learner locale is en-GB; currency contexts use QAR; no account, cloud learner database, subscription checkout, teacher messaging or runtime question-generating model is required.

### Evidence and scope

| Source | Exact reference | Permitted use |
|---|---|---|
| R1 | [Audited repository snapshot](https://github.com/nirzaf/just-maths/tree/341077eadba9b645c88779d432d6617892d03150) | Architecture, file inventory and existing behaviours |
| P1 | [Pearson iPrimary Mathematics programme](https://qualifications.pearson.com/en/qualifications/edexcel-international-primary-curriculum/mathematics-2018.html) | Programme identity; full programme access is restricted to subscribed centres |
| P2 | [Pearson curriculum overview](https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Mathematics/2018/SpecificationandSampleAssessments/iPrimary-Mathematics-Curriculum_Overview.pdf) | Official grouping into Number, Geometry and Measure, Statistics; broad progression |
| P3 | [JMA11 achievement-test specification, Issue 2, November 2024](https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Mathematics/2018/SpecificationandSampleAssessments/iprimary-awd-maths.pdf) | Selected Years 4–6 reference rows; not an exhaustive Year 5 programme |
| P4 | [Pearson example scheme of work](https://qualifications.pearson.com/content/dam/pdf/International-Primary-Curriculum/Mathematics/2018/TeachingandLearningMaterials/iPrimary-Maths-Example-SoW.pdf) | Narrow Year 5 references explicitly printed within a Year 6 sample |
| T1 | [TanStack Start routing](https://tanstack.com/start/latest/docs/framework/react/guide/routing) | File routes and generated route tree; installed package types take precedence |
| T2 | [OpenAI gpt-audio-1.5](https://developers.openai.com/api/docs/models/gpt-audio-1.5) | Existing server audio model; retain the current Chat Completions integration |

P3 section numbers in the lesson registry locate rows, not invented objective codes. Printed pages 5–10 cover number, 15–18 geometry/measure and 19 statistics. The product's eight strands subdivide Pearson's three official strands. P2 places percentages and position/direction in Year 6; these remain requested product requirements. Roman numerals, wider decimal precision and other unverified extensions carry explicit status. Neither a shared-year row nor an existing source-code label proves a precise Year 5 requirement.

Use original explanations, questions and diagrams. Do not reproduce Pearson textbook pages or assessment items. Do not copy anomalous publisher examples into answer keys: every answer is recomputed by the mathematical contracts below. Record source anomalies without guessing a corrected objective code.

## 1. System architecture and refactoring blueprint

### 1.1 Audited baseline

The audited commit already contains 13 catalogue entries. Twelve entries contain five text slides and three fixed multiple-choice questions each; Angles contains the original nine-scene, 390-second interactive lesson. The generic player lacks the Angles narration, manipulatives, fullscreen and export paths. Neither path supplies the required persistent mastery or seeded assessment system. These findings come from R1, particularly lib/lesson-library.ts and the player components.

Preserve Bun and bun.lock; Vite; strict TypeScript; React; TanStack Router/Start; Cloudflare SSR; Tailwind; Motion; Lucide; local Fontsource assets. The root alias @/ resolves to the repository root. Keep components/, hooks/ and lib/ at that root. Existing resolved packages include React 19.2.1, TypeScript 5.9.3, TanStack Router 1.171.0, Start 1.170.1 and Vite 8.4.1. Do not perform a framework migration or broad dependency update.

Existing scripts are bun test, bun run typecheck, bun run lint, bun run format:check, bun run build, bun run cf-typegen and bun run deploy. Before substantive implementation edits, obey AGENTS.md by running bunx --no-install --package @tanstack/intent intent list and loading the relevant installed package skill with intent load. A missing local Intent installation must not trigger a remote replacement download.

The audit inspected all 51 tracked files. Eight existing pure-function tests passed under Node 24.22.3 against mechanically TypeScript-stripped copies. Bun, a TypeScript compiler, browser playback, live TTS, video capture and Cloudflare deployment were not run during this specification audit. Implementation acceptance below requires those applicable checks separately. Specification checks also confirmed the48/147/432 registry structure,87 prior-dependent tasks,147 primary fixture calculation/reference checks,4290 mixed-fraction cases,1536 constructed area masks and16218 timetable cases. The canonical TypeScript module passed Node syntax stripping; full TypeScript assignability was not checked. These validate this specification, not an implemented platform.

### 1.2 Exact before tree

The following inventory contains every tracked file at the audited commit; generated caches and untracked local files are excluded.

    .
    ├── .env.example
    ├── .eslintrc.json
    ├── .gitignore
    ├── .prettierignore
    ├── .prettierrc.json
    ├── AGENTS.md
    ├── README.md
    ├── bun.lock
    ├── cloudflare.config.ts
    ├── components/
    │   ├── ExploreLibrary.tsx
    │   ├── FullscreenVideoModal.tsx
    │   ├── LessonStudio.tsx
    │   ├── PracticeLab.tsx
    │   ├── TopicPracticeLab.tsx
    │   ├── VideoExportModal.tsx
    │   ├── VideoLessonPlayer.tsx
    │   ├── geometry/
    │   │   ├── DrawingToolsSVG.tsx
    │   │   ├── ProtractorSVG.tsx
    │   │   └── RealWorldIconsSVG.tsx
    │   └── scenes/
    │       ├── HyperFramesStage.tsx
    │       ├── Scene1WhatIsAngle.tsx
    │       ├── Scene2TypesOfAngles.tsx
    │       ├── Scene3ProtractorAnatomy.tsx
    │       ├── Scene4MeasuringAngles.tsx
    │       ├── Scene5DrawingAngles.tsx
    │       ├── Scene6ReflexAngles.tsx
    │       ├── Scene7CommonMistakes.tsx
    │       ├── Scene8KnowledgeCheck.tsx
    │       └── Scene9Summary.tsx
    ├── eslint.config.mjs
    ├── hooks/use-mobile.ts
    ├── lib/
    │   ├── angles-math.test.ts
    │   ├── angles-math.ts
    │   ├── audio-engine.ts
    │   ├── lesson-library.ts
    │   ├── lesson-timeline.ts
    │   └── utils.ts
    ├── metadata.json
    ├── package.json
    ├── postcss.config.mjs
    ├── skills-lock.json
    ├── src/
    │   ├── routeTree.gen.ts
    │   ├── router.tsx
    │   ├── routes/
    │   │   ├── __root.tsx
    │   │   ├── index.tsx
    │   │   ├── api/tts.ts
    │   │   └── lessons/$slug.tsx
    │   ├── server/tts.server.ts
    │   └── styles/globals.css
    ├── tsconfig.json
    └── vite.config.ts

### 1.3 Exact after tree

The after tree is generated from the before inventory plus the explicitly enumerated additions in this section. Every before file remains; compatibility components become adapters. The generated route tree remains tool-owned.

    .
    ├── components/
    │   ├── geometry/
    │   │   ├── DrawingToolsSVG.tsx
    │   │   ├── ProtractorSVG.tsx
    │   │   └── RealWorldIconsSVG.tsx
    │   ├── manipulatives/
    │   │   ├── ArrayModel.tsx
    │   │   ├── BaseTenBlocks.tsx
    │   │   ├── ChartCanvas.tsx
    │   │   ├── ClockFace.tsx
    │   │   ├── ColumnCalculation.tsx
    │   │   ├── CoordinateGrid.tsx
    │   │   ├── DataTable.tsx
    │   │   ├── FactorGrid.tsx
    │   │   ├── FractionBars.tsx
    │   │   ├── HundredGrid.tsx
    │   │   ├── MeasurementScale.tsx
    │   │   ├── MoneyModel.tsx
    │   │   ├── NumberLine.tsx
    │   │   ├── PlaceValueChart.tsx
    │   │   ├── PolygonModel.tsx
    │   │   ├── ProtractorModel.tsx
    │   │   ├── RectilinearShape.tsx
    │   │   ├── RomanTiles.tsx
    │   │   ├── SequenceStrip.tsx
    │   │   ├── SolidModel.tsx
    │   │   ├── TimetableView.tsx
    │   │   ├── manipulatives.test.tsx
    │   │   ├── registry.tsx
    │   │   └── types.ts
    │   ├── scenes/
    │   │   ├── ConceptScene.tsx
    │   │   ├── HyperFramesStage.tsx
    │   │   ├── Scene1WhatIsAngle.tsx
    │   │   ├── Scene2TypesOfAngles.tsx
    │   │   ├── Scene3ProtractorAnatomy.tsx
    │   │   ├── Scene4MeasuringAngles.tsx
    │   │   ├── Scene5DrawingAngles.tsx
    │   │   ├── Scene6ReflexAngles.tsx
    │   │   ├── Scene7CommonMistakes.tsx
    │   │   ├── Scene8KnowledgeCheck.tsx
    │   │   ├── Scene9Summary.tsx
    │   │   ├── StageSvg.tsx
    │   │   └── registry.tsx
    │   ├── AssessmentPlayer.tsx
    │   ├── ExploreLibrary.tsx
    │   ├── FullscreenVideoModal.tsx
    │   ├── LessonStudio.tsx
    │   ├── PracticeLab.tsx
    │   ├── ProgressDashboard.tsx
    │   ├── TopicPracticeLab.tsx
    │   ├── UnitOverview.tsx
    │   ├── VideoExportModal.tsx
    │   └── VideoLessonPlayer.tsx
    ├── docs/
    │   └── implementation-log.md
    ├── hooks/
    │   ├── use-lesson-player.ts
    │   ├── use-mobile.ts
    │   └── use-progress.ts
    ├── lib/
    │   ├── curriculum/
    │   │   ├── lessons/
    │   │   │   ├── u01.ts
    │   │   │   ├── u02.ts
    │   │   │   ├── u03.ts
    │   │   │   ├── u04.ts
    │   │   │   ├── u05.ts
    │   │   │   ├── u06.ts
    │   │   │   ├── u07.ts
    │   │   │   ├── u08.ts
    │   │   │   ├── u09.ts
    │   │   │   ├── u10.ts
    │   │   │   ├── u11.ts
    │   │   │   ├── u12.ts
    │   │   │   ├── u13.ts
    │   │   │   ├── u14.ts
    │   │   │   ├── u15.ts
    │   │   │   └── u16.ts
    │   │   ├── coverage.test.ts
    │   │   ├── index.generated.ts
    │   │   ├── legacy-angles.ts
    │   │   ├── manifest.ts
    │   │   ├── registry.test.ts
    │   │   ├── registry.ts
    │   │   ├── types.test.ts
    │   │   ├── types.ts
    │   │   └── validate.ts
    │   ├── math/
    │   │   ├── angles.test.ts
    │   │   ├── angles.ts
    │   │   ├── arithmetic.test.ts
    │   │   ├── arithmetic.ts
    │   │   ├── fractions.test.ts
    │   │   ├── fractions.ts
    │   │   ├── geometry.test.ts
    │   │   ├── geometry.ts
    │   │   ├── measurement.test.ts
    │   │   ├── measurement.ts
    │   │   ├── nets.test.ts
    │   │   ├── nets.ts
    │   │   ├── number.test.ts
    │   │   ├── number.ts
    │   │   ├── rational.test.ts
    │   │   ├── rational.ts
    │   │   ├── solve.test.ts
    │   │   ├── solve.ts
    │   │   ├── statistics.test.ts
    │   │   ├── statistics.ts
    │   │   └── validate.ts
    │   ├── player/
    │   │   ├── export.test.ts
    │   │   ├── export.ts
    │   │   ├── state.test.ts
    │   │   ├── state.ts
    │   │   ├── timeline.test.ts
    │   │   └── timeline.ts
    │   ├── practice/
    │   │   ├── generators/
    │   │   │   ├── u01.test.ts
    │   │   │   ├── u01.ts
    │   │   │   ├── u02.test.ts
    │   │   │   ├── u02.ts
    │   │   │   ├── u03.test.ts
    │   │   │   ├── u03.ts
    │   │   │   ├── u04.test.ts
    │   │   │   ├── u04.ts
    │   │   │   ├── u05.test.ts
    │   │   │   ├── u05.ts
    │   │   │   ├── u06.test.ts
    │   │   │   ├── u06.ts
    │   │   │   ├── u07.test.ts
    │   │   │   ├── u07.ts
    │   │   │   ├── u08.test.ts
    │   │   │   ├── u08.ts
    │   │   │   ├── u09.test.ts
    │   │   │   ├── u09.ts
    │   │   │   ├── u10.test.ts
    │   │   │   ├── u10.ts
    │   │   │   ├── u11.test.ts
    │   │   │   ├── u11.ts
    │   │   │   ├── u12.test.ts
    │   │   │   ├── u12.ts
    │   │   │   ├── u13.test.ts
    │   │   │   ├── u13.ts
    │   │   │   ├── u14.test.ts
    │   │   │   ├── u14.ts
    │   │   │   ├── u15.test.ts
    │   │   │   ├── u15.ts
    │   │   │   ├── u16.test.ts
    │   │   │   └── u16.ts
    │   │   ├── grade.test.ts
    │   │   ├── grade.ts
    │   │   ├── parse-response.test.ts
    │   │   ├── parse-response.ts
    │   │   ├── registry.ts
    │   │   ├── seed.test.ts
    │   │   ├── seed.ts
    │   │   ├── session.test.ts
    │   │   ├── session.ts
    │   │   ├── validate.test.ts
    │   │   └── validate.ts
    │   ├── progress/
    │   │   ├── mastery.test.ts
    │   │   ├── mastery.ts
    │   │   ├── migrate.test.ts
    │   │   ├── migrate.ts
    │   │   ├── store.test.ts
    │   │   └── store.ts
    │   ├── angles-math.test.ts
    │   ├── angles-math.ts
    │   ├── assessment.test.ts
    │   ├── assessment.ts
    │   ├── audio-engine.test.ts
    │   ├── audio-engine.ts
    │   ├── lesson-library.ts
    │   ├── lesson-timeline.ts
    │   ├── routes.test.ts
    │   ├── routes.ts
    │   └── utils.ts
    ├── scripts/
    │   ├── build-curriculum-index.ts
    │   ├── prewarm-tts.ts
    │   └── validate-curriculum.ts
    ├── src/
    │   ├── routes/
    │   │   ├── api/
    │   │   │   └── tts.ts
    │   │   ├── assessment/
    │   │   │   └── $unitId.tsx
    │   │   ├── lesson/
    │   │   │   └── $lessonId.tsx
    │   │   ├── lessons/
    │   │   │   └── $slug.tsx
    │   │   ├── practice/
    │   │   │   └── $lessonId.tsx
    │   │   ├── unit/
    │   │   │   └── $unitId.tsx
    │   │   ├── __root.tsx
    │   │   ├── index.tsx
    │   │   └── progress.tsx
    │   ├── server/
    │   │   ├── tts-core.test.ts
    │   │   ├── tts-core.ts
    │   │   └── tts.server.ts
    │   ├── styles/
    │   │   └── globals.css
    │   ├── routeTree.gen.ts
    │   └── router.tsx
    ├── tests/
    │   └── e2e/
    │       ├── accessibility.pw.ts
    │       ├── curriculum.pw.ts
    │       ├── export.pw.ts
    │       └── failures.pw.ts
    ├── .env.example
    ├── .eslintrc.json
    ├── .gitignore
    ├── .prettierignore
    ├── .prettierrc.json
    ├── AGENTS.md
    ├── GRADE5_EDEXCEL_SPEC.md
    ├── README.md
    ├── bun.lock
    ├── cloudflare.config.ts
    ├── eslint.config.mjs
    ├── metadata.json
    ├── package.json
    ├── playwright.config.ts
    ├── postcss.config.mjs
    ├── skills-lock.json
    ├── tsconfig.json
    └── vite.config.ts

### 1.4 Module boundaries

| Module | Required signature and ownership | Forbidden coupling |
|---|---|---|
| lib/curriculum/registry.ts | getLesson(id: LessonId): Promise<LessonDefinition>; getLessonSummary(id: string): LessonSummary \| null; explicit dynamic-import map for all 16 unit bundles | Dashboard must not eagerly import every scene or lesson script |
| components/LessonStudio.tsx | LessonStudio({lesson, initialBaseTimeMs, autoStart}: {lesson: LessonDefinition; initialBaseTimeMs: number; autoStart: boolean}) | No singleton Angles metadata, scenes or question imports |
| components/PracticeLab.tsx | PracticeLab({lesson, mode}: {lesson: LessonDefinition; mode: 'guided' \| 'independent' \| 'mastery'}) | No fixed five-target angle array or fixed three-MCQ topic bank |
| components/scenes/HyperFramesStage.tsx | HyperFramesStage({lesson, baseTimeMs, mode, idPrefix}: {lesson: LessonDefinition; baseTimeMs: number; mode: 'interactive' \| 'export'; idPrefix: string}) | No direct nine-way Angles switch |
| components/scenes/StageSvg.tsx | StageSvg receives the same render inputs; fixed viewBox 0 0 1280 720; pure scene rendering | No clock, network call, progress write or random value during render |
| components/scenes/registry.tsx | Dispatch SceneVisual.renderer to ConceptScene or legacy Angles adapter | Legacy renderers cannot be selected by assuming every interactive lesson is Angles |
| lib/lesson-timeline.ts | Compatibility exports derived exclusively from lib/curriculum/legacy-angles.ts | Generic modules cannot import this facade |
| lib/angles-math.ts | Re-export corrected lib/math/angles.ts functions under existing public names | No duplicated answer oracle |
| lib/lesson-library.ts | Derive legacy catalogue summaries and aliases from manifest | No second editable copy of teaching content |
| lib/audio-engine.ts | createAudioEngine(options): AudioEngine; interfaces specified below | No Angles cue imports; no browser globals at module initialization |
| components/FullscreenVideoModal.tsx | Receive lesson and the same player controller; render one synchronized stage | No second playback clock or independent answers |
| components/VideoExportModal.tsx | Receive lesson, ExportSpec defaults and cached-audio capability; invoke isolated exportLesson | No angle-specific filename or mutation of the live player's playhead |
| components/VideoLessonPlayer.tsx | Deprecated compatibility wrapper: resolve lesson prop and render LessonStudio | No timer or slide array |
| components/TopicPracticeLab.tsx | Deprecated compatibility wrapper: resolve lesson prop and render PracticeLab | No scoring implementation |

Use an import-boundary check in scripts/validate-curriculum.ts: only legacy scene files, lib/curriculum/legacy-angles.ts, compatibility facades and their tests may import legacy Angles constants. HyperFrames is the existing component name, not a dependency to install.

### 1.5 Route and search contract

| Route | Loader and rendered output |
|---|---|
| / | Manifest summaries, eight strand filters, text search, unit cards, progress and resume; render useful SSR content before local progress hydration |
| /unit/$unitId | Exact U01–U16 validation; UnitOverview with lesson order, prerequisite notices, unit assessment and objective progress |
| /lesson/$lessonId | Exact L01–L48 validation; lazy unit import; LessonStudio keyed by lesson ID and contentVersion |
| /practice/$lessonId | Same lesson loader; PracticeLab; validated mode defaults to independent |
| /assessment/$unitId | U01–U16, diagnostic, term-1, term-2, term-3 or year; resolve AssessmentSpec; assessment mode hides solutions until submission |
| /progress | Local progress summary; export/import JSON; confirmed local reset; no account claim |
| /lessons/$slug | Permanent redirect through the exact alias table below; preserve valid search state |
| /api/tts | Existing TanStack Start server route; registered-cue POST contract in section 6 |

Unknown IDs use TanStack notFound(), producing a real 404. Redirect with replace semantics; do not render an error card with HTTP 200. Preserve title, descriptive metadata and keyboard focus at the page heading on navigation.

Search keys: scene is a string or number coercible to an integer 1–9; invalid, fractional, infinite or repeated values default to scene 1. view is lesson or practice, default lesson; normalize the existing video alias to lesson and lab alias to practice. autostart accepts true, false, "true", "false", "1", "0", default false. mode accepts guided, independent or mastery. Discard unknown keys. Never auto-start audible media without a browser-permitted user gesture. Legacy home links containing scene, view or autostart redirect to L35; plain / stays the dashboard. A practice view on a legacy home URL redirects to /practice/L35; a practice view on /lessons/$slug redirects to that slug's mapped lesson.

| Existing slug | Canonical lesson |
|---|---|
| place-value | L01 |
| negative-numbers | L04 |
| addition-subtraction | L07 |
| fractions-decimals | L17 |
| multiplication-division | L11 |
| sequences-and-rules | L06 |
| measure-and-time | L27 |
| angles | L35 |
| shapes-and-symmetry | L37 |
| coordinates | L41 |
| data-and-graphs | L47 |
| percentages-and-proportion | L25 |
| perimeter-and-area | L31 |

Retain useful existing examples outside the requested bounds in extensionNotes: numbers above 1,000,000, four-quadrant coordinates and formal ratio/proportion. They do not contribute to required objective mastery or assessment selection.

### 1.6 Content, player and export flow

Load summaries → load one unit bundle → validate LessonDefinition → resolve scene/generator IDs → render the shared stage and controls. Questions originate from bounded generators; lib/math/solve.ts independently recomputes each expected answer. Progress stores immutable attempts and derives mastery. Captions and authored text work without audio services.

New lessons use base scene boundaries in milliseconds [0,20000,50000,90000,140000,190000,230000,265000,340000,360000]. L35 keeps [0,42000,94000,130000,188000,242000,272000,314000,368000,390000]. Base times are authored instructional positions, excluding learner pauses.

Prepared narration yields a resolved timeline at intrinsic 1× speed. Split at every scene, cue and gate boundary. Each cue lies wholly inside one scene, and no scene/gate boundary may lie inside a cue; gates occur between cues. Consequently each decoded cue belongs to exactly one narrated segment and its duration is counted once. For a segment with authored duration b and decoded narration duration a, resolved duration is max(a,b). Unnarrated segments retain b. Map times linearly within a segment. Apply speed once to elapsed wall time and to the audio source playbackRate. A segment's audio starts at its resolved beginning; any residual duration after speech is silent. A seek into that residual duration starts no audio.

Browser speech uses authored durations, then holds the current cue boundary until onend; onerror falls back to silent captions. Seeking cancels speech and restarts the containing cue at its base start. Prepared audio supports exact buffered offsets. AudioBufferSource.start offsets are elapsed unscaled buffer seconds, never divided by speed. Do not claim word-level synchronization.

Export uses the same scene renderer and an independent resolved timeline. Support an 18-second preview, selected scene and complete current lesson. Render standalone SVG with explicit styles into a 1280×720 canvas; encode supported WebM using MediaRecorder. The mathematical frame state is deterministic; browser real-time encoding is not promised to be bitwise deterministic. Browser speech cannot be captured as narration. Missing prepared audio requires the user to select silent captioned export in the export UI.


## 2. Canonical TypeScript schemas and contracts

### 2.1 Copy-pasteable type module

Copy the following complete module into lib/curriculum/types.ts. It requires no third-party type imports. DOM types are supplied by the existing TypeScript configuration. Runtime validators must enforce the semantic constraints following the module; TypeScript alone cannot validate imported JSON, generated mathematics or official alignment claims.

```ts
export type StrandId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8';
export type UnitId = 'U01' | 'U02' | 'U03' | 'U04' | 'U05' | 'U06' | 'U07' | 'U08' | 'U09' | 'U10' | 'U11' | 'U12' | 'U13' | 'U14' | 'U15' | 'U16';
export type LessonId = 'L01' | 'L02' | 'L03' | 'L04' | 'L05' | 'L06' | 'L07' | 'L08' | 'L09' | 'L10' | 'L11' | 'L12' | 'L13' | 'L14' | 'L15' | 'L16' | 'L17' | 'L18' | 'L19' | 'L20' | 'L21' | 'L22' | 'L23' | 'L24' | 'L25' | 'L26' | 'L27' | 'L28' | 'L29' | 'L30' | 'L31' | 'L32' | 'L33' | 'L34' | 'L35' | 'L36' | 'L37' | 'L38' | 'L39' | 'L40' | 'L41' | 'L42' | 'L43' | 'L44' | 'L45' | 'L46' | 'L47' | 'L48';
export type ObjectiveId = `${LessonId}-${'A' | 'B' | 'C' | 'D' | 'E' | 'F'}`;
export type GeneratorId = `${ObjectiveId}.v1`;
export type OfficialStrand = 'Number' | 'Geometry and Measure' | 'Statistics';
export type MappingStatus = 'verified-year5' | 'public-topic-reference' | 'requested-extension' | 'unverified';
export type SourceId = 'P1' | 'P2' | 'P3' | 'P4' | 'REQUEST' | 'AUTHORISED_YEAR5';
export interface SourceRecord { id: SourceId; title: string; url: string | null; sha256: string | null; edition: string; accessedOn: string; rights: 'public-reference' | 'authorised-local' | 'user-scope'; }
export interface CurriculumReference { sourceId: SourceId; locator: string; officialCodes: readonly string[]; status: MappingStatus; note: string; }
export interface Rational { n: number; d: number; }
export interface Point { x: number; y: number; }
export interface NetFace { id: string; vertices: readonly Point[]; }
export interface NetHinge { aFaceId: string; aEdge: number; bFaceId: string; bEdge: number; }
export interface NetTemplate { id: string; shape: 'cube' | 'cuboid' | 'tetrahedron' | 'triangular-prism' | 'square-pyramid'; faces: readonly NetFace[]; hinges: readonly NetHinge[]; }
export type UnitCode = 'none' | 'mm' | 'cm' | 'm' | 'km' | 'g' | 'kg' | 'ml' | 'l' | 's' | 'min' | 'h' | 'day' | 'cm2' | 'm2' | 'cm3' | 'in' | 'ft' | 'mi' | 'lb' | 'uk-pint' | 'QAR' | 'degree' | 'degC' | 'percent';
export type Operation = 'add' | 'subtract' | 'multiply' | 'divide';
export type Relation = '<' | '=' | '>';
export type Difficulty = 'foundation' | 'standard' | 'challenge';
export type LearningMode = 'guided' | 'independent' | 'mastery' | 'assessment';
export type SolidName = 'cube' | 'cuboid' | 'tetrahedron' | 'triangular-prism' | 'square-pyramid' | 'cylinder' | 'cone' | 'sphere';
export type ScalarAnswer = { kind: 'rational'; value: Rational; unit: UnitCode } | { kind: 'text'; value: string } | { kind: 'relation'; value: Relation } | { kind: 'boolean'; value: boolean } | { kind: 'angle'; degrees: number };
export type AnswerValue = ScalarAnswer | { kind: 'list'; values: readonly Rational[]; ordered: boolean } | { kind: 'pairs'; values: readonly (readonly [Rational, Rational])[] } | { kind: 'tuple'; values: readonly ScalarAnswer[] } | { kind: 'points'; values: readonly Point[]; ordered: boolean } | { kind: 'choice'; ids: readonly string[] } | { kind: 'table'; cells: readonly (readonly Rational[])[] };
export interface TableData { rowLabels: readonly string[]; columnLabels: readonly string[]; cells: readonly (readonly (Rational | null)[])[]; rowTotals: readonly (Rational | null)[]; columnTotals: readonly (Rational | null)[]; }
export interface TimetableData { stops: readonly string[]; services: readonly { id: string; minutes: readonly (number | null)[] }[]; }
export interface ChartSeries { id: string; label: string; points: readonly Point[]; }
export interface ProblemArguments {
  numberWords: { value: number; direction: 'words' | 'digits' };
  placeValue: { value: Rational; exponent: number; query: 'digit' | 'contribution' | 'partition' };
  compare: { a: Rational; b: Rational };
  order: { values: readonly Rational[]; direction: 'ascending' | 'descending' };
  digitInequality: { prefix: number; boundDigit: number; relation: '>' | '<'; query: 'smallest' | 'largest' };
  round: { value: Rational; step: Rational };
  roundBounds: { rounded: number; step: number };
  shift: { start: number; delta: number };
  romanEncode: { value: number };
  romanDecode: { text: string };
  romanValid: { text: string };
  sequence: { start: number; step: number; count: number; query: 'step' | 'term' | 'terms'; index: number };
  arithmetic: { op: Operation; a: Rational; b: Rational };
  inverse: { op: Operation; a: Rational; b: Rational; result: Rational; missing: 'a' | 'b' };
  subtractionCheck: { minuend: number; subtrahend: number; difference: number };
  groupComparison: { first: readonly Rational[]; second: readonly Rational[] };
  estimate: { op: Operation; a: Rational; b: Rational; roundStep: Rational };
  factors: { value: number; query: 'list' | 'pairs' };
  multiples: { value: number; startIndex: number; count: number };
  commonFactors: { a: number; b: number };
  commonMultiple: { a: number; b: number; ceiling: number };
  prime: { value: number };
  power: { base: number; exponent: 2 | 3 };
  division: { dividend: number; divisor: number; interpretation: 'quotient' | 'remainder' | 'pair' | 'round-up' | 'round-down' | 'exact' };
  precedence: { operands: readonly Rational[]; operators: readonly Operation[] };
  equivalentFraction: { value: Rational; multiplier: number; query: 'scale' | 'simplify' | 'missing-numerator' | 'missing-denominator' };
  mixedNumber: { value: Rational; query: 'mixed' | 'improper' };
  fractionQuantity: { fraction: Rational; total: Rational };
  decimal: { value: Rational; places: 0 | 1 | 2 | 3; query: 'format' | 'scaled-integer' };
  percentEquivalent: { value: Rational; from: 'fraction' | 'decimal' | 'percent'; to: 'fraction' | 'decimal' | 'percent' | 'fraction-and-decimal' };
  percentQuantity: { percent: Rational; whole: Rational; query: 'part' | 'remainder' | 'increase' | 'decrease' };
  convert: { value: Rational; from: UnitCode; to: UnitCode; suppliedFactor: Rational | null; approximate: boolean };
  money: { pricesMinor: readonly number[]; quantities: readonly number[]; tenderMinor: number; query: 'total' | 'change' };
  time: { startMinutes: number; endMinutes: number; durationMinutes: number; query: 'elapsed' | 'end' | 'start' | 'clock-read' | '12-hour' | '24-hour' };
  perimeter: { vertices: readonly Point[]; unit: 'cm' | 'm' };
  area: { vertices: readonly Point[]; unit: 'cm2' | 'm2' };
  estimatedArea: { wholeCells: number; halfCells: number; cellArea: Rational; unit: 'cm2' | 'm2' };
  volume: { width: number; depth: number; height: number; unitCubeCm: number; query: 'count' | 'volume' | 'estimate-count' };
  angle: { query: 'classify' | 'measure' | 'draw' | 'reflex' | 'right-missing' | 'straight-missing' | 'point-missing' | 'scale' | 'vertex'; baseDeg: number; sweepDeg: number; knownAngles: readonly number[]; vertexLabel: string };
  lineRelation: { a: Point; b: Point };
  polygon: { vertices: readonly Point[]; query: 'name' | 'triangle-by-sides' | 'triangle-by-angles' | 'quadrilateral-type' | 'regular' | 'parallel-pairs' | 'perpendicular-pairs' | 'symmetry-lines' };
  solid: { name: SolidName; query: 'name' | 'faces' | 'edges' | 'vertices' | 'flat-surfaces' | 'curved-surfaces' };
  net: { shape: 'cube' | 'cuboid' | 'tetrahedron' | 'triangular-prism' | 'square-pyramid'; templateId: string; cells: readonly Point[]; query: 'valid' | 'solid' | 'faces' | 'opposite-face'; targetFaceId: string };
  coordinates: { points: readonly Point[]; query: 'read' | 'plot' | 'missing-rectangle' | 'rectangle' | 'side-length' | 'axis-category' | 'translate' | 'reflect' | 'reflect-distance'; vector: Point; mirror: { axis: 'x' | 'y'; at: number }; };
  table: { data: TableData; row: number; column: number; query: 'cell' | 'row-total' | 'column-total' | 'grand-total' | 'missing' | 'difference'; otherRow: number; otherColumn: number };
  timetable: { data: TimetableData; serviceId: string; fromStop: number; toStop: number; query: 'departure' | 'arrival' | 'elapsed' | 'earliest-service' | 'latest-before-arrival'; earliestDeparture: number; latestArrival: number };
  chart: { series: readonly ChartSeries[]; query: 'read' | 'change' | 'maximum-x' | 'sum' | 'plot' | 'difference'; seriesId: string; otherSeriesId: string; x: number; otherX: number; symbolValue: Rational };
}
export type SolverId = keyof ProblemArguments;
export type MathProblem = { [K in SolverId]: { solver: K; args: ProblemArguments[K] } }[SolverId];
export interface SolutionStep { text: string; equation: string | null; }
export interface GradingSpec { form: 'equivalent' | 'simplest-fraction' | 'improper-fraction' | 'mixed-number' | 'decimal' | 'integer' | 'construction' | 'canonical-text'; decimalPlaces: 0 | 1 | 2 | 3 | null; requiredNumerator: number | null; requiredDenominator: number | null; requiredUnit: UnitCode | null; absoluteTolerance: Rational; parts: readonly GradingSpec[]; marks: 1; }
export interface ParsedResponse { value: AnswerValue | null; raw: string; error: string | null; parts: readonly ParsedResponse[]; surface: { numerator: number | null; denominator: number | null; mixedWhole: number | null; decimalPlaces: number | null; explicitUnit: UnitCode | null }; }
export interface ChoiceOption { id: string; label: string; mathematicalValue: AnswerValue; }
export interface QuestionItem {
  id: string; generatorId: GeneratorId; generatorVersion: 1; contentVersion: string; lessonId: LessonId; objectiveId: ObjectiveId;
  seed: number; index: number; mode: LearningMode; difficulty: Difficulty; demand: 'fluency' | 'application' | 'reasoning';
  prompt: string; model: MathProblem; stimulus: InteractiveManipulativeSpec | null;
  answerKind: AnswerValue['kind']; choices: readonly ChoiceOption[]; expected: AnswerValue; grading: GradingSpec;
  hints: readonly [string, string]; solution: readonly SolutionStep[]; misconceptionIds: readonly string[];
  fingerprint: string; bankKey: string | null;
}
export interface GeneratorContext { seed: number; index: number; contentVersion: string; mode: LearningMode; difficulty: Difficulty; demand: 'fluency' | 'application' | 'reasoning'; }
export interface ValidationIssue { path: string; code: string; message: string; }
export interface PracticeGenerator {
  id: GeneratorId; version: 1; objectiveId: ObjectiveId;
  generate(context: GeneratorContext): QuestionItem;
  validate(item: QuestionItem): readonly ValidationIssue[];
  fixtures: readonly { model: MathProblem; expected: AnswerValue }[];
}
export interface ManipulativeBase { id: string; label: string; instructions: string; mode: 'explore' | 'guided' | 'assessment'; showAnswer: boolean; }
export type ManipulativeData =
  | { kind: 'place-value'; value: Rational; columns: readonly number[]; highlightedExponent: number | null }
  | { kind: 'number-line'; min: Rational; max: Rational; step: Rational; points: readonly { id: string; value: Rational; label: string }[] }
  | { kind: 'base-ten'; value: number; largestPower: number; regroupedPowers: readonly number[] }
  | { kind: 'column'; op: Operation; operands: readonly Rational[]; visibleStep: number }
  | { kind: 'arrays'; rows: number; columns: number; rowPartitions: readonly number[]; columnPartitions: readonly number[]; remainder: number }
  | { kind: 'factor-grid'; max: number; selected: readonly number[]; modeOfGrid: 'factors' | 'multiples' | 'prime' | 'square' | 'cube' }
  | { kind: 'fraction-bars'; bars: readonly { id: string; value: Rational; partitions: number }[]; wholeWidth: number }
  | { kind: 'hundred-grid'; rows: 10; columns: 10; shaded: readonly number[] }
  | { kind: 'measurement'; instrument: 'ruler' | 'scale' | 'vessel' | 'thermometer'; min: Rational; max: Rational; step: Rational; start: Rational; value: Rational; unit: UnitCode }
  | { kind: 'money'; currency: 'QAR'; pricesMinor: readonly number[]; quantities: readonly number[]; tenderMinor: number }
  | { kind: 'clock'; totalMinutes: number; showDigital: boolean; format: '12-hour' | '24-hour' }
  | { kind: 'timetable'; data: TimetableData; highlightedServiceId: string | null }
  | { kind: 'rectilinear'; vertices: readonly Point[]; unit: 'cm' | 'm'; gridVisible: boolean; fullCells: readonly Point[]; halfCells: readonly Point[] }
  | { kind: 'solid'; name: SolidName; view: 'solid' | 'net' | 'unit-cubes'; dimensions: { width: number; depth: number; height: number }; netTemplateId: string | null; netCells: readonly Point[] }
  | { kind: 'polygon'; vertices: readonly Point[]; labels: readonly string[]; showSideLengths: boolean; showAngleMarks: boolean }
  | { kind: 'protractor'; purpose: 'explore' | 'measure' | 'draw'; vertex: Point; baseDeg: number; sweepDeg: number; radius: number; showInstrument: boolean; showNumericAngle: boolean }
  | { kind: 'coordinates'; xMin: number; xMax: number; yMin: number; yMax: number; gridVisible: boolean; points: readonly { id: string; point: Point }[]; mirror: { axis: 'x' | 'y'; at: number } | null }
  | { kind: 'chart'; chartType: 'bar' | 'line' | 'pictogram'; series: readonly ChartSeries[]; xLabel: string; yLabel: string; xDomain: readonly [number, number]; yDomain: readonly [number, number]; xStep: number; yStep: number; symbolValue: Rational }
  | { kind: 'table'; data: TableData; editableCells: readonly Point[] }
  | { kind: 'sequence'; terms: readonly (number | null)[]; showJumps: boolean }
  | { kind: 'roman'; text: string; selectedTokenIndex: number | null };
export type InteractiveManipulativeSpec = ManipulativeBase & ManipulativeData;
export type SceneRole = 'hook' | 'prerequisite' | 'model' | 'worked-a' | 'worked-b' | 'explore' | 'misconception' | 'check' | 'summary';
export type LessonBlock = { kind: 'paragraph'; text: string } | { kind: 'equation'; text: string } | { kind: 'list'; items: readonly string[] } | { kind: 'table'; data: TableData };
export type Nine<T> = readonly [T, T, T, T, T, T, T, T, T];
export interface VisualKeyframe { atMs: number; spec: InteractiveManipulativeSpec; emphasisIds: readonly string[]; }
export type SceneVisual = { renderer: 'manipulative'; frames: readonly VisualKeyframe[] } | { renderer: 'legacy-angles'; sceneNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 };
export interface SceneSpec { id: string; number: number; role: SceneRole; title: string; startMs: number; endMs: number; objectiveIds: readonly ObjectiveId[]; blocks: readonly LessonBlock[]; visual: SceneVisual; cueIds: readonly string[]; gateIds: readonly string[]; }
export type SfxName = 'chime' | 'pencil' | 'ruler' | 'protractor' | 'error' | 'tick' | 'complete';
export interface TimelineCue { id: string; lessonId: LessonId; sceneId: string; startMs: number; endMs: number; text: string; style: 'warm' | 'precise' | 'reflective'; sfx: SfxName | null; spokenTextHash: string; }
export interface PauseGate { id: string; atMs: number; kind: 'explore' | 'knowledge-check'; questions: readonly { objectiveId: ObjectiveId; generatorId: GeneratorId; seed: number; index: number }[]; allowReveal: boolean; }
export type MasteryRule = { kind: 'rolling'; windowSize: 5; requiredCorrect: 4; minimumSessions: 2; requiresAppliedSuccess: true } | { kind: 'finite-bank'; requiredBankKeys: readonly string[]; minimumSessions: 2; requiresAppliedSuccess: true };
export interface LearningObjective { id: ObjectiveId; text: string; references: readonly CurriculumReference[]; prerequisiteIds: readonly ObjectiveId[]; generatorId: GeneratorId; masteryRule: MasteryRule; misconceptionIds: readonly string[]; releaseRequired: true; }
export interface LessonSummary { id: LessonId; unitId: UnitId; title: string; shortDescription: string; prerequisiteLessonIds: readonly LessonId[]; instructionalMs: number; practiceMinutes: number; objectiveIds: readonly ObjectiveId[]; references: readonly CurriculumReference[]; }
export interface LessonDefinition extends LessonSummary {
  contentVersion: string; objectives: readonly LearningObjective[]; vocabulary: readonly { term: string; definition: string }[];
  scenes: Nine<SceneSpec>; cues: readonly TimelineCue[]; gates: readonly PauseGate[];
  workedExamples: readonly { id: string; objectiveId: ObjectiveId; question: QuestionItem }[];
  practiceGeneratorIds: readonly GeneratorId[]; manipulatives: readonly InteractiveManipulativeSpec[];
  misconceptions: readonly { id: string; objectiveId: ObjectiveId; wrongReasoning: string; correction: string }[];
  transcript: readonly LessonBlock[]; extensionNotes: readonly LessonBlock[];
}
export interface Strand { id: StrandId; title: string; officialStrand: OfficialStrand; unitIds: readonly UnitId[]; }
export interface Unit { id: UnitId; strandId: StrandId; title: string; lessonIds: readonly LessonId[]; prerequisiteUnitIds: readonly UnitId[]; assessmentId: string; }
export interface CoverageProof { sourceId: 'AUTHORISED_YEAR5'; edition: string; inventoryCodes: readonly string[]; mappings: readonly { officialCode: string; objectiveIds: readonly ObjectiveId[]; locator: string }[]; reviewedOn: string; }
export interface CurriculumManifest {
  schemaVersion: 1; curriculumVersion: string; id: 'pearson-iprimary-grade5'; displayName: string; locale: 'en-GB'; grade: 5;
  officialCoverage: 'unverified' | 'verified'; coverageProof: CoverageProof | null; sources: readonly SourceRecord[];
  strands: readonly Strand[]; units: readonly Unit[]; lessons: readonly LessonSummary[];
  assessments: readonly AssessmentSpec[]; legacyAliases: Readonly<Record<string, LessonId>>;
}
export interface AssessmentSlot { objectiveId: ObjectiveId; generatorId: GeneratorId; demand: 'fluency' | 'application' | 'reasoning'; difficulty: Difficulty; marks: 1; }
export interface AssessmentSpec { id: string; routeKey: UnitId | 'diagnostic' | 'term-1' | 'term-2' | 'term-3' | 'year'; title: string; kind: 'unit' | 'diagnostic' | 'term' | 'year'; unitIds: readonly UnitId[]; slots: readonly AssessmentSlot[]; seedVersion: 1; shuffleSlots: false; timeLimitSeconds: null; hintsAllowed: false; revealPolicy: 'after-submit'; }
export type AttemptOutcome = 'correct' | 'incorrect' | 'invalid';
export interface AttemptRecord { id: string; sessionId: string; recordedAt: string; question: QuestionItem; response: AnswerValue | null; rawResponse: string; outcome: AttemptOutcome; earnedMarks: number; hintsUsed: number; solutionViewed: boolean; firstSubmission: boolean; }
export type MasteryStatus = 'not-started' | 'learning' | 'practising' | 'mastered' | 'review';
export interface ObjectiveProgress { objectiveId: ObjectiveId; status: MasteryStatus; evidenceAttemptIds: readonly string[]; correct: number; eligible: number; lastAttemptAt: string | null; }
export interface LessonProgress { lessonId: LessonId; contentVersion: string; lastBaseTimeMs: number; visitedSceneIds: readonly string[]; completedGateIds: readonly string[]; lastVisitedAt: string; }
export interface PracticeSession { id: string; lessonId: LessonId; seed: number; mode: Exclude<LearningMode, 'assessment'>; state: 'answering' | 'feedback' | 'completed'; questions: readonly QuestionItem[]; currentIndex: number; drafts: Readonly<Record<string, string>>; responses: Readonly<Record<string, AnswerValue>>; attemptIds: readonly string[]; submittedQuestionIds: readonly string[]; hintsUsed: Readonly<Record<string, number>>; revealedQuestionIds: readonly string[]; startedAt: string; completedAt: string | null; }
export interface AssessmentSession { id: string; assessmentId: string; seed: number; state: 'in-progress' | 'submitted'; questions: readonly QuestionItem[]; responses: Readonly<Record<string, AnswerValue>>; drafts: Readonly<Record<string, string>>; currentIndex: number; startedAt: string; submittedAt: string | null; earnedMarks: number | null; }
export type VoiceName = 'marin' | 'coral' | 'sage';
export interface LearnerPreferences { captions: boolean; reducedMotion: 'system' | 'on'; voiceEngine: 'openai' | 'browser' | 'off'; voice: VoiceName; speed: 0.85 | 0.95 | 1 | 1.15; music: 'off' | 'classroom-lofi' | 'acoustic-chimes' | 'calm-piano'; soundEffects: boolean; }
export interface StudentProgressState { schemaVersion: 2; curriculumVersion: string; revision: number; resetEpoch: string; deviceId: string; updatedAt: string; preferencesUpdatedAt: string; preferences: LearnerPreferences; lessons: Readonly<Partial<Record<LessonId, LessonProgress>>>; objectives: Readonly<Partial<Record<ObjectiveId, ObjectiveProgress>>>; attempts: readonly AttemptRecord[]; practiceSessions: readonly PracticeSession[]; assessments: readonly AssessmentSession[]; lastRoute: string; }
export interface TtsRequest { lessonId: LessonId; contentVersion: string; cueId: string; voice: VoiceName; }
export interface TtsSuccess { audioBase64: string; mimeType: 'audio/wav'; voiceName: VoiceName; model: 'gpt-audio-1.5'; contentHash: string; cached: boolean; }
export interface TtsFailure { error: { code: 'BAD_REQUEST' | 'NOT_FOUND' | 'VERSION_MISMATCH' | 'NOT_PREPARED' | 'RATE_LIMITED' | 'UPSTREAM_FAILURE'; message: string; retryAfterSeconds: number | null }; }
export interface TtsRuntimeBindings { OPENAI_API_KEY?: string; TTS_PREWARM_KEY?: string; TTS_AUDIO_CACHE: { get(key: string): Promise<string | null>; put(key: string, value: string, options: { expirationTtl: number }): Promise<void> }; }
export interface TtsServices { bindings: TtsRuntimeBindings; fetcher: typeof fetch; getLesson: (id: LessonId) => Promise<LessonDefinition>; now: () => number; }
export interface ResolvedSegment { baseStartMs: number; baseEndMs: number; playbackStartMs: number; playbackEndMs: number; cueId: string | null; source: 'prepared-audio' | 'browser-speech' | 'silent'; durationKind: 'decoded' | 'estimated' | 'none'; audioDurationMs: number; }
export interface ResolvedTimeline { lessonId: LessonId; contentVersion: string; timeBasis: 'unscaled-ms'; segments: readonly ResolvedSegment[]; playbackDurationMs: number; }
export interface GradeResult { outcome: AttemptOutcome; earnedMarks: number; maxMarks: number; normalized: AnswerValue | null; feedback: string; }
export type PlayerPhase = 'idle' | 'loading-audio' | 'playing' | 'paused' | 'awaiting-input' | 'ended' | 'disposed';
export interface PlayerState { phase: PlayerPhase; lessonId: LessonId; contentVersion: string; baseTimeMs: number; playbackTimeMs: number; speed: LearnerPreferences['speed']; requestedEngine: LearnerPreferences['voiceEngine']; effectiveEngine: LearnerPreferences['voiceEngine']; voice: VoiceName; timeline: ResolvedTimeline | null; activeGateId: string | null; completedGateIds: readonly string[]; requestGeneration: number; error: string | null; }
export type PlayerEvent = { type: 'LOAD_LESSON'; lessonId: LessonId; contentVersion: string; resumeBaseTimeMs: number; completedGateIds: readonly string[] } | { type: 'PLAY' } | { type: 'PAUSE' } | { type: 'TICK'; deltaMs: number } | { type: 'SEEK'; baseTimeMs: number } | { type: 'AUDIO_READY'; generation: number; timeline: ResolvedTimeline; effectiveEngine: LearnerPreferences['voiceEngine'] } | { type: 'AUDIO_FAILED'; generation: number; message: string } | { type: 'ANSWER_GATE'; gateId: string; completion: 'submitted' | 'revealed'; attemptIds: readonly string[] } | { type: 'SET_SPEED'; speed: LearnerPreferences['speed'] } | { type: 'SET_AUDIO'; engine: LearnerPreferences['voiceEngine']; voice: VoiceName } | { type: 'DISPOSE' };
export interface ExportSpec { lessonId: LessonId; contentVersion: string; baseStartMs: number; baseEndMs: number; fps: 15 | 24 | 30; width: 1280; height: 720; speed: LearnerPreferences['speed']; audio: 'cached-openai' | 'silent'; voice: VoiceName; music: LearnerPreferences['music']; soundEffects: boolean; captions: boolean; }
export interface ExportState { phase: 'idle' | 'preparing' | 'recording' | 'finalising' | 'complete' | 'cancelled' | 'failed'; completedFrames: number; totalFrames: number; error: string | null; }
export type ExportResult = { status: 'complete'; blob: Blob; filename: string; mimeType: string } | { status: 'cancelled' } | { status: 'failed'; code: 'UNSUPPORTED' | 'AUDIO_UNAVAILABLE' | 'RENDER_FAILED' | 'RECORD_FAILED'; message: string };
export interface PreparedAudio { buffers: ReadonlyMap<string, AudioBuffer>; effectiveEngine: LearnerPreferences['voiceEngine']; }
export interface AudioEngineOptions { lesson: LessonDefinition; preferences: LearnerPreferences; fetcher: typeof fetch; contextFactory: () => AudioContext; now: () => number; onCueEnded: (cueId: string) => void; onFailure: (message: string) => void; }
export interface AudioEngine { prepare(cues: readonly TimelineCue[], signal: AbortSignal): Promise<PreparedAudio>; playCue(cueId: string, bufferOffsetSeconds: number, rate: number): void; setRate(rate: number): void; stop(): void; clear(): void; dispose(): void; }

```

### 2.2 Identity, content and validation rules

| Contract | Exact rule |
|---|---|
| Initial versions | curriculumVersion = 2026.12.06.1; each lesson contentVersion = 1.0.0; generatorVersion = 1; progress schemaVersion = 2 |
| IDs | Lesson IDs L01–L48; ordinary atoms A/B/C; L35 atoms A/B/C/D/E/F only. Reject syntactically legal but unregistered IDs such as L01-F. Generator ID is objective ID plus .v1 |
| Generic scene IDs | L01-s1 through L48-s9, excluding L35; L35 retains scene-1 through scene-9 for compatibility |
| Generic cue IDs | Scene ID plus -c1, -c2 or subsequent positive integer; L35 retains existing cue IDs, scoped by lesson and content version |
| Prerequisites | Expand each prerequisite lesson listed in section 4 to all its objective IDs. These are advisory revision links, not locked access. Require an acyclic graph |
| Objective references | Copy exact listed source/code metadata to the relevant atom. Mixed core/extension lessons assign the narrower applicable status per atom. No undocumented Pearson code |
| Source records | Record P1–P4 URLs above, edition and accessedOn = 2026-12-06. Public URL records may have sha256 = null. AUTHORISED_YEAR5 is absent until an authorised document is actually available |
| Official claim | Initial officialCoverage = unverified; coverageProof = null. verified requires an edition-specific, nonempty inventory, one mapping per inventory code, registered objectives for every mapping and no unmapped inventory entry |
| Unit imports | Exact u01.ts–u16.ts map; no import built from unchecked user input |
| Authored text | Plain text and typed LessonBlock only; no arbitrary HTML, executable Markdown or string eval |
| Each atom | One generator, two worked examples, two graduated hints, one named misconception with correction, three prompt templates for demand, one independent check, one explicit masteryRule |
| Worked examples | First is generator index 0, the written fixture. Second uses seed 20261206 and index 1. Generate through the same solver pipeline |
| Scene roles | New scenes use hook, prerequisite, model, worked-a, worked-b, explore, misconception, check, summary in that order. L35 roles map to its existing content without rewriting its animations |
| Narration | Two or more cues per scene; each cue has a complete spoken thought, at most 450 characters and no answer before its gate. Derive transcript from blocks/cues; no silent text-only substitute for a lesson |
| Gates | Exploration at the end of scene 6; knowledge checks in scene 8. Gates pause advancement. Each check can be submitted or explicitly revealed; revealing permits continuation but never independent mastery |
| Scene timing | Contiguous integer base milliseconds; last scene ends exactly at instructionalMs; each cue/gate lies within its scene; no overlapping spoken cues |
| Scene keyframes | First frame at local time 0; increasing integer atMs; every referenced manipulative ID exists. Interpolate numeric positions only; discrete values switch at their frame boundary |
| Extension notes | Visible under labelled optional revision/enrichment; excluded from required objective counts and default assessment slots |

Each unit module exports its named lesson constants, for example L01, L02, L03, and an ordered lessons array. Each generator unit module exports createL01Generators(), createL02Generators(), createL03Generators() as applicable, plus an ordered generators array. The exact function pattern is createL01Generators(): readonly PracticeGenerator[]; substitute only the enumerated lesson ID. A generator factory must not import React.

The loader map is literal so both Bun and Vite can execute it. TASK-013 creates each unit module with a typed registration array; the content tasks populate those arrays, and the full release validator rejects an empty unit. Tests can inject a different map into createCurriculumRegistry(manifest, loaders); production uses this exact map.

```ts
import type { LessonDefinition, UnitId } from './types';

export const unitLoaders: Record<
  UnitId,
  () => Promise<{ lessons: readonly LessonDefinition[] }>
> = {
  U01: () => import('./lessons/u01'),
  U02: () => import('./lessons/u02'),
  U03: () => import('./lessons/u03'),
  U04: () => import('./lessons/u04'),
  U05: () => import('./lessons/u05'),
  U06: () => import('./lessons/u06'),
  U07: () => import('./lessons/u07'),
  U08: () => import('./lessons/u08'),
  U09: () => import('./lessons/u09'),
  U10: () => import('./lessons/u10'),
  U11: () => import('./lessons/u11'),
  U12: () => import('./lessons/u12'),
  U13: () => import('./lessons/u13'),
  U14: () => import('./lessons/u14'),
  U15: () => import('./lessons/u15'),
  U16: () => import('./lessons/u16'),
};
```

build-curriculum-index.ts imports content at build time, validates it and emits index.generated.ts containing LessonSummary and assessment metadata only. registry.ts uses this small index and explicit unit imports. validate-curriculum.ts reports every issue with file/lesson/objective paths and returns a nonzero exit code on failure. It rejects missing scenes, empty text, unresolved IDs, invalid prerequisites, absent generators, unmatched answer types and mathematically incorrect examples.

| Unit | Strand / official strand | Title | Ordered lessons | Prerequisite units | Unit assessment marks |
|---|---|---|---|---|---:|
| U01 | S1 / Number | Whole numbers | L01, L02, L03 | None | 9 |
| U02 | S1 / Number | Number patterns | L04, L05, L06 | U01 | 9 |
| U03 | S2 / Number | Mental strategies and addition | L07, L08 | U01, U02 | 6 |
| U04 | S2 / Number | Subtraction and problems | L09, L10 | U03 | 6 |
| U05 | S3 / Number | Number properties | L11, L12 | U04 | 6 |
| U06 | S3 / Number | Calculation methods | L13, L14, L15, L16 | U05 | 12 |
| U07 | S4 / Number | Fractions | L17, L18, L19, L20, L21, L22 | U05, U06 | 18 |
| U08 | S4 / Number | Decimals and percentages | L23, L24, L25, L26 | U06, U07 | 12 |
| U09 | S5 / Geometry and Measure | Units and money | L27, L28, L29, L30 | U06, U08 | 12 |
| U10 | S5 / Geometry and Measure | Space and time | L31, L32, L33, L34 | U09 | 12 |
| U11 | S6 / Geometry and Measure | Angles | L35, L36 | U01, U04, U10 | 9 |
| U12 | S6 / Geometry and Measure | Shapes and solids | L37, L38, L39, L40 | U11 | 12 |
| U13 | S7 / Geometry and Measure | Coordinates | L41, L42 | U01, U12 | 6 |
| U14 | S7 / Geometry and Measure | Transformations | L43, L44 | U13 | 6 |
| U15 | S8 / Statistics | Tables | L45, L46 | U04, U10, U13 | 6 |
| U16 | S8 / Statistics | Graphs | L47, L48 | U13, U15 | 6 |

### 2.3 Practice, grading and mastery state

Practice starts after a user action. createPracticeSession(lesson, seed, mode) builds 12 questions, round-robin over that lesson's objective IDs. Ordinary lessons receive four questions per atom; L35 receives two per atom. Indices begin at 1; index 0 is reserved for worked fixtures. For successive cycles choose demand fluency, application, reasoning, fluency. Guided mode exposes hints; independent/mastery modes expose hints only after the learner asks and then classify that evidence as assisted. The same bounded mathematics applies at every difficulty; foundation adds visible intermediate steps, standard hides intermediate steps, challenge requires the same solution with fewer displayed cues and uses its reasoning template. Difficulty labels must not enlarge syllabus bounds.

Practice transitions are answering → feedback after a valid submission, feedback → answering for the next item, and feedback → completed after item 12. Invalid parsing stays answering and does not score. Repeated submission of an already-scored question returns the saved result. A retry after feedback creates a new recorded attempt with firstSubmission = false. Persist drafts, typed construction responses, hint use and reveals so reload cannot erase assistance. Resume the exact immutable question snapshots.

Input controls are chosen by answerKind; expected is always the mathematical solver result. For a choice question, resolve the selected ID through ChoiceOption.mathematicalValue before comparison. Never compare a choice ID directly to a rational answer. Distractor IDs are stable within the question, values are unique, and exactly one option resolves to the correct mathematical value unless the prompt explicitly requests a set.

An eligible mastery attempt must be valid, correct or incorrect, firstSubmission, unassisted, from independent/mastery/assessment mode and from the current generator/content version. Retain the latest eligible attempt per fingerprint; a later independent attempt can replace an earlier mistake, while one fingerprint can occupy only one evidence slot. Guided or old-version exposure never permanently disqualifies a problem. Order records by recordedAt then id. Default masteryRule is rolling, windowSize5, requiredCorrect4, minimumSessions2, requiresAppliedSuccess=true. Select the latest five distinct fingerprints; require at least four correct and a correct application/reasoning item among them. Also require eligible history from at least two sessions, independent of which sessions supply the current five-item window.

L40-A uses finite-bank masteryRule with requiredBankKeys [cube-cross,cuboid-2x3x4,triangular-prism-345-l2], minimumSessions2 and requiresAppliedSuccess=true. Its QuestionItem.bankKey equals model.args.templateId; all other generators set bankKey=null. Select the latest eligible record for each required bank key and require all three correct, one correct application/reasoning record among them and eligible history from at least two sessions. This prevents an impossible five-item threshold while allowing later remediation. A finite-bank key must match its model; altered metadata cannot create extra evidence.

Insufficient evidence is practising; viewing only is learning; no evidence is not-started. A previously mastered objective becomes review when its current rule fails. Video playback, revealed solutions and repeated copies of one problem cannot award mastery. Store the current decision evidence IDs plus the IDs establishing the two-session requirement.

ObjectiveProgress is derived from attempts, never directly incremented by UI components. Unit mastery requires all registered unit objectives mastered. Platform mastery requires all 147; report fractions such as 21/147 beside percentages. A unit assessment is complete after submission regardless of score; completion and mastery are distinct labels.

### 2.4 Persistence and migration

Use local browser storage, hydrated after SSR. The active epoch pointer is just-maths:g5:epoch. The snapshot key is just-maths:g5:v2:<epoch>. Immutable attempt keys are just-maths:g5:attempt:<epoch>:<attemptId>. Generate device/session/attempt/epoch IDs with crypto.randomUUID(); question selection is seeded independently and does not use these IDs as mathematical truth.

Write the immutable attempt journal entry first, then merge it into a validated snapshot and derive progress. On storage events, reread the epoch; merge attempts by ID, reject differing payloads with the same ID, merge lesson visits by lastVisitedAt, and merge preferences by preferencesUpdatedAt with deviceId as a lexical tie-breaker; if both tie, use canonical preference JSON lexical order. Mutable practice/assessment sessions have one active editing tab: use navigator.locks for session ID ownership; if unavailable, a localStorage lease with owner ID, 5-second heartbeat and 15-second expiry makes other tabs read-only for that session. Record submission idempotently by session ID and question ID.

A reset is an explicit in-product confirmation. Write a new epoch pointer first and start an empty state; stale tabs seeing a changed pointer discard pending old-epoch writes. Historical keys can then be deleted. Do not resurrect an older epoch through a storage event.

Budget the application namespace to 4 MiB UTF-8 JSON. At 3 MiB, offer export and stop creating additional persistent sessions until space is released; existing sessions may continue in a clearly labelled unsaved mode. Never silently remove evidence to maintain a mastery badge. Catch SecurityError and QuotaExceededError; continue teaching with memory state, display the unsaved status, and offer a JSON download. Keep the most recent validated snapshot in memory if a write fails.

The audited application has no existing progress schema to migrate. A missing key creates an empty v2 state. Invalid JSON, unknown schema versions or an invalid signature structure are quarantined under a timestamped recovery key when capacity allows; otherwise preserve the original key and use memory mode. Import is limited to 4 MiB, validates all IDs/numeric domains, rejects prototype-pollution keys and conflicts, and does not execute stored text. Unknown future schema versions are rejected without overwriting data.

On a lesson contentVersion change, preserve historical attempts for review, exclude them from current mastery, clear its completed gates and reset resume time to 0. On a generatorVersion change, exclude that generator's prior attempts from current mastery. Do not silently claim old evidence measures a changed skill.

### 2.5 Assessment blueprint

createAssessmentSession(spec: AssessmentSpec, seed: number): AssessmentSession creates immutable questions with index = slot position + 1. Validate the same generators used in practice. No question has zero marks, no negative marking, no timer, no hints and no immediate correctness feedback. Learners can revisit saved responses before submission. An unanswered or invalid answer scores 0 after submission; submission is idempotent. Present per-objective feedback, worked solutions and revision links afterward.

There are 21 AssessmentSpec records. Each unit assessment U01–U16 contains exactly one slot for every objective in its unit, in lesson/atom order; this gives 147 unit-assessment slots. Unit assessment IDs are assess-U01 through assess-U16. For every slot generatorId = objectiveId + .v1, marks = 1, difficulty = standard, and demand cycles fluency/application/reasoning by zero-based slot position modulo 3. Diagnostic difficulty is foundation. The following five records specify all additional slots explicitly.

| ID / routeKey | Unit scope | Ordered objective slots |
|---|---|---|
| assess-diagnostic / diagnostic | U01–U16 | L01-A, L04-A, L07-A, L09-A, L11-A, L13-A, L17-A, L23-A, L27-A, L31-A, L35-A, L37-A, L41-A, L43-A, L45-A, L47-A |
| assess-term-1 / term-1 | U01–U06 | L02-B, L03-B, L04-C, L06-C, L07-C, L08-B, L09-B, L10-C, L11-C, L12-A, L14-B, L16-C |
| assess-term-2 / term-2 | U07–U10 | L17-B, L20-B, L21-C, L23-C, L24-C, L26-C, L27-C, L28-C, L30-B, L31-B, L32-C, L34-C |
| assess-term-3 / term-3 | U11–U16 | L35-D, L36-B, L38-C, L40-B, L41-B, L42-A, L43-C, L44-C, L45-B, L46-C, L47-C, L48-C |
| assess-year / year | U01–U16 | L01-C, L03-B, L04-C, L06-C, L07-C, L08-B, L09-B, L10-C, L11-C, L12-A, L14-B, L15-B, L19-B, L21-C, L24-C, L26-C, L28-C, L30-B, L31-B, L34-C, L35-E, L36-B, L39-B, L40-C, L41-B, L42-A, L43-C, L44-C, L45-B, L46-C, L47-B, L48-C |

All assessments use shuffleSlots = false, seedVersion = 1, hintsAllowed = false, revealPolicy = after-submit and timeLimitSeconds = null. Recommended teaching order is term 1 U01–U06, term 2 U07–U10, term 3 U11–U16; this is a product pacing choice, not a claimed Pearson calendar.

### 2.6 Player state machine and public effects

Implement reducePlayer(state: PlayerState, event: PlayerEvent, lesson: LessonDefinition): PlayerState as a pure reducer and execute effects in use-lesson-player.ts. The audio adapter owns browser audio objects; React components do not.

| Event | Exact transition/effect |
|---|---|
| LOAD_LESSON | Stop audio, abort pending requests, increment requestGeneration, restore only registered completedGateIds from the same contentVersion, clamp valid resumeBaseTimeMs to lesson bounds, load matching content, phase paused |
| PLAY | From paused/idle/ended, prepare current audio; ended restarts at 0. Enter loading-audio, then playing after the matching AUDIO_READY |
| AUDIO_READY | Require phase loading-audio plus matching generation, lesson and content version; otherwise ignore. Install the timeline/effective engine and start from mapped playbackTimeMs |
| AUDIO_FAILED | Ignore stale completion; preserve captions, choose browser speech if supported, otherwise off; show a nonblocking status and enter paused until the requested play action can resume |
| TICK | Only playing advances; playbackTimeMs += nonnegative deltaMs × speed. Map to base time, stop exactly at the first uncompleted gate crossed between the old and new base time, or end at duration. Gates behind a deliberate seek do not pull the playhead backward |
| PAUSE | Anchor time, stop the active source, abort pending preparation and increment requestGeneration; phase paused, so late readiness cannot restart playback |
| SEEK | Validate finite input, clamp to bounds, stop/abort obsolete audio, increment generation, recompute mapping. Use ended at the terminal boundary and paused elsewhere. Seeking past a check does not complete it or award mastery |
| ANSWER_GATE | Accept only the active gate. Require an actual controller result with every question submitted or explicitly revealed. Record attempts separately; revealed checks are assisted. Append gateId to completedGateIds, clear activeGateId and remain paused at the boundary |
| SET_SPEED | Anchor time before changing rate; update active AudioBufferSource.playbackRate and clock together. No reconstruction of already speed-scaled timeline values |
| SET_AUDIO | Stop/cancel the old voice source, abort work, increment generation, retain base time and new settings, remain paused; prepare the new engine/voice on the next PLAY |
| DISPOSE | Cancel RAF/network/speech, stop every source, remove listeners, close owned contexts and release URLs; phase disposed ignores all later events |

One RAF clock drives inline and fullscreen views. Use performance.now() deltas; pause on document.hidden instead of silently dropping elapsed time. The frame renderer never advances time itself. On narrow screens controls wrap without shrinking touch targets; scene aspect ratio remains 16:9, with instructional text also available in flowing HTML.

AudioEngine must expose prepare(cues, signal), playCue(cueId, bufferOffsetSeconds, rate), setRate(rate), stop(), clear() and dispose(). prepare resolves registered TtsRequest records, with at most two prefetches; dispose aborts and makes subsequent operations no-ops. Use an injected fetch function and clock in tests.


### 2.7 Pure mathematics contract

Implement these functions in `lib/math/solve.ts`, `lib/math/validate.ts`, `lib/practice/parse-response.ts`, `lib/practice/grade.ts` and `lib/practice/seed.ts`:

```ts
export function solve(problem: MathProblem, unit?: UnitCode): AnswerValue;
export function validateProblem(problem: MathProblem): readonly ValidationIssue[];
export function parseResponse(raw: string, question: QuestionItem): ParsedResponse;
export function grade(question: QuestionItem, response: ParsedResponse): GradeResult;
export function validateQuestion(question: QuestionItem): readonly ValidationIssue[];
export function generateQuestion(id: GeneratorId, context: GeneratorContext): QuestionItem;
```

`solve` defaults to unit `none`, never consumes `question.expected`, and rejects invalid arguments with `RangeError` containing the invalid field path. `validateProblem` returns the corresponding issues without throwing. Units intrinsic to a problem must agree with the supplied contextual unit; `none` adopts the intrinsic unit. Question validation independently requires `expected` to equal `solve(model, grading.requiredUnit ?? 'none')`.

All integer fields are finite safe integers. Rational denominators are positive; input fractions may remain unreduced to preserve the displayed numerator and denominator. Reduce every computed rational result by Euclid’s gcd; zero becomes `0/1`. Use BigInt intermediates for integer products, cross-products and rounding, converting back only after safe-range checks. For positive denominator q, rational floor is truncated p/q minus1 when p<0 and p%q≠0. Never persist BigInt. Decimal input becomes an integer over a power of ten; never calculate money or decimal correctness with binary floating-point arithmetic. Geometry coordinates may be finite noninteger numbers; comparisons use `EPS=1e-9` times the larger of one and the compared magnitudes. Rendered pixels never determine mathematical answers.

In the solver table, `R(v,u)` means a rational answer with value `v` and unit `u` (default `none`); `T(s)` means text, `B(v)` boolean, `A(v)` angle, `L(v)` ordered rational list, `P(v)` ordered points, and `Tuple(v)` an ordered scalar tuple. Empty active parameter arrays are invalid unless explicitly allowed. Unused numeric fields are zero, free-text fields `''`, arrays `[]`, points `{x:0,y:0}`, and mirrors `{axis:'x',at:0}`; discriminants remain valid enum values. Every query validates its active fields.

### 2.8 Complete solver semantics

| Solver | Validation, calculation and answer mapping |
|---|---|
| `numberWords` | Integer 0–1,000,000. `digits` returns `R(value)`; `words` returns `T(enGB(value))`. Dictionary 0–19: zero, one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen; tens: twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety. Hyphenate nonzero units after tens. Hundreds use “X hundred” followed by “and” for a remainder; thousands join with “and” only when the final remainder is below100. Endpoints are “zero” and “one million”. |
| `placeValue` | Nonnegative finite decimal with at most three places; exponent −3 through6. Let digit=`floor(value/10^exponent)%10`. `digit` returns that digit; `contribution` returns digit×10^exponent; `partition` returns nonzero contributions descending exponent, or `[0]`. |
| `compare` | Compare exact cross-products; return relation `<`, `=` or `>`. |
| `order` | Stable sort by exact rational comparison in the requested direction; preserve duplicates; return `L`. |
| `digitInequality` | Prefix≥0, boundDigit0–9. Enumerate digits0–9 satisfying the stated inequality between `10prefix+x` and `10prefix+boundDigit`; return minimum/maximum as requested. Reject an empty solution set. |
| `round` | Positive step. Return `R(step×floor(value/step+1/2))`, implemented with exact rational floor; midpoint ties move toward positive infinity. |
| `roundBounds` | Positive even integer step; rounded is an integer multiple of step. Return `Tuple([R(rounded−step/2),R(rounded+step/2−1)])`. |
| `shift` | Signed integer start and delta; return `R(start+delta)`. |
| `romanEncode` | Integer1–1000. Greedily consume tokens M1000, CM900, D500, CD400, C100, XC90, L50, XL40, X10, IX9, V5, IV4, I1; return `T`. |
| `romanDecode` | Trim and uppercase; decode tokens, require1–1000 and exact equality with re-encoding; return `R`. Noncanonical forms are invalid. |
| `romanValid` | Return `B` for whether normalized input passes the preceding canonical validation; invalid notation returns false rather than throwing. |
| `sequence` | Count≥1, zero-based index in `[0,count−1]`. `step`→`R(step)`; `term`→`R(start+index×step)`; `terms`→`L` of all count terms. Zero step is valid. |
| `arithmetic` | Exact rational add, subtract, multiply or divide; reject zero divisor. Return `R` with contextual unit. |
| `inverse` | Ignore the supplied value of the missing operand. For missing a: result−b, result+b, result/b, result×b. For missing b: result−a, a−result, result/a, a/result. These correspond to add/subtract/multiply/divide. Reject nonunique or impossible zero cases; substitute the result into the original equation to verify. |
| `estimate` | Round both operands by `roundStep`, then apply the operation. Reject a rounded zero divisor. Return `R`; label this an estimate in the prompt. |
| `subtractionCheck` | Require minuend−subtrahend=difference. Return an unordered list `[difference,subtrahend]`; duplicate values remain duplicated. |
| `groupComparison` | Sum each nonempty group independently. Return `Tuple([R(abs(firstTotal−secondTotal)),T('first'/'second'/'equal')])`, choosing the larger group’s label. |
| `factors` | Positive integer. `list` returns all positive divisors ascending; `pairs` returns `[d,value/d]` for divisors d≤sqrt(value), ascending by d. Include a square pair once. |
| `multiples` | Positive value, startIndex≥1, count≥1. Return `L(value×startIndex` through `value×(startIndex+count−1))`. |
| `commonFactors` | Positive a,b; return ascending positive divisors of gcd(a,b). |
| `commonMultiple` | Positive a,b; ceiling≥0. Let m=`a/gcd(a,b)×b`; return `L` of every positive multiple of m≤ceiling, possibly empty. L11-C sets ceiling=3m. |
| `prime` | Positive integer. Return `T('neither')` for1; otherwise trial-divide through floor(sqrt(value)), returning `prime` or `composite`. |
| `power` | Nonnegative integer base; exponent2 or3. Return `R` of the exact product. |
| `division` | Dividend≥0, divisor>0; q=floor(dividend/divisor), r=dividend−q×divisor. Return q, r, `Tuple([q,r])`, q+(r>0?1:0), q or the exact rational for quotient/remainder/pair/round-up/round-down/exact. Verify0≤r<divisor. |
| `precedence` | Require operands.length=operators.length+1. Collapse multiplication/division left-to-right, then addition/subtraction left-to-right. Inputs contain no displayed parentheses. Return `R`; reject any evaluated zero divisor. |
| `equivalentFraction` | Multiplier positive integer; use the stored, unreduced n,d. `scale`/`simplify` return the rational value; scaling additionally requires submitted numerator=n×multiplier and denominator=d×multiplier. Missing-numerator returns `R(n×multiplier)`; missing-denominator returns `R(d×multiplier)`. |
| `mixedNumber` | Nonnegative rational. Return its reduced rational value; `mixed` requires whole=floor(n/d) and reduced proper remainder; `improper` requires improper-fraction surface. Integer results accept an integer. |
| `fractionQuantity` | Nonnegative fraction and total; return their exact product. |
| `decimal` | Require value×10^places to be integral. `format` returns the same rational with required decimal surface; `scaled-integer` returns `R(value×10^places)`. Rounding uses `round`, not this solver. |
| `percentEquivalent` | Convert source to ratio r: divide value by100 only when from=`percent`. Fraction/decimal destinations return `R(r)`; percent returns `R(100r,'percent')`; fraction-and-decimal returns `Tuple([R(r),R(r)])` with simplest-fraction then decimal component grading. Decimal destinations must terminate within three places. |
| `percentQuantity` | Percent0–100 and whole≥0. Let part=whole×percent/100. Return part, whole−part, whole+part or whole−part for part/remainder/increase/decrease. |
| `convert` | Return value×factor in destination units. Exact scales: mm/cm/m/km relative to mm are1/10/1000/1000000; g/kg1/1000; ml/l1/1000; s/min/h/day1/60/3600/86400; cm2/m2 1/10000; cm3↔ml1; ft→in12; in→cm127/50. Reverse by reciprocal. Approximate conversions require an explicitly supplied positive factor: mi→km8/5, lb→g450, uk-pint→ml568. Disallow cross-dimension conversions except cm3↔ml; never treat approximation as measurement tolerance. |
| `money` | Equal-length nonnegative integer price/quantity arrays; totalMinor=sum(price×quantity). Return totalMinor/100 or (tenderMinor−totalMinor)/100 in QAR; change requires sufficient tender. |
| `time` | Absolute nonnegative minutes from day0. Elapsed=end−start≥0; end=start+duration; start=end−duration≥0, returning minutes. `clock-read` returns `Tuple([R(hour%12 or12),R(minute)])`. 12/24-hour formatting uses startMinutes modulo1440 and returns `T`; 24-hour is HH:mm, 12-hour is h:mm am/pm. Midnight is12:00 am; noon12:00 pm. |
| `perimeter` | Simple closed rectilinear polygon, no repeated terminal vertex, zero edges or crossings. Sum cyclic Manhattan edge lengths; return stated linear unit. |
| `area` | Same polygon validation; return absolute shoelace sum/2 in the stated square unit. |
| `estimatedArea` | Nonnegative whole/half counts and positive cellArea. `halfCells` is the number of partial cells estimated as halves, not a claim that their true covered area is one half. Return `(wholeCells+halfCells/2)×cellArea` in the stated square unit; label as an estimate. |
| `volume` | Positive integer width/depth/height and positive unitCubeCm. Let count=width×depth×height. `count` returns R(count); `estimate-count` returns R(10×floor((count+5)/10)); `volume` returns R(count×unitCubeCm³,cm3). |
| `angle` | Base finite; sweep0–360. `classify`: zero, acute, right, obtuse, straight, reflex, full-turn at boundaries0/90/180/360. `measure`/`draw`→`A(sweep)`. `reflex` requires0<sweep<180 and returns360−sweep. Missing-angle queries return90/180/360 minus the sum of positive knownAngles, requiring a positive remainder. `scale` requires normalized baseline0 or180 and returns `T('zero-right'/'zero-left')`. `vertex` returns the nonempty vertexLabel. |
| `lineRelation` | Nonzero direction vectors. Cross-product zero→parallel; otherwise dot-product zero→perpendicular; otherwise neither. Return `T`. |
| `polygon` | Simple, nondegenerate polygon without collinear consecutive edges. Name uses side dictionary3 triangle,4 quadrilateral,5 pentagon,6 hexagon,7 heptagon,8 octagon,9 nonagon,10 decagon. Side classification compares squared lengths; angle classification compares largest squared side with the other two’s sum. Quadrilateral precedence: square, rectangle, rhombus, parallelogram, trapezium(exactly one parallel pair), kite, quadrilateral. Regular requires equal side lengths and equal interior angles. Parallel/perpendicular queries count unordered edge pairs. Symmetry enumerates candidate lines through the vertex centroid and every vertex and every edge midpoint, deduplicates lines, and counts those whose reflection permutes the complete vertex and edge sets. Return text, boolean or rational as dictated by query. |
| `solid` | Derive polyhedral counts from the mesh below: faces.length; unique undirected face edges; unique referenced vertices. `name` returns T(name); flat-surfaces equals faces; curved-surfaces0. For cylinder/cone/sphere allow name, flat-surfaces2/1/0 and curved-surfaces1; polyhedral edge/vertex queries reject curved solids. |
| `net` | Cube `valid` uses the supplied cells and BFS below, including invalid layouts; other queries resolve the dimensioned template in section3. Never trust a stored answer flag. Noncube `valid` uses mesh unfolding; `solid` infers shape from a valid face mesh; `faces` counts faces; `opposite-face` requires a valid cube and returns the labelled face ID with normal opposite targetFaceId. |
| `coordinates` | `read`: one point→Tuple(x,y); `plot`: return input points. `missing-rectangle`: three consecutive corners p0,p1,p2→P([p0+p2−p1]), requiring orthogonal axis-aligned nonzero edges. `rectangle`: one origin and positive vector(width,height)→four ordered corners. `side-length`: two axis-aligned points→absolute changing-coordinate difference. `axis-category`: origin/x-axis/y-axis/interior. Translate adds vector; reflect maps x→2h−x or y→2h−y. `reflect-distance`: one point and vertical mirror→Tuple(absolute horizontal distance in cm, reflected side left/right/on-mirror). |
| `table` | Rectangular cells and matching label/total arrays. Supplied nonnull totals must agree with known complete rows/columns. Cell/totals/grand-total return exact sums; difference returns absolute difference between the two selected cells. Missing requires exactly one null in the specified row and its known total; subtract known cells and cross-check any column total. Reject negative inferred counts and inconsistent totals. |
| `timetable` | Unique service IDs, one minute/null per stop, nondecreasing absolute times. Departure uses fromStop; arrival uses toStop; both return HH:mm text. Elapsed returns their difference in minutes. Earliest-service selects minimum feasible departure≥earliestDeparture; latest-before-arrival selects maximum departure whose arrival≤latestArrival and departure≥earliestDeparture. Both require service at both stops; ties use lexicographic service ID. No feasible service returns `T('no-service')`; reading a skipped stop is invalid. |
| `chart` | Unique series IDs and increasing distinct x per series; symbolValue>0. Read returns y×symbolValue at exact x; change returns (y(otherX)−y(x))×symbolValue; difference returns absolute difference from otherSeriesId at otherX. Sum totals the selected series. Maximum-x returns all maximizing x values ascending. Plot returns selected ordered data points. No interpolation unless a separate future solver is added. |

Polyhedral topology: cube/cuboid vertices0–7 are bottom rectangle0,1,2,3 and matching top4,5,6,7; faces `[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]`. Triangular prism uses triangles0,1,2 and3,4,5; faces `[0,2,1],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]`. Square pyramid uses base0–3 and apex4; faces `[0,3,2,1],[0,1,4],[1,2,4],[2,3,4],[3,0,4]`. Tetrahedron faces are `[0,2,1],[0,1,3],[0,3,2],[1,2,3]`. Assert V−E+F=2 for these meshes.

For six-square cube nets, require six unique connected cells. BFS assigns root basis `(u,v,n)=(X,Y,Z)`. Right/left/up/down neighbours receive `(-n,v,u)`, `(n,v,-u)`, `(u,-n,v)`, `(u,n,-v)`. Revisiting a cell must agree with its existing basis. Validity requires six distinct normals. Opposite faces have normals summing to zero. For noncube templates, match the edge-length-labelled face graph against the corresponding mesh, enumerate possible root-face correspondences, and unfold across declared hinges into the plane; accept only a correspondence reproducing every face polygon up to one rigid planar transform, with no overlapping face interiors. The shape declaration is checked against inferred geometry.

### 2.9 Exhaustive atom-to-solver dispatch

The A/B/C columns refer to each listed lesson’s corresponding atom. Query names after `/` are literal discriminants. Generator inputs follow section4’s variable order. Units come from the prompt and `grading.requiredUnit`.

| Lesson | A | B | C |
|---|---|---|---|
| L01 | numberWords/words | numberWords/digits | placeValue/contribution or partition |
| L02 | compare | order | digitInequality |
| L03 | round | round | roundBounds |
| L04 | shift(0,−depth) | order | shift |
| L05 | romanDecode | romanEncode | romanEncode |
| L06 | sequence/term,index4 | sequence/step | sequence/term,indexj |
| L07 | arithmetic/add | inverse/add,missingb | estimate |
| L08 | arithmetic/add | precedence/add,add | inverse/add,missingb |
| L09 | arithmetic/subtract | arithmetic/subtract | subtractionCheck |
| L10 | precedence/add,subtract | precedence/subtract,add | groupComparison |
| L11 | factors/pairs | multiples | commonFactors or commonMultiple |
| L12 | prime | power/2 | power/3 |
| L13 | arithmetic/multiply | arithmetic/divide | inverse/multiply,missingb |
| L14 | arithmetic/multiply | arithmetic/multiply | arithmetic/multiply(a,10t) |
| L15 | division/quotient | division/pair | division/exact |
| L16 | division/round-up | division/round-down | precedence |
| L17 | equivalentFraction/missing-numerator | equivalentFraction/simplify | equivalentFraction/missing-denominator |
| L18 | compare | compare | order |
| L19 | mixedNumber/improper | mixedNumber/mixed | arithmetic/divide(n,d) |
| L20 | fractionQuantity | fractionQuantity | precedence(total−total×n÷d) |
| L21 | arithmetic | arithmetic | arithmetic/add or subtract |
| L22 | arithmetic/multiply | arithmetic/multiply | arithmetic/multiply |
| L23 | placeValue/contribution | decimal/format | order |
| L24 | arithmetic/add | arithmetic/subtract | round |
| L25 | percentEquivalent/percent | percentEquivalent/decimal | percentEquivalent/fraction-and-decimal |
| L26 | percentQuantity/part | percentQuantity/decrease | percentQuantity/remainder |
| L27 | convert | convert | precedence(metres×100−centimetres) |
| L28 | convert | convert | precedence(start+index×step÷divisions) |
| L29 | convert | convert | convert |
| L30 | money/total | money/change | money/total |
| L31 | perimeter | perimeter | arithmetic/subtract(W,a) |
| L32 | area | area | estimatedArea |
| L33 | volume/count | volume/estimate-count | convert |
| L34 | time/clock-read | time/12-hour or24-hour | time/elapsed |
| L35 | angle/vertex | angle/classify | angle/scale |
| L36 | angle/straight-missing | angle/point-missing | angle/right-missing |
| L37 | polygon/triangle-by-sides or triangle-by-angles | polygon/quadrilateral-type | lineRelation |
| L38 | polygon/regular | polygon/name | polygon/symmetry-lines |
| L39 | solid/faces | solid/edges | solid/vertices |
| L40 | net/solid | net/valid | net/opposite-face |
| L41 | coordinates/read | coordinates/plot | coordinates/axis-category |
| L42 | coordinates/missing-rectangle | coordinates/rectangle | coordinates/side-length |
| L43 | coordinates/reflect | coordinates/reflect | coordinates/reflect-distance |
| L44 | coordinates/translate | coordinates/translate | coordinates/translate |
| L45 | table/cell | table/missing | table/grand-total |
| L46 | timetable/departure | timetable/elapsed | timetable/latest-before-arrival |
| L47 | chart/read | chart/plot | chart/change |
| L48 | chart/difference | chart/read | precedence(target−a−b−c) |

L35-D/E/F use angle/measure, angle/draw and angle/reflex. L33-C case0 converts1500cm3 to1500ml; converting1500ml to1.5l is a separate chained-conversion fixture. For L48-B, store half-symbol count/2 as chart y and key as symbolValue. For L34-C, store end=start+duration, retaining day information; only displayed labels use modulo1440. L37-A constructs a triangle from the stated sides using the cosine rule, or from two stated angles and a unit baseline using the sine rule. Regular n-gons use vertices `(cos(2πi/n),sin(2πi/n))`, i=0 through n−1; scale only the visual.

### 2.10 Parsing, representation and grading

Normalize Unicode minus to ASCII; trim surrounding whitespace. Parse whole numbers, correctly grouped thousands, finite decimals, `n/d` and mixed `w n/d` without `eval`. Reject scientific notation, missing values, zero denominators and partial malformed strings. Preserve unreduced numerator/denominator, mixed whole and decimal-place count in `surface`. Parse structured widgets into typed values and recursive `parts`; do not stringify a coordinate into an ambiguous scalar answer.

Fraction/decimal equivalence compares exact reduced values. Simplest-fraction additionally requires gcd=1; integer results may be integers. Improper-fraction requires a nonmixed fraction with numerator≥denominator, except exact integers. Mixed-number requires a nonnegative whole plus a reduced proper remainder; zero whole may be omitted. Decimal requires decimal notation with the specified places when nonnull. `requiredNumerator` and `requiredDenominator` apply to submitted surface, not reduced values. Tuple `grading.parts` match tuple arity; L25-C uses simplest-fraction then decimal. Explicit units must match the required unit; a unit printed beside the input supplies the unit when none is typed. QAR uses two decimal places. Angle construction compares the unrounded difference with the stated tolerance; all other exact questions use zero tolerance.

Choice responses contain stable option IDs. Resolve them through `mathematicalValue` before comparison with the solver output; unknown, duplicate or wrong-cardinality IDs are invalid. Single-choice questions have exactly one option whose mathematical value equals the solved answer. Unordered lists use multiset equality; ordered lists/tuples/points compare positionally; factor pairs normalize each pair ascending and sort pairs lexicographically. Text uses case-insensitive trimmed comparison; Roman text additionally uppercases. Invalid syntax earns0 without counting as a mathematical error; valid unequal values or wrong required representation earn0 and an incorrect outcome. A valid correct answer earns1. Feedback and worked equations are assembled from validated operands and solver steps, never an LLM answer oracle.

### 2.11 Deterministic generation and required tests

Case index0 is the first complete fixture in the registry row and is reserved for worked examples. Practice and assessments use index≥1. Hash UTF-8 bytes of `generatorId|seed|index|contentVersion|mode|difficulty|demand` with FNV-1a32, starting2166136261 and multiplying by16777619 with `Math.imul` after each XOR; coerce unsigned. Replace zero state with0x9e3779b9. Each draw executes `x^=x<<13; x^=x>>>17; x^=x<<5; x>>>=0`. Inclusive integer draw is `lo+(nextUint32()%(hi-lo+1))`. Pick uses that index; shuffle uses descending Fisher–Yates. Draw variables in registry order; use constructive bounds, never retry-based random rejection. Difficulty changes scaffolding, not mathematical validity or scope. Demand changes only the declared fluency/context/counterexample template; no model writes questions at runtime.

Serialize fingerprint inputs with recursively sorted object keys, preserving array order and unreduced displayed fractions. Fingerprint is `question-v1:` followed by canonical JSON of `{generatorId,generatorVersion,model,grading}`; this exact serialization needs no asynchronous hash inside the synchronous generator. Question ID is `q:` followed by JSON serialization of `[generatorId,seed,index,contentVersion,mode,difficulty,demand]`. Validation requires consistent prompt data, diagram data, independently solved answer, options, hints and solution equations. Never validate an answer by comparing it only with the same value copied into a second field.

Use `node:test` and `node:assert/strict` tests in `lib/math/solve.test.ts`, `lib/practice/grade.test.ts` and the sixteen generator-unit test files enumerated in the after tree. Execute `bun test`, then `bun run typecheck`:

- Every one of147 generators: registry case0 exact answer; each listed boundary fixture; repeat identical context and require deep equality; seeds1–200 at index1 must validate and equal the independent solver result.
- `0.1+0.2=3/10`; `9999×99=989901`; `941÷7=(134,3)`; precedence `24÷4×2=12`; `4.625` to hundredths=`4.63`; integers rounding to43000 at step1000 include42500 and43499 but exclude43500.
- Equivalent-fraction target denominator8 rejects1/2 and accepts4/8; simplest3/4 rejects6/8; improper12/5 rejects mixed2 2/5; tuple25% accepts[1/4,0.25] and rejects[2/8,0.25].
- Draw65° accepts68°, rejects68.01°; reject NaN/infinity; reflex0°/180° rejected; classification0/90/180/360 correct.
- Cross cube net valid,2×3 invalid; opposite B=D; prism counts(5,9,6); cube(6,12,8); midnight23:45→next-day00:20=35min;00:15→12:15 am;12:00→12:00 pm;19:25→7:25 pm; analogue2:40→Tuple(2,40), with hour hand80° and minute hand240°.
- Timetable deadline08:50 with arrivals08:55/09:25→no-service; deadline09:25→B; incomplete/inconsistent tables rejected; chart tie maximum returns every tied x. Estimated-area17 whole/6 partial→20 even when exact rendered area is21.
- Invalid denominator0, division0, nonunique inverse0×x=0, self-crossing polygon, unknown choice ID and impossible digit inequality produce validation failures before rendering.

## 3. Reusable SVG manipulative library

### 3.1 Controlled component contract

Create `components/manipulatives/types.ts` with the following complete contract. Import the canonical definitions from `lib/curriculum/types.ts`; do not create duplicate mathematical schemas.

```ts
import type { ComponentType } from 'react';
import type {
  AnswerValue,
  InteractiveManipulativeSpec,
} from '../../lib/curriculum/types';

export type ManipulativeKind = InteractiveManipulativeSpec['kind'];
export type SpecFor<K extends ManipulativeKind> =
  Extract<InteractiveManipulativeSpec, { kind: K }>;

export interface ManipulativeViewport {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ManipulativeProps<K extends ManipulativeKind> {
  spec: SpecFor<K>;
  response: AnswerValue | null;
  onChange: (response: AnswerValue) => void;
  onSpecChange: (spec: SpecFor<K>) => void;
  disabled: boolean;
  idPrefix: string;
  viewport: ManipulativeViewport;
  reducedMotion: boolean;
  renderMode: 'live' | 'export';
}

export type ManipulativeRegistry = {
  [K in ManipulativeKind]: ComponentType<ManipulativeProps<K>>;
};
```

`components/manipulatives/registry.tsx` exports the exhaustive registry and `ManipulativeControls`, using a discriminant switch so each component receives its narrowed specification. Every listed component returns one `<g>`. `StageSvg` owns the enclosing `<svg viewBox="0 0 1280 720">`, timeline interpolation and presentation frame; a practice card supplies its own enclosing SVG. Set the default viewport to `{x:80,y:80,width:1120,height:560}`; smaller cards preserve aspect ratio. No component reads playback time, advances the lesson, fetches audio, grades answers or writes storage.

`onChange` updates a draft learner answer. Only the enclosing Submit action grades it. `onSpecChange` changes exploratory input when `spec.mode==='explore'`; it must not mutate the question’s expected answer in guided or assessment modes. A numerical input retains invalid draft text until corrected and reports the parse error without emitting a mathematical update. Rational inputs may remain unreduced to preserve the displayed fraction; solver outputs normalize separately.

`idPrefix` is deterministic from lesson, scene and instance IDs. All SVG marker, pattern, clip-path, title and description IDs include it. Pointer conversion uses the inverse SVG screen transformation matrix. Drags use pointer capture and cancel cleanly; disabled/export modes emit no changes. Viewport coordinates must be finite with positive width/height; radii and drawing scales must be positive. Only visual camera/focus state may be component-local; it cannot change grading. Scene keyframes control mathematical geometry through the supplied specification.

### 3.2 Component inventory and exact invariants

In this table, `Props<'kind'>` means `ManipulativeProps<'kind'>` above; its `spec` contains exactly the fields of that discriminator in section 2. Each path is relative to the repository root.

| Kind; file; props | SVG primitives and controlled interactions | Mathematical and rendering invariants |
|---|---|---|
| `place-value`; `components/manipulatives/PlaceValueChart.tsx`; `Props<'place-value'>` | Rectangular columns, text labels, digit tiles and exchange arrows. Select a column; edit the value through the companion input. | `columns` are unique integer exponents, descending; support6 through−3. A tile at exponent e contributes digit×10^e. Decimal point stays between exponents0/−1. Render missing internal places as zero; a highlighted zero contributes zero. |
| `number-line`; `components/manipulatives/NumberLine.tsx`; `Props<'number-line'>` | Axis line, tick lines, labels, draggable point circles and jump arcs. Arrow keys move the focused point one `step`; Home/End choose endpoints. | `min<max`, `step>0`; endpoints and every tick are exact rationals. Mapping is x=left+width×(value−min)/(max−min). Dragging snaps by exact step index; negative values and zero remain correctly ordered. |
| `base-ten`; `components/manipulatives/BaseTenBlocks.tsx`; `Props<'base-ten'>` | Unit squares, tens strips, hundred grids, thousand cuboids and larger labelled bundles. Exchange/undo controls change `regroupedPowers`. | `value` is a nonnegative integer≤1000000. Exchanging one10^p creates ten10^(p−1); total value stays constant. At most50 repeated glyphs per level; larger quantities use an explicit multiplicity label, never unexplained omission. |
| `column`; `components/manipulatives/ColumnCalculation.tsx`; `Props<'column'>` | Aligned text columns, carry/exchange annotations, rules and highlighted current step. Previous/Next changes `visibleStep` in exploration. | Align exponents, including decimal places. Addition/subtraction start at smallest place. Multiplication’s tens partial product includes×10. Division preserves dividend=divisor×quotient+remainder and0≤remainder<divisor. Each visible step is derived from exact arithmetic. |
| `arrays`; `components/manipulatives/ArrayModel.tsx`; `Props<'arrays'>` | Rows of circles or square cells, partition boundaries, braces and separate remainder cells. Edit rows/columns or select partitions. | Dimensions and remainder are nonnegative integers; product=rows×columns. Partition lengths are positive and sum to their dimension. Zero rows/columns show an empty array labelled zero; grouped remainder cells never count as a complete row. |
| `factor-grid`; `components/manipulatives/FactorGrid.tsx`; `Props<'factor-grid'>` | Number-cell rectangles, patterned selections and labelled legend. Toggle via Space; arrows move cell focus. | `max` is1–1000; `selected` is a unique subset of1..max. Factors use divisibility, primes require n≥2, squares/cubes use integer roots. Paginate above120 cells with labelled ranges; pagination does not alter selection. |
| `fraction-bars`; `components/manipulatives/FractionBars.tsx`; `Props<'fraction-bars'>` | Equal-width whole rectangles, equal partitions, hatching, brackets and numerator labels. Select parts or adjust a permitted numerator. | Positive integer partitions; each part width=wholeWidth/partitions. Every bar shares the same whole scale. Improper values occupy multiple equal wholes; changing the denominator subdivides every whole consistently. Never compare unequal-sized wholes as equivalent evidence. |
| `hundred-grid`; `components/manipulatives/HundredGrid.tsx`; `Props<'hundred-grid'>` | Exactly100 cell rectangles in10 rows and10 columns. Toggle cells with pointer/Space; Shift+arrows extends a selection. | `shaded` contains unique indices0–99 in row-major order. Each cell is1/100 of the whole. Counts, fractions and percentages derive from the same set; calculated labels appear only when `showAnswer` allows them. |
| `measurement`; `components/manipulatives/MeasurementScale.tsx`; `Props<'measurement'>` | Ruler baseline/ticks, dial arc/needle, graduated vessel or thermometer tube/bulb with clipped fill. Numeric fields replace ruler drags and needle drags. | Both start and value lie within [min,max], with positive step; rulers additionally require value≥start. Thermometers permit negative values, fill from min to value and label zero explicitly; labelled subdivisions use exact factors. Length measured on a displaced ruler is value−start. Vessels map value linearly to height only for the explicitly constant-cross-section model. Every scale includes its unit. |
| `money`; `components/manipulatives/MoneyModel.tsx`; `Props<'money'>` | Original rectangular price/item cards and tender/change bars with QAR labels. Quantity controls and tender input update the relevant answer or exploration state. | Prices/tender are nonnegative integer minor units; quantities are nonnegative integers. Total=Σprice×quantity. Change requires tender≥total; otherwise display insufficient payment. Convert to QAR only at formatting/answer boundaries and display exactly two decimals. |
| `clock`; `components/manipulatives/ClockFace.tsx`; `Props<'clock'>` | Circle,60 ticks,12 numerals, distinct hour/minute hands and optional digital text. Minute arrows and labelled time inputs replace hand dragging. | For m=((totalMinutes%1440)+1440)%1440: minute=m%60,hour=floor(m/60)%12. Clockwise angles from12 are6minute and30hour+minute/2 degrees. Couple the hands continuously; preserve an explicit day offset when totalMinutes≥1440. |
| `timetable`; `components/manipulatives/TimetableView.tsx`; `Props<'timetable'>` | Cell rectangles, service headings, stop labels, time strings and selection outline. Select a service/cell using keyboard navigation or equivalent HTML table. | Every service has one entry per stop. `null` means no stop and renders an em dash with “does not stop” description. Comparable times use absolute elapsed minutes, including day offsets; formatted times alone never determine ordering. |
| `rectilinear`; `components/manipulatives/RectilinearShape.tsx`; `Props<'rectilinear'>` | Polygon outline, dimension arrows, square grid and full/partial-cell overlays. Select edges, trace boundary or enter dimensions through controls. | Perimeter tasks require simple, axis-aligned edges; sum every outside edge once. Area uses absolute shoelace area or a verified rectangle decomposition. Full/partial cell sets are disjoint and agree with supplied geometry. Half-cell counting is explicitly an estimate for arbitrary partial cells; the L32-C fixture has17 full plus6 partial cells, estimated as≈20 although its exact geometric area is21. |
| `solid`; `components/manipulatives/SolidModel.tsx`; `Props<'solid'>` | Projected polygon faces, visible edges, optional dashed hidden edges, vertex markers and dimensioned net polygons. Rotate controls step15°; fold preview is visual only. | Mesh topology in3.3 determines counts, independent of camera. Unit-cube view accepts nonnegative integer dimensions and counts every hidden cube; any zero dimension shows an empty representation labelled0 without a degenerate mesh. Physical volume solvers still require positive dimensions. Render at most125 separate cubes; larger arrays show one complete labelled layer with the exact layer multiplicity. Initial/export yaw is30°; net export is flat. Curved surfaces are described separately from polyhedral faces. |
| `polygon`; `components/manipulatives/PolygonModel.tsx`; `Props<'polygon'>` | Closed polygon, side marks, right-angle squares, symmetry lines and vertex labels. Select vertices or properties; keyboard controls mirror pointer selection. | At least3 distinct ordered vertices, no zero-length edges or self-intersection. Parallelism uses cross-product0; perpendicularity uses dot-product0. Regularity requires equal sides and equal angles. Square classification retains rectangle/rhombus/parallelogram memberships while most-specific naming returns square. |
| `protractor`; `components/manipulatives/ProtractorModel.tsx`; `Props<'protractor'>` | Existing `components/geometry/ProtractorSVG.tsx` and `DrawingToolsSVG.tsx` supplies ticks, rays, ruler and pencil groups through adapters; add arc/focus overlays. Numeric angle input and1°/10° adjustment controls replace dragging. | Preserve sweep0..360 without normalizing360 to0. Ray coordinates use the formulas in3.4. Correct scale starts at the baseline’s zero. For measure tasks, render the model angle without its numeric label. When purpose=draw, keep the target only in the prompt/model/expected value; render response.degrees, initially0°, never the target sweep. Score the actual submitted angle. Centre alignment is exploratory unless represented in the response model. |
| `coordinates`; `components/manipulatives/CoordinateGrid.tsx`; `Props<'coordinates'>` | Axis/grid lines, numbered ticks, labelled points, connecting segments and mirror line. Coordinate inputs and arrow-key movement substitute for plotting drags. | Bounds are finite and increasing; core lessons use0..10 on both axes. Origin maps correctly despite SVG’s downward y. Snapping occurs in mathematical coordinates. Reflection/translation formulas in3.4 operate on every corresponding vertex. Hiding the grid leaves distances/scale available. |
| `chart`; `components/manipulatives/ChartCanvas.tsx`; `Props<'chart'>` | Axes, labelled ticks, line paths, data circles, bar rectangles or clipped pictogram symbols. Plot through coordinate fields; provide a synchronized data table. | Domains increase and steps are positive. Line points use increasing x without reordering observations by y. Bar baseline is zero. Pictogram quantity=symbol count×symbolValue; half symbols encode half the key. Dataset values drive both accessible text and graphics. |
| `table`; `components/manipulatives/DataTable.tsx`; `Props<'table'>` | Cell rectangles, row/column headings and editable-cell outlines. Companion semantic HTML table supplies scoped headers and labelled inputs. | Rectangular dimensions match labels; totals match non-null source cells. `editableCells` uses x=column,y=row. Missing values remain null until answered and never silently become zero. Derive row, column and grand totals from one dataset. |
| `sequence`; `components/manipulatives/SequenceStrip.tsx`; `Props<'sequence'>` | Number-card rectangles and equal-jump arrows; null entries show answer slots. Keyboard fields fill selected missing terms. | Known terms must agree with the generated arithmetic sequence; term(index)=start+index×step. Zero/negative steps are valid where specified. Hiding a term does not remove its index or shorten the sequence. |
| `roman`; `components/manipulatives/RomanTiles.tsx`; `Props<'roman'>` | Text-token tiles and additive/subtractive braces. Select a token or enter Roman text; no image assets. | Canonical values1–1000 use greedy M,CM,D,CD,C,XC,L,XL,X,IX,V,IV,I. `selectedTokenIndex` indexes tokenized units, not character offsets. Uppercase normalization precedes canonical validation; zero has no Roman representation. |

### 3.3 Solid topology and complete net templates

`lib/math/geometry.ts` owns the canonical meshes and topological queries defined in section2; the renderer must not infer counts from visible edges. Required counts are:

| Solid | Flat faces | Polyhedral edges | Vertices |
|---|---:|---:|---:|
| Cube |6|12|8|
| Cuboid |6|12|8|
| Triangular prism |5|9|6|
| Square pyramid |5|8|5|
| Tetrahedron |4|6|4|

Canonical cube/cuboid vertices0–7 are `(0,0,0),(w,0,0),(w,d,0),(0,d,0),(0,0,h),(w,0,h),(w,d,h),(0,d,h)`; face cycles are `[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]`. A triangular prism uses base `(0,0,0),(3,0,0),(3,4,0)` and the same three points at z=2; faces are `[0,2,1],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]`. Square-pyramid faces are `[0,3,2,1],[0,1,4],[1,2,4],[2,3,4],[3,0,4]`, with square-base vertices0–3 and centred apex4. Tetrahedron faces are `[0,2,1],[0,1,3],[1,2,3],[2,0,3]` for four noncoplanar vertices. Deduplicate undirected vertex pairs to count edges; verify V−E+F=2 for each mesh.

A cylinder has two flat circular surfaces and one curved surface; a cone has one flat circular surface and one curved surface; a sphere has no flat surfaces and one curved surface. Their exploration comparison uses `flat-surfaces`/`curved-surfaces`; do not apply the polyhedral edge/face counting convention to circular seams.

Store these exact `NetTemplate` definitions in `lib/math/nets.ts`. Vertices are counterclockwise in mathematical net coordinates; edge index i joins vertex i to vertex(i+1)%count.

For a rectangular strip define boundaries `x0=0,x1=a,x2=a+b,x3=2a+b,x4=2a+2b`. Faces A,B,C,D are rectangles `[(xi,0),(xi+1,0),(xi+1,c),(xi,c)]` for i=0,1,2,3. E is `[(a,c),(a+b,c),(a+b,c+a),(a,c+a)]`. F is `[(a,−a),(a+b,−a),(a+b,0),(a,0)]`. Hinges are `(A,1,B,3),(B,1,C,3),(C,1,D,3),(B,2,E,0),(B,0,F,2)`.

| Template ID | Exact parameters and use |
|---|---|
| `cube-cross` | a=b=c=1; six equal square faces. In cell notation A(0,0),B(1,0),C(2,0),D(3,0),E(1,1),F(1,−1). Opposite pairs A/C,B/D,E/F. |
| `cuboid-2x3x4` | a=2,b=3,c=4; side widths2,3,2,3 and height4; caps3×2. The same five hinges apply. |
| `triangular-prism-345-l2` | R3=`[(0,0),(3,0),(3,2),(0,2)]`; R4=`[(3,0),(7,0),(7,2),(3,2)]`; R5=`[(7,0),(12,0),(12,2),(7,2)]`; Ttop=`[(3,2),(7,2),(3,5)]`; Tbottom=`[(3,0),(3,−3),(7,0)]`. Hinges `(R3,1,R4,3),(R4,1,R5,3),(R4,2,Ttop,0),(R4,0,Tbottom,2)`. |

Every hinge joins equal-length reversed boundary edges. These three curated templates are the complete L40-A recognition bank. Tetrahedron and square-pyramid meshes are required for L39; arbitrary nets for those solids are not generated by L40.

For L40-B, apply the section2 integer cube-fold BFS: propagate orthonormal right/up/normal triples through shared unit-square edges, reject disconnected cells, duplicate cells, inconsistent orientations or duplicate normals, and require exactly six normals. For a right neighbour transform `(u,v,n)` to `(-n,v,u)`; left to `(n,v,-u)`; up to `(u,-n,v)`; down to `(u,n,-v)`. Opposite faces have normals summing to zero. The2×3 rectangle must fail. Noncube recognition uses only the curated dimensioned templates and their target meshes; do not claim the square-cell algorithm validates triangular faces.

### 3.4 Geometry, accessibility and export rules

Angle rendering uses `x=cx+r*cos(theta*pi/180)`, `y=cy−r*sin(theta*pi/180)`; base direction is `baseDeg` and the second ray uses `baseDeg+sweepDeg`. Normalize base direction only. SVG arc large-arc flag is1 when sweep>180; a360° arc requires two semicircular segments. Positive mathematical rotation therefore appears counterclockwise. Numerical drawing acceptance is inclusive absolute error≤3° as specified by L35-E; SVG animation pixels never determine the score.

Coordinate projection is `screenX=left+width*(x−xMin)/(xMax−xMin)` and `screenY=top+height*(yMax−y)/(yMax−yMin)`. Translation adds(dx,dy). Reflection in x=h returns(2h−x,y); reflection in y=h returns(x,2h−y). Distances to a mirror are perpendicular. Square/polygon side equality compares squared lengths; integer-vector cross/dot tests remain exact. Floating-point trigonometry serves drawing only; generated labels and expected answers come from the mathematical model.

Each SVG instance has a title and description; the surrounding lesson supplies the same instruction text in HTML. Every assessed drag has a labelled numeric, fraction, choice, coordinate or table input with identical grading. Focus indicators remain visible; interactive targets are at least44 CSS pixels at rendered size. Arrow keys move one defined increment, Shift+arrows ten increments where valid, Enter/Space selects, and Escape cancels an active drag. Do not announce every animation frame; announce committed answer changes and errors through one polite live region. Hatching, labels and outlines supplement colour. Reduced motion uses immediate state changes and static emphasis.

`renderMode:'export'` produces only portable SVG groups: paths, rectangles, lines, polygons, circles, ellipses, text, clip paths, patterns and markers. Inline fill/stroke/font values and deterministic IDs; use no `foreignObject`, external image/font URLs, CSS animations, canvas children or DOM measurements. Camera rotation defaults to the canonical30° view, nets remain flat, focus overlays disappear, and answer visibility follows the requested export variant. Export reuses the same scene specifications and pure geometry; it must not reconstruct diagrams with separate mathematical formulas.

`components/manipulatives/manipulatives.test.tsx` renders every registry member and verifies finite SVG coordinates, unique IDs, no unsupported export elements, no answer label when hidden, no target ray revealed by an unanswered drawing task, zero-cube rendering without degenerate geometry, and no change callback while disabled. Mathematical tests assert exchange conservation, equal fraction-whole scale, coordinate round-trip, coupled clock hands at02:40, cube-net opposite pairs, invalid2×3 net rejection, and the exact solid counts above. Interaction tests compare keyboard/numeric and pointer responses against the same canonical answer.

## 4. Complete syllabus registry

### 4.1 Registry conventions

All 48 lessons and all 147 atoms in this section are release requirements. Mapping status controls the curriculum claim, not whether content is implemented. `P3` refers to the public JMA11 crosswalk; its shared-year rows do not establish exact Year 5 bounds. `P4` refers to the sample scheme of work. `public-topic-reference` means a relevant Year 5 reference exists but the full scope remains unverified. `requested-extension` means the product includes the requested skill without claiming it is confirmed Year 5 core. A reference list is metadata, never a runtime dependency.

For every atom, the generator ID is its atom ID followed by `.v1`. Answer kinds name the `AnswerValue` discriminator from section 2; integer answers are `rational` with denominator1 and `form: integer`; amounts carry the stated `unit`. Ordered values use `list` with `ordered:true`; L09-C uses `ordered:false`; factor pairs use `pairs`; plotting uses `points` in the stated vertex order. Mixed-number and simplest-fraction requirements constrain the submitted surface form as well as rational equality. `choice` IDs are the exact named answer categories. Standalone `text` questions are limited to canonical Roman numerals and time strings; tuple text components additionally allow the exact literals `first`, `second`, `equal`, `left`, `right`, `on-mirror`. Each row’s task sentence is its question template with generated values substituted; it never asks a runtime model to invent a question. `I[a,b]` means an inclusive integer draw from the supplied seeded generator; `Pick{values}` selects from the stated finite set. Draw variables in their written order. Rational values are exact; all decimal literals in this section denote scaled integers. Each generator uses the first complete fixture in its row as case0; positive indices follow the parameter rules. Further fixtures and boundary cases are separate fixed tests. Random-case bounds do not exclude the explicitly specified fixed examples. Do not use random rejection sampling: parameter construction must guarantee validity.

For irregular-area estimation, `rectilinear.halfCells` stores the coordinates of partially occupied grid cells that the stated method estimates as one half each. It does not assert that their measured areas equal one half. The polygon vertices define the actual occupied shape; `fullCells` and `halfCells` must agree with that shape.

Every lesson has nine explicitly enumerated scenes. For L01–L34 and L36–L48, scene durations in seconds are `[20,30,40,50,50,40,35,75,20]`, totalling 360 seconds. Learner-controlled pauses are additional time. Estimated duration for each is **6 minutes instruction + 10 minutes practice**. L35 retains its existing **390-second instruction + 10 minutes practice**. In each ninth scene, state what was taught without asserting that the learner mastered it. Every eighth scene presents three independently answerable checks, one per atom; L35 presents two additional foundation checks plus its seven existing checks with answer reveals gated. Scene 4 and scene 5 must each contain a fully narrated, worked example; each atom also receives its own second worked example in the expandable explanation.

| Product strand | Unit IDs and titles | Lesson IDs |
|---|---|---|
| S1 Number and place value | U01 Whole numbers; U02 Number patterns | L01–L06 |
| S2 Addition and subtraction | U03 Mental strategies and addition; U04 Subtraction and problems | L07–L10 |
| S3 Multiplication and division | U05 Number properties; U06 Calculation methods | L11–L16 |
| S4 Fractions, decimals and percentages | U07 Fractions; U08 Decimals and percentages | L17–L26 |
| S5 Measurement | U09 Units and money; U10 Space and time | L27–L34 |
| S6 Properties of shapes | U11 Angles; U12 Shapes and solids | L35–L40 |
| S7 Position and direction | U13 Coordinates; U14 Transformations | L41–L44 |
| S8 Statistics | U15 Tables; U16 Graphs | L45–L48 |

### L01 — Read, write and partition whole numbers

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U01. **Prerequisites:** none; include revision of digits 0–9. **Manipulatives:** `place-value`, `base-ten`. **References:** P3 1.1A/B: N5.1B, N5.1C; `public-topic-reference`; 1,000,000 is the requested product bound.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L01-A | `choice` | Read a numeral. Draw n=I[0,1000000]; produce four unique word labels from n and the three closest distinct integers in [0,1000000], ordering equal-distance candidates by smaller value. Answer is the UK-English label for n. | 302014 → “three hundred and two thousand and fourteen”; test 0 and 1000000. |
| L01-B | `rational` | Write a numeral from words. Draw n=I[0,1000000]; format with the same word dictionary; accept an integer response equal to n. | “Forty thousand and nine” → 40009; internal zeroes must remain. |
| L01-C | `rational or list` | Identify a digit’s value or partition a number. Draw n=I[0,1000000], query=Pick{contribution,partition}. Contribution: draw a displayed position p; answer floor(n/10^p)%10 ×10^p. Partition: return nonzero contributions in descending place order, with zero represented by[0]. | Value of7 in274638 →70000; partition40009 →[40000,9]; zero-valued digit →0. |

**Storyboard:** 1. Count 302014 library books. 2. Recall ten ones exchange for one ten. 3. Build a seven-column place-value chart. 4. Read 302014 in groups. 5. Build 40009 from words. 6. Change the 7 in 274638 and observe its contribution. 7. Contrast 40009 with the incorrect 409. 8. Check numeral reading, writing and digit value. 9. Recap grouping and zero placeholders.

### L02 — Compare and order whole numbers

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U01. **Prerequisites:** L01. **Manipulatives:** `place-value`, `number-line`. **References:** P3 1.1E: N5.1F; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L02-A | `relation` | Compare values. Draw a,b=I[0,1000000]; return relation `<`, `=` or `>` from exact integer comparison. | 56091 compared with 56109 → `<`; equal operands → `=`. |
| L02-B | `list` | Order four values. Draw b=I[0,999970]; shuffle [b,b+1,b+10,b+20]; answer ascending integer list. | [8021,8102,8012,8002] → [8002,8012,8021,8102]; preserve leading zeroes only as formatting, not value. |
| L02-C | `rational` | Find the smallest missing digit making an inequality true. Draw a=I[100,9999], d=I[0,8]; ask for x in 10a+x > 10a+d; answer d+1. | 456x > 4567 → x=8; d=8 → x=9. |

**Storyboard:** 1. Compare two stadium attendance counts. 2. Recall each column’s value. 3. Scan 56091 and 56109 from the left. 4. Resolve the first unequal digit. 5. Sort four number cards. 6. Move x in 456x. 7. Correct the claim that more nonzero digits always means larger. 8. Check comparison, ordering and missing digit. 9. Recap leftmost difference and equality.

### L03 — Round and bound whole numbers

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U01. **Prerequisites:** L01, L02. **Manipulatives:** `number-line`, `place-value`. **References:** P3 1.1G: N5.1G; `public-topic-reference` for 10/100/1000; 10000/100000 and inverse rounding bounds are `requested-extension` until verified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L03-A | `rational` | Round to 10 or 100. Draw n=I[0,1000000], k=Pick{10,100}; answer k×floor((n+k/2)/k). | 7850 to 100 → 7900; exact halfway rounds upward. |
| L03-B | `rational` | Round to 1000, 10000 or 100000. Draw n=I[0,1000000], k from that set; use the same integer rule. | 736481 to 1000 → 736000; 999999 to 100000 → 1000000. |
| L03-C | `tuple` | Find integer rounding bounds. Draw k=Pick{10,100,1000}, j=I[1,1000000/k-1], m=jk; answer tuple [m-k/2,m+k/2-1]. | Integers rounding to 43000 at 1000 → [42500,43499]; upper endpoint plus one rounds higher. |

**Storyboard:** 1. Estimate a crowd near 8000. 2. Locate adjacent multiples of 100. 3. Mark the midpoint. 4. Round 7850 to 7900. 5. Round 736481 to 736000. 6. Drag values across a midpoint. 7. Correct rounding 7850 downward. 8. Check two rounding tasks and interval endpoints. 9. Recap nearest multiple and midpoint convention.

### L04 — Negative numbers and zero

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U02. **Prerequisites:** L02. **Manipulatives:** `number-line`, `measurement`. **References:** P3 1.1D/F: N5.1H, N5.1I; `public-topic-reference`; calculation depth is product-defined.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L04-A | `rational` | Represent a value below zero. Draw depth=I[1,30]; display thermometer degrees below zero; answer −depth. | 4°C below zero → −4°C; use a separate zero fixture. |
| L04-B | `list` | Order signed integers. Draw a=I[-30,-1], b=I[0,30], c=a-1; shuffle [a,b,c,0], permitting a repeated zero; accept nondecreasing values. | [2,−4,0,−1] → [−4,−1,0,2]; zero ties accepted. |
| L04-C | `rational` | Count across zero. Draw a=I[-20,-1], positive endpoint b=I[1,20]; start at a and move b−a steps right; answer b. | −4 + 7 → 3; −1 + 1 → 0 in boundary corpus. |

**Storyboard:** 1. Show a cold morning at −4°C. 2. Identify zero as reference. 3. Arrange signed values left to right. 4. Compare −9 with −3. 5. Move seven steps from −4. 6. Adjust the temperature slider across zero. 7. Correct “−9 is larger because 9 is larger.” 8. Check signed context, order and movement. 9. Recap left means smaller.

### L05 — Roman numerals

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U02. **Prerequisites:** L01. **Manipulatives:** `roman`, `place-value`. **References:** officialCodes=[]; `requested-extension`; no verified Year 5 code assigned.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L05-A | `rational` | Read a canonical Roman numeral. Draw n=I[1,1000]; render through greedy tokens M,CM,D,CD,C,XC,L,XL,X,IX,V,IV,I; answer n. | XLII → 42; M → 1000. |
| L05-B | `text` | Write a canonical Roman numeral. Draw n=I[1,1000]; compare trimmed uppercase text with the greedy encoder. | 944 → CMXLIV; reject zero and negative inputs. |
| L05-C | `choice` | Choose canonical subtractive notation. Pick pairs [(IV,IIII),(IX,VIIII),(XL,XXXX),(XC,LXXXX),(CD,CCCC),(CM,DCCCC)]; shuffle; answer first member of selected pair. | 9 → IX, not VIIII; lowercase input normalises to uppercase. |

**Storyboard:** 1. Read a clock showing XII. 2. Introduce I,V,X,L,C,D,M. 3. Combine additive token values. 4. Decode XLII. 5. Encode 944 as CMXLIV. 6. Arrange numeral tiles. 7. Replace VIIII with IX under the canonical convention. 8. Check reading, writing and canonical form. 9. Recap permitted subtractive pairs.

### L06 — Linear sequences

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U02. **Prerequisites:** L04, L05. **Manipulatives:** `sequence`, `number-line`. **References:** officialCodes=[] for Year 5; P3 2.1 gives later-year sequence references; `requested-extension`. No symbolic nth-term requirement.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L06-A | `rational` | Extend an increasing sequence. Draw a=I[0,500], d=I[1,25]; display a through a+3d; answer a+4d. | 125,150,175,200 → 225; d=1. |
| L06-B | `rational` | Identify a decreasing step. Draw d=I[1,20], b=I[0,100]; start a=b+5d; display four terms; answer signed step −d. | 92,85,78,71 → −7; later terms may reach zero. |
| L06-C | `rational` | Recover a missing internal term. Draw a=I[-20,100], d=Pick{−5,−2,2,5,10}, index j=I[1,3]; show five terms with j hidden; answer a+jd. | 3,8,□,18,23 → 13; negative-valued term supported. |

**Storyboard:** 1. Grow a row by five tiles. 2. Recall equal number-line jumps. 3. Derive the common difference. 4. Continue 125,150,175,200. 5. Find the −7 step in 92,85,78,71. 6. Fill a hidden sequence card. 7. Correct a guessed alternating rule when all supplied differences agree. 8. Check extension, decreasing step and missing term. 9. Recap checking every adjacent difference.

### L07 — Mental calculation and estimation

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U03. **Prerequisites:** L03, L06. **Manipulatives:** `number-line`, `place-value`. **References:** P3 1.2A/C/E: N5.2A, N5.2B, N5.2C, N5.2D; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L07-A | `rational` | Add by compensation. Draw h=I[1,9], t=I[1,10], delta=Pick{1,2}, b=I[1,99]; a=100h+10t−delta; answer a+b. | 398+57 → 455; compensate then undo the adjustment. |
| L07-B | `rational` | Find a missing addend using inverse subtraction. Draw a,b=I[0,900]; display a+□=a+b; answer b. | 174+□=510 → 336; a=0. |
| L07-C | `rational` | Estimate a sum or difference using stated rounding. Draw a,b=I[1000,9999]; choose sum or subtract smaller from larger; round each operand to 100 before computing. | 3481+2622 → 3500+2600=6100; distinguish estimate from exact 6103. |

**Storyboard:** 1. Price 398 plus 57 mentally. 2. Recall bridging to a multiple of ten. 3. Show compensation on a line. 4. Calculate 400+57−2. 5. Use 510−174 to find a missing addend. 6. Compare exact and estimated totals. 7. Correct forgetting to undo compensation. 8. Check compensation, inverse and estimation. 9. Recap choosing an efficient strategy.

### L08 — Formal column addition

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U03. **Prerequisites:** L07. **Manipulatives:** `column`, `base-ten`. **References:** P3 1.2A: N5.2A, N5.2B; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L08-A | `rational` | Add two aligned whole numbers. Draw a,b=I[0,500000]; answer a+b; render carry digits from column sums. | 48756+9687 → 58443; 0+500000. |
| L08-B | `rational` | Add three whole numbers. Draw a,b,c=I[0,300000]; answer a+b+c; carry may exceed one. | 487+658+875 → 2020; column total 27 carries 2. |
| L08-C | `rational` | Recover a missing addend in a column sum. Draw a=I[100,500000], b=I[0,500000]; show a+□=a+b; answer b. | 3876+□=9000 → 5124; b=0. |

**Storyboard:** 1. Combine two school stock deliveries. 2. Exchange ten counters for one higher unit. 3. Align place-value columns. 4. Add 48756 and 9687 with carries. 5. Add 487,658,875. 6. Toggle each carry independently. 7. Correct a shifted tens column. 8. Check two-addend, three-addend and missing-addend sums. 9. Recap alignment, exchange and inverse checking.

### L09 — Formal column subtraction

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U04. **Prerequisites:** L08. **Manipulatives:** `column`, `base-ten`. **References:** P3 1.2A/E: N5.2A, N5.2B, N5.2D; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L09-A | `rational` | Subtract with regrouping. Draw b,c=I[0,500000], a=b+c; ask a−b; answer c. | 7354−2867 → 4487; a=b yields zero. |
| L09-B | `rational` | Exchange across zeroes. Draw k=I[10,999], b=I[100,9999]; a=1000k+2; answer a−b. | 30002−8756 → 21246; 10002−9999 → 3. |
| L09-C | `list` | Check subtraction by addition. Draw b,c=I[0,500000], a=b+c; display a−b=c and ask which sum reconstructs a; answer unordered two-value list [c,b], accepting [b,c]. | 705−289=416 → 416+289=705; zero subtrahend. |

**Storyboard:** 1. Find remaining seats after tickets sell. 2. Recall renaming one hundred as ten tens. 3. Model exchange without changing total value. 4. Subtract 2867 from 7354. 5. Subtract 8756 from 30002. 6. Animate the chain across zero columns. 7. Correct subtracting the smaller digit from the larger in each column. 8. Check ordinary subtraction, zero exchange and inverse. 9. Recap value preservation during exchange.

### L10 — Multistep addition and subtraction problems

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U04. **Prerequisites:** L09. **Manipulatives:** `fraction-bars`, `number-line`, `table`. **References:** P3 1.2D/E: N5.2D; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L10-A | `rational` | Solve receive-then-remove contexts. Draw start=I[100,10000], incoming=I[0,5000], removed=I[0,start+incoming]; answer start+incoming−removed. | 350+85−127 → 308; removal of the whole total gives zero. |
| L10-B | `rational` | Recover an initial quantity. Draw initial=I[100,5000], change=I[1,100], removed=I[1,100]; final=initial+change−removed; answer final−change+removed. | Final 308 after +85 and −127 → initial 350; order of inverse operations matters. |
| L10-C | `tuple` | Compare totals from two groups. Draw a,b,c,d=I[0,1000]; answer tuple[abs((a+b)−(c+d)),largerGroup], where largerGroup is `first`, `second` or `equal`. | Groups 235+168 and 190+176 → [37,first]; equal totals → [0,equal]. |

**Storyboard:** 1. Follow library books received and lent. 2. Identify the starting amount. 3. Draw a part-whole bar. 4. Solve 350+85−127. 5. Reverse the story from final 308. 6. Compare two grouped totals. 7. Correct choosing operations from isolated keywords. 8. Check forward, inverse and comparison contexts. 9. Recap modelling quantities before calculating.

### L11 — Factors and multiples

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U05. **Prerequisites:** L10. **Manipulatives:** `arrays`, `factor-grid`, `number-line`. **References:** P3 1.3A/C: N5.3A; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L11-A | `pairs` | List factor pairs. Draw n=I[2,120]; enumerate a from 1 to floor(sqrt(n)) with n%a=0; answer pairs [a,n/a]. | 36 → [1,36],[2,18],[3,12],[4,9],[6,6]; square pair occurs once. |
| L11-B | `list` | Generate positive multiples. Draw n=I[2,12]; answer [n,2n,3n,4n,5n]. | Multiples of 7 → [7,14,21,28,35]; zero excluded because prompt says positive. |
| L11-C | `list` | Find common factors or positive common multiples. Pick query factors/multiples. Factors: draw a,b=I[2,120]; return sorted divisors of gcd(a,b). Multiples: draw a,b=I[2,12]; m=ab/gcd(a,b); return[m,2m,3m]. | Common factors of12,18 →[1,2,3,6]; common multiples of4,6 →[12,24,36]; coprime inputs have only common factor1. |

**Storyboard:** 1. Arrange 36 counters into rectangles. 2. Recall multiplication facts to 12×12. 3. Match paired side lengths. 4. List all factors of 36. 5. Intersect factors of 12 and 18. 6. Highlight repeated jumps of seven. 7. Correct confusing factors with multiples. 8. Check pairs, multiples and common factors. 9. Recap division tests and shared factors.

### L12 — Primes, squares and cubes

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U05. **Prerequisites:** L11. **Manipulatives:** `factor-grid`, `arrays`, `solid`. **References:** P3 1.3D: N5.3K is `public-topic-reference`; square/cube calculation P3 1.3F N6.3B is `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L12-A | `choice` | Classify an integer as prime, composite or neither. Draw n=I[1,100]; primality requires n≥2 and no divisor 2 through floor(sqrt(n)). | 47 → prime; 1 → neither; 2 → prime. |
| L12-B | `rational` | Calculate a square number. Draw n=I[0,12]; answer n×n; visual contains n rows and n columns. | 7² → 49; 0² → 0. |
| L12-C | `rational` | Calculate a cube number. Draw n=I[0,10]; answer n×n×n; visual has n layers of n² cubes. | 3³ → 27; 1³ → 1. |

**Storyboard:** 1. Ask which counter counts have only one rectangle arrangement. 2. Recall factor pairs. 3. Sieve primes through 100. 4. Prove 47 is prime and 1 is neither. 5. Build 7² and 3³. 6. Change array sides and cube layers. 7. Correct 3³=9 and “1 is prime.” 8. Check classification, square and cube. 9. Recap exponent meanings.

### L13 — Multiply and divide by powers of ten

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U06. **Prerequisites:** L12. **Manipulatives:** `place-value`, `base-ten`. **References:** P3 1.3J: N5.3G; `public-topic-reference`; three-place decimals are `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L13-A | `rational` | Multiply an exact decimal by 10,100 or 1000. Draw d=Pick{1,10,100,1000}, k=Pick{10,100,1000}, n=I[0,min(100000,floor(1000000d/k))]; answer nk/d. | 4.08×100 → 408; 0.007×1000 → 7. |
| L13-B | `rational` | Divide a whole number by 10,100 or 1000. Draw n=I[0,1000000], k from that set; answer n/k, with at most three decimal places. | 520÷100 → 5.2; 1÷1000 → 0.001. |
| L13-C | `rational` | Identify the scale factor. Draw n=I[1,999], d=Pick{1,10,100}, k=Pick{10,100,1000}; show n/d × □ = nk/d; answer k. | 0.36×□=36 → 100; disallow n=0 because factor would be ambiguous. |

**Storyboard:** 1. Scale 4.08 by one hundred. 2. Recall adjacent place values. 3. Move digit tiles while fixed column labels remain. 4. Show 4.08×100=408. 5. Show 520÷100=5.2. 6. Test a tiny decimal and a missing factor. 7. Correct adding zeroes mechanically to 4.08. 8. Check multiplication, division and factor. 9. Recap each step’s factor of ten.

### L14 — Formal multiplication

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U06. **Prerequisites:** L13. **Manipulatives:** `arrays`, `column`. **References:** P3 1.3G: N5.3D; `public-topic-reference`; requested maximum is four digits by two digits.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L14-A | `rational` | Multiply by one digit. Draw a=I[100,9999], b=I[0,9]; answer ab with per-column carries. | 1304×7 → 9128; multiplier 0. |
| L14-B | `rational` | Multiply by two digits. Draw a=I[100,9999], b=I[10,99]; answer ab, using a×ones plus a×tens×10. | 2345×23 → 53935; 9999×99 → 989901. |
| L14-C | `rational` | Supply the tens partial product. Draw a=I[100,9999], t=I[1,9], u=I[0,9]; multiplier=10t+u; answer 10at. | Tens row for 234×16 → 2340; u=0 still requires the tens place. |

**Storyboard:** 1. Count 23 boxes containing 2345 pieces. 2. Recall distributive partitioning. 3. Draw an area model. 4. Work 1304×7. 5. Work 2345×23 using 46900+7035. 6. Reveal the two partial products independently. 7. Correct omitting the tens zero. 8. Check short multiplication, long multiplication and tens row. 9. Recap place value in partial products.

### L15 — Short division and remainders

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U06. **Prerequisites:** L14. **Manipulatives:** `column`, `arrays`, `base-ten`. **References:** P3 1.3K: N5.3E, N5.3F; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L15-A | `rational` | Divide exactly by one digit. Draw d=I[2,9], q=I[0,999]; n=dq; answer q. | 864÷6 → 144; 0÷7 → 0. |
| L15-B | `tuple` | Return quotient and remainder. Draw d=I[2,9], q=I[0,999], r=I[1,d−1]; n=dq+r; answer tuple [q,r]. | 941÷7 → [134,3]; n<d yields quotient 0. |
| L15-C | `rational` | Express a remainder as a fraction. Use d=I[2,9], q=I[1,999], r=I[1,d−1]; answer q+r/d in requested mixed form. | 19÷4 → 4 3/4; reduce r/d when it has common factors. |

**Storyboard:** 1. Share 864 counters among six groups. 2. Recall related multiplication facts. 3. Partition by place value. 4. Perform short division 864÷6. 5. Divide 941 by 7 and check 134×7+3. 6. Convert a remainder to equal fractional parts. 7. Correct a remainder at least as large as the divisor. 8. Check exact, remainder and fractional forms. 9. Recap n=dq+r and 0≤r<d.

### L16 — Remainders in context and operation order

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U06. **Prerequisites:** L15. **Manipulatives:** `arrays`, `sequence`, `fraction-bars`. **References:** P3 1.4B/D N5.4A and P4 p2 N5.4B; `public-topic-reference`. Do not invent a corrected code for P3’s anomalous N5.2I.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L16-A | `rational` | Round group count upward when every person must fit. Draw people=I[1,200], capacity=I[2,12]; answer ceil(people/capacity). | 29 people, 4 seats → 8 cars; exact division does not add another car. |
| L16-B | `rational` | Count complete groups. Draw n=I[1,200], group=I[2,12]; answer floor(n/group). | 29 beads, 4 per bracelet → 7 complete bracelets; n<group → 0. |
| L16-C | `rational` | Apply precedence for four operations. Pick expression a+b×c, a−(bc)÷b, or (ab)÷b×c with a=I[20,50], b,c=I[1,9]; answer a+bc, a−c, or ac. Parentheses here describe generation, not displayed grouping. | 4+3×5 → 19; 24÷4×2 → 12; no zero divisors. |

**Storyboard:** 1. Seat 29 pupils in four-seat cars. 2. Recall quotient and remainder. 3. Model complete versus sufficient groups. 4. Explain eight cars but seven complete bracelets. 5. Calculate 4+3×5. 6. Reorder operation cards and observe different results. 7. Correct blindly rounding every remainder upward. 8. Check ceiling, floor and precedence. 9. Recap letting context determine the remainder treatment.

### L17 — Equivalent fractions and simplest form

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U07. **Prerequisites:** L11. **Manipulatives:** `fraction-bars`, `number-line`. **References:** P3 1.5A: N5.5D; `public-topic-reference`; simplest-form enforcement is a product rule when requested.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L17-A | `rational` | Complete an equivalent numerator. Draw d=I[2,12], n=I[1,d−1], k=I[2,8]; show n/d=□/(dk); answer nk. | 3/5=□/20 → 12; both parts scale by the same factor. |
| L17-B | `rational` | Reduce a fraction. Draw d=I[2,12], n=I[1,d], k=I[2,8]; present nk/dk; answer rational in coprime form. | 18/24 → 3/4; 12/12 → 1. |
| L17-C | `rational` | Complete an equivalent denominator. Draw d=I[2,12], n=I[1,d−1], k=I[2,8]; show n/d=(nk)/□; answer dk. | 2/7=6/□ → 21; denominator cannot be zero. |

**Storyboard:** 1. Share equal-sized chocolate bars in different partitions. 2. Recall numerator and denominator. 3. Overlay 3/5 and 12/20. 4. Scale both numbers by four. 5. Reduce 18/24 by six. 6. Split each strip into equal subparts. 7. Correct changing only the denominator. 8. Check missing numerator, simplest form and denominator. 9. Recap equal value with different partitions.

### L18 — Compare and order fractions

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U07. **Prerequisites:** L17. **Manipulatives:** `fraction-bars`, `number-line`. **References:** P3 1.5D: N5.5C, N5.5F; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L18-A | `relation` | Compare equal-denominator fractions. Draw d=I[2,12], a,b=I[0,2d]; answer relation between a/d and b/d. | 5/9 compared with 7/9 → `<`; equal numerators → `=`. |
| L18-B | `relation` | Compare related-denominator fractions. Draw d=I[2,6], k=I[2,3], a=I[0,d], b=I[0,kd]; compare ak with b. | 2/3 compared with 5/6 → `<`; 2/3 and 4/6 → `=`. |
| L18-C | `list` | Order three distinct fractions. Select three distinct entries from {1/6,1/4,1/3,1/2,2/3,3/4,5/6,5/4}; shuffle; compare by cross-products. | [5/4,1/4,3/4] → [1/4,3/4,5/4]; include a value greater than one. |

**Storyboard:** 1. Compare two equal-sized cakes’ shares. 2. Recall equal wholes. 3. Align fraction bars. 4. Compare 5/9 and 7/9. 5. Rewrite 2/3 as 4/6 before comparing with 5/6. 6. Place improper and proper fractions on a line. 7. Correct “the larger denominator always means larger.” 8. Check both comparisons and ordering. 9. Recap using a common unit.

### L19 — Mixed numbers and improper fractions

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U07. **Prerequisites:** L18. **Manipulatives:** `fraction-bars`, `number-line`. **References:** P3 1.5C: N5.5G; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L19-A | `rational` | Convert mixed to improper form. Draw d=I[2,12], w=I[1,5], n=I[1,d−1]; answer (wd+n)/d in requested improper form. | 2 2/5 → 12/5; numerator must include every whole. |
| L19-B | `rational` | Convert improper to mixed form. Draw d=I[2,12], numerator n=I[d,6d]; answer floor(n/d) and reduced remainder n%d over d. | 17/6 → 2 5/6; 18/6 → 3. |
| L19-C | `rational` | Locate an improper fraction. Draw d=Pick{2,3,4,5,6}, w=I[1,4], r=I[1,d−1]; answer exact point w+r/d on a line marked in dths. | 7/4 → 1.75; line must extend beyond the target whole. |

**Storyboard:** 1. Count two full pizzas and two fifths. 2. Recall one whole equals d/d. 3. Join all fractional parts. 4. Convert 2 2/5 to 12/5. 5. Group 17 sixths into two wholes and five sixths. 6. Drag 7/4 onto the number line. 7. Correct adding the whole directly to the numerator. 8. Check both conversions and position. 9. Recap grouping and remainders.

### L20 — Fractions of quantities

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U07. **Prerequisites:** L15, L19. **Manipulatives:** `fraction-bars`, `arrays`. **References:** P3 1.5E: N5.5A, N5.5B; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L20-A | `rational` | Find a unit fraction. Draw d=I[2,12], group=I[1,20], quantity=d×group; answer group. | 1/6 of 42 → 7; quantity exactly divisible by denominator. |
| L20-B | `rational` | Find a non-unit fraction. Draw d=I[3,12], n=I[2,d−1], group=I[1,20]; quantity=d×group; answer n×group. | 5/8 of 48 → 30; fraction less than one. |
| L20-C | `rational` | Find the remaining quantity after a fraction is used. Draw d=I[2,12], n=I[1,d−1], group=I[1,20]; answer (d−n)×group. | Use 3/5 of 35 L → 14 L remain; preserve the unit. |

**Storyboard:** 1. Share 42 objects into six groups. 2. Recall division as equal sharing. 3. Mark one unit fraction. 4. Find 1/6 of 42. 5. Find 5/8 of 48 by dividing then multiplying. 6. Select three fifths of 35 litres. 7. Correct multiplying by the denominator. 8. Check unit, non-unit and remaining fractions. 9. Recap divide by denominator, multiply by numerator.

### L21 — Add and subtract fractions

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U07. **Prerequisites:** L20. **Manipulatives:** `fraction-bars`, `number-line`. **References:** P3 1.5F: N5.5G, N5.5H; P4 p5 directly supports common-denominator mixed/fraction work. Related-denominator depth remains scope-unverified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L21-A | `rational` | Add or subtract equal-denominator fractions. Draw d=I[2,12],a,b=I[1,d−1],operation=Pick{add,subtract}; addition gives(a+b)/d; subtraction displays max(a,b)/d−min(a,b)/d. Return reduced result. | 3/7+2/7 →5/7; 5/6+5/6 →5/3; 5/7−2/7 →3/7. |
| L21-B | `rational` | Add or subtract related-denominator fractions. Draw d=I[2,6],a=I[1,d−1],operation=Pick{add,subtract}; addition draws b=I[1,2d−1],subtraction draws b=I[1,2a]; answer(2a+b)/(2d) or(2a−b)/(2d),reduced. | 1/3+1/6 →1/2; 2/3−1/6 →1/2; subtraction can yield zero. |
| L21-C | `rational` | Add a fraction to, or subtract a fraction from, a mixed number. Draw d=I[2,12],w=I[1,5],operation=Pick{add,subtract}. Addition draws a=I[0,d−1],b=I[1,d−1]; subtraction draws a=I[0,d−2],b=I[a+1,d−1] and requires exchange. Answer (wd+a+b)/d or(wd+a−b)/d in reduced mixed form; use an integer for zero remainder and a proper fraction when the whole part is zero. | 3 1/5−3/5 →2 3/5; 2 1/5+3/5 →2 4/5; 1 4/5+1/5 →2; 1 0/5−3/5 →2/5. |

**Storyboard:** 1. Join fraction strips. 2. Recall equivalent fractions. 3. Rename parts to a common denominator. 4. Add 3/7+2/7 and 1/3+1/6. 5. Exchange a whole in 3 1/5−3/5 and add 2 1/5+3/5. 6. Move parts between wholes. 7. Correct 1/3+1/6=2/9. 8. Check same-denominator, related-denominator and mixed-number operations. 9. Recap common units and simplification.

### L22 — Multiply fractions by whole numbers

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U07. **Prerequisites:** L21. **Manipulatives:** `fraction-bars`, `arrays`. **References:** officialCodes=[] for verified Year 5 multiplication scope; `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L22-A | `rational` | Multiply a proper fraction by an integer. Draw d=I[2,12], n=I[1,d−1], k=I[0,9]; answer kn/d, reduced. | 3×2/7 → 6/7; k=0 → 0. |
| L22-B | `rational` | Multiply a mixed number by an integer. Draw d=I[2,8], w=I[1,4], n=I[1,d−1], k=I[2,5]; answer k(wd+n)/d. | 3×1 1/4 → 3 3/4; whole and fractional parts both multiplied. |
| L22-C | `rational` | Find a repeated fractional measure. Draw d=Pick{2,4,5,10}, n=I[1,d−1], k=I[2,8]; quantity per container n/d L; answer kn/d L. | Three 3/4 L containers → 2 1/4 L; equivalent rational or decimal allowed when exact. |

**Storyboard:** 1. Combine three portions of two sevenths. 2. Recall multiplication as repeated addition. 3. Display k identical fraction strips. 4. Calculate 3×2/7. 5. Calculate 3×1 1/4. 6. Fill three three-quarter-litre vessels. 7. Correct multiplying both numerator and denominator. 8. Check proper, mixed and measurement contexts. 9. Recap multiplying the quantity of equal parts.

### L23 — Decimals to three places

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U08. **Prerequisites:** L13, L22. **Manipulatives:** `place-value`, `hundred-grid`, `number-line`. **References:** P3 1.1C,1.5G: N5.1D, N5.5L support related decimal work; third-place scope is `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L23-A | `rational` | Identify tenths, hundredths or thousandths. Draw n=I[0,99999], represent n/1000; position p=Pick{1,2,3}; answer the selected digit’s rational value. | Thousandths digit in 8.046 has value 0.006; missing displayed places pad with zeroes. |
| L23-B | `rational` | Write a decimal from place-value language. Draw whole=I[0,99], fraction=I[0,999]; say whole and fraction thousandths; answer whole+fraction/1000. | “Six and thirty-five thousandths” → 6.035; six thousandths → 0.006. |
| L23-C | `list` | Order decimals of different displayed precision. Pick three distinct values from {0.09,0.19,0.68,0.7,0.705,0.75,0.9}; shuffle; answer ascending values. | [0.7,0.68,0.705] → [0.68,0.7,0.705]; 0.7=0.700 is a separate equality test. |

**Storyboard:** 1. Measure a length of 8.046 units. 2. Recall tenths and hundredths. 3. Subdivide one hundredth into ten thousandths. 4. Identify 0.006 in 8.046. 5. Build 6.035 from words. 6. Align decimal cards with trailing zeroes. 7. Correct comparing only the number of digits. 8. Check digit value, writing and ordering. 9. Recap each decimal position’s scale.

### L24 — Decimal calculations and rounding

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U08. **Prerequisites:** L23. **Manipulatives:** `column`, `number-line`, `place-value`. **References:** P3 1.5H: N5.5M for related addition/subtraction; three-place arithmetic and rounding precision are `requested-extension` where unverified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L24-A | `rational` | Add decimals using scaled integers. Draw a,b=I[0,99999]; display a/1000+b/1000; answer (a+b)/1000. | 7.6+0.85 → 8.45; 0.1+0.2 → 0.3 exactly. |
| L24-B | `rational` | Subtract decimals with exchange. Draw b,c=I[0,99999]; a=b+c; answer a/1000−b/1000=c/1000. | 6.2−1.75 → 4.45; 4.000−0.001 → 3.999. |
| L24-C | `rational` | Round to one or two decimal places. Draw n=I[0,99999], p=Pick{1,2}; input n/1000; round n to nearest 10^(3−p), half upward, then divide by 1000. | 4.625 to two places → 4.63; 9.995 → 10.00 in two-place display. |

**Storyboard:** 1. Combine decimal lengths. 2. Recall matching place-value columns. 3. Pad equivalent trailing zeroes. 4. Add 7.60+0.85. 5. Exchange in 6.20−1.75. 6. Zoom into rounding midpoint 4.625. 7. Correct aligning rightmost digits instead of decimal places. 8. Check addition, subtraction and rounding. 9. Recap exact scaled arithmetic and stated precision.

### L25 — Percentage equivalents

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U08. **Prerequisites:** L17, L24. **Manipulatives:** `hundred-grid`, `fraction-bars`. **References:** P2 percentages Year 6; P3 1.6A–C: N6.6A, N6.6B, N6.6C; `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L25-A | `rational` | Convert a fraction to a percentage. Draw d=Pick{2,4,5,10,20,25,50,100}, n=I[0,d]; answer 100n/d percent. | 3/4 → 75%; 0/5 → 0%. |
| L25-B | `rational` | Convert a percentage to a decimal. Draw p=I[0,100]; answer p/100. | 7% → 0.07; 100% → 1. |
| L25-C | `tuple` | Give equivalent fraction and decimal. Draw p=Pick{1,5,10,20,25,50,75,100}; answer tuple [reduced p/100, decimal p/100]. | 25% → [1/4,0.25]; fractional answer must be simplest form. |

**Storyboard:** 1. Shade a quarter of a hundred-square. 2. Recall hundredths. 3. Introduce percent as out of one hundred. 4. Convert 3/4 to 75%. 5. Convert 7% to 0.07. 6. Match fraction, decimal and percent cards. 7. Correct 7%=0.7. 8. Check all three conversions. 9. Recap equal quantities in different notation.

### L26 — Percentages in problems

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U08. **Prerequisites:** L20, L25. **Manipulatives:** `hundred-grid`, `fraction-bars`, `money`. **References:** P3 1.6D/E: N6.6D; `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L26-A | `rational` | Find a percentage of a whole quantity. Draw p=Pick{1,5,10,20,25,50,75,100}, k=I[1,50]; quantity=100k; answer pk. | 25% of 240 → 60 as case 0; 100% leaves quantity unchanged. |
| L26-B | `rational` | Calculate a discounted price. Draw original=100k minor units with k=I[1,500], p=Pick{5,10,20,25,50}; discounted minor units=original×(100−p)/100; answer that value divided by100 QAR. | QAR 80 with 25% discount → QAR 60; display exactly two money decimals. |
| L26-C | `rational` | Find the remaining percentage amount. Draw p=Pick{10,20,25,50,60,75}, k=I[1,50]; total=100k; answer (100−p)k. | 60% of 250 seats occupied → 100 empty as case 0; distinguish occupied from empty. |

**Storyboard:** 1. Inspect a 25% price reduction. 2. Recall common percentage fractions. 3. Partition a bar into four equal quarters. 4. Find 25% of 240. 5. Reduce QAR 80 to QAR 60. 6. Toggle used and remaining proportions. 7. Correct reporting the discount as the final price. 8. Check quantity, discount and complement. 9. Recap identifying the original whole.

### L27 — Metric length

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U09. **Prerequisites:** L13, L24. **Manipulatives:** `measurement`, `number-line`. **References:** P3 3.1A/E: G5.1B, G5.1C; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L27-A | `rational` | Convert larger length units to smaller. Pick pair m→cm factor100, cm→mm factor10, km→m factor1000; draw n=I[0,10000], value=n/100; answer value×factor. | 2.75 m → 275 cm; 0.04 m → 4 cm. |
| L27-B | `rational` | Convert smaller units to larger. Reverse the three pairs; draw n=I[0,100000]; answer n/factor. | 3250 m → 3.25 km; 1 mm → 0.1 cm. |
| L27-C | `rational` | Subtract mixed-unit lengths. Draw metres=I[1,20], centimetres=I[0,100×metres]; answer 100×metres−centimetres cm. | 2 m−45 cm → 155 cm; equal quantities leave zero. |

**Storyboard:** 1. Measure a ribbon in metres and centimetres. 2. Recall a ruler’s unit. 3. Connect mm,cm,m,km by exact factors. 4. Convert 2.75 m to 275 cm. 5. Convert 3250 m to 3.25 km. 6. Compare a ruler measurement beginning away from zero. 7. Correct confusing measurement endpoint with length. 8. Check both conversion directions and mixed subtraction. 9. Recap converting before calculating.

### L28 — Mass, capacity and scales

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U09. **Prerequisites:** L27. **Manipulatives:** `measurement`, `number-line`. **References:** P3 3.1A/E: G5.1B, G5.1C; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L28-A | `rational` | Convert kilograms and grams. Draw n=I[0,20000], direction=Pick{kg-to-g,g-to-kg}; kg→g uses n/1000 kg and returns n g; reverse returns n/1000 kg. | 1.45 kg → 1450 g; 850 g → 0.85 kg. |
| L28-B | `rational` | Convert litres and millilitres. Draw n=I[0,20000], direction=Pick{l-to-ml,ml-to-l}; use 1000 mL=1 L. | 2.3 L → 2300 mL; 125 mL → 0.125 L. |
| L28-C | `rational` | Read an analogue scale. Draw step=Pick{100,200,500}, divisions=Pick{2,4,5,10}, start=step×I[0,10], index=I[0,divisions]; answer start+index×step/divisions. | Labels 400 and 600 g, four subdivisions, index3 → 550 g as case 0; endpoint index0. |

**Storyboard:** 1. Compare a bag’s grams and kilograms. 2. Recall one thousand smaller units. 3. Build mass and capacity conversion bars. 4. Convert 1.45 kg. 5. Read 550 g between two labels. 6. Pour 125 mL into a calibrated vessel. 7. Correct treating intervals as the number of tick marks. 8. Check mass, capacity and scale reading. 9. Recap equal divisions and correct unit names.

### L29 — Common imperial equivalences

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U09. **Prerequisites:** L28. **Manipulatives:** `measurement`, `table`. **References:** officialCodes=[] for verified Year 5; P4 p3 G6.3D supports later-year miles/kilometres; `requested-extension`. Every prompt supplies its conversion factor.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L29-A | `rational` | Apply an exact length equivalence. Pick ft→in factor12 or in→cm factor127/50; draw n=I[1,24]; answer n×factor. | 6 in → 15.24 cm; 3 ft → 36 in. |
| L29-B | `rational` | Estimate miles in kilometres. Draw n=I[1,100]; explicitly use 1 mile≈1.6 km; answer 8n/5 km and mark approximate. | 5 miles ≈8 km; never label the teaching approximation exact. |
| L29-C | `rational` | Apply supplied approximate mass/capacity equivalences. Pick lb→g factor450 or UK pint→mL factor568; draw n=I[1,20]; answer n×factor. | 2 lb≈900 g; 3 UK pints≈1704 mL; do not substitute US pints. |

**Storyboard:** 1. Read a distance sign in miles. 2. Distinguish exact equals from approximate equals. 3. Display the supplied conversion table. 4. Convert six inches exactly. 5. Estimate five miles as eight kilometres. 6. Compare two pounds and three UK pints using supplied factors. 7. Correct mixing UK and US pint conventions. 8. Check exact length and both approximation families. 9. Recap naming the unit system and precision.

### L30 — Money calculations

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U09. **Prerequisites:** L24, L29. **Manipulatives:** `money`, `table`, `column`. **References:** P3 1.2B: G5.1A, N5.5M; `public-topic-reference`; currency is QAR by product choice.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L30-A | `rational` | Add prices. Draw three integer minor-unit prices a,b,c=I[0,9999]; answer(a+b+c)/100 QAR, computed entirely in minor units. | QAR 12.75+8.60+3.65 → QAR 25.00; zero-price item. |
| L30-B | `rational` | Calculate change. Draw cost=I[1,9999]; tender=1000×ceil(cost/1000); answer(tender−cost)/100 QAR. | QAR 50.00−28.90 → QAR 21.10 as case 0; exact tender gives zero. |
| L30-C | `rational` | Calculate a repeated item cost. Draw price=I[1,5000] minor units, quantity=I[1,12]; answer price×quantity/100 QAR. | Four items at QAR 3.50 → QAR 14.00; no binary floating-point money arithmetic. |

**Storyboard:** 1. Build a three-item school shop basket. 2. Recall riyals and hundredths. 3. Align price decimals. 4. Total 12.75+8.60+3.65. 5. Find change from QAR 50 for QAR 28.90. 6. Change item quantity in the basket. 7. Correct omitting a trailing zero from money display. 8. Check total, change and repeated cost. 9. Recap checking affordability and unit price.

### L31 — Rectilinear perimeter

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U10. **Prerequisites:** L27, L30. **Manipulatives:** `rectilinear`, `measurement`. **References:** P3 3.2H: G5.1H, G5.1I; `public-topic-reference`; composite-shape depth remains scope-unverified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L31-A | `rational` | Find rectangle perimeter. Draw W,H=I[1,20]; answer 2(W+H) linear units. | 8 cm by 5 cm → 26 cm; square W=H. |
| L31-B | `rational` | Find a composite boundary. Draw W=I[5,20], H=I[4,20], cutWidth=I[1,W−2], depth=I[1,H−1]; remove a top notch starting x=1; answer 2(W+H)+2depth. | 10×6 rectangle, 3-wide notch depth2 → 36; width does not add twice to perimeter. |
| L31-C | `rational` | Infer a missing rectilinear side. Draw W=I[5,20], H=I[4,20], a=I[1,W−1], b=I[1,H−1]; remove top-right a×b corner; hidden horizontal segment=W−a. | Outer width6, cut width2 → hidden length4; perimeter of 6×4 corner-cut shape remains20. |

**Storyboard:** 1. Fence a notched garden. 2. Recall perimeter follows the boundary. 3. Trace every outside edge once. 4. Find 26 cm around an 8×5 rectangle. 5. Find 36 units around the notched 10×6 shape. 6. Toggle a hidden side and infer it from total width. 7. Correct including an interior construction line. 8. Check rectangle, notch and missing side. 9. Recap linear units and complete boundary tracing.

### L32 — Area of rectangles and irregular shapes

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U10. **Prerequisites:** L31. **Manipulatives:** `rectilinear`, `hundred-grid`. **References:** P3 3.2H: G5.1H, G5.1I; `public-topic-reference`; irregular estimation is a required product extension until verified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L32-A | `rational` | Calculate rectangle area. Draw W,H=I[1,20]; answer WH square units. | 9 cm×4 cm → 36 cm²; distinguish 26 cm perimeter. |
| L32-B | `rational` | Calculate a rectilinear composite area. Draw W=I[5,20], H=I[4,20], a=I[1,W−1], b=I[1,H−1]; answer WH−ab. | 6×4 rectangle minus 2×1 corner → 22 square units; cutout strictly smaller than whole. |
| L32-C | `rational` | Estimate an irregular area by the stated half-square method. Use five adjacent unit-width columns i=0,1,2,3,4. Set b0=1; draw b1,b2,b3,b4 from{0,1},then t0,t1,t2,t3,t4 from{0,1},then each ni=I[1,5−bi−ti] in increasing i order. Column i spans x=i to i+1, bottom y=bi/3, top y=bi+ni+2ti/3. The union lies inside a5×5 grid and is connected. Full cells are(i,j) for j=bi through bi+ni−1; include partial cell(i,0) when bi=1 and partial cell(i,bi+ni) when ti=1. Build the outer boundary by following the top staircase left to right, then the bottom staircase right to left, removing consecutive duplicate vertices. Answer Σni+Σ(bi+ti)/2; each partial cell is estimated as one half although its actual covered area is two thirds. | n=[3,3,3,5,3],b=t=[1,1,1,0,0] gives17 full and6 partial cells →approximately20 square units; actual area21 confirms that the answer is an estimate. Test the minimum-height column and columns reaching the top grid boundary. |

**Storyboard:** 1. Tile a rectangular floor. 2. Recall a square unit. 3. Organise cells into rows and columns. 4. Find 9×4=36 cm². 5. Subtract a corner’s area from 6×4. 6. Count full and partial boundary squares. 7. Correct reporting area in centimetres. 8. Check rectangle, composite and half-square estimate. 9. Recap exact area versus stated estimation method.

### L33 — Volume and capacity

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U10. **Prerequisites:** L28, L32. **Manipulatives:** `solid`, `measurement`. **References:** G5.1C supports capacity measurement; verified Year 5 volume code=[]; `requested-extension` for cube volume work.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L33-A | `rational` | Count unit cubes in full layers. Draw a,b,c=I[1,6]; answer abc cubic units from c layers of a×b cubes. | 3×2×2 arrangement → 12 unit cubes; count hidden cubes. |
| L33-B | `rational` | Estimate volume to nearest ten cubes. Draw a,b,c=I[1,8]; count=abc; answer 10×floor((count+5)/10). | 3×3×3 → approximately30 cubes; count5 rounds10. |
| L33-C | `rational` | Relate cubic centimetres and capacity. Draw n=I[1,5000]; select cm³→mL or mL→L; answer n mL or n/1000 L. | 1500 cm³ → 1500 mL =1.5 L; use internal capacity, not outer wall dimensions. |

**Storyboard:** 1. Fill a box with centimetre cubes. 2. Contrast area with occupied space. 3. Reveal each complete layer. 4. Count a 3×2×2 arrangement. 5. Link 1500 cm³ to 1.5 L. 6. Estimate a stack before revealing hidden cubes. 7. Correct counting only visible faces. 8. Check exact count, rounded estimate and capacity conversion. 9. Recap cubic units and container capacity.

### L34 — Clocks, time formats and duration

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U10. **Prerequisites:** L30, L33. **Manipulatives:** `clock`, `number-line`, `timetable`. **References:** P3 3.1C G5.1E; P4 p3 G5.1F, G5.1G; `public-topic-reference` without adopting P3’s anomalous N5.1G time code.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L34-A | `tuple` | Read an analogue clock to the minute. Draw hour=I[0,11], minute=I[0,59]; answer [hour==0?12:hour,minute]; hands use 30hour+minute/2 and 6minute degrees. | Hour between2 and3, minute hand at40 → 2:40; hour hand is not fixed to2. |
| L34-B | `text` | Convert 12-hour and 24-hour notation. Draw minutes=I[0,1439], direction=Pick{12-hour,24-hour}; derive hour, minute and am/pm arithmetically. | 00:15 →12:15 am; 12:00 →12:00 pm; 7:25 pm →19:25. |
| L34-C | `rational` | Calculate elapsed time including midnight. Draw start=I[0,1439], duration=I[1,180]; end=(start+duration)%1440; show next-day marker when needed; answer duration. | 23:45 to00:20 next day →35 min; same-day 10:48 to12:05 →77 min. |

**Storyboard:** 1. Plan a journey starting at 23:45. 2. Recall sixty minutes per hour. 3. Couple hour and minute hands. 4. Read 2:40 correctly. 5. Count 35 minutes across midnight. 6. Switch a clock between 12-hour and 24-hour displays. 7. Correct treating 1.30 hours as one hour thirty minutes. 8. Check clock reading, format conversion and duration. 9. Recap noon, midnight and day markers.

### L35 — Angles: the migrated reference lesson

**Duration:** 6 minutes 30 seconds instruction + 10 minutes practice. **Unit:** U11. **Prerequisites:** L01, L09, L34. **Manipulatives:** `protractor`, `polygon`. **References:** P3 3.3A G4.2A is revision; measurement and drawing G6.2B are `requested-extension`. Preserve the original nine scene IDs, animations, narration and 390-second timing through the reference adapter; corrections to mathematically incorrect labels or premature answer reveals are required.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L35-A | `choice` | Identify the vertex. Draw three distinct labels by seeded permutation of [A,B,C,D,E,F]; display angle XYZ with rays YX,YZ; answer choice Y. | Angle ABC → vertex B; rotating the diagram does not change the vertex. |
| L35-B | `choice` | Classify an angle. Draw θ=I[0,360]; answer zero if θ=0, acute if 0<θ<90, right if θ=90, obtuse if 90<θ<180, straight if θ=180, reflex if 180<θ<360, full-turn if θ=360. | 125° → obtuse; explicitly test 0,90,180,360 and reject nonfinite/out-of-range input. |
| L35-C | `choice` | Select the protractor scale whose zero lies on the starting ray. Draw baseline=Pick{left,right}, θ=I[10,170]; show both complementary scales; answer scale ID determined by its zero endpoint. | Rightward baseline and marks 40/140 → choose the scale beginning at right-hand zero, reading 40°; orientation, not the words inner/outer, determines correctness. |
| L35-D | `angle` | Measure a drawn angle. Draw θ=I[1,179], rotation=Pick{0,90,180,270}; compute both ray endpoints from θ and rotation; answer θ degrees. | Rays enclosing 65° →65°; a 90° angle is valid and labels remain hidden until submission. |
| L35-E | `angle` | Draw an angle to a target. Draw target=I[5,175]; submit the actual numeric ray angle; pass iff finite and abs(actual−target)≤3°. | Target65°, actual67° → correct; actual68.01° → incorrect; exact68° passes. |
| L35-F | `angle` | Find a reflex angle from its smaller counterpart. Draw small=I[1,179]; answer360−small. | Smaller angle115° → reflex245°; smaller0° or180° is outside this generator’s domain. |

**Storyboard:** 1. Original Scene1 [0,42): identify the shared vertex of two rays and preserve the 45° demonstration that changing ray length does not change the angle. 2. Scene2 [42,94): compare 0°,45°,90°,130°,180°,245° and360°. 3. Scene3 [94,130): inspect centre, baseline and the two protractor scales. 4. Scene4 [130,188): align centre/baseline and measure the original 60°,90°,120° and145° examples, using the zero on the appropriate baseline endpoint. 5. Scene5 [188,242): draw the original 65° acute angle and125° obtuse angle in ordered steps. 6. Scene6 [242,272): derive250° from360°−110°. 7. Scene7 [272,314): correct off-centre alignment, wrong zero and reversed scale. 8. Scene8 [314,368): pause first at314000ms for L35-A.v1 and L35-E.v1, seed20261206,index1; then preserve seven original checks, withholding answers until submission or explicit reveal. The extra checks assess the vertex and actual angle construction; original check4 already assesses scale choice, and original construction-choice items remain conceptual review. 9. Scene9 [368,390): recap vertex, classification, measuring, drawing and reflex subtraction. Centre alignment remains an exploratory interaction unless its coordinates are explicitly represented in the submitted model.

### L36 — Angle facts on lines and around points

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U11. **Prerequisites:** L35. **Manipulatives:** `protractor`, `polygon`. **References:** P3 3.3 angle-sum reference G6.2A; `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L36-A | `angle` | Complete adjacent angles on a straight line. Draw a=I[1,179]; answer180−a. | 125°+□=180° →55°; a=179 gives1°. |
| L36-B | `angle` | Complete three angles around a point. Draw a,b=I[10,170]; answer360−a−b, which remains20–340 inclusive. | 90°+125°+□=360° →145°; all sectors must exhaust one full turn. |
| L36-C | `angle` | Complete a partitioned right angle. Draw a=I[1,89]; answer90−a. | 37°+□=90° →53°; a=89 gives1°. |

**Storyboard:** 1. Open a hinged strip into a straight line. 2. Recall right, straight and full-turn angles. 3. Partition 180°,360° and90°. 4. Subtract125° from180°. 5. Subtract90° and125° from360°. 6. Drag a ray while its complementary sector updates. 7. Correct using180° for angles around a point. 8. Check straight-line, full-turn and right-angle totals. 9. Recap identifying the whole before subtracting.

### L37 — Triangles, quadrilaterals and line relationships

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U12. **Prerequisites:** L36. **Manipulatives:** `polygon`, `protractor`, `measurement`. **References:** P3 3.2A/C/E: G5.2B, G5.2C, G5.2G; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L37-A | `choice` | Classify a triangle using the stated criterion. Pick criterion sides/angles. Side templates: (k,k,k),(k,k,k+1), k=I[2,10], or(3k,4k,5k),k=I[1,5]. Angle templates: (60,60,60),(40,50,90),(30,40,110). Answer equilateral/isosceles/scalene or acute/right/obtuse respectively. | Sides5,5,6 →isosceles; angles30°,40°,110° →obtuse; side and angle classes can coexist. |
| L37-B | `choice` | Name a quadrilateral by its most specific category. Pick fixed vertices for square [(0,0),(4,0),(4,4),(0,4)], rectangle [(0,0),(6,0),(6,3),(0,3)], rhombus [(0,0),(3,4),(8,4),(5,0)], parallelogram [(0,0),(6,0),(8,3),(2,3)], trapezium [(0,0),(6,0),(4,3),(1,3)]; apply positive integer scale1–2. Answer the selected category. | 6×3 rectangle →rectangle; a square also satisfies rectangle/rhombus/parallelogram properties, but its most specific label is square. |
| L37-C | `choice` | Recognise parallel/perpendicular/neither line pairs. Choose nonzero directions independently from [(1,0),(0,1),(1,1),(2,1)]; parallel iff cross-product0, perpendicular iff dot-product0, otherwise neither. | (1,0) and(0,1) →perpendicular; (1,1) and(2,1) →neither; displaced equal directions remain parallel. |

**Storyboard:** 1. Sort a mixed tray of triangle and quadrilateral cards. 2. Recall sides, vertices and right angles. 3. Separate classification by sides from classification by angles. 4. Classify a5,5,6 triangle. 5. Classify a6×3 rectangle and its parallel sides. 6. Rotate shapes without changing their properties. 7. Correct calling every four-sided shape a square. 8. Check triangle category, most-specific quadrilateral and line relationship. 9. Recap using defining properties rather than orientation.

### L38 — Polygon names, regularity and symmetry

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U12. **Prerequisites:** L37. **Manipulatives:** `polygon`. **References:** P3 3.2A/G: G5.2C, G5.2F are `public-topic-reference`; regularity P3 3.2D G6.2E is `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L38-A | `boolean` | Decide whether a polygon is regular. Pick equal-angle/equal-side regular n-gon n=I[3,8], nonsquare rectangle6×3, or nonright rhombus with vertices[(0,0),(3,4),(8,4),(5,0)]; answer boolean requiring both equal sides and equal angles. | Nonsquare rectangle →false; equal side lengths alone do not make the rhombus regular. |
| L38-B | `choice` | Name a polygon from its number of sides. Draw n=I[3,10]; use exact dictionary3 triangle,4 quadrilateral,5 pentagon,6 hexagon,7 heptagon,8 octagon,9 nonagon,10 decagon. | Eight sides →octagon; collinear decorative vertices must not count as new sides. |
| L38-C | `rational` | Count reflection symmetry lines. Pick equilateral triangle, nonsquare rectangle, square, regular pentagon, regular hexagon, or scalene3–4–5 triangle; answer3,2,4,5,6,0 respectively. | Nonsquare rectangle →2; square →4; scalene triangle →0. |

**Storyboard:** 1. Compare a regular hexagon with a stretched version. 2. Count sides and vertices. 3. Require equal sides and equal angles for regularity. 4. Reject a6×3 rectangle as regular. 5. Fold a rectangle along its two symmetry lines. 6. Rotate and reflect polygons against an overlay. 7. Correct counting rectangle diagonals as symmetry lines. 8. Check regularity, polygon name and symmetry count. 9. Recap distinct tests for side count, regularity and reflection symmetry.

### L39 — Properties of three-dimensional shapes

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U12. **Prerequisites:** L38. **Manipulatives:** `solid`, `polygon`. **References:** P3 3.2B/C and P4 p5 G5.2E; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L39-A | `rational` | Count flat faces. Pick cube, cuboid, triangular-prism, square-pyramid, tetrahedron; answer6,6,5,5,4 from an explicit mesh topology. | Triangular prism →5 faces; hidden faces are included. |
| L39-B | `rational` | Count polyhedral edges. Pick the same five solids; answer12,12,9,8,6 from unique undirected vertex pairs. | Square pyramid →8 edges; shared face boundaries count once. |
| L39-C | `rational` | Count vertices. Pick the same solids; answer8,8,6,5,4 from unique mesh vertices. | Tetrahedron →4 vertices; every listed solid satisfies V−E+F=2. |

**Storyboard:** 1. Compare a cereal box with a pyramid. 2. Recall polygons as flat faces. 3. Distinguish faces, edges and vertices using colours and text. 4. Count five faces on a triangular prism. 5. Count eight edges on a square pyramid. 6. Rotate a tetrahedron to reveal hidden vertices. 7. Correct counting a shared edge twice. 8. Check face, edge and vertex counts. 9. Recap using the whole solid; show cylinder, cone and sphere as separate curved-surface comparisons without applying polyhedral edge rules to them.

### L40 — Nets and folding solids

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U12. **Prerequisites:** L39. **Manipulatives:** `solid`, `polygon`. **References:** P3 3.2B: G5.2D, G5.2E give a mixed-year topic reference; P4 G6.2G covers construction. `public-topic-reference` for recognition; folding/constructing is `requested-extension` until verified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L40-A | `choice` | Match a validated net with its solid. Pick cube, nonsquare cuboid or triangular prism. Cube uses four-square strip with squares above/below its second square; cuboid uses the same topology with opposite faces(a,b),(a,c),(b,c),a=2,b=3,c=4; prism uses a strip of three rectangles of widths3,4,5 and common height2, with congruent3–4–5 triangles attached along the two width4 edges of the middle rectangle. | Six equal-square faces in the stated cross →cube; triangular-prism net has two triangles and three rectangles. |
| L40-B | `boolean` | Decide whether six squares form a cube net. Pick valid cells[(0,0),(1,0),(2,0),(3,0),(1,1),(1,−1)] or invalid cells[(0,0),(1,0),(2,0),(0,1),(1,1),(2,1)]; apply0/90/180/270° rotation and integer translation0–5. Fold along shared edges; answer true iff all six oriented face normals are distinct and adjacency is consistent. | Stated cross →true;2×3 rectangle →false; visual rotation cannot change validity. |
| L40-C | `choice` | Identify the opposite face after folding. Label valid cross A(0,0),B(1,0),C(2,0),D(3,0),E(1,1),F(1,−1); choose one label; answer its opposite from pairs A/C,B/D,E/F, verified by opposite normals. | Opposite B →D; adjacent squares in the net cannot become opposite cube faces. |

**Storyboard:** 1. Open a carton into its net. 2. Recall the cube’s six square faces. 3. Link matching edges before folding. 4. Fold the six-square cross into a cube. 5. Show overlap when folding a2×3 rectangle. 6. Track face B until D becomes opposite. 7. Correct assuming any six connected squares make a cube. 8. Check solid matching, net validity and opposite face. 9. Recap face coverage, adjacency and overlap.

### L41 — Coordinates in the first quadrant

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U13. **Prerequisites:** L02, L37. **Manipulatives:** `coordinates`. **References:** P3 3.4A: G5.3A; `public-topic-reference`, restricted here to the requested first-quadrant scope.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L41-A | `tuple` | Read a point’s coordinates. Draw x,y=I[0,10]; label both axes and unit spacing; answer ordered tuple[x,y]. | Marked point three right and five up →[3,5]; coordinate order matters. |
| L41-B | `points` | Plot a named coordinate. Draw x,y=I[0,10]; submit one snapped point; answer exactly(x,y). | Plot(4,2) →point(4,2);(2,4) is incorrect. |
| L41-C | `choice` | Identify a point’s location category. Pick origin(0,0),x-axis(x,0),y-axis(0,y),interior(x,y), with x,y=I[1,10] where used; answer corresponding category. | (0,7) →y-axis; origin belongs to both axes but has the most-specific category origin. |

**Storyboard:** 1. Find a treasure at(3,5). 2. Recall horizontal and vertical directions. 3. Label origin, x-axis and y-axis. 4. Read(3,5) by moving across then up. 5. Plot(4,2). 6. Move a point onto each axis. 7. Correct reversing(4,2) to(2,4). 8. Check reading, plotting and axis category. 9. Recap ordered pairs and zero coordinates.

### L42 — Coordinate shapes and missing vertices

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U13. **Prerequisites:** L41. **Manipulatives:** `coordinates`, `polygon`. **References:** P3 3.4A G5.3A; `public-topic-reference`; shape-completion depth is the requested product scope.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L42-A | `points` | Complete an axis-aligned rectangle. Draw x,y=I[0,6], w,h=I[1,4]; show(x,y),(x+w,y),(x+w,y+h); answer missing point(x,y+h). | (1,1),(5,1),(5,4) →(1,4); square cases remain rectangles. |
| L42-B | `points` | Plot a rectangle from its start and dimensions. Use the same bounds; answer ordered points[(x,y),(x+w,y),(x+w,y+h),(x,y+h)]. | Start(2,1),width3,height2 →[(2,1),(5,1),(5,3),(2,3)]; reject self-crossing order. |
| L42-C | `rational` | Find a horizontal or vertical side length. Draw start coordinates=I[0,5], length=I[1,5], direction horizontal/vertical; construct the endpoint by adding length; answer absolute difference on the changing coordinate. | (2,2) to(7,2) →5 units; fixed coordinate must agree. |

**Storyboard:** 1. Repair a missing corner on a map. 2. Read coordinate pairs. 3. Identify shared x/y values on rectangle sides. 4. Complete(1,1),(5,1),(5,4). 5. Plot a3×2 rectangle from(2,1). 6. Drag a corner while preserving horizontal and vertical sides. 7. Correct joining vertices in a bow-tie order. 8. Check missing vertex, ordered plotting and side length. 9. Recap coordinates as exact shape constraints.

### L43 — Reflection with and without grids

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U14. **Prerequisites:** L42. **Manipulatives:** `coordinates`, `polygon`. **References:** P2 Year6 position/direction; P3 3.4 G6.3B, G6.3C grouped transformation references; `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L43-A | `points` | Reflect across a vertical line. Draw h=I[3,5], x=I[0,2h],y=I[0,10]; mirror x=h; answer(2h−x,y). | (2,2) in x=5 →(8,2); x=h remains unchanged. |
| L43-B | `points` | Reflect across a horizontal line. Draw h=I[3,5],y=I[0,2h],x=I[0,10]; mirror y=h; answer(x,2h−y). | (3,2) in y=4 →(3,6); points keep the same perpendicular distance. |
| L43-C | `tuple` | Reflect an ungridded shape using displayed perpendicular distances. Draw distance d=I[0,5], side=Pick{left,right}; show labelled point d centimetres from a vertical mirror without grid; answer tuple[d,opposite side], with d=0 yielding side on-mirror. | A point5 cm left →5 cm right; d=0 →0 cm,on-mirror. |

**Storyboard:** 1. Place a mirror beside a paper shape. 2. Recall perpendicular distance. 3. Match corresponding points across x=5. 4. Reflect(2,2) to(8,2). 5. Reflect(3,2) across y=4. 6. Hide the grid and construct equal perpendicular distances. 7. Correct translating every point the same distance as a substitute for reflection. 8. Check vertical, horizontal and ungridded reflection. 9. Recap equal distances and unchanged mirror points.

### L44 — Translation with and without grids

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U14. **Prerequisites:** L43. **Manipulatives:** `coordinates`, `polygon`. **References:** P2 Year6 position/direction; P3 3.4 G6.3B, G6.3C grouped transformation references; `requested-extension`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L44-A | `points` | Translate a point horizontally. Draw x,y=I[3,7],dx=I[-3,3]; answer(x+dx,y). | (4,3),two left →(2,3);dx=0 leaves it fixed. |
| L44-B | `points` | Translate in two directions. Draw x,y=I[3,7],dx,dy=I[-3,3]; answer(x+dx,y+dy). | (4,5),three right and two down →(7,3); all results remain in[0,10]². |
| L44-C | `points` | Translate an ungridded triangle. Use vertices[(1,2),(3,2),(2,4)],dx=I[0,4],dy=I[-2,4]; hide grid, show unit scale and shift arrow; answer the ordered translated points. | Two right,one down →[(3,1),(5,1),(4,3)]; preserve every edge vector and orientation. |

**Storyboard:** 1. Slide a triangle across a page. 2. Recall coordinate changes. 3. Apply one displacement to every vertex. 4. Move(4,3) two left. 5. Move(4,5) three right and two down. 6. Hide the grid and translate all three labelled vertices. 7. Correct rotating the shape during a translation. 8. Check horizontal, two-direction and ungridded translations. 9. Recap equal displacement, equal lengths and unchanged orientation.

### L45 — Two-way tables

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U15. **Prerequisites:** L10, L41. **Manipulatives:** `table`. **References:** P3 4.1C/D: S5.1A, S5.1B, S5.1C; `public-topic-reference` with exact two-way-table scope unverified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L45-A | `rational` | Read a cell using two categories. Draw six counts=I[0,20] for rows Class A/Class B and columns Walk/Bus/Car; select row,column; answer that cell. | [[8,7,5],[6,9,5]], Class A/Bus →7; zero is a valid count. |
| L45-B | `rational` | Recover a missing cell from a row total. Generate the same table, hide one cell, show that row’s total; answer total minus the other two entries. | Class B total20,Walk6,Car5 →Bus9; missing cell may be zero. |
| L45-C | `rational` | Compute and verify the grand total. Generate the six cells; answer their sum; row-total sum and column-total sum must agree. | [[8,7,5],[6,9,5]] →40; reject inconsistent supplied totals before rendering. |

**Storyboard:** 1. Survey travel to school in two classes. 2. Recall rows and columns. 3. Intersect Class A with Bus. 4. Read seven pupils from that cell. 5. Recover nine bus users from Class B’s total20. 6. Toggle row and column totals. 7. Correct adding a grand total to its own component cells. 8. Check lookup, missing cell and grand total. 9. Recap counting each observation once.

### L46 — Timetables and journey planning

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U15. **Prerequisites:** L34, L45. **Manipulatives:** `timetable`, `clock`, `table`. **References:** P3 4.1D S5.1B; P4 p3 G5.1G; `public-topic-reference`.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L46-A | `text` | Read a service/stop time. Draw first departure s=I[360,900], service gap g=I[10,60],three successive journey intervals=I[5,30]; service A starts s,B starts s+g; four stop times are cumulative minutes. Select service and stop; return minute value formatted HH:mm. | A[08:10,08:25,08:45,08:55],B[08:40,08:55,09:15,09:25]; B/stop2 →08:55. |
| L46-B | `rational` | Find a journey duration. Generate the timetable as A; select start-stop i=I[0,2],end-stop j=I[i+1,3]; answer time[j]−time[i]. | A stop1 at08:10 to stop3 at08:45 →35 min; service waiting time is excluded unless explicitly asked. |
| L46-C | `choice` | Select the latest service arriving by a deadline, or identify that neither service qualifies. Generate the two services as L46-A; use their final-stop arrivals arrivalA and arrivalB=arrivalA+g; draw deadline=arrivalA+I[−g,2g]. Canonical choice IDs are `A`,`B`,`no-service`. Return B when arrivalB≤deadline; otherwise A when arrivalA≤deadline; otherwise no-service. | Arrivals08:55 and09:25,deadline09:00 →A; deadline08:50 →no-service; deadline09:25 →B; arrival exactly at the deadline is permitted. |

**Storyboard:** 1. Choose a bus to reach a club by09:00. 2. Convert morning times to24-hour format. 3. Trace service columns and stop rows. 4. Read service B at stop2 as08:55. 5. Calculate35 minutes from stop1 to stop3. 6. Move the deadline to show neither service, only A, or both services qualifying, and choose the latest qualifying service. 7. Correct selecting by departure time while ignoring arrival. 8. Check lookup, duration and latest feasible service, including no-service cases. 9. Recap reading headings and applying inclusive arrival constraints.

### L47 — Read and draw line graphs

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U16. **Prerequisites:** L41, L46. **Manipulatives:** `chart`, `coordinates`, `table`. **References:** P3 4.1B/C: S5.1A, S5.1B, S5.1C; `public-topic-reference` with specific graph-type scope unverified.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L47-A | `rational` | Read a plotted value. Draw vertical step k=Pick{1,2,5,10},five heights h=I[0,10]; y=kh at x=0,1,2,3,4; select an x; answer its y with stated units. | Mon–Fri temperatures[12,16,14,18,15]°C; Tuesday →16°C; use axis labels, not pixel height. |
| L47-B | `points` | Plot and connect ordered observations. Generate the five values as A; answer ordered points[(0,y0),(1,y1),(2,y2),(3,y3),(4,y4)]; only consecutive points are joined. | [12,16,14,18,15] →[(0,12),(1,16),(2,14),(3,18),(4,15)]; repeated heights produce horizontal segments. |
| L47-C | `rational` | Calculate change between two observations. Generate data,draw i=I[0,3],j=I[i+1,4]; answer yj−yi with signed direction. | Monday12°C to Friday15°C →+3°C; Tuesday16°C to Wednesday14°C →−2°C. |

**Storyboard:** 1. Track classroom temperature across five days. 2. Recall ordered pairs and axis scales. 3. Label time horizontally and degrees vertically. 4. Read Tuesday’s16°C. 5. Plot and join the five observations. 6. Change the scale while preserving data values. 7. Correct joining points in value order instead of time order. 8. Check reading, plotting and signed change. 9. Recap units, scales and observation order.

### L48 — Compare and interpret data

**Duration:** 6 minutes instruction + 10 minutes practice. **Unit:** U16. **Prerequisites:** L47. **Manipulatives:** `chart`, `table`. **References:** P3 4.1B/C S5.1A, S5.1B, S5.1C; `public-topic-reference`. Bar charts and pictograms provide prior-learning consolidation; mean and probability are outside this requested product.

| Atom | Answer kind | Objective and deterministic generator | Fixture and edge test |
|---|---|---|---|
| L48-A | `rational` | Compare two bar-chart categories. Draw a,b=I[0,50]; ask how many more the larger has; answer abs(a−b). |18 votes versus11 →7; ties give0 without inventing a winning category. |
| L48-B | `rational` | Interpret a pictogram key, including half symbols. Draw key k=Pick{2,4,10},half-symbol count h=I[0,10]; render floor(h/2) full symbols and h%2 half symbol; answer kh/2. |3½ symbols with key4 →14; half of a symbol represents half the key, not one item. |
| L48-C | `rational` | Solve a multistep target-total question. Draw three category counts a,b,c=I[0,20],extra=I[0,20]; show target=a+b+c+extra; answer target−(a+b+c). | Counts18,12,10 and target50 →10 more; target already reached gives0. |

**Storyboard:** 1. Compare class votes and a fundraising target. 2. Recall chart keys and totals. 3. Read the same data as bars and a table. 4. Find the difference between18 and11 votes. 5. Interpret3½ symbols at four per symbol. 6. Combine18,12,10 and compare with target50. 7. Correct treating each pictogram symbol as one item regardless of its key. 8. Check difference, pictogram quantity and target shortfall. 9. Recap selecting evidence and operations from labelled data.

## 5. Atomic implementation tasks

### 5.1 Execution and verification rules

Execute tasks in ascending order while respecting their explicit dependencies. Paths are repository-relative. Create absent named files and modify existing named files; preserve unrelated changes. End each task with its checks and an implementation-log entry. A test fixture states an independently expected result, rather than repeating an implementation expression.

Content tasks TASK-035 through TASK-082 share this complete contract: author the exact nine scenes, objective metadata, prerequisites, vocabulary, two worked examples per atom, narration/style/hash, transcript, gates, two hints and a misconception/correction per atom. Implement each bounded generator, response form, model, unit and edge case. Solve every example through lib/math/solve.ts. Each storyboard item becomes actual teaching and manipulable/animated content. Populate the unit's ordered lessons and generators exports without removing previous entries.

Each generator has three static authored prompt functions: fluency follows its atom row; application uses the lesson's scene-1 context with the same generated quantities; reasoning presents the scene-7 misconception and asks for the corrected canonical answer. No runtime model invents text. Select a distinct incorrect candidate from the objective's misconception rules; validation rejects an accidentally correct candidate. Categorical questions must not always return the same category.

Content tests use node:test and node:assert/strict, following lib/angles-math.test.ts. Assert every fixed fixture and named boundary, seeds1–200 per atom/demand, independent solver agreement, valid diagrams/units, unique choices, all9 scenes and contiguous duration. Scoped per-lesson validation supports staged implementation; full coverage is mandatory at TASK-083 and TASK-087. Build the SVG registry factory with injected typed constructors in TASK-014; bind its21 production components after TASK-023. Activate the full prebuild coverage gate only in TASK-083.

### 5.2 Fully enumerated task ledger

#### TASK-001 — Record baseline and preserve tooling

**Files to create/modify:** `GRADE5_EDEXCEL_SPEC.md`, `docs/implementation-log.md`, `package.json`, `bun.lock`, `.prettierignore`, `playwright.config.ts`.

**Inputs/dependencies:** None.

**Implementation:** Record git status/HEAD and run local Intent discovery/load required by AGENTS.md. Preserve user changes and create a local recovery patch/archive before wide edits. Install the two pinned browser-test packages in §6. Set Playwright testDir=tests/e2e and testMatch=**/*.pw.ts so bun test does not execute Playwright files. Expand formatter coverage without replacing scripts.

**Verification/acceptance:** Run bun test, bun run typecheck and bun run build; log actual baseline results. Preserve the eight existing tests. Run bun run format:check; identify pre-existing failures explicitly.

#### TASK-002 — Install contracts and source metadata

**Files to create/modify:** `lib/curriculum/types.ts`, `lib/curriculum/manifest.ts`, `lib/curriculum/types.test.ts`.

**Inputs/dependencies:** TASK-001.

**Implementation:** Copy §2 types; enumerate eight strands,16 units,48 summary identities,147 objective IDs and source records. Set officialCoverage=unverified. Implement isLessonId(value:unknown):value is LessonId and registered-objective validation. Never infer an official code.

**Verification/acceptance:** bun test lib/curriculum/types.test.ts; bun run typecheck. Accept L35-F; reject L01-F,L49,null. Reject verified coverage with a missing inventory mapping; mapping status must not disable a required objective.

#### TASK-003 — Implement rationals and parsing

**Files to create/modify:** `lib/math/rational.ts`, `lib/math/rational.test.ts`, `lib/practice/parse-response.ts`, `lib/practice/parse-response.test.ts`.

**Inputs/dependencies:** TASK-002.

**Implementation:** Export rational(n,d),add,subtract,multiply,divide,compare,roundToStep and parseResponse. Use BigInt intermediates and preserve response surface/parts. Enforce safe integers, positive denominators and exact token grammar.

**Verification/acceptance:** bun test lib/math/rational.test.ts lib/practice/parse-response.test.ts; bun run typecheck. Assert0.1+0.2=3/10,18/24=3/4,4.625→4.63; parse2 2/5→12/5 with whole2 retained; reject1/0,NaN,1e3 and malformed grouping.

#### TASK-004 — Implement number and sequence solvers

**Files to create/modify:** `lib/math/number.ts`, `lib/math/number.test.ts`.

**Inputs/dependencies:** TASK-003.

**Implementation:** Implement numberWords,placeValue,comparison/order,digitInequality,roundBounds,shift,Roman and sequence semantics. Roman validity re-encodes the decoded value. Zero partition is[0]; ordering preserves duplicates.

**Verification/acceptance:** bun test lib/math/number.test.ts; bun run typecheck. Assert40009 word round-trip,70000 contribution,43000 bounds[42500,43499],944↔CMXLIV,IIII invalid,−4+7=3,missing term13 and endpoints0/1000000.

#### TASK-005 — Implement arithmetic and number properties

**Files to create/modify:** `lib/math/arithmetic.ts`, `lib/math/arithmetic.test.ts`.

**Inputs/dependencies:** TASK-003.

**Implementation:** Implement arithmetic,inverse,estimate,subtractionCheck,groupComparison,factors,multiples,common factors/multiples,prime,power,division and precedence. Trace helpers derive carries,borrows and partial products from the same operands.

**Verification/acceptance:** bun test lib/math/arithmetic.test.ts; bun run typecheck. Assert2345×23=53935,941÷7=[134,3],29÷4 ceiling8/floor7,4+3×5=19,24÷4×2=12;1 neither,2 prime;36 has five factor pairs; reject division0/nonunique inverse.

#### TASK-006 — Implement fraction and percentage solvers

**Files to create/modify:** `lib/math/fractions.ts`, `lib/math/fractions.test.ts`.

**Inputs/dependencies:** TASK-003, TASK-005.

**Implementation:** Implement equivalentFraction,mixedNumber,fractionQuantity,decimal,percentEquivalent and percentQuantity. Normalize values while retaining improper/mixed/decimal form constraints. Conversion tuples have independent component grading.

**Verification/acceptance:** bun test lib/math/fractions.test.ts; bun run typecheck. Assert1/3+1/6=1/2,3 1/5−3/5=2 3/5,2 1/5+3/5=2 4/5,3×1 1/4=3 3/4,7%=0.07,25% of240=60 and tuple[1/4,0.25].

#### TASK-007 — Implement measurement, money and time

**Files to create/modify:** `lib/math/measurement.ts`, `lib/math/measurement.test.ts`.

**Inputs/dependencies:** TASK-003, TASK-005.

**Implementation:** Implement dimensional conversions,supplied approximate factors,money,time,estimatedArea and volume queries. Preserve absolute minutes/day offsets. Clock reading and rendering share the total-minute model.

**Verification/acceptance:** bun test lib/math/measurement.test.ts; bun run typecheck. Assert2.75m=275cm,6in=15.24cm,5mi≈8km,2lb≈900g,2UKpints≈1136ml,50−28.90=21.10QAR,23:45→next00:20=35min,02:40 hands80°/240°,27cubes≈30.

#### TASK-008 — Correct angles and implement geometry

**Files to create/modify:** `lib/math/angles.ts`, `lib/math/angles.test.ts`, `lib/angles-math.ts`, `lib/angles-math.test.ts`, `lib/math/geometry.ts`, `lib/math/geometry.test.ts`.

**Inputs/dependencies:** TASK-003, TASK-005, TASK-007.

**Implementation:** Move legacy math behind the compatibility facade. Reject nonfinite/domain-invalid angles. Implement perimeter,area,lineRelation,polygon,solid and coordinates. Compare unrounded drawing errors. Preserve legacy category full; generic solver maps it to full-turn.

**Verification/acceptance:** bun test lib/angles-math.test.ts lib/math/angles.test.ts lib/math/geometry.test.ts; bun run typecheck. Reject classifyAngle(NaN),reflex0/180. Target65 accepts68,rejects68.01/68.49. Rectangle8×5 perimeter26; reflection(2,2) in x5→(8,2); prism counts(5,9,6).

#### TASK-009 — Implement validated nets

**Files to create/modify:** `lib/math/nets.ts`, `lib/math/nets.test.ts`.

**Inputs/dependencies:** TASK-008.

**Implementation:** Define §3 dimensioned templates; export validateNet(template):boolean,foldCubeCells(cells) and oppositeFace(templateId,faceId). Infer shapes through face geometry/mesh correspondence; no stored valid flag.

**Verification/acceptance:** bun test lib/math/nets.test.ts; bun run typecheck. Cross valid,2×3 invalid,B oppositeD; rotations/translations preserve results. Verify14 reversed hinges and surface areas6/52/36; reject disconnected/duplicate cells.

#### TASK-010 — Implement data solvers

**Files to create/modify:** `lib/math/statistics.ts`, `lib/math/statistics.test.ts`.

**Inputs/dependencies:** TASK-003, TASK-007.

**Implementation:** Implement table,timetable and chart queries,missing-cell consistency,skipped stops,deadline feasibility,no-service,scale factors and tied maxima. Never interpolate an unobserved value.

**Verification/acceptance:** bun test lib/math/statistics.test.ts; bun run typecheck. [[8,7,5],[6,9,5]] total40/missing9; arrivals08:55/09:25 with deadlines08:50→no-service,09:00→A,09:25→B;12→15 change3;3.5symbols×4=14.

#### TASK-011 — Implement independent solving and grading

**Files to create/modify:** `lib/math/solve.ts`, `lib/math/validate.ts`, `lib/math/solve.test.ts`, `lib/practice/grade.ts`, `lib/practice/grade.test.ts`.

**Inputs/dependencies:** TASK-004, TASK-005, TASK-006, TASK-007, TASK-008, TASK-009, TASK-010.

**Implementation:** Exhaustively dispatch all47 solver IDs. Implement validateProblem,validateQuestion and grade. Resolve choice values,collection multiplicity/order and representation constraints. Only declared construction tasks permit tolerance.

**Verification/acceptance:** bun test lib/math/solve.test.ts lib/practice/grade.test.ts; bun run typecheck. 2/4 equals1/2 under equivalence but fails simplest form;2 2/5 fails improper prompt; unknown choice fails; tuple parts enforce form; tampered expected fails validation.

#### TASK-012 — Implement seeded generator infrastructure

**Files to create/modify:** `lib/practice/seed.ts`, `lib/practice/seed.test.ts`, `lib/practice/registry.ts`, `lib/practice/validate.ts`, `lib/practice/validate.test.ts`.

**Inputs/dependencies:** TASK-011.

**Implementation:** Implement §2 seeds,canonical fingerprints,question IDs and validation. No Math.random or rejection loops. Index0 uses the published fixture; sessions start at1. Distractors are distinct values derived from named misconceptions.

**Verification/acceptance:** bun test lib/practice/seed.test.ts lib/practice/validate.test.ts; bun run typecheck. Identical context yields identical item; changed content version changes ID. Reject duplicate correct options,wrong expected,invalid stimuli/empty hints. Xorshift seed1 begins270369,67634689,2647435461.

#### TASK-013 — Implement curriculum loading and validation

**Files to create/modify:** `lib/curriculum/registry.ts`, `lib/curriculum/registry.test.ts`, `lib/curriculum/validate.ts`, `lib/curriculum/index.generated.ts`, `scripts/build-curriculum-index.ts`, `scripts/validate-curriculum.ts`, `package.json`, `lib/curriculum/lessons/u01.ts`, `lib/curriculum/lessons/u02.ts`, `lib/curriculum/lessons/u03.ts`, `lib/curriculum/lessons/u04.ts`, `lib/curriculum/lessons/u05.ts`, `lib/curriculum/lessons/u06.ts`, `lib/curriculum/lessons/u07.ts`, `lib/curriculum/lessons/u08.ts`, `lib/curriculum/lessons/u09.ts`, `lib/curriculum/lessons/u10.ts`, `lib/curriculum/lessons/u11.ts`, `lib/curriculum/lessons/u12.ts`, `lib/curriculum/lessons/u13.ts`, `lib/curriculum/lessons/u14.ts`, `lib/curriculum/lessons/u15.ts`, `lib/curriculum/lessons/u16.ts`.

**Inputs/dependencies:** TASK-002, TASK-012.

**Implementation:** Use the complete literal dynamic-import map in §2, which works in Bun and Vite. Create all16 typed unit modules before importing them; each initially exports an empty lessons array for staged registration, and its content task fills it. Fixture loaders remain injectable. Scoped validation permits this construction sequence; full release validation rejects any empty unit. No import.meta.glob is permitted in Bun-imported modules.

**Verification/acceptance:** bun test lib/curriculum/registry.test.ts; bun run typecheck. Fixture loaders prove unknown-ID404,one-unit loading,cycle rejection,missing-generator errors and summary isolation. Activate full-manifest coverage after TASK-082.

#### TASK-014 — Create portable SVG foundation

**Files to create/modify:** `components/manipulatives/types.ts`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`, `components/scenes/StageSvg.tsx`, `components/scenes/ConceptScene.tsx`, `components/scenes/registry.tsx`.

**Inputs/dependencies:** TASK-002, TASK-008, TASK-013.

**Implementation:** Implement §3 controlled props and exhaustive registry. StageSvg renders keyframes with deterministic IDs and explicit SVG attributes. Supply SVG text wrapping and external HTML controls; no foreignObject in export.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. Simultaneous instances have unique IDs; disabled/export views emit no answers; reject nonfinite geometry and unsupported export elements.

#### TASK-015 — Implement place-value representations

**Files to create/modify:** `components/manipulatives/PlaceValueChart.tsx`, `components/manipulatives/NumberLine.tsx`, `components/manipulatives/BaseTenBlocks.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-004, TASK-014.

**Implementation:** Implement the three §3 discriminants. Separate rational state from pixels; support exponents6 through−3,negative lines,exchange conservation and bounded glyph counts.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. Display40009; exchange100→10tens conserves100; zero contribution remains0;−4+7 lands3;1/1000 uses the correct column.

#### TASK-016 — Implement calculation representations

**Files to create/modify:** `components/manipulatives/ColumnCalculation.tsx`, `components/manipulatives/ArrayModel.tsx`, `components/manipulatives/FactorGrid.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-005, TASK-014, TASK-015.

**Implementation:** Implement carry/borrow traces,partial products,short division,partitions and factor selection. Zero arrays show zero; three-addend carries may exceed1; grouped glyphs show their multiplicity.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. 487+658+875=2020 has carry2;30002−8756=21246;2345×23 tens row46900;941÷7 remainder3;36 square pair occurs once.

#### TASK-017 — Implement fraction and percent representations

**Files to create/modify:** `components/manipulatives/FractionBars.tsx`, `components/manipulatives/HundredGrid.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-006, TASK-014.

**Implementation:** Implement equal whole widths,multiple wholes,denominator subdivisions and100 unique cells. Hide computed answers during independent response; preserve shaded area under equivalent subdivision.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. 3/5 and12/20 have equal length;17/6 shows2wholes+5/6;25cells=1/4=25%; duplicate/out-of-range indices fail.

#### TASK-018 — Implement measurement and money representations

**Files to create/modify:** `components/manipulatives/MeasurementScale.tsx`, `components/manipulatives/MoneyModel.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-007, TASK-014.

**Implementation:** Implement ruler/scale/vessel controls and QAR cards. Displaced ruler length is endpoint−start. Use exact subdivisions and integer minor units; show insufficient tender without negative change.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. Ruler2→7 reads5;400to600 in4intervals third mark550;fourQAR3.50 items total14.00; insufficient payment is explicit.

#### TASK-019 — Implement clocks and timetables

**Files to create/modify:** `components/manipulatives/ClockFace.tsx`, `components/manipulatives/TimetableView.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-007, TASK-010, TASK-014.

**Implementation:** Implement coupled hands,day offsets,digital formats and semantic timetable alternatives. Replace the original static-hour angle illustration for actual time teaching.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. 02:40 hands80/240;noon12:00pm;midnight12:00am;next00:20 follows23:45;null stop announces does not stop.

#### TASK-020 — Implement shapes, areas and solids

**Files to create/modify:** `components/manipulatives/RectilinearShape.tsx`, `components/manipulatives/SolidModel.tsx`, `components/manipulatives/PolygonModel.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-008, TASK-009, TASK-014.

**Implementation:** Implement boundary/area overlays,partial-cell estimates,canonical meshes,nets and property controls. Camera rotation cannot alter counts. Curved solids use separate surface terminology.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. 17full+6partial labels≈20 while actualarea21; hidden faces count; rectangle symmetry2,square4; bow-tie polygon rejected.

#### TASK-021 — Adapt protractor and drawing assets

**Files to create/modify:** `components/manipulatives/ProtractorModel.tsx`, `components/manipulatives/registry.tsx`, `components/geometry/ProtractorSVG.tsx`, `components/geometry/DrawingToolsSVG.tsx`, `components/geometry/RealWorldIconsSVG.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-008, TASK-014.

**Implementation:** Wrap the existing181-tick instrument,ruler,pencil and rays. Add ID prefixes and keyboard/numeric alternatives; hide numerical answers in assessment. Illustrated ruler units are not physical screen centimetres.

**Verification/acceptance:** bun test lib/angles-math.test.ts components/manipulatives/manipulatives.test.tsx; bun run typecheck. Both baseline directions choose matchingzero;360renders full circle;65target respects exact3° boundary; simultaneous instruments have unique IDs. An unanswered draw item renders0°, never its target ray.

#### TASK-022 — Implement coordinate and data representations

**Files to create/modify:** `components/manipulatives/CoordinateGrid.tsx`, `components/manipulatives/ChartCanvas.tsx`, `components/manipulatives/DataTable.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-008, TASK-010, TASK-014.

**Implementation:** Implement first-quadrant plotting,ungridded scale/mirror cues,line/bar/pictogram modes and tables. Mathematical data drives the visual and accessible alternatives.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. (4,2) differs from(2,4);mirrorx5maps2→8;line data retains x-order;3.5symbols×4=14;zero remains visible;null is notzero.

#### TASK-023 — Implement sequence and Roman representations

**Files to create/modify:** `components/manipulatives/SequenceStrip.tsx`, `components/manipulatives/RomanTiles.tsx`, `components/manipulatives/registry.tsx`, `components/manipulatives/manipulatives.test.tsx`.

**Inputs/dependencies:** TASK-004, TASK-014.

**Implementation:** Implement missing-index sequence cards and canonical Roman-token tiles. Null entries retain position; subtractive tokens have one token index each.

**Verification/acceptance:** bun test components/manipulatives/manipulatives.test.tsx; bun run typecheck. 3,8,null,18,23→13;decreasing step−7;CMXLIV tokens CM,XL,IV;lowercase normalizes;IIII rejected.

#### TASK-024 — Migrate the original Angles reference

**Files to create/modify:** `lib/curriculum/legacy-angles.ts`, `lib/lesson-timeline.ts`, `components/scenes/Scene1WhatIsAngle.tsx`, `components/scenes/Scene2TypesOfAngles.tsx`, `components/scenes/Scene3ProtractorAnatomy.tsx`, `components/scenes/Scene4MeasuringAngles.tsx`, `components/scenes/Scene5DrawingAngles.tsx`, `components/scenes/Scene6ReflexAngles.tsx`, `components/scenes/Scene7CommonMistakes.tsx`, `components/scenes/Scene8KnowledgeCheck.tsx`, `components/scenes/Scene9Summary.tsx`, `lib/angles-math.test.ts`.

**Inputs/dependencies:** TASK-008, TASK-013, TASK-014, TASK-021.

**Implementation:** Move metadata/cues to one L35 schema adapter; derive compatibility exports. Preserve scene IDs,390s boundaries and original examples. Split prompt/solution narration at gates; replace export foreignObject and prefix IDs.

**Verification/acceptance:** bun test lib/angles-math.test.ts; bun run typecheck. Preserve eight regressions,measurements60/90/120/145,draw65/125,reflex110→250; no answer narration before its gate; generic stage has no singleton angle imports. The two foundation checks precede the original seven Scene8 checks without changing390s base duration.

#### TASK-025 — Implement shared player timing

**Files to create/modify:** `lib/player/timeline.ts`, `lib/player/timeline.test.ts`, `lib/player/state.ts`, `lib/player/state.test.ts`, `hooks/use-lesson-player.ts`.

**Inputs/dependencies:** TASK-013, TASK-024.

**Implementation:** Implement resolveTimeline,baseToPlayback,playbackToBase and reducePlayer per§1/§2. Timings are intrinsic1×. Gates and hidden tabs pause. Lesson/voice changes increment generation and stop obsolete effects.

**Verification/acceptance:** bun test lib/player/timeline.test.ts lib/player/state.test.ts; bun run typecheck. 10sbase/12saudio mapsbase5→play6;at1.15×,12sresolved takes12/1.15swall. Ignore stale audio;gate stops exactly;end-seek is ended;invalid scene cannot index arrays.

#### TASK-026 — Generalize narration and sound

**Files to create/modify:** `lib/audio-engine.ts`, `lib/audio-engine.test.ts`.

**Inputs/dependencies:** TASK-025.

**Implementation:** Implement AudioEngineOptions/AudioEngine,registered-cue requests,bounded caches,abort and cleanup. Preserve procedural music/SFX; default music off. Browser speech uses end/error guards; seek uses original buffer seconds.

**Verification/acceptance:** bun test lib/audio-engine.test.ts; bun run typecheck. Lesson/text/version cache keys differ;429honoursRetry-After;503fallback works;abort cannot refill cache;rate changes active source;4soffset at1.15 remains4;dispose stops every source.

#### TASK-027 — Harden Cloudflare TTS

**Files to create/modify:** `src/server/tts-core.ts`, `src/server/tts-core.test.ts`, `src/server/tts.server.ts`, `src/routes/api/tts.ts`, `scripts/prewarm-tts.ts`, `cloudflare.config.ts`, `.env.example`.

**Inputs/dependencies:** TASK-013, TASK-026.

**Implementation:** Extract handleTts(request:Request,services:TtsServices):Promise<Response> into platform-independent tts-core; server adapter supplies Cloudflare env. Implement§6 cache/auth/body/timeout/error rules and capped dry-run preparation. Add TTS_PREWARM_KEY through bindings.secret().

**Verification/acceptance:** bun test src/server/tts-core.test.ts; bun run typecheck; bun run cf-typegen. JSON400,cue404,version409,publicmiss503 withzero provider calls,cachedhit withoutkey200,unauthorised preparation no generation,deduplicated fetch,timeout cleanup,KVfailure no paid fallback.

#### TASK-028 — Unify studio and scene delivery

**Files to create/modify:** `components/LessonStudio.tsx`, `components/scenes/HyperFramesStage.tsx`, `components/scenes/StageSvg.tsx`, `components/scenes/ConceptScene.tsx`, `components/scenes/registry.tsx`, `components/VideoLessonPlayer.tsx`, `src/styles/globals.css`.

**Inputs/dependencies:** TASK-015, TASK-016, TASK-017, TASK-018, TASK-019, TASK-020, TASK-021, TASK-022, TASK-023, TASK-024, TASK-025, TASK-026.

**Implementation:** Inject LessonDefinition and one controller. Render blocks,captions,transcript,gates and navigation from data. VideoLessonPlayer becomes a thin wrapper. SSR never initializes browser audio objects.

**Verification/acceptance:** bun test lib/player; bun run typecheck; bun run build. Render L35 through adapter and a non-angle fixture through generic renderer;lesson change resets state;captions off retains transcript;visibility pause does not award mastery.

#### TASK-029 — Complete fullscreen lifecycle

**Files to create/modify:** `components/FullscreenVideoModal.tsx`, `components/LessonStudio.tsx`.

**Inputs/dependencies:** TASK-028.

**Implementation:** Implement native-gesture fullscreen and CSS dialog fallback,focus trap,inert background,Escape,return focus and shared controller. Both stage instances use distinct SVG IDs.

**Verification/acceptance:** bun test lib/player/state.test.ts; bun run typecheck. Browser:play/pause stays synchronized;Escape restores trigger focus/body scroll;fullscreen rejection retains dialog;no duplicate IDs.

#### TASK-030 — Implement versioned progress

**Files to create/modify:** `lib/progress/store.ts`, `lib/progress/store.test.ts`, `lib/progress/mastery.ts`, `lib/progress/mastery.test.ts`, `lib/progress/migrate.ts`, `lib/progress/migrate.test.ts`, `hooks/use-progress.ts`.

**Inputs/dependencies:** TASK-002, TASK-011, TASK-012.

**Implementation:** Implement loadProgress,recordAttempt,mergeProgress,deriveMastery,export/import and reset per§2. Hydrate after SSR; preserve journal/epoch/session ownership and storage-error fallback. Content changes retain history while invalidating current evidence.

**Verification/acceptance:** bun test lib/progress; bun run typecheck. 4/5across2sessions plusapplication masters;one session/hints/repeats fail;later badwindow→review;duplicateID idempotent,conflict rejected;corrupt/quota errors preserve data;old epoch cannot undo reset. L40-A masters after latest correct evidence for all3 templates across2sessions; an earlier wrong template can be corrected later without adding a duplicate evidence slot.

#### TASK-031 — Generalize practice

**Files to create/modify:** `components/PracticeLab.tsx`, `components/TopicPracticeLab.tsx`, `lib/practice/session.ts`, `lib/practice/session.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-028, TASK-030.

**Implementation:** Implement12-question round-robin sessions,typed widgets,drafts,hints,feedback,retry and next. TopicPracticeLab becomes wrapper. All response widgets use the same grader; transitions follow§2.

**Verification/acceptance:** bun test lib/practice/session.test.ts; bun run typecheck. Ordinary lessons4items/atom;L35two/atom;invalid parse no score;double-submit one attempt;reload retains questions/assistance;reveal cannot become independent after refresh.

#### TASK-032 — Implement assessment engine

**Files to create/modify:** `lib/assessment.ts`, `lib/assessment.test.ts`, `components/AssessmentPlayer.tsx`.

**Inputs/dependencies:** TASK-012, TASK-030, TASK-031.

**Implementation:** Implement createAssessmentSession,saveAssessmentResponse,submitAssessment and review. Snapshot questions; follow exact blueprints; no timer/hints/immediate correctness. Persist drafts and make submission idempotent.

**Verification/acceptance:** bun test lib/assessment.test.ts; bun run typecheck. Unanswered0,correct1,no negative marks;duplicate submit stable;solutions hidden until submit;seeded resume unchanged;mastery evidence obeys§2.

#### TASK-033 — Implement routes and dashboard

**Files to create/modify:** `components/ExploreLibrary.tsx`, `components/UnitOverview.tsx`, `components/ProgressDashboard.tsx`, `lib/routes.ts`, `lib/routes.test.ts`, `lib/lesson-library.ts`, `src/routes/index.tsx`, `src/routes/lessons/$slug.tsx`, `src/routes/unit/$unitId.tsx`, `src/routes/lesson/$lessonId.tsx`, `src/routes/practice/$lessonId.tsx`, `src/routes/assessment/$unitId.tsx`, `src/routes/progress.tsx`, `src/routes/__root.tsx`, `src/router.tsx`, `src/routeTree.gen.ts`.

**Inputs/dependencies:** TASK-013, TASK-028, TASK-029, TASK-030, TASK-031, TASK-032.

**Implementation:** Implement§1 route/search/alias map and manifest catalogue. Generate routeTree through TanStack; never edit it manually. Dashboard loads summaries;other routes load one unit. Show progress/resume only after hydration.

**Verification/acceptance:** bun test lib/routes.test.ts; bun run typecheck; bun run build. All13aliases;scene1.5/NaN/10default1;unknownID404;legacyhome→L35;plainhome remainsdashboard;no hydration mismatch;parameter-only navigation resets playback.

#### TASK-034 — Implement isolated export

**Files to create/modify:** `lib/player/export.ts`, `lib/player/export.test.ts`, `components/VideoExportModal.tsx`, `components/LessonStudio.tsx`.

**Inputs/dependencies:** TASK-026, TASK-027, TASK-028, TASK-029.

**Implementation:** Implement exportLesson and§6 lifecycle. Support preview/scene/full ranges,prepared audio or silent captions,fps15/24/30 and supported WebM. Frame rendering never mutates live playback.

**Verification/acceptance:** bun test lib/player/export.test.ts; bun run typecheck. No double scaling;partial-cue offset correct;cancel preparation/recording stops tracks;unsupported MIME returnsUNSUPPORTED;recorder error fails;live position unchanged;empty Blob rejected.

#### TASK-035 — Read, write and partition whole numbers

**Files to create/modify:** `lib/curriculum/lessons/u01.ts`, `lib/practice/generators/u01.ts`, `lib/practice/generators/u01.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-031.

**Implementation:** Export L01:LessonDefinition and createL01Generators():readonly PracticeGenerator[]. Implement all nine L01 scenes and atoms L01-A, L01-B, L01-C from §4; register the lesson in U01. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L01; primary cases: 302014 → “three hundred and two thousand and fourteen”; “Forty thousand and nine” → 40009; Value of7 in274638 →70000. Run bun test lib/practice/generators/u01.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L01.

#### TASK-036 — Compare and order whole numbers

**Files to create/modify:** `lib/curriculum/lessons/u01.ts`, `lib/practice/generators/u01.ts`, `lib/practice/generators/u01.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-031, TASK-035.

**Implementation:** Export L02:LessonDefinition and createL02Generators():readonly PracticeGenerator[]. Implement all nine L02 scenes and atoms L02-A, L02-B, L02-C from §4; register the lesson in U01. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L02; primary cases: 56091 compared with 56109 → `<`; [8021,8102,8012,8002] → [8002,8012,8021,8102]; 456x > 4567 → x=8. Run bun test lib/practice/generators/u01.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L02.

#### TASK-037 — Round and bound whole numbers

**Files to create/modify:** `lib/curriculum/lessons/u01.ts`, `lib/practice/generators/u01.ts`, `lib/practice/generators/u01.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-031, TASK-035, TASK-036.

**Implementation:** Export L03:LessonDefinition and createL03Generators():readonly PracticeGenerator[]. Implement all nine L03 scenes and atoms L03-A, L03-B, L03-C from §4; register the lesson in U01. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L03; primary cases: 7850 to 100 → 7900; 736481 to 1000 → 736000; Integers rounding to 43000 at 1000 → [42500,43499]. Run bun test lib/practice/generators/u01.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L03.

#### TASK-038 — Negative numbers and zero

**Files to create/modify:** `lib/curriculum/lessons/u02.ts`, `lib/practice/generators/u02.ts`, `lib/practice/generators/u02.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-018, TASK-031, TASK-036.

**Implementation:** Export L04:LessonDefinition and createL04Generators():readonly PracticeGenerator[]. Implement all nine L04 scenes and atoms L04-A, L04-B, L04-C from §4; register the lesson in U02. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L04; primary cases: 4°C below zero → −4°C; [2,−4,0,−1] → [−4,−1,0,2]; −4 + 7 → 3. Run bun test lib/practice/generators/u02.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L04.

#### TASK-039 — Roman numerals

**Files to create/modify:** `lib/curriculum/lessons/u02.ts`, `lib/practice/generators/u02.ts`, `lib/practice/generators/u02.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-023, TASK-031, TASK-035.

**Implementation:** Export L05:LessonDefinition and createL05Generators():readonly PracticeGenerator[]. Implement all nine L05 scenes and atoms L05-A, L05-B, L05-C from §4; register the lesson in U02. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L05; primary cases: XLII → 42; 944 → CMXLIV; 9 → IX, not VIIII. Run bun test lib/practice/generators/u02.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L05.

#### TASK-040 — Linear sequences

**Files to create/modify:** `lib/curriculum/lessons/u02.ts`, `lib/practice/generators/u02.ts`, `lib/practice/generators/u02.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-023, TASK-031, TASK-038, TASK-039.

**Implementation:** Export L06:LessonDefinition and createL06Generators():readonly PracticeGenerator[]. Implement all nine L06 scenes and atoms L06-A, L06-B, L06-C from §4; register the lesson in U02. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L06; primary cases: 125,150,175,200 → 225; 92,85,78,71 → −7; 3,8,□,18,23 → 13. Run bun test lib/practice/generators/u02.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L06.

#### TASK-041 — Mental calculation and estimation

**Files to create/modify:** `lib/curriculum/lessons/u03.ts`, `lib/practice/generators/u03.ts`, `lib/practice/generators/u03.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-031, TASK-037, TASK-040.

**Implementation:** Export L07:LessonDefinition and createL07Generators():readonly PracticeGenerator[]. Implement all nine L07 scenes and atoms L07-A, L07-B, L07-C from §4; register the lesson in U03. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L07; primary cases: 398+57 → 455; 174+□=510 → 336; 3481+2622 → 3500+2600=6100. Run bun test lib/practice/generators/u03.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L07.

#### TASK-042 — Formal column addition

**Files to create/modify:** `lib/curriculum/lessons/u03.ts`, `lib/practice/generators/u03.ts`, `lib/practice/generators/u03.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-016, TASK-031, TASK-041.

**Implementation:** Export L08:LessonDefinition and createL08Generators():readonly PracticeGenerator[]. Implement all nine L08 scenes and atoms L08-A, L08-B, L08-C from §4; register the lesson in U03. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L08; primary cases: 48756+9687 → 58443; 487+658+875 → 2020; 3876+□=9000 → 5124. Run bun test lib/practice/generators/u03.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L08.

#### TASK-043 — Formal column subtraction

**Files to create/modify:** `lib/curriculum/lessons/u04.ts`, `lib/practice/generators/u04.ts`, `lib/practice/generators/u04.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-016, TASK-031, TASK-042.

**Implementation:** Export L09:LessonDefinition and createL09Generators():readonly PracticeGenerator[]. Implement all nine L09 scenes and atoms L09-A, L09-B, L09-C from §4; register the lesson in U04. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L09; primary cases: 7354−2867 → 4487; 30002−8756 → 21246; 705−289=416 → 416+289=705. Run bun test lib/practice/generators/u04.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L09.

#### TASK-044 — Multistep addition and subtraction problems

**Files to create/modify:** `lib/curriculum/lessons/u04.ts`, `lib/practice/generators/u04.ts`, `lib/practice/generators/u04.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-017, TASK-022, TASK-031, TASK-043.

**Implementation:** Export L10:LessonDefinition and createL10Generators():readonly PracticeGenerator[]. Implement all nine L10 scenes and atoms L10-A, L10-B, L10-C from §4; register the lesson in U04. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L10; primary cases: 350+85−127 → 308; Final 308 after +85 and −127 → initial 350; Groups 235+168 and 190+176 → [37,first]. Run bun test lib/practice/generators/u04.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L10.

#### TASK-045 — Factors and multiples

**Files to create/modify:** `lib/curriculum/lessons/u05.ts`, `lib/practice/generators/u05.ts`, `lib/practice/generators/u05.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-016, TASK-031, TASK-044.

**Implementation:** Export L11:LessonDefinition and createL11Generators():readonly PracticeGenerator[]. Implement all nine L11 scenes and atoms L11-A, L11-B, L11-C from §4; register the lesson in U05. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L11; primary cases: 36 → [1,36],[2,18],[3,12],[4,9],[6,6]; Multiples of 7 → [7,14,21,28,35]; Common factors of12,18 →[1,2,3,6]. Run bun test lib/practice/generators/u05.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L11.

#### TASK-046 — Primes, squares and cubes

**Files to create/modify:** `lib/curriculum/lessons/u05.ts`, `lib/practice/generators/u05.ts`, `lib/practice/generators/u05.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-016, TASK-020, TASK-031, TASK-045.

**Implementation:** Export L12:LessonDefinition and createL12Generators():readonly PracticeGenerator[]. Implement all nine L12 scenes and atoms L12-A, L12-B, L12-C from §4; register the lesson in U05. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L12; primary cases: 47 → prime; 7² → 49; 3³ → 27. Run bun test lib/practice/generators/u05.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L12.

#### TASK-047 — Multiply and divide by powers of ten

**Files to create/modify:** `lib/curriculum/lessons/u06.ts`, `lib/practice/generators/u06.ts`, `lib/practice/generators/u06.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-031, TASK-046.

**Implementation:** Export L13:LessonDefinition and createL13Generators():readonly PracticeGenerator[]. Implement all nine L13 scenes and atoms L13-A, L13-B, L13-C from §4; register the lesson in U06. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L13; primary cases: 4.08×100 → 408; 520÷100 → 5.2; 0.36×□=36 → 100. Run bun test lib/practice/generators/u06.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L13.

#### TASK-048 — Formal multiplication

**Files to create/modify:** `lib/curriculum/lessons/u06.ts`, `lib/practice/generators/u06.ts`, `lib/practice/generators/u06.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-016, TASK-031, TASK-047.

**Implementation:** Export L14:LessonDefinition and createL14Generators():readonly PracticeGenerator[]. Implement all nine L14 scenes and atoms L14-A, L14-B, L14-C from §4; register the lesson in U06. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L14; primary cases: 1304×7 → 9128; 2345×23 → 53935; Tens row for 234×16 → 2340. Run bun test lib/practice/generators/u06.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L14.

#### TASK-049 — Short division and remainders

**Files to create/modify:** `lib/curriculum/lessons/u06.ts`, `lib/practice/generators/u06.ts`, `lib/practice/generators/u06.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-016, TASK-031, TASK-048.

**Implementation:** Export L15:LessonDefinition and createL15Generators():readonly PracticeGenerator[]. Implement all nine L15 scenes and atoms L15-A, L15-B, L15-C from §4; register the lesson in U06. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L15; primary cases: 864÷6 → 144; 941÷7 → [134,3]; 19÷4 → 4 3/4. Run bun test lib/practice/generators/u06.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L15.

#### TASK-050 — Remainders in context and operation order

**Files to create/modify:** `lib/curriculum/lessons/u06.ts`, `lib/practice/generators/u06.ts`, `lib/practice/generators/u06.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-016, TASK-017, TASK-023, TASK-031, TASK-049.

**Implementation:** Export L16:LessonDefinition and createL16Generators():readonly PracticeGenerator[]. Implement all nine L16 scenes and atoms L16-A, L16-B, L16-C from §4; register the lesson in U06. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L16; primary cases: 29 people, 4 seats → 8 cars; 29 beads, 4 per bracelet → 7 complete bracelets; 4+3×5 → 19. Run bun test lib/practice/generators/u06.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L16.

#### TASK-051 — Equivalent fractions and simplest form

**Files to create/modify:** `lib/curriculum/lessons/u07.ts`, `lib/practice/generators/u07.ts`, `lib/practice/generators/u07.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-017, TASK-031, TASK-045.

**Implementation:** Export L17:LessonDefinition and createL17Generators():readonly PracticeGenerator[]. Implement all nine L17 scenes and atoms L17-A, L17-B, L17-C from §4; register the lesson in U07. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L17; primary cases: 3/5=□/20 → 12; 18/24 → 3/4; 2/7=6/□ → 21. Run bun test lib/practice/generators/u07.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L17.

#### TASK-052 — Compare and order fractions

**Files to create/modify:** `lib/curriculum/lessons/u07.ts`, `lib/practice/generators/u07.ts`, `lib/practice/generators/u07.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-017, TASK-031, TASK-051.

**Implementation:** Export L18:LessonDefinition and createL18Generators():readonly PracticeGenerator[]. Implement all nine L18 scenes and atoms L18-A, L18-B, L18-C from §4; register the lesson in U07. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L18; primary cases: 5/9 compared with 7/9 → `<`; 2/3 compared with 5/6 → `<`; [5/4,1/4,3/4] → [1/4,3/4,5/4]. Run bun test lib/practice/generators/u07.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L18.

#### TASK-053 — Mixed numbers and improper fractions

**Files to create/modify:** `lib/curriculum/lessons/u07.ts`, `lib/practice/generators/u07.ts`, `lib/practice/generators/u07.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-017, TASK-031, TASK-052.

**Implementation:** Export L19:LessonDefinition and createL19Generators():readonly PracticeGenerator[]. Implement all nine L19 scenes and atoms L19-A, L19-B, L19-C from §4; register the lesson in U07. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L19; primary cases: 2 2/5 → 12/5; 17/6 → 2 5/6; 7/4 → 1.75. Run bun test lib/practice/generators/u07.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L19.

#### TASK-054 — Fractions of quantities

**Files to create/modify:** `lib/curriculum/lessons/u07.ts`, `lib/practice/generators/u07.ts`, `lib/practice/generators/u07.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-016, TASK-017, TASK-031, TASK-049, TASK-053.

**Implementation:** Export L20:LessonDefinition and createL20Generators():readonly PracticeGenerator[]. Implement all nine L20 scenes and atoms L20-A, L20-B, L20-C from §4; register the lesson in U07. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L20; primary cases: 1/6 of 42 → 7; 5/8 of 48 → 30; Use 3/5 of 35 L → 14 L remain. Run bun test lib/practice/generators/u07.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L20.

#### TASK-055 — Add and subtract fractions

**Files to create/modify:** `lib/curriculum/lessons/u07.ts`, `lib/practice/generators/u07.ts`, `lib/practice/generators/u07.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-017, TASK-031, TASK-054.

**Implementation:** Export L21:LessonDefinition and createL21Generators():readonly PracticeGenerator[]. Implement all nine L21 scenes and atoms L21-A, L21-B, L21-C from §4; register the lesson in U07. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L21; primary cases: 3/7+2/7 →5/7; 1/3+1/6 →1/2; 3 1/5−3/5 →2 3/5. Run bun test lib/practice/generators/u07.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L21.

#### TASK-056 — Multiply fractions by whole numbers

**Files to create/modify:** `lib/curriculum/lessons/u07.ts`, `lib/practice/generators/u07.ts`, `lib/practice/generators/u07.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-016, TASK-017, TASK-031, TASK-055.

**Implementation:** Export L22:LessonDefinition and createL22Generators():readonly PracticeGenerator[]. Implement all nine L22 scenes and atoms L22-A, L22-B, L22-C from §4; register the lesson in U07. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L22; primary cases: 3×2/7 → 6/7; 3×1 1/4 → 3 3/4; Three 3/4 L containers → 2 1/4 L. Run bun test lib/practice/generators/u07.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L22.

#### TASK-057 — Decimals to three places

**Files to create/modify:** `lib/curriculum/lessons/u08.ts`, `lib/practice/generators/u08.ts`, `lib/practice/generators/u08.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-017, TASK-031, TASK-047, TASK-056.

**Implementation:** Export L23:LessonDefinition and createL23Generators():readonly PracticeGenerator[]. Implement all nine L23 scenes and atoms L23-A, L23-B, L23-C from §4; register the lesson in U08. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L23; primary cases: Thousandths digit in 8.046 has value 0.006; “Six and thirty-five thousandths” → 6.035; [0.7,0.68,0.705] → [0.68,0.7,0.705]. Run bun test lib/practice/generators/u08.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L23.

#### TASK-058 — Decimal calculations and rounding

**Files to create/modify:** `lib/curriculum/lessons/u08.ts`, `lib/practice/generators/u08.ts`, `lib/practice/generators/u08.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-016, TASK-031, TASK-057.

**Implementation:** Export L24:LessonDefinition and createL24Generators():readonly PracticeGenerator[]. Implement all nine L24 scenes and atoms L24-A, L24-B, L24-C from §4; register the lesson in U08. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L24; primary cases: 7.6+0.85 → 8.45; 6.2−1.75 → 4.45; 4.625 to two places → 4.63. Run bun test lib/practice/generators/u08.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L24.

#### TASK-059 — Percentage equivalents

**Files to create/modify:** `lib/curriculum/lessons/u08.ts`, `lib/practice/generators/u08.ts`, `lib/practice/generators/u08.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-017, TASK-031, TASK-051, TASK-058.

**Implementation:** Export L25:LessonDefinition and createL25Generators():readonly PracticeGenerator[]. Implement all nine L25 scenes and atoms L25-A, L25-B, L25-C from §4; register the lesson in U08. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L25; primary cases: 3/4 → 75%; 7% → 0.07; 25% → [1/4,0.25]. Run bun test lib/practice/generators/u08.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L25.

#### TASK-060 — Percentages in problems

**Files to create/modify:** `lib/curriculum/lessons/u08.ts`, `lib/practice/generators/u08.ts`, `lib/practice/generators/u08.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-017, TASK-018, TASK-031, TASK-054, TASK-059.

**Implementation:** Export L26:LessonDefinition and createL26Generators():readonly PracticeGenerator[]. Implement all nine L26 scenes and atoms L26-A, L26-B, L26-C from §4; register the lesson in U08. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L26; primary cases: 25% of 240 → 60 as case 0; QAR 80 with 25% discount → QAR 60; 60% of 250 seats occupied → 100 empty as case 0. Run bun test lib/practice/generators/u08.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L26.

#### TASK-061 — Metric length

**Files to create/modify:** `lib/curriculum/lessons/u09.ts`, `lib/practice/generators/u09.ts`, `lib/practice/generators/u09.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-018, TASK-031, TASK-047, TASK-058.

**Implementation:** Export L27:LessonDefinition and createL27Generators():readonly PracticeGenerator[]. Implement all nine L27 scenes and atoms L27-A, L27-B, L27-C from §4; register the lesson in U09. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L27; primary cases: 2.75 m → 275 cm; 3250 m → 3.25 km; 2 m−45 cm → 155 cm. Run bun test lib/practice/generators/u09.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L27.

#### TASK-062 — Mass, capacity and scales

**Files to create/modify:** `lib/curriculum/lessons/u09.ts`, `lib/practice/generators/u09.ts`, `lib/practice/generators/u09.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-018, TASK-031, TASK-061.

**Implementation:** Export L28:LessonDefinition and createL28Generators():readonly PracticeGenerator[]. Implement all nine L28 scenes and atoms L28-A, L28-B, L28-C from §4; register the lesson in U09. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L28; primary cases: 1.45 kg → 1450 g; 2.3 L → 2300 mL; Labels 400 and 600 g, four subdivisions, index3 → 550 g as case 0. Run bun test lib/practice/generators/u09.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L28.

#### TASK-063 — Common imperial equivalences

**Files to create/modify:** `lib/curriculum/lessons/u09.ts`, `lib/practice/generators/u09.ts`, `lib/practice/generators/u09.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-018, TASK-022, TASK-031, TASK-062.

**Implementation:** Export L29:LessonDefinition and createL29Generators():readonly PracticeGenerator[]. Implement all nine L29 scenes and atoms L29-A, L29-B, L29-C from §4; register the lesson in U09. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L29; primary cases: 6 in → 15.24 cm; 5 miles ≈8 km; 2 lb≈900 g. Run bun test lib/practice/generators/u09.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L29.

#### TASK-064 — Money calculations

**Files to create/modify:** `lib/curriculum/lessons/u09.ts`, `lib/practice/generators/u09.ts`, `lib/practice/generators/u09.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-016, TASK-018, TASK-022, TASK-031, TASK-058, TASK-063.

**Implementation:** Export L30:LessonDefinition and createL30Generators():readonly PracticeGenerator[]. Implement all nine L30 scenes and atoms L30-A, L30-B, L30-C from §4; register the lesson in U09. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L30; primary cases: QAR 12.75+8.60+3.65 → QAR 25.00; QAR 50.00−28.90 → QAR 21.10 as case 0; Four items at QAR 3.50 → QAR 14.00. Run bun test lib/practice/generators/u09.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L30.

#### TASK-065 — Rectilinear perimeter

**Files to create/modify:** `lib/curriculum/lessons/u10.ts`, `lib/practice/generators/u10.ts`, `lib/practice/generators/u10.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-018, TASK-020, TASK-031, TASK-061, TASK-064.

**Implementation:** Export L31:LessonDefinition and createL31Generators():readonly PracticeGenerator[]. Implement all nine L31 scenes and atoms L31-A, L31-B, L31-C from §4; register the lesson in U10. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L31; primary cases: 8 cm by 5 cm → 26 cm; 10×6 rectangle, 3-wide notch depth2 → 36; Outer width6, cut width2 → hidden length4. Run bun test lib/practice/generators/u10.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L31.

#### TASK-066 — Area of rectangles and irregular shapes

**Files to create/modify:** `lib/curriculum/lessons/u10.ts`, `lib/practice/generators/u10.ts`, `lib/practice/generators/u10.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-017, TASK-020, TASK-031, TASK-065.

**Implementation:** Export L32:LessonDefinition and createL32Generators():readonly PracticeGenerator[]. Implement all nine L32 scenes and atoms L32-A, L32-B, L32-C from §4; register the lesson in U10. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L32; primary cases: 9 cm×4 cm → 36 cm²; 6×4 rectangle minus 2×1 corner → 22 square units; n=[3,3,3,5,3],b=t=[1,1,1,0,0] gives17 full and6 partial cells →approximately20 square units. Run bun test lib/practice/generators/u10.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L32.

#### TASK-067 — Volume and capacity

**Files to create/modify:** `lib/curriculum/lessons/u10.ts`, `lib/practice/generators/u10.ts`, `lib/practice/generators/u10.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-018, TASK-020, TASK-031, TASK-062, TASK-066.

**Implementation:** Export L33:LessonDefinition and createL33Generators():readonly PracticeGenerator[]. Implement all nine L33 scenes and atoms L33-A, L33-B, L33-C from §4; register the lesson in U10. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L33; primary cases: 3×2×2 arrangement → 12 unit cubes; 3×3×3 → approximately30 cubes; 1500 cm³ → 1500 mL =1.5 L. Run bun test lib/practice/generators/u10.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L33.

#### TASK-068 — Clocks, time formats and duration

**Files to create/modify:** `lib/curriculum/lessons/u10.ts`, `lib/practice/generators/u10.ts`, `lib/practice/generators/u10.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-015, TASK-019, TASK-031, TASK-064, TASK-067.

**Implementation:** Export L34:LessonDefinition and createL34Generators():readonly PracticeGenerator[]. Implement all nine L34 scenes and atoms L34-A, L34-B, L34-C from §4; register the lesson in U10. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L34; primary cases: Hour between2 and3, minute hand at40 → 2:40; 00:15 →12:15 am; 23:45 to00:20 next day →35 min. Run bun test lib/practice/generators/u10.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L34.

#### TASK-069 — Angles: the migrated reference lesson

**Files to create/modify:** `lib/curriculum/lessons/u11.ts`, `lib/practice/generators/u11.ts`, `lib/practice/generators/u11.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-021, TASK-024, TASK-031, TASK-035, TASK-043, TASK-068.

**Implementation:** Export L35:LessonDefinition and createL35Generators():readonly PracticeGenerator[]. Implement all nine L35 scenes and atoms L35-A, L35-B, L35-C, L35-D, L35-E, L35-F from §4; register the lesson in U11. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L35; primary cases: Angle ABC → vertex B; 125° → obtuse; Rightward baseline and marks 40/140 → choose the scale beginning at right-hand zero, reading 40°; Rays enclosing 65° →65°; Target65°, actual67° → correct; Smaller angle115° → reflex245°. Run bun test lib/practice/generators/u11.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L35.

#### TASK-070 — Angle facts on lines and around points

**Files to create/modify:** `lib/curriculum/lessons/u11.ts`, `lib/practice/generators/u11.ts`, `lib/practice/generators/u11.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-021, TASK-031, TASK-069.

**Implementation:** Export L36:LessonDefinition and createL36Generators():readonly PracticeGenerator[]. Implement all nine L36 scenes and atoms L36-A, L36-B, L36-C from §4; register the lesson in U11. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L36; primary cases: 125°+□=180° →55°; 90°+125°+□=360° →145°; 37°+□=90° →53°. Run bun test lib/practice/generators/u11.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L36.

#### TASK-071 — Triangles, quadrilaterals and line relationships

**Files to create/modify:** `lib/curriculum/lessons/u12.ts`, `lib/practice/generators/u12.ts`, `lib/practice/generators/u12.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-018, TASK-020, TASK-021, TASK-031, TASK-070.

**Implementation:** Export L37:LessonDefinition and createL37Generators():readonly PracticeGenerator[]. Implement all nine L37 scenes and atoms L37-A, L37-B, L37-C from §4; register the lesson in U12. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L37; primary cases: Sides5,5,6 →isosceles; 6×3 rectangle →rectangle; (1,0) and(0,1) →perpendicular. Run bun test lib/practice/generators/u12.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L37.

#### TASK-072 — Polygon names, regularity and symmetry

**Files to create/modify:** `lib/curriculum/lessons/u12.ts`, `lib/practice/generators/u12.ts`, `lib/practice/generators/u12.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-031, TASK-071.

**Implementation:** Export L38:LessonDefinition and createL38Generators():readonly PracticeGenerator[]. Implement all nine L38 scenes and atoms L38-A, L38-B, L38-C from §4; register the lesson in U12. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L38; primary cases: Nonsquare rectangle →false; Eight sides →octagon; Nonsquare rectangle →2. Run bun test lib/practice/generators/u12.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L38.

#### TASK-073 — Properties of three-dimensional shapes

**Files to create/modify:** `lib/curriculum/lessons/u12.ts`, `lib/practice/generators/u12.ts`, `lib/practice/generators/u12.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-031, TASK-072.

**Implementation:** Export L39:LessonDefinition and createL39Generators():readonly PracticeGenerator[]. Implement all nine L39 scenes and atoms L39-A, L39-B, L39-C from §4; register the lesson in U12. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L39; primary cases: Triangular prism →5 faces; Square pyramid →8 edges; Tetrahedron →4 vertices. Run bun test lib/practice/generators/u12.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L39.

#### TASK-074 — Nets and folding solids

**Files to create/modify:** `lib/curriculum/lessons/u12.ts`, `lib/practice/generators/u12.ts`, `lib/practice/generators/u12.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-031, TASK-073.

**Implementation:** Export L40:LessonDefinition and createL40Generators():readonly PracticeGenerator[]. Implement all nine L40 scenes and atoms L40-A, L40-B, L40-C from §4; register the lesson in U12. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L40; primary cases: Six equal-square faces in the stated cross →cube; Stated cross →true; Opposite B →D. Run bun test lib/practice/generators/u12.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L40.

#### TASK-075 — Coordinates in the first quadrant

**Files to create/modify:** `lib/curriculum/lessons/u13.ts`, `lib/practice/generators/u13.ts`, `lib/practice/generators/u13.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-022, TASK-031, TASK-036, TASK-071.

**Implementation:** Export L41:LessonDefinition and createL41Generators():readonly PracticeGenerator[]. Implement all nine L41 scenes and atoms L41-A, L41-B, L41-C from §4; register the lesson in U13. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L41; primary cases: Marked point three right and five up →[3,5]; Plot(4,2) →point(4,2); (0,7) →y-axis. Run bun test lib/practice/generators/u13.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L41.

#### TASK-076 — Coordinate shapes and missing vertices

**Files to create/modify:** `lib/curriculum/lessons/u13.ts`, `lib/practice/generators/u13.ts`, `lib/practice/generators/u13.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-022, TASK-031, TASK-075.

**Implementation:** Export L42:LessonDefinition and createL42Generators():readonly PracticeGenerator[]. Implement all nine L42 scenes and atoms L42-A, L42-B, L42-C from §4; register the lesson in U13. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L42; primary cases: (1,1),(5,1),(5,4) →(1,4); Start(2,1),width3,height2 →[(2,1),(5,1),(5,3),(2,3)]; (2,2) to(7,2) →5 units. Run bun test lib/practice/generators/u13.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L42.

#### TASK-077 — Reflection with and without grids

**Files to create/modify:** `lib/curriculum/lessons/u14.ts`, `lib/practice/generators/u14.ts`, `lib/practice/generators/u14.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-022, TASK-031, TASK-076.

**Implementation:** Export L43:LessonDefinition and createL43Generators():readonly PracticeGenerator[]. Implement all nine L43 scenes and atoms L43-A, L43-B, L43-C from §4; register the lesson in U14. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L43; primary cases: (2,2) in x=5 →(8,2); (3,2) in y=4 →(3,6); A point5 cm left →5 cm right. Run bun test lib/practice/generators/u14.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L43.

#### TASK-078 — Translation with and without grids

**Files to create/modify:** `lib/curriculum/lessons/u14.ts`, `lib/practice/generators/u14.ts`, `lib/practice/generators/u14.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-020, TASK-022, TASK-031, TASK-077.

**Implementation:** Export L44:LessonDefinition and createL44Generators():readonly PracticeGenerator[]. Implement all nine L44 scenes and atoms L44-A, L44-B, L44-C from §4; register the lesson in U14. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L44; primary cases: (4,3),two left →(2,3); (4,5),three right and two down →(7,3); Two right,one down →[(3,1),(5,1),(4,3)]. Run bun test lib/practice/generators/u14.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L44.

#### TASK-079 — Two-way tables

**Files to create/modify:** `lib/curriculum/lessons/u15.ts`, `lib/practice/generators/u15.ts`, `lib/practice/generators/u15.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-022, TASK-031, TASK-044, TASK-075.

**Implementation:** Export L45:LessonDefinition and createL45Generators():readonly PracticeGenerator[]. Implement all nine L45 scenes and atoms L45-A, L45-B, L45-C from §4; register the lesson in U15. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L45; primary cases: [[8,7,5],[6,9,5]], Class A/Bus →7; Class B total20,Walk6,Car5 →Bus9; [[8,7,5],[6,9,5]] →40. Run bun test lib/practice/generators/u15.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L45.

#### TASK-080 — Timetables and journey planning

**Files to create/modify:** `lib/curriculum/lessons/u15.ts`, `lib/practice/generators/u15.ts`, `lib/practice/generators/u15.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-019, TASK-022, TASK-031, TASK-068, TASK-079.

**Implementation:** Export L46:LessonDefinition and createL46Generators():readonly PracticeGenerator[]. Implement all nine L46 scenes and atoms L46-A, L46-B, L46-C from §4; register the lesson in U15. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L46; primary cases: A[08:10,08:25,08:45,08:55],B[08:40,08:55,09:15,09:25]; A stop1 at08:10 to stop3 at08:45 →35 min; Arrivals08:55 and09:25,deadline09:00 →A. Run bun test lib/practice/generators/u15.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L46.

#### TASK-081 — Read and draw line graphs

**Files to create/modify:** `lib/curriculum/lessons/u16.ts`, `lib/practice/generators/u16.ts`, `lib/practice/generators/u16.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-022, TASK-031, TASK-075, TASK-080.

**Implementation:** Export L47:LessonDefinition and createL47Generators():readonly PracticeGenerator[]. Implement all nine L47 scenes and atoms L47-A, L47-B, L47-C from §4; register the lesson in U16. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L47; primary cases: Mon–Fri temperatures[12,16,14,18,15]°C; [12,16,14,18,15] →[(0,12),(1,16),(2,14),(3,18),(4,15)]; Monday12°C to Friday15°C →+3°C. Run bun test lib/practice/generators/u16.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L47.

#### TASK-082 — Compare and interpret data

**Files to create/modify:** `lib/curriculum/lessons/u16.ts`, `lib/practice/generators/u16.ts`, `lib/practice/generators/u16.test.ts`.

**Inputs/dependencies:** TASK-012, TASK-013, TASK-022, TASK-031, TASK-081.

**Implementation:** Export L48:LessonDefinition and createL48Generators():readonly PracticeGenerator[]. Implement all nine L48 scenes and atoms L48-A, L48-B, L48-C from §4; register the lesson in U16. Apply the content-task contract below; preserve earlier exports in the shared unit files.

**Verification/acceptance:** Assert every fixed/edge fixture for L48; primary cases: 18 votes versus11 →7; 3½ symbols with key4 →14; Counts18,12,10 and target50 →10 more. Run bun test lib/practice/generators/u16.test.ts; bun run typecheck; bun run curriculum:check -- --lesson L48.

#### TASK-083 — Finalize manifest and assessment blueprints

**Files to create/modify:** `lib/curriculum/manifest.ts`, `lib/curriculum/index.generated.ts`, `lib/curriculum/registry.ts`, `lib/curriculum/coverage.test.ts`, `lib/assessment.ts`, `package.json`.

**Inputs/dependencies:** TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-040, TASK-041, TASK-042, TASK-043, TASK-044, TASK-045, TASK-046, TASK-047, TASK-048, TASK-049, TASK-050, TASK-051, TASK-052, TASK-053, TASK-054, TASK-055, TASK-056, TASK-057, TASK-058, TASK-059, TASK-060, TASK-061, TASK-062, TASK-063, TASK-064, TASK-065, TASK-066, TASK-067, TASK-068, TASK-069, TASK-070, TASK-071, TASK-072, TASK-073, TASK-074, TASK-075, TASK-076, TASK-077, TASK-078, TASK-079, TASK-080, TASK-081, TASK-082.

**Implementation:** Activate all authored unit loaders; generate summaries and21 AssessmentSpecs from§2. Unit assessments include every atom once; additional ordered slots must match. Derive prerequisite-unit edges from the lesson DAG. Enable prebuild generation/full validation now; missing content must fail release.

**Verification/acceptance:** bun run curriculum:generate; bun run curriculum:check; bun test lib/curriculum/coverage.test.ts lib/assessment.test.ts; bun run typecheck. Assert8strands,16units,48lessons,147atoms/generators,432scenes,21assessments,147unit slots,13aliases and no orphan objective.

#### TASK-084 — Verify journeys and accessibility

**Files to create/modify:** `tests/e2e/curriculum.pw.ts`, `tests/e2e/accessibility.pw.ts`, `tests/e2e/failures.pw.ts`, `playwright.config.ts`.

**Inputs/dependencies:** TASK-033, TASK-083.

**Implementation:** Run the actual application with controlled TTS responses. Cover all lesson routes,three viewports,reduced motion,keyboard alternatives,404 status,reload,multitab reset and malformed storage. Run axe on every main page kind.

**Verification/acceptance:** bun run test:e2e -- tests/e2e/curriculum.pw.ts tests/e2e/accessibility.pw.ts tests/e2e/failures.pw.ts; bun run typecheck. All48lessons and147generators reachable;zero serious/critical axe violations;keyboard/pointer answers agree;503/429 leave instruction usable.

#### TASK-085 — Verify audio, fullscreen and video files

**Files to create/modify:** `tests/e2e/export.pw.ts`, `lib/player/export.test.ts`, `lib/audio-engine.test.ts`, `docs/implementation-log.md`.

**Inputs/dependencies:** TASK-027, TASK-029, TASK-034, TASK-083.

**Implementation:** Use valid2s/4s WAV fixtures to test seeks,voice changes,gates and fallback. Capture18s previews forL35,L17,L47 and one full lesson; inspect downloads,dimensions,frames,captions and cleanup. Record unsupported-browser behaviour explicitly.

**Verification/acceptance:** bun test lib/player/export.test.ts lib/audio-engine.test.ts; bun run test:e2e -- tests/e2e/export.pw.ts; bun run typecheck. Nonempty1280×720 video,duration within max(0.5s,2/fps),visible diagrams;correct offset;live player unchanged;cancel leaks no track/download.

#### TASK-086 — Verify Worker compatibility and operations

**Files to create/modify:** `README.md`, `metadata.json`, `docs/implementation-log.md`, `.env.example`, `cloudflare.config.ts`, `vite.config.ts`.

**Inputs/dependencies:** TASK-027, TASK-083, TASK-084, TASK-085.

**Implementation:** Document architecture,authoring,alignment status,persistence,TTS preparation and export limits. Inspect client chunks for secrets; measure bundle/SVG budgets; exercise cached TTS in local Cloudflare runtime. Preserve root alias,server entry,worker name/date.

**Verification/acceptance:** bun run build; bun run cf-typegen; bun run typecheck; bun run lint; bun run format:check. Record measured bundles/local responses;client contains no secret/server module. Mark live-provider/deployment checks unrun unless actually executed.

#### TASK-087 — Run final release audit

**Files to create/modify:** `docs/implementation-log.md`, `GRADE5_EDEXCEL_SPEC.md`.

**Inputs/dependencies:** TASK-083, TASK-084, TASK-085, TASK-086.

**Implementation:** Run all§6 gates and inspect git diff/status for debug code,legacy imports,stray assets and unrelated edits. Record commit,task IDs,commands,results and any credential-dependent unchecked operation. Keep48lessons enabled; retain unverified official coverage without proof.

**Verification/acceptance:** bun test; bun run typecheck; bun run lint; bun run format:check; bun run curriculum:check; bun run build; bun run test:e2e. All pass;147solver-backed generators and432scenes validated;no required stub or missing file;readiness is distinguished from deployment.


## 6. Non-functional requirements and quality guardrails

### 6.1 Mathematical correctness and content quality

Every generated question must pass validateProblem, solve and validateQuestion before display. Expected answers, distractor correctness, worked steps, units and diagram data must agree. A generator failure becomes a recoverable developer-visible content error with a revision link; never display an unchecked question or award a guessed mark. No runtime language model generates questions, solutions, grades or progress decisions.

Use exact rational/scaled-integer arithmetic for assessable quantities. Validate division domains, unique solutions, ranges, geometric nondegeneracy, finite coordinates, requested rounding precision and unit compatibility. Trigonometric rendering may use floating-point values; it cannot change an exact authored angle or numerical answer. Measurement tolerance applies only to an explicitly declared construction/measurement task, never to routine arithmetic. Approximation prompts display ≈ and the supplied conversion or estimation rule.

Each generator receives fixed fixture tests, named boundary tests and seeds 1–200 for all three demand values. Validate deterministic replay, mathematical solutions, distractor uniqueness, stimulus consistency and nonempty feedback. Repeat representative seeds with foundation/standard/challenge scaffolding. Verify independent mathematical properties: addition inverse, division identity, fraction cross-products, metric round trips, reflection involution, translation preserving edge vectors, shoelace/decomposition agreement and row/column totals.

Every lesson includes useful instruction before assessment, two worked examples per atom, an explanation of each named misconception, a keyboard-operable manipulative, captions/transcript, guided practice, independent practice and revision links. Do not substitute a list of headings or a static three-question quiz for an authored lesson. A content audit confirms that all eight strands and every row in section 4 are implemented.

### 6.2 Accessibility and responsive behaviour

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as an engineering acceptance goal. Provide semantic headings, native controls, meaningful link names, form labels, visible keyboard focus, associated errors, caption controls, transcript access and a text/table equivalent for every diagram. Feedback must not rely on colour or audio. Normal text contrast is at least 4.5:1; large text and meaningful nontext controls at least 3:1.

Keep assessment control semantics outside an SVG role=img subtree. Every drag operation has a numeric/keyboard alternative giving the same score. Touch targets are at least 44 CSS pixels. Native page zoom at 200% must retain controls; no horizontal page scrolling at 320 CSS pixels, with a labelled scroll region permitted for a wide data table. Test 360×800, 768×1024 and 1440×900 viewports.

Retain hooks/use-mobile.ts with its 768-pixel breakpoint and SSR-safe server snapshot. CSS performs layout adaptation; the hook controls interaction affordances. Preserve the scene aspect ratio while moving lengthy instructions, tables and controls into flowing HTML. Reduced-motion preference disables nonessential movement, animated camera rotations and autoplay transitions; it does not hide mathematical state.

Fullscreen requires a direct user gesture. Attempt requestFullscreen on the modal container where supported; a CSS full-viewport dialog is the explicit fallback. Use role=dialog, aria-modal, initial focus, a focus trap, inert background, Escape close, body-scroll restoration and return focus. Fullscreen and inline views share one controller. Keyboard playback shortcuts ignore editable elements and focused controls whose own Space/Enter behaviour would be overridden.

### 6.3 TTS contract, cache and cost controls

Keep src/routes/api/tts.ts as the only browser-facing narration endpoint and src/server/tts.server.ts as server-only provider code. Retain model gpt-audio-1.5, WAV output, Chat Completions and store:false from the existing integration. A request contains only TtsRequest; the server resolves text/style from validated registered lesson content. Reject arbitrary text, unknown voices, unknown fields, missing IDs, mismatched versions and a streamed body exceeding 2048 bytes.

The cache key is SHA-256 of canonical JSON containing model, voice, locale, output format, lesson ID, contentVersion, cue ID, authored spoken text and the resolved fixed style instruction. Prefix the key tts:v2:. spokenTextHash is SHA-256 of the exact authored text. Changing any synthesis input must change the cache key. Look up KV before requiring OPENAI_API_KEY; cached lessons continue to narrate when the provider key is unavailable.

Public requests can read prepared cached audio but **cannot cause a paid generation**. A cache miss returns 503 NOT_PREPARED. Preparation requires a valid bearer TTS_PREWARM_KEY secret, checked before enabling the provider branch. Browser bundles, URLs and localStorage must never contain this secret or OPENAI_API_KEY. Authenticate preparation independently from any Origin header. Public browser requests require same-origin; a request without Origin may read the public cache.

Add only TTS_PREWARM_KEY: bindings.secret() to the existing worker env declaration. Preserve TTS_AUDIO_CACHE, OPENAI_API_KEY, worker name, Start server entry and the current Cloudflare Vite plugin configuration. Do not invent an unsupported Cloudflare binding API or claim an in-memory counter is a global spending limit.

scripts/prewarm-tts.ts defaults to a dry-run listing exact cue IDs, voices and the maximum request count. Execution requires --execute --max-cues N, an explicit positive integer cap and the operator secret from environment. Process one cue at a time; skip valid cache hits. Maximum three attempts per cue, only for transient failures; honour Retry-After seconds/date, clamped to 1–60 seconds. Count every authenticated preparation request, including retries, against max-cues; stop at N requests, so the total possible provider attempts is at most N even when fewer distinct cues finish. The script never reads learner progress.

| Control | Required value/behaviour |
|---|---|
| Server generation | One active request per isolate, hash-keyed in-flight deduplication; no claim of a cross-isolate global quota |
| Provider timeout | Abort after 20 seconds; client navigation/disposal also aborts its request |
| Audio validation | Parse RIFF fmt/data chunks on the Worker and validate byteRate against sample rate,channel count and bit depth; duration=dataBytes/byteRate must be finite,positive and≤60s,body≤6MiB. Reject malformed/chunk-overflow data; never call browser decodeAudioData on the Worker |
| Provider text | Send authored spoken text verbatim; normalize transcript whitespace/case/punctuation and require equality before caching when the returned audio transcript is present; flag a missing transcript for prewarm review |
| KV retention | 30 days; versioned keys permit safe replacement; KV failure returns unavailable and never silently triggers paid regeneration for a public request |
| Server memory cache | LRU with both 16-entry and 32-MiB caps |
| Client buffers | Raw-audio cache≤32 MiB; decoded-audio cache≤64 MiB; at most two prefetches; evict least-recently-used inactive entries |
| Responses | 400 BAD_REQUEST, 404 NOT_FOUND, 409 VERSION_MISMATCH, 503 NOT_PREPARED, 429 RATE_LIMITED with Retry-After, 502 UPSTREAM_FAILURE; structured TtsFailure body |
| Fallback | Cached OpenAI audio → browser speech if available → captions and silent visuals; a failed service never blocks lesson access |
| Cleanup | Abort requests, cancel browser speech, stop sources, disconnect nodes and revoke URLs on engine change, lesson change, unmount and export cancellation |

Live browser speech handles voiceschanged, onend and onerror. An eight-second fixed retry loop is prohibited. Provider errors are logged with a request ID, cache hash and error category, without secrets, pupil responses, bearer headers or raw upstream payloads.

### 6.4 Export acceptance

exportLesson(lesson: LessonDefinition, spec: ExportSpec, signal: AbortSignal, onState: (state: ExportState) => void): Promise<ExportResult> owns its renderer, clock, canvas, audio graph and MediaRecorder. Validate lesson/version, finite bounds, start<end and end≤instructionalMs. Map the base range to resolved 1× times, then divide elapsed duration by speed exactly once.

Use supported MIME candidates in order video/webm;codecs=vp9,opus, video/webm;codecs=vp8,opus, video/webm. If none is supported, return UNSUPPORTED and provide transcript/standalone-SVG download controls. Do not return an empty video labelled successful. Silent export forces music=off and soundEffects=false and excludes audio tracks; prepared-audio export uses only validated cached WAV buffers and honours mute/music/SFX selections explicitly shown in the modal.

Sample frames at k/fps seconds, k=0 through ceil(durationSeconds×fps)−1, using the corresponding resolved time. Await SVG image decode before painting. MediaRecorder runs in real time; pause/cancel capture when the document is hidden. Track intended and actually painted frames and fail with RENDER_FAILED on a missed-frame ratio above 1%; do not claim a complete export after capture stalls.

Portable SVG uses explicit presentation attributes, deterministic instance IDs, SVG text/tspan wrapping and an embedded-safe system font stack. No foreignObject, external font, CSS variable, remote image or live DOM measurement may determine captured content. Export captions are authored text, independent of narration availability. Gate scenes export the explanation/question with a labelled pause instruction; they do not simulate a learner answer or silently reveal a solution.

On completion, wait for recorder stop/final data before producing a nonempty Blob; name it just-maths-L01-v1.0.0-scene-1.webm, just-maths-L01-v1.0.0-preview.webm or just-maths-L01-v1.0.0-full.webm as applicable. A finally block stops recorder/stream tracks/sources, closes owned AudioContexts and revokes internal URLs for every success, error and cancellation path. The UI owns and revokes the final download URL when replaced or unmounted. The live player remains at its original base time and phase.

### 6.5 Build, browser and deployment gates

Add development-only @playwright/test@1.62.1 and @axe-core/playwright@4.14.1, pinned in package.json and bun.lock. These are test tools, not a runtime UI framework. Sources: [Playwright package versions](https://www.npmjs.com/package/@playwright/test?activeTab=versions) and [axe Playwright package](https://www.npmjs.com/package/@axe-core/playwright).

Keep test = bun test. Add curriculum:generate = bun run scripts/build-curriculum-index.ts, curriculum:check = bun run scripts/validate-curriculum.ts, and test:e2e = playwright test. Prebuild runs curriculum:generate and curriculum:check before vite build. Expand format:check to root components, hooks, lib, scripts, tests, src and root configuration/documentation files without checking generated routeTree/index files.

Run the following from the repository root; each must exit 0:

    bun install --frozen-lockfile
    bun run curriculum:generate
    bun run curriculum:check
    bun test
    bun run typecheck
    bun run lint
    bun run format:check
    bun run build
    bun run cf-typegen
    bunx --no-install playwright install chromium
    bun run test:e2e

Browser tests run against the actual Vite/Start application, not a mock component-only page. Cover every lesson route, all five mandatory route shapes, legacy redirects, unknown-ID 404s, scene=1.5/NaN/out-of-range values, seeded reload/resume, duplicate submissions, assisted/mastery distinction, unit-assessment completion, storage corruption/quota failure, TTS 429/503/abort fallback, fullscreen focus, all manipulative input types and a valid video download. Axe must report no serious/critical violations on the dashboard, representative lesson, practice, assessment and progress screens; manual keyboard and screen-reader checks cover diagrams and focus order.

Dashboard must not load full lesson bundles or decoded narration. Aim for initial app JavaScript≤350 KiB gzip, individual unit content chunks≤180 KiB gzip and an interactive first render within 3 seconds under a 4× CPU slowdown with locally served assets. Record actual measured values; these are release budgets, not claims about the audited baseline. Use at most 1500 SVG DOM nodes per active scene and virtualized/grouped representations for large quantities.

Cloudflare build imports must contain no browser globals on the server and no Node-only API in Worker runtime modules. Server secrets cannot appear in built client chunks. Test cached-TTS responses using the Cloudflare local runtime and a mocked provider; a credentialed provider smoke test is separately recorded when credentials exist. Existing compatibility date 2026-12-06 and worker name ai-studio-applet remain unchanged by this feature.

The implementation is ready to deploy when all local/CI gates pass, the content coverage report counts 48/147/432 correctly, no required item is stubbed, and a deployment build is produced. bun run deploy is an operational action only when deployment is part of the implementation assignment. Report any unrun credential-dependent smoke test explicitly; never describe a successful build as a verified live deployment.

### 6.6 Definition of done

All 87 tasks are complete with recorded evidence. All 48 lessons use the common engine and remain reachable through the dashboard and legacy aliases. Every objective has correct, reproducible practice, formative checks and a unit-assessment slot. All 21 manipulative kinds support accessible interaction and portable rendering. Narration, silent fallback, fullscreen and supported-browser export work across topics. Progress survives reload, respects assistance/version changes and cannot award mastery from playback.

Documentation names the real audited baseline, explains current architecture, records source limitations and gives operational commands. The requested product scope is complete; the official alignment flag accurately reflects the available evidence. The final implementation report distinguishes source inspection, unit tests, browser checks, audio/provider checks and live deployment evidence.

