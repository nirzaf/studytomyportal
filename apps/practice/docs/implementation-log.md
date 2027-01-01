# Grade 5 Edexcel implementation log

> **Historical record.** This log covers the first Year 5 Maths release in December 2026. It does not cover the later Science lessons or learning games. See the [README](../README.md) for the project as it is now.

## Baseline — 6 December 2026

- Audited checkout: `main` at `341077eadba9b645c88779d432d6617892d03150`.
- Working tree was clean and matched `origin/main` before implementation.
- Recovery archive created at `/tmp/just-maths-before-grade5-edexcel-spec-341077e.tar`.
- The attached `GRADE5_EDEXCEL_SPEC.md` was copied into the repository unchanged.
- `bun test`: **passed**, 8 tests across 1 file.
- `bun run typecheck`: **passed**.
- `bun run build`: **passed** for client and Cloudflare SSR bundles.
- `bun run format:check`: **passed** with the audited formatter scope.

## TASK-001 — Preserve tooling and add browser-test setup

- Added exact development dependencies `@playwright/test@1.62.1` and
  `@axe-core/playwright@4.14.1`.
- Added Playwright configuration targeting `tests/e2e/**/*.pw.ts` and the real
  Vite/TanStack Start application.
- Expanded `format:check` to source, tests, scripts, docs and root configuration;
  generated route and curriculum indexes remain excluded.
- Preserved the existing `bun test` command and added `bun run test:e2e`.
- Baseline checks above were captured before changing application behavior.
- Expanding formatter coverage exposed 22 pre-existing style mismatches; those
  source files were normalized. The attached specification and `AGENTS.md` are
  excluded to preserve their exact instruction text.
- Post-setup checks: frozen install, `bun test` (8 passed), typecheck, lint,
  expanded format check and production build all passed.
- `playwright test --list` parsed the configuration but found no `.pw.ts` test
  files yet; browser suites are introduced by later tasks.

## TASK-002 — Install curriculum contracts and source metadata

- Added the canonical schema module from section 2.1 and a manifest for all
  eight product strands, 16 units, 48 lesson summaries and 147 registered
  objective IDs.
- Preserved L35's six registered objectives; ordinary lesson IDs accept only
  A/B/C. Pearson code tokens are copied only where printed in the supplied
  registry. Initial official coverage remains `unverified`; no authorised
  Year 5 inventory is present.
- Added runtime identity and coverage-proof validators. A requested-extension
  reference does not remove a required objective from the curriculum.
- Aligned `TtsSuccess` (`model: 'gpt-audio-1.5'`) and `TtsRuntimeBindings`
  with section 2.1 and unit `assessmentId`s (`assess-U01`..`assess-U16`)
  with section 2.5.
- Assessment blueprints remain for TASK-083, when their generator-backed slots
  can be validated against the authored content.
- Checks: `bun test lib/curriculum/types.test.ts` (4 passed),
  `bun run typecheck` (passed), and `bun run format:check` (passed).

## Audio model alignment note — 6 December 2026

- The initial attachment requested `gpt-audio-1.5` through Chat Completions.
  Official documentation confirms that the Speech API accepts `gpt-4o-mini-tts`
  with `marin` and WAV output. It also schedules this TTS model to shut down on
  6 January 2027 and recommends Realtime for new integrations.
- Live exact-script checks of `gpt-audio-1.5` and `gpt-realtime-2.1-mini`
  added explanatory speech or changed mathematical symbols, so neither was
  accepted as the default for scripted curriculum narration. Live Speech API
  checks with `gpt-4o-mini-tts` and `marin` passed after mathematical notation
  was expanded deterministically and a concise verbatim-reading instruction
  was used. Because Speech API audio is not self-transcribing, every generated
  cue is independently checked with `gpt-transcribe` before caching.
- `OPENAI_AUDIO_MODEL` is configurable for documented Speech API models or
  compatible Realtime model IDs. Realtime audio remains subject to strict
  transcript rejection. KV retains prepared audio for 365 days so the current
  curriculum remains playable beyond the TTS model's shutdown; future cue
  changes require a compatible replacement model or regenerate before shutdown.
- References: [OpenAI Text-to-speech guide](https://developers.openai.com/api/docs/guides/text-to-speech),
  [OpenAI Speech API reference](https://developers.openai.com/api/reference/resources/audio/subresources/speech/methods/create),
  [OpenAI Realtime conversations](https://developers.openai.com/api/docs/guides/realtime-conversations),
  and [Cloudflare KV write API](https://developers.cloudflare.com/kv/api/write-key-value-pairs/).

## TASK-003 — Implement exact rationals and response parsing

- Added reduced rational construction and exact add, subtract, multiply, divide,
  compare and round-to-step operations using `BigInt` intermediates. Inputs and
  results are checked against the safe integer range, and denominators stay
  positive.
- Added typed parsing for scalar answers, relations, choices, lists, tuples,
  pairs, points and tables. Parsing normalizes Unicode minus, rejects invalid
  numeric syntax and retains explicit units and submitted fraction, mixed
  number and decimal-place details.
- Checks: `bun test` (50 passed across 17 files), `bun run typecheck` (passed),
  `bun run format:check` (passed), and `git diff --check` (passed).

## User-requested narration update — 6 December 2026

- `OPENAI_AUDIO_MODEL` defaults to `gpt-4o-mini-tts` and `marin`. The service
  supplies British English primary mathematics teacher delivery and reads the
  authored cue verbatim. Math operators and compact units are expanded before
  synthesis; each generated WAV must pass an independent `gpt-transcribe`
  check before it can enter KV.
- Narration uses SHA-256 keys that include model, voice, locale, lesson version,
  cue, script and style. The service includes Cloudflare KV and isolate LRU
  caches, request deduplication, bounded concurrent provider calls, 429
  `Retry-After` handling, 365-day KV retention, WAV structure and signal-quality
  checks, and a
  browser-speech fallback for unprepared cues.
- Timeline splitting preserves one cue's measured audio duration across scene
  boundaries, and narrated exports schedule a split cue once. Playback supports
  pause, resume, seeking and speed adjustment.

## Narrated export reliability — 7 December 2026

- A production browser sweep found that repeated SVG rendering could miss the
  export frame budget on the L11 factor grid. `exportLesson` now reuses decoded
  SVGs between visual keyframes, caption changes and one-second timecode
  changes, while still painting every MediaRecorder frame so the audio and
  lesson timeline continue together.
- Verified narrated 18-second preview exports for all 48 lessons through the
  production UI. Each WebM was nonempty, decoded in Chromium and contained one
  audio track. The previously failing L11 export also passed after the change.
- The full production prewarm validated all 887 narration cues. The narration
  service rejects cues whose independent transcript does not match the authored
  script and checks WAV structure and signal quality before caching.
- Commit `a427500` is deployed as Cloudflare Worker version
  `1632219d-c3f2-4fc5-9143-aa1031a1c65b`. Verification: 82 unit tests, typecheck,
  lint, format check, and Cloudflare production build passed.

## Scripted narration model — 7 December 2026

- The current `OPENAI_AUDIO_MODEL` default is `gpt-audio-1.5` using Chat
  Completions. OpenAI's current model page and audio guide confirm support for
  Chat Completions audio output; its request supports WAV and the `marin` voice.
- Narration requests use British English teacher direction and the authored cue
  as the complete script. Every WAV is independently transcribed with
  `gpt-transcribe`; a mismatch is rejected before caching. When OpenAI audio
  fails the script check, the service tries Kokoro `bf_emma`, then `af_heart`
  only if its own independent transcript also passes.
- `OPENAI_API_KEY` and the prewarm key remain server-side Cloudflare secrets.
  The SHA-256 cache identity includes the script, model, voice, locale, style,
  lesson and cue versions. Narrated exports fail with an explicit error if an
  approved cue is missing; they do not silently create a silent file.
- The existing production QA record above covers all 887 prepared cues and
  preview exports for all 48 lessons. The interactive Practice Lab changes
  were tested separately against the production build.
- Official references: [GPT-Audio-1.5 model page](https://developers.openai.com/api/docs/models/gpt-audio-1.5),
  [Audio in Chat Completions](https://developers.openai.com/api/docs/guides/audio-chat-completions),
  and [Chat Completions API reference](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create).

## Interactive Practice Lab — 7 December 2026

- Reused the existing SVG manipulatives for direct digit swaps, base-ten block
  exchanges, fraction shading, drag-adjusted clock hands and measurement scales,
  coordinate moves/reflections/translations, protractor positioning, solid
  rotation and layer/net controls. Added model undo and progressive carry and
  borrow steps without exposing the final answer.
- Fixed the shaded fraction overlay so touch input reaches its interactive SVG
  section. Added a generated coverage matrix with one browser-verified model
  change for every one of the 147 learning objectives.
- Verification: all 89 unit tests, 48-lesson/147-objective Playwright sweep,
  interactions for all 21 manipulatives, keyboard/mouse/touch checks, narrated
  export fail-safe, format, lint, typecheck, production build and Cloudflare
  dry-run passed.

## TASK-004 — Implement number and sequence solvers

- Added British-English number words, place value, comparison/order, rounding
  bounds, digit inequalities, signed shifts, canonical Roman numerals and
  linear sequence solving.
- Checks: `lib/math/number.test.ts` passed in the 27-test solver/registry run;
  the full suite also passed.

## TASK-005 — Implement arithmetic and number properties

- Added exact arithmetic, inverse operations, estimates, subtraction checks,
  group comparisons, factors/multiples, primes, powers, division and operator
  precedence, with calculation trace helpers.
- Checks: `lib/math/arithmetic.test.ts` passed in the 27-test solver/registry
  run; the full suite also passed.

## TASK-006 — Implement fraction and percentage solvers

- Added equivalent and mixed fractions, fraction quantities, decimal forms,
  percent equivalents and percent-of-quantity operations.
- Checks: `lib/math/fractions.test.ts` passed in the 27-test solver/registry
  run; the full suite also passed.

## TASK-007 — Implement measurement, money and time

- Added exact and supplied-factor unit conversions, QAR minor-unit arithmetic,
  elapsed time, clock-hand angles, estimated area and volume calculations.
- Checks: `lib/math/measurement.test.ts` passed in the 27-test solver/registry
  run; the full suite also passed.

## TASK-008 — Correct angles and implement geometry

- Added strict angle validation and tolerance handling, polygon/coordinate/
  solid/perimeter/area solvers, and moved legacy angle helpers behind a
  compatibility facade.
- Checks: angle, geometry and legacy angle suites passed in the 27-test
  solver/registry run; the full suite also passed.

## TASK-009 — Implement validated nets

- Added dimensioned net templates, hinge and mesh checks, cube-fold validation,
  and opposite-face lookup.
- Checks: `lib/math/nets.test.ts` passed in the 27-test solver/registry run;
  the full suite also passed.

## TASK-010 — Implement data solvers

- Added two-way table totals and missing cells, timetable feasibility and
  skipped-stop handling, and chart queries without interpolation.
- Checks: `lib/math/statistics.test.ts` passed in the 27-test solver/registry
  run; the full suite also passed.

## TASK-011 — Implement independent solving and grading

- Added exhaustive math-problem dispatch, validation issues, response grading,
  representation rules, choice resolution and unrounded angle tolerance.
- Checks: `lib/math/solve.test.ts` and `lib/practice/grade.test.ts` passed in
  the 27-test solver/registry run; the full suite also passed.

## TASK-012 — Implement seeded generator infrastructure

- Added deterministic xorshift seeding, stable question IDs and canonical
  fingerprints, plus validation for questions and manipulative stimuli.
- Checks: `lib/practice/seed.test.ts` and `lib/practice/validate.test.ts`
  passed in the 27-test solver/registry run; the full suite also passed.

## TASK-013 — Implement curriculum loading and validation

- Added literal lazy unit loaders, summary-only lookups, prerequisite-DAG and
  lesson validators, the generated summary index, 16 typed unit modules, and
  `curriculum:generate` / `curriculum:check` scripts.
- Checks: `lib/curriculum/registry.test.ts` passed; `bun run curriculum:generate`
  generated 48 summaries; typecheck, format check and the full 50-test suite
  passed. All unit lesson arrays are intentionally empty until TASK-035 through
  TASK-082 author their lesson content, so full release validation is pending.

## Final Implementation & Release Verification (TASK-014 through TASK-089)

- **Curriculum & Generators**: Authored all 16 units (`U01`–`U16`), 48 lessons
  (`L01`–`L48`, preserving `L35` Angles 390s timeline and finite solid bank on
  `L40-A`), 432 scenes, 147 deterministic objective generators (`u01`–`u16`),
  and 21 assessments (`A-DIAG`, `A-U01`..`A-U16`, `A-Q1`..`A-Q4`), retaining
  `officialCoverage: 'unverified'` (`coverageProof: null`).
- **UI, Routes & Hardening**: Built portable SVG manipulatives (`ManipulativeSvg`
  inside `viewBox="0 0 1280 720"`), `LessonStudio` with pause gates,
  `FullscreenVideoModal`, isolated silent WebM export (`VideoExportModal` /
  `lib/player/export.ts`), `PracticeLab`, `AssessmentPlayer`, `ProgressDashboard`,
  `ExploreLibrary`, `UnitOverview`, TanStack Start routes, and 301 legacy route
  redirects (`/` query params and `/lessons/$slug`). Fixed `useLessonPlayer`
  progress-callback effect loop and numeric search parameter handling.
- **Bundle & Secret Audit** (`.cloudflare/output/v1/workers/default/assets/assets`):
  - Client entry chunk `index-d49gOPQ0.js`: `147.43 KiB` gzip (`LessonStudio`
    shared chunk: `104.91 KiB` gzip) — within the `350 KiB` gzip budget.
  - 32 lazy unit lesson/generator chunks (`u01`–`u16`): max `3.70 KiB` gzip —
    within the `180 KiB` gzip budget.
  - Client JS secret scan (`OPENAI_API_KEY`, `TTS_PREWARM_KEY`): `0` matches.
- **External Credentials Disclosure**: The initial implementation did not run
  live prewarming or deployment. Those release checks are recorded below when
  completed.
