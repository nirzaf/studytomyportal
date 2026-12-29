# LearnHouse selective integration

> Historical evidence. See the [implementation dashboard](12-project-status/README.md) for the current review and remaining acceptance checks.

For the later 22 December 2026 update, see the [LearnHouse 2.0.1 selective record](LEARNHOUSE-2.0.1-SELECTIVE.md) and [release notes](RELEASE-NOTES.md). The dated measurements and decisions below remain historical.

## Review checkpoint

Reviewed on 3 December 2026. The local integration worktree starts at Studytomy `origin/main` commit `ac748ef2522941679af73269250fff710a6dd703`. The recorded adoption point is `144c843b4a7910a3340b73e17f0f576afec4cb87`. The latest stable release was 1.4.5. LearnHouse stable was `6e5f3d20e6c058db3356110fcc6cbdd8fcb07a1d` and development was `6153e4dd748678f9a3670beac8b350d277fc14a1`. All listed PR merge commits are ancestors of that development revision. None are ancestors of the reviewed stable branch. The integration branch starts from Studytomy source. The existing dirty main worktree is separate.

Both reviewed upstream branches declare AGPL-3.0. Feature and edition compatibility still require path-level review. Preserve Studytomy’s covered source notices, permission checks and approval gates. The current target reports Alembic head `2d6a1b7c9e40`. Schema-dependent features must be reviewed against that head and a restored disposable database.

## Integrated workflow evidence

The completed full-suite application checkpoint is `24f18fe16`. The current application revision `32ec591ee` adds the targeted syllabus retrieval changes described below. Evidence below comes from disposable PostgreSQL 19 and Redis instances, synthetic sessions and local builds.

The full API suite on this exact application revision passed 11,009 tests with 30 skips and 209 warnings in 16 minutes 58 seconds. The current production build, all ten bundle budgets, and all 863 web tests also passed.

| Workflow | Current verification | Outstanding real-world acceptance |
|---|---|---|
| Curriculum, learning and assessment | Independent course and curriculum review, managed orientation, diagnostic and reassessment, learning path, timed recovery, manual rubric marking and an independent appeal passed in Chromium. | Education decisions for cohort, course scope, syllabus rights, assessment rules and release schedule. |
| Syllabus and AI | The read-only audit reconciled all 77 queued PDFs and 12,892 vectors. A reviewed synthetic source passed citation, tutoring recovery, source revocation and consent revocation with a local model stub. | Rights clearance and educator review for the staged library, independent retrieval and answer-quality labels, and real provider acceptance under the AI policy. |
| Laboratories and awards | The verified momentum build passed its deterministic model tests. The browser completed the sandboxed experiment, linked assessment and private award workflow. | Educator and accessibility acceptance for the intended curriculum and deployment. |
| Reports, privacy and support | A verified guardian received a reviewed report and lost access after revocation. An independent learner withdrew a sharing choice after a lost acknowledgement. A learner with revoked learning authority filed a scoped support case. | Named family, privacy and support owners, approved authority and disclosure rules, response targets and safeguarding routing. |
| Orders, entitlements and recovery | Disposable tests covered retained terms, confirmation before allocation, receipt privacy, refunds and sibling entitlement isolation. A populated guardian database restored with matching table fingerprints and access controls. | Approved commercial scope, provider settlement, a recovery rehearsal for the chosen deployment and operational acceptance. |

For accountable roles and the full policy list, see the [business decision register](../../Studytomy-FAMILY-LEARNING-ATOMIC-IMPLEMENTATION-SPEC.md#2-business-decisions--all-open). The staged curriculum remains private pending those approvals. The individual verification sections retain test revisions, limitations and rollback details.

## Candidate inventory

| Work item | Upstream PR and merge revision | Target classification and next verification |
|---|---|---|
| UP-01 | [#1381](https://github.com/learnhouse/learnhouse/pull/1381) `9c2045d95cf1` | **Implemented for the requested scope (selective adoption)**. The bounded, event-loop- and configuration-scoped provider pool closes clients at shutdown; embeddings reuse compatible transports; streams send the first delta immediately and batch later deltas; AI chat history, session metadata and ownership checks use the shared Redis pool. Bedrock profile and role discovery retain the existing SDK path. Upstream startup import warm-up and unrelated organisation-config lookup changes were not adopted. |
| UP-02 | [#1314](https://github.com/learnhouse/learnhouse/pull/1314) `6635f23e44d7` | **Partial**. Database-backed AI SSE and media/download responses release their request sessions before response bodies run; media metadata, HLS and caption handlers release before storage reads. Managed content retains fresh per-chunk authorisation checks. Release-bound guidance commits before external generation. Native RAG releases its connection before PDF/transcript reads and embedding generation, then revalidates database content and media revisions under the course lock without rereading files. Unreadable PDFs keep the previous valid vectors. Syllabus uploads and retries release connections during private PDF/provider work and recheck author/reviewer access before persistence; uploads also recheck and deduplicate under the organisation lock. Quiz and assignment generation already release before model work. The current integration adds this boundary to audio, script, image and scenario generation; scenario refinement history is deferred until the source/permission recheck, and audio-block uploads release before storage then revalidate before inserting the block. Representative pool and latency measurements remain outstanding. |
| UP-03 | [#1394](https://github.com/learnhouse/learnhouse/pull/1394) `abc0298dcd5b` | **Implemented and verified locally** for native RAG, HLS and caption workers. Uses the existing Redis queues and claim rules. |
| UP-04 | [#1371](https://github.com/learnhouse/learnhouse/pull/1371) `dcf582be6a1c` | **Implemented and verified locally** for organisation and superadmin API tokens. Concurrent usage updates compare the observed timestamp before updating. |
| UP-05 | [#1382](https://github.com/learnhouse/learnhouse/pull/1382) `030e82e79af4` | **Partial**. Native RAG reuses matching vectors within the exact source and embedding space. Delayed native jobs recheck their source before replacing vectors. The syllabus library reuses exact text within the same source and embedding space, with PostgreSQL coverage for revised PDF page citations and review gates. |
| UP-06 | [#1382](https://github.com/learnhouse/learnhouse/pull/1382) `030e82e79af4` | **Partial**. Native chunking keeps adjacent headings and favors complete sentence starts. Ranked results suppress repeated evidence after authorisation. Disposable PostgreSQL benchmarks quantify iterative scanning recall and work. Representative provider-backed evaluation remains open before runtime tuning. |
| UP-07 | [#1383](https://github.com/learnhouse/learnhouse/pull/1383) `a5d88c75fbd7` | **Partial**. Editor quiz generation validates answer keys, caps the draft and reports shortfalls. Refinement uses scoped saved drafts, releases the connection before model execution and rechecks authority before persistence. Graded assignment prompts use ordered, bounded course reads. Graded assignment previews validate quiz and form questions and report omissions. Assignment refinements use course-scoped saved drafts and recheck authority and activity revisions after generation. Caption readiness is published after storage succeeds. Caption jobs isolate file generations and recheck the source before publication. AI course-plan finalisation now writes the course, authorship, ordered chapter/activity structure, relationships and usage ledger in one transaction with a durable session idempotency key; PostgreSQL concurrency acceptance remains pending an isolated database. |
| Sentry SDK compatibility | [#1388](https://github.com/learnhouse/learnhouse/pull/1388) `f6ff75479791` | **Guarded**. The API stays on its tested Sentry 2.74.0 pin with `send_default_pii=False`; Renovate is restricted to versions below 3 until the initialisation options are migrated and tested. |
| UP-08 | [#1340](https://github.com/learnhouse/learnhouse/pull/1340) `fbfb36423fdd` | **Partial**. Inline LaTeX is supported in the editor, activity display, version previews, search and HTML/Markdown import. Column and line charts support bounded data authoring, learner tables, exports and grounding. Chromium verified the saved inline formula and chart table in the public reader. Expandable sections support authoring, native learner disclosure, clipboard, version previews, course transfer and grounding. Lesson tabs preserve upstream panel structure and support keyboard selection, import, transfer and grounding. Hosted image galleries support captions, alternative text, three layouts, import, transfer and grounding. Hosted before-and-after comparisons support an accessible reveal control, import, transfer and grounding. Code blocks support optional file names, line wrapping, line numbers and highlighted line ranges. Other Editor Plus blocks remain open. |
| UP-09 | [#1384](https://github.com/learnhouse/learnhouse/pull/1384) `5e979d36b137`, [#1350](https://github.com/learnhouse/learnhouse/pull/1350) `ae29aedfc4ef` | **Partial**. Activity editor skips unchanged saves and absorbs a trailing paragraph only from a non-edit transaction. Upstream activity-room code has no equivalent in this checkout. AI context selects relevant page excerpts and compacts older drafts. Chromium verified that an unchanged save preserves version 1 and a genuine edit creates version 2 with version 1 in history. |
| UP-10 | [#1386](https://github.com/learnhouse/learnhouse/pull/1386) `371b1976b49e` | **Partial**. Managed guidance has separate consent and durable turn recovery. Legacy Ask AI now uses bounded reader-visible lesson text and suppresses personalised variable expansion. Server disconnect handling preserves partial turns and settles credits. Both chat layouts share browser stop and manual retry state. Current standalone PDFs and hosted video transcripts can ground Activity Ask AI. Embedded PDFs and uploaded audio and video use the same grounding path after block-level visibility and revision checks. Live-provider browser acceptance remains open. |
| UP-11 | [#1352](https://github.com/learnhouse/learnhouse/pull/1352) `d17c99f7c72b` | **Partial**. Hosted lessons remember learner-scoped position and speed with synthetic account-switch and playback tests. Searchable transcripts reuse the authorised caption download and support trim-aware timestamp navigation. Chromium verified native caption search, timestamp navigation and playback restoration after reload. Chromium verified local HLS playback, encrypted key authorisation and progressive fallback. External providers and the upstream settings migration need separate review. |
| UP-12 | [#1385](https://github.com/learnhouse/learnhouse/pull/1385) `bc0ff4a12764` | **Incompatible as a direct port**. The target lacks the native AI grader modules changed by the PR. Defer activation while assessment and privacy approval is outstanding. |
| Public access | [#1358](https://github.com/learnhouse/learnhouse/pull/1358) `ec9ebed5ac6b` | **Partial**. The native reader and course retrieval check chapter drip access. The public activity sitemap and lesson search metadata share the anonymous course projection, including publication, chapter release, locks and paid-access markers. Course metadata bypasses Redis caching when drip is active. The upstream SEO Markdown service has no direct equivalent in the target. |
| Translation split | [#1374](https://github.com/learnhouse/learnhouse/pull/1374) `b10d1f2243f3` | **Implemented locally for dashboard-only groups**. Scoped resources reduce shared first-load JavaScript; shared labels and English fallback behaviour are verified. |
| Bundle checks | [#1376](https://github.com/learnhouse/learnhouse/pull/1376) `e72aba03ce05` | **Implemented locally**. Web CI checks ten first-load route budgets generated from the Studytomy production baseline. Hosted execution remains unverified. |
| Dashboard | [#1359](https://github.com/learnhouse/learnhouse/pull/1359) `a300eb2dd39c` | **Partial**. Recent Members, organisation users and organisation roles reuse existing built-in role labels keyed by role UUID. Custom names and permission checks retain existing behaviour. The assignment quiz editor aligns answer rows and has a keyboard-focusable Add answer button. Other layout changes still require route-level verification. |
| Cache invalidation | [#1377](https://github.com/learnhouse/learnhouse/pull/1377) `2efb2da3efb6` | **Deferred for the current topology.** The upstream patch adds an ioredis dependency and a Next.js tag synchronisation handler. The combined image starts one web process, and the repository has no application deployment workflow defining multiple replicas. |
| Type tooling | [#1375](https://github.com/learnhouse/learnhouse/pull/1375) `dbe8b6b7d866` | **Evaluated separately.** TypeScript 7.0.2 passed an isolated local check. Production integration remains deferred while Next.js build-time checks and hosted CI parity are required. |
| Peer review | [#1325](https://github.com/learnhouse/learnhouse/pull/1325) `59309c56d82b` | **Missing**, approval-gated. Adds migration, role-sensitive API, rubric and learner UI. Await safeguarding, moderation and educator oversight decisions. |

## Execution checklist

- [x] Isolate the exact Studytomy base and record upstream stable, development and adoption revisions.
- [x] Collect all 19 complete upstream diffs and identify test, migration and dependency changes.
- [x] Establish the clean build, web, collaboration, focused API and first-load JavaScript baselines.
- [x] Port API token telemetry with serial and concurrent write measurements.
- [ ] Collect remaining AI, retrieval, authoring and learner baselines before changing those seams.
- [x] Adapt queue timing with deadline-aware RAG polling. Measure local wake-up and cross-process pickup.
- [ ] Validate provider lifetime and database transaction boundaries, then adapt incremental embedding work.
- [ ] Compare retrieval and assess authoring, editor and learner UX changes against compatible existing routes.
- [ ] Run the cross-feature regression and browser matrix. Record evidence, deferred decisions and rollback for each independently reversible change.

Rollback before integration is to keep using the pinned Studytomy base. Subsequent application commits should be independently revertible. A schema change needs an additive migration and a separately verified rollback plan.

## Baseline measurements

At the Studytomy base, 809 web tests, 48 collaboration tests and 81 focused API tests passed. The first production build could not resolve dependencies through a symlink outside the Turbopack root. A worktree-local dependency tree from the pinned installation resolved it. The clean production build took 3 min 36 s and emitted four filesystem tracing warnings. A manifest-based gzip estimate reported 653 KB for sign-in, 820 KB for the dashboard, 1,078 KB for the editor and 1,156 KB for a course activity. These are estimated first-load assets from that build, not network timings. AI, queue and retrieval performance measurements are still pending.

## UP-04 result

Ten sequential valid requests within five minutes reduced usage-related transaction commits from 10 to 1 in the API service regression. With two concurrent requests reading the same stale timestamp on PostgreSQL 19, successful timestamp updates fell from 2 to 1. Both requests authenticated. A separate assertion proved a legacy token hash was upgraded despite a recent timestamp. The verification selection passed 136 tests, including the existing expiry, revocation, organisation membership, role demotion and principal coverage. The concurrency fixture controlled when each authenticated request reached the write.

The port changes routine telemetry on native organisation API tokens. The compare-and-set write checks the observed timestamp and current hash. Token validity, plan checks and the creator’s current role continue to be checked on each request. There are no schema, dependency, deployment or configuration changes. To roll back after integration, revert the token adaptation commit. Existing timestamp strings and hashes remain valid for the older code.

### Superadmin token follow-up (6 December 2026)

The five-minute `last_used_at` throttle now also covers superadmin API tokens. Successful requests still query the active token, verify its hash and check expiry each time. When a write is due, an atomic update matches the observed timestamp, active state and credential hash; concurrent requests cannot replace a newer timestamp. Legacy token hashes are upgraded immediately even when the usage timestamp is recent. Revocation and expiry remain effective during the throttle window.

The focused organization/superadmin token services, legacy-hash and auth-routing selection passed **41 tests with 1 existing skip**. Ruff and `git diff --check` passed. The synthetic service test observed zero usage commits for ten valid requests within five minutes and one commit after the interval. No standalone PostgreSQL concurrency or hosted-token performance benchmark was run. There are no schema, dependency, deployment or configuration changes. Reverting the superadmin token service and its regression tests restores write-on-every-request bookkeeping without changing token validity rules.

## UP-03 result

The idle Redis poll interval increases from 2 to 4, 8, 16 and then 30 seconds. Successful local enqueues wake the consumer, work resets the interval, and Redis errors retain the normal retry interval. The RAG lookup returns the first future score when no due job is claimed, so an observed debounce deadline limits the wait. An enqueue from a different process can wait until the next poll. Existing queue keys, exclusivity, transcribe flags, processing leases and retry paths remain in place.

| Empty-queue command | Before, 61 s | After, 61 s |
|---|---:|---:|
| `LPOP`, HLS and captions | 62 | 12 |
| `ZRANGEBYSCORE`, RAG | 31 | 6 |
| Total | 93 | 18 |

Both windows used the same three consumers and an otherwise empty disposable loopback Redis. A separate producer process also enqueued a delayed RAG job in Redis with a compressed test clock. Pickup was 24.6 ms after its deadline with a 200 ms test cap. This checks cross-process behaviour without reporting that timing as deployment latency. The 186-test queue selection included local wake-ups, the 30-second cap, RAG deadlines, failed workers and recovery paths. There are no configuration, schema or dependency changes. Revert the queue adaptation commit to restore fixed polling.

## UP-01 streaming result

The text stream sends the first delta directly. Subsequent deltas collect for at most 100 ms. Closing the consumer cancels a pending provider read before the owning stream context exits. Provider errors still propagate to the existing metering and refund paths.

Ten synthetic Pydantic AI streams with the same scripted provider had a median first delta at 161.89 ms before and 5.64 ms after. Each run emitted two frames and preserved the exact response text. These are local synthetic timings. The 50-test selection covered stream closure, quota errors, AI service boundaries and Magic Blocks. There are no configuration, schema or dependency changes.

The separate loopback OpenAI-compatible baseline accepted 20 TCP connections for 20 requests, with a 55.94 ms median warm request in this harness. The OpenAI-compatible result is recorded below. Other provider SDKs require their own credentials, timeout and shutdown verification. Revert the streaming adaptation commit to restore SDK-default batching.

## Cross-feature verification checkpoint

- The PostgreSQL migration and application regression selection passed 99 tests on a fresh PostgreSQL 19 / pgvector 0.8.7 database at the end of UP-03 and UP-04.
- The broad API run at that revision passed 10,715 tests with 21 skipped and one failure. Its drip tree fixture anchored an open window to November 2026, so the real clock correctly locked the chapter after 1 December. The test now anchors the input to the run date and checks the exact close time. Production drip code is untouched.
- The follow-up drip and streaming selection passed 73 tests with one coroutine warning. The collaboration build and full API application lint also passed. The web and collaboration production source were unchanged by these increments.

## UP-01 OpenAI-compatible connection reuse

Native generation and embedding builders share a provider only for compatible OpenAI configuration on the same application event loop. The cache is limited to 16 entries per loop. Excess configurations use the existing uncached path, so they cannot evict connections in use. Configuration signatures include the explicit key and endpoint, SDK OpenAI environment settings, and proxy and certificate settings. The lifespan closes cached SDK connections after worker and MCP shutdown. Ollama and other native SDKs retain their current connection paths.

With identical synthetic inputs, one loopback TCP connection served 20 requests after the change, versus 20 connections before. The warm request medians were 55.94 ms before and 47.47 ms after in the same local HTTP harness. This measures loopback latency and connection count, not a hosted model SLA. The 77-test focused suite covered generation, embeddings, credential rotation, organisation and endpoint separation, event-loop boundaries, capacity, lifespan and streaming. There are no schema, configuration or dependency changes. Revert this adaptation commit to disable the native OpenAI-compatible pool.

### Shared AI chat Redis follow-up (5 December 2026)

Reviewed LearnHouse PR [#1381](https://github.com/learnhouse/learnhouse/pull/1381), merged as `9c2045d95cf13c010f246ed4e439e13f1087aa47`, against Studytomy `dc2bd278789012fae9164f314b43165542248af8`. The existing `base.py` chat-history reader and writer still constructed Redis clients from the URL per operation, bypassing the core shared pool. These call sites and the existing ownership/metadata helper now use `get_redis_client()` through `_get_redis()`. The existing history key format, TTL, ownership checks, and unavailable-Redis behaviour remain unchanged. Provider credentials, model selection, AI usage accounting, rate limits, stream cancellation and credit refunds were not changed.

The focused baseline passed **57 tests** before the edit. Afterward, the provider/stream/session/Redis selection passed **61 tests**, and a separate chat, ownership, quota and refund selection passed **88 tests**. Ruff and `git diff --check` passed. The new regression coverage verifies shared-helper delegation, chat-history readback, and the no-Redis fallback/no-op. No live Redis performance measurement was made for this call-site change; the existing synthetic loopback connection-reuse and first-delta measurements above remain the only performance evidence. This patch adds no dependency, configuration or schema change. Revert the follow-up commit to restore the per-call Redis constructors.

## UP-02 activity and editor chat streams

The initial and follow-up activity and editor chat routes finish authorisation and credit reservation, prepare their SSE bodies, then release the request database session before streaming. The generators use the same history, telemetry, refund and cancellation paths. No activity state is written through the closed session.

A synthetic loopback PostgreSQL probe prepared each route with a real checked-out connection and observed one held connection per route at its first event before the change and zero after. Auth and provider work were simulated in the probe. The 45-test selection covered all four handlers, AI credit handling and stream cancellation. Revert the adaptation commit to restore the previous request-session lifetime.

## UP-02 planning, interactive authoring and Playground streams

Course-planning start, iterate and activity-content generation, Magic Blocks start and iterate, and Playground start and iterate now construct their response bodies after authorisation, feature/credit checks, context capture and any adaptation persistence, then close the request session before returning the stream. The generators use captured session/provider data; Playground retains its response-owned credit reservation, and course-planning activity content continues to use the explicit save endpoint. Permission and credit decisions remain in the request handler.

The focused router selection passed **53 tests** across course-planning, Magic Blocks and Playground routes. Combined with the AI credit/refund suites, the selection passed **94 tests**. New assertions verify session closure before the first generated stream chunk. The pre-edit course-planning and Magic Blocks selection passed **43 tests**. No PostgreSQL pool checkout or latency benchmark was run for these route additions, so the earlier four-route synthetic PostgreSQL measurement above is not extended to them. Revert the stream-lifecycle commit to restore the previous request-session lifetime.

Non-streaming model request handlers remain under review.

## UP-02 media, learning-surface and private file streams

Activity, block and podcast video/audio `GET` and `HEAD` routes close the request session after the existing access check and before storage metadata or media reads. Activity and block HLS plus caption handlers close after authorisation and metadata capture, before storage reads. Generic and local content responses close after their initial access checks; managed files continue revalidating access with fresh short sessions while chunks are read. Course export routes close after archive construction and before `FileResponse` begins. Guardian evidence and managed assignment downloads release the request session before response consumption, and learning-surface SSE releases it after the surface is prepared.

The expanded media, file, evidence, local-content and course-export selection passed **135 tests with 6 skips**. The earlier core media selection passed **73 tests with 6 skips** before edits; the expanded selection adds broader router coverage and is not a directly comparable baseline. New regressions check session release before storage metadata access, stream startup or private file consumption. Ruff and `git diff --check` passed. These tests use synthetic storage and do not measure PostgreSQL pool utilisation or media latency. No schema, dependency or configuration change was made. Revert the media-stream lifecycle commit to restore the previous session lifetime.

The API-wide response inventory found no other database-backed long-lived file or streaming response that retains its request session. Non-streaming model calls remain outside the stream and media lifecycle work. Native RAG PDF extraction and revalidation are covered in the following increment.

## UP-02 native RAG source-file lifecycle

Native RAG ends its read transaction before PDF parsing or transcript-file reads, then performs embedding generation without a database connection. Before replacing vectors, it locks the owning course and relevant source rows, then re-reads current database content, media source keys and revision metadata. It compares non-media content plus tracked media revisions and persists the originally extracted chunks only when both still match. Validation does no file or transcript reads while locks are held. PDF storage or parse failures abort the replacement and preserve the previous vectors. Course and activity access gates, embedding-space checks, source-owned replacement and citation page locators remain intact.

The regression suite covers connection release before synthetic PDF reads, no file reread under the revalidation lock, stale PDF revision rejection, preservation after unreadable PDF input, and existing RAG source and pipeline behaviour. The PostgreSQL concurrency case is opt-in and runs only against the repository's loopback-only `*_test` database. This change adds no schema, dependency or configuration changes. It does not measure production pool utilisation, PDF throughput or retrieval quality. Non-streaming AI generation requests remain the outstanding UP-02 lifecycle review.

The RAG baseline below was measured before the indexing transaction change. A baseline with eight synthetic indexing jobs and a four-connection PostgreSQL pool held all four connections at every provider entry. The next change needs a fresh authorisation and source-revision check before vector replacement. The upstream transaction split alone does not demonstrate that a delayed worker cannot overwrite newer vectors.

## Broad API rerun

The rerun through the drip fixture and streaming commits passed 10,717 tests with 21 skipped and one failure. The Markdown converter's wall-clock linear-time check failed in the parallel suite. The unchanged Markdown and drip selections passed together in isolation, 104 tests. The parallel failure remains open. The later OpenAI pool and chat-session release changes passed their focused selections. The full suite has not been rerun at the final head.

## UP-05 native course indexing

Native indexing reuses a vector only when its exact normalised chunk text, organisation, course, content reference, embedding-space signature and provenance match. It sends distinct missing texts in their original order and retains every chunk's locator and position in the stored rows. The old rows are replaced in the existing transaction after the new vectors are validated. No embedding dimension, schema, provider configuration or dependency changed. The change does not start an indexing job or trigger a library-wide re-embedding.

In the synthetic regression, changing one activity summary reduced the provider batch from two texts to one. Four chunk positions containing two distinct texts reduced the provider batch from four inputs to two, with all four positions retained. Provider failure and changed embedding provenance remain covered. The combined selection passed 82 tests, including PostgreSQL 19 / pgvector 0.8.7 checks that excluded other course, incompatible space and missing-provenance rows. No live provider token or latency comparison was run. Revert this commit to restore whole-source embedding on changed content. The existing vectors remain compatible.

## UP-02 native RAG embedding transaction

Native indexing reads the source and reusable vectors in one session, closes it during generation, and opens a new transaction for persistence. The replacement takes the parent course row lock, checks current AI eligibility and embedding space, then verifies that the source scope and chunk fingerprint still match. A stale result leaves the current rows in place. Current source metadata is used for the replacement.

The synthetic PostgreSQL regression started a slow job, observed zero checked-out connections at provider entry, edited the lesson, and let a newer job finish first. Releasing the slow provider afterward left the newer vector rows in place. The combined RAG selection passed 84 tests on disposable PostgreSQL 19 with pgvector 0.8.7. A separate unit test covered a source change while generation was in progress before any newer job had replaced the previous vectors.

Revalidation can reread source assets under the write transaction. This change addresses the embedding wait. It does not establish equivalent connection savings for PDF extraction or media processing. It adds no migration or configuration change. Revert the indexing transaction commit to restore the prior session lifecycle.

## UP-06 native chunk boundaries and ranking

Native indexing prefers whole-sentence starts where the overlap permits, leaves trailing Markdown headings with their following section when possible, and avoids treating a decimal point as a sentence end. Chunks remain verbatim source slices within the existing token budget. Legacy syllabus calls retain their existing boundary rules. This does not schedule a corpus re-embedding.

After readability checks, native ranking removes duplicate text at the same citation and drops an activity summary when a selected passage already names that activity at the same revision. Distinct PDF pages, blocks, timestamps and revisions retain separate citations. Approximate and bounded exact retrieval use the same selection rules. Existing read scopes and HNSW settings are unchanged.

The synthetic sentence fixture produced 20 chunks both before and after. Chunks beginning at a whole sentence increased from 1 to 20. The ranked fixture included duplicate page text and a redundant summary. The new selection returned four useful citations where the prior four-row cut contained two. These fixtures measure boundary and result-selection behaviour, not representative retrieval recall. The focused selection passed 83 tests on disposable PostgreSQL 19 with pgvector 0.8.7. It included a duplicate stored row and existing incompatible, managed and out-of-scope controls. Broader math, science and curriculum retrieval benchmarking remains open.

## UP-07 editor quiz validation

Editor quiz generation discards blank prompts, repeated questions, contradictory duplicate answer keys, and questions with fewer than two or more than five usable options or no correct option. It removes empty options and identical choices that agree on the key. Comparisons normalise Unicode and whitespace while preserving distinctions such as m and M. The final answer key determines single- or multiple-answer mode. The accepted result is limited to the requested count after applying the existing 1–20 bounds.

The response reports requested and generated counts. The editor shows a shortfall beside the draft and keeps the requested count from the completed request. Editing the count for a later request does not relabel the earlier result. A completely unusable result follows the existing empty-result failure and credit refund path without adding an unusable refinement turn. Educators continue to review before inserting.

The focused selection passed 47 API tests. A mounted component test checked the shortfall notice, and all 810 web tests passed. TypeScript and the production build passed. Scoped lint reported two existing warnings and no errors. The change applies to the editor quiz block. The separate graded assignment validator and ordered course context are still pending.

### Ordered assignment grounding

The assignment planner reads activities in chapter and lesson order and stops extracting when the 8,000-character prompt is full. Unplaced lessons remain available after placed lessons. Shared course extraction preserves one result per activity and checks course and organisation scope after extraction. Empty or unreadable material still prevents generation.

The focused assignment and course extraction suites passed 41 tests, including prompt cutoff, cross-organisation isolation and chapter ordering. The cutoff regression uses an iterator that fails if the planner reads a second lesson after the first fills the prompt. This measures extraction calls for that fixture and leaves production latency unmeasured.

### Graded assignment draft validation

The assignment planner filters repeated, blank, ambiguous or unkeyed quiz questions within each task, aligns single and multiple selection with the valid answer key, and rejects form questions with incomplete keys. Short-answer tasks require readable prompts and nonempty accepted answers. Numerical tasks require readable prompts and finite keys with nonnegative tolerances. The preview reports discarded quiz and form questions and any shortfall against the requested task count. This runs before teacher review and leaves the shared native converter and existing stored tasks intact.

The focused service and router suites passed 33 tests. The mixed-question regression failed before the fix and now verifies the valid quiz question, removal of an incompletely keyed form task, and reported counts.

The frontend production build completed, including TypeScript checking. Browser acceptance and live-provider quality measurements are pending.

## UP-09 activity editor versioning

The editor treats the automatic trailing paragraph as part of the local baseline only when the root transaction did not edit the document, the previous document matched the saved baseline, and the appended empty paragraph is the only change. This avoids stripping intentional blank paragraphs from author edits or existing documents. Saving an unchanged document skips the content write. Forced overwrite and merge retain their separate write paths.

The focused regression passed, the configured isolated web suite passed 811 tests, and the collaboration suite passed 48 tests. The production build passed with four existing tracing warnings. A raw unisolated web test invocation reported 35 failures and was repeated with the package's configured test command. Browser verification of the version-history workflow is pending.

### Shared API no-op content writes (6 December 2026)

The activity update service now compares submitted content with the locked current document after authorisation, expected-version checking and block validation. An exact match is removed from the update. A content-only retry commits the read transaction to release the row lock, returns the existing revision and does not write an activity version or enqueue reindexing. A caller-supplied transactional callback still runs for an unchanged document. Stale expected versions still return 409; a real edit, including replacing saved prose with an intentionally blank paragraph, still increments the revision and snapshots the previous content.

On branch `codex/up09-activity-noop-version`, based on `d63463c56b5f0f5015bb8c6fa41bce5adb2b8508`, the focused update baseline passed 6 tests. After the change, activity service and router tests passed 64 tests; the grounded topic-check selection passed 19 with 2 optional skips; scoped Ruff passed. JSON-aware comparison distinguishes values such as `true` and `1`. No schema, configuration, dependency or saved activity content changed. This server-side idempotency covers API clients and exact collaborative retries, but not a client-generated trailing paragraph that differs from the saved document. Live browser, collaboration and publication-history acceptance remains pending; no performance gain is claimed.

### Editor AI context

Both editor chat entry points use the same bounded page excerpt. A unique selection anchors the excerpt even beyond the former first 4,000 characters. An ambiguous or absent selection uses the beginning and end of the page. Follow-up prompts omit earlier complete draft blocks and retain the latest draft for refinement, prose and stored transcripts. Authorisation and credit accounting stay on the existing paths.

The focused context, authorisation and credit suites passed 107 tests with six existing mocked-database warnings. A synthetic long-page fixture verifies that the selection and its surroundings appear within the existing 4,000-character page budget. Live model latency, token use and browser acceptance remain unmeasured.

## UP-10 learner-visible activity context

Streaming and non-streaming activity chat use the shared TipTap text extractor over an allowlist of learner-facing document structures after existing activity authorisation and reader rendering. This preserves order and includes lists, tables, callouts and math. The projection drops unknown nested nodes and interactive answer payloads. Tutor rendering continues applying visibility rules and suppresses personalised variable expansion before content goes to a model. The non-streaming paths reserve credits after preparation, immediately before the call they can refund.

The targeted lesson context, dynamic rendering, authorisation, RAG scope, streaming and refund suites passed 215 tests. Indexed media retrieval needs separate citation and source-revision verification. The managed guidance path retains its existing authorisation and context assembly.

### Syllabus visual provider handoff recheck (6 December 2026)

Syllabus topic answers now perform a final authorisation check after loading any local source-page images and immediately before the provider call. The check rereads learner membership and consent, current launch-subject scope, source readiness/review/rights state, and the active package permissions for retrieval and external-model processing. A denied or stale source set prevents generation and refunds the reserved syllabus AI credit. A successful check closes the read-only database session before sending source text or images to the provider. Existing post-call consent and citation/source revalidation remain in place.

The syllabus package/library/retrieval-evaluation selection passed **100 tests with 3 existing skips**; the focused visual handoff regression selection passed **6 tests**. Ruff and `git diff --check` passed. No schema, dependency or configuration changed. Tests used synthetic data and provider stubs; no real syllabus content was sent to a provider. Live-provider quality and rights-approved learner acceptance remain open. Revert the syllabus authorisation callback and its tests to restore the earlier pre-image-read check.

### Activity tutor disconnects

The activity chat response explicitly closes the async body and provider in the task that advanced them. A disconnect before body startup refunds the reservation. A disconnect after generated text preserves one partial turn and retains the charge. A completed turn is saved before the done event and a later disconnect leaves that turn intact. Provider errors before history is saved retain the existing refund behaviour.

The targeted router, stream refund and LLM selection passed 66 tests with 12 environment-dependent skips. ASGI tests cover disconnects before headers, during a chunk and after the done event, including same-task cleanup under ASGI 2.3. Browser stop/retry and live-provider cancellation remain open.

### Activity chat stop and retry controls

The modal and sidebar share one active request. Stop aborts the browser fetch, keeps any received answer text once, and retains the chat session for follow-up. When no answer text arrived, the prompt returns to the input for manual retry. An unexpected EOF before the done or error event clears the waiting state and reports the interruption. Closing the panel or leaving the activity releases its active request.

Four focused tests cover both streaming endpoints and two mounted consumers of one chat provider. The isolated web suite passed 815 tests, and the production build including TypeScript passed after typing the shared dispatch context. Scoped lint reported warnings and no errors. Testing used synthetic SSE responses. A real browser against a live provider remains unverified.

### Indexed document and hosted video grounding

Activity Ask AI reads a bounded number of indexed chunks for the already authorised standalone PDF or hosted video. Rows must match tenant, course, activity and current media provenance and carry a valid page or timestamp. Managed courses remain excluded. Older rows become eligible after ordinary indexing records the source revision. The revision is stored separately from the embedding compatibility fields so existing compatible vectors can be reused. Citation payloads retain their existing page and timestamp shape. This change issues no library-wide indexing or embedding jobs.

The focused authorisation, media and indexing suites passed 142 tests. A disposable PostgreSQL and pgvector regression passed against the migrated schema after correcting required fixture fields. The pipeline test also verifies that an indexed hosted transcript reaches the tutor with its timestamp. Embedded media still needs block-level visibility and file provenance checks.

### Embedded lesson media grounding

Activity Ask AI includes indexed PDFs and uploaded audio and video only when the reader-rendered document contains a recognised media node with the same file identity as the current block record. Media chunks must match the same tenant, course, activity, block and source revision. Unrecognized and protected containers are excluded. File and transcript revisions are recorded during ordinary indexing, with no full-library re-embedding.

The focused suites passed 143 tests, including checks for visible conditional content, hidden content, protected subtrees, replaced files and removed blocks. Two disposable PostgreSQL 19 and pgvector tests passed against the migrated schema, covering standalone and embedded PDFs. Live-provider browser acceptance and real-world citation relevance remain open.

## UP-11 hosted video preferences

Hosted activity playback saves position and speed locally, scoped by authenticated learner, organisation, course, activity and uploaded file. Citation starts and HLS fallback take precedence over stored resume. Saved positions outside the trim or near its end are ignored. Routine time updates write at most once per five seconds, with additional saves on pause, rate change, page exit and completion. Guests and unrelated player surfaces have no playback storage key. These preferences do not feed assessment or mastery.

The mounted player test verifies resume, speed change, pause persistence and account separation with synthetic media events. The isolated web suite and production build passed. Physical media decoding, actual HLS fallback and browser navigation remain pending.

### Searchable hosted transcripts

The hosted player shares its existing authorised caption blobs with a collapsible transcript. The selected track is decoded on open, supports language selection and text search, and seeks within the authored trim. The component renders 100 matches at a time and has loading, unavailable and empty-result states. Transcript state is scoped to the current player, learner and ready tracks.

The isolated frontend suite passed 822 tests. The mounted transcript test confirms search and timestamp navigation with zero extra network requests. A synthetic 1,800-cue WebVTT sample measured 9.91 ms median parsing and 0.65 ms median search over 90 timed runs on the local Bun runtime. These measurements do not cover browser rendering or actual HLS playback.

## UP-08 inline mathematics

Added an inline TipTap atom with editable LaTeX and the existing KaTeX rendering stack. Authoring, learner rendering and version previews register the same node. Markdown uses explicit LaTeX delimiters and preserves literal dollar text. The LMS HTML converter retains inline TeX and clipboard HTML without importing server configuration. Search, tutoring and editor AI extract formula source as text.

The frontend suite passed 823 tests, including ProseMirror document and HTML round trips. The production build passed after using the existing lazy KaTeX loading pattern. The focused API selection passed 262 tests. The broader run passed 1,672 tests and identified an accidental server import in the standalone converter. After removing that import, the portability regression and focused HTML and Markdown suites passed. Full browser authoring and the remaining Editor Plus blocks are pending.

### Educational charts

The chart atom supports column and line visualisations using the existing Recharts dependency. Authors can paste tab-separated measurements, name series and review a data table alongside the plot. Validation rejects missing, misaligned and nonfinite values before an activity save creates a version. Chart values survive clipboard HTML, standalone LMS HTML and Markdown round trips. Lesson extraction includes chart titles, categories and source values for search and tutoring.

All 825 frontend tests passed, and the production build passed with four existing tracing warnings. The focused Markdown, schema, save, extraction and grounding suite passed 174 tests. The HTML and standalone importer suite passed 134 tests. Browser visual acceptance and other chart types remain open.

### Filtered HNSW evaluation

PostgreSQL 19 with pgvector 0.8.7 ran 11 retrieval tests on a fresh disposable database. The 768-dimensional stress fixture used four queries and 3,760 rows with many closer cross-tenant, unreadable or incompatible-space candidates. Both modes used an HNSW index scan with identical SQL filters and candidate limits.

| Local fixture | Default HNSW | Strict iterative HNSW |
| --- | ---: | ---: |
| 768-dimensional stress median Recall@5 | 0.00 | 1.00 |
| Stress median execution | 0.383 ms | 6.063 ms |
| Stress median local buffer hits | 140 | 1,969 |
| Existing 32-query fixture mean Recall@5 | 0.6719 | 0.7969 |
| 32-query fixture underfilled queries | 30 | 0 |
| 32-query fixture median execution | 0.082 ms | 0.102 ms |

The 32-query fixture returned zero unauthorised rows in both modes. Its hybrid baseline reached Recall@5 of 1.0 and a 0.288 ms median using synthetic vectors. The stress fixture measures index behaviour under deliberately selective filters and forced index selection. It gives no provider relevance or citation correctness estimate for actual syllabus materials. The runtime tuning remains unchanged pending representative provider-backed queries and a resource budget.

### Incremental syllabus embeddings

A revised PDF may reuse a compatible vector for exact chunk text from an approved, rights-verified version of the same source and organisation. Retries can also reuse their own compatible rows. The vector batch deduplicates new text, checks dimensions and finite values, and rejects a provider-space change during generation. New editions still write their own page positions and require educator approval. Existing complete indexes remain available on provider failure.

All 48 syllabus tests passed using a disposable PostgreSQL 19 database with pgvector 0.8.7. The revised PDF fixture moved two existing passages to different pages and introduced one new passage. It sent one chunk to the mocked provider instead of three and preserved the revised page locators. This run used synthetic PDFs and did not start a library-wide job.

### Syllabus upload connection lifecycle

The upload endpoint ends its read transaction before PDF extraction and chunking, then again before embedding. Author access is checked after parsing and under the organisation lock before persistence. The locked duplicate check and immutable version creation remain in the write transaction. Direct callers can compose the service in a caller-managed transaction.

All 50 syllabus tests passed on disposable PostgreSQL 19 with pgvector. The upload regression observed zero checked-out connections at PDF parsing and provider entry. A second case removed author access during processing and confirmed a 403 with no private blob write. The final private storage write still runs inside the existing locked write phase.

### Caption publication

The existing caption worker releases database sessions before video download and transcription. Its publication path previously marked each language ready before storing the VTT, causing a failed or slow upload to expose unavailable tracks. The worker now collects outcomes while it generates files and publishes individual outcomes with the final status after storage succeeds. This replaces two status writes per language with one combined final update. Failed uploads leave previously ready tracks eligible and mark newly requested failed tracks unavailable.

All 96 focused caption, configuration, queue and RAG-source tests passed. A blocked-storage test verified that no new track is marked ready until storage completes, and the original failure regression confirmed that a rejected upload refunds credits without publishing a track. Guarding concurrent replacement of the same caption file remains open.

### Caption generation isolation

Each caption job writes to a separate storage generation before publishing its pointer under an activity lock. Publication compares the job snapshot to the current video filename, activity scope and caption configuration. A superseded job refunds its reservation and attempts to remove its unpublished artefacts. The stable caption endpoint, chapter generation, retrieval and managed release manifests resolve the published generation. Legacy ready tracks retain their existing storage layout and stable endpoint. Replacing a video clears readiness and preserves caption preferences so authors can regenerate tracks for the new file.

The replacement-race and serving tests cover a video changed during storage, stale pointer rejection and no storage reads for a stale track. The migrated PostgreSQL suite verified checkout and retained release behaviour alongside legacy and versioned caption manifests. Previously published generations remain available to existing review evidence. An interrupted upload can leave an unreferenced artefact for retention cleanup.

## Frontend bundle regression checks

The existing web CI build now checks ten route budgets with `bun run check:js-budget`. The measurement sums unique root, layout, page and boundary JavaScript assets from the pinned Next.js manifest, compressed individually with gzip level 9. Missing manifests, route entries, assets or limits fail the check. Initial limits round up a 5% allowance above the current CI-configured production build. Budgets are estimates of hydration assets from manifests, without navigation, browser caching or lazy downloads.

| Tracked surface | Original baseline, rounded KiB | Integration baseline, KiB | Budget, KiB |
| --- | ---: | ---: | ---: |
| Organisation home | 1,116 | 1,119.70 | 1,176 |
| Learner activity | 1,156 | 1,159.63 | 1,218 |
| Login | 653 | 654.37 | 688 |
| Course dashboard | 926 | 928.04 | 975 |
| Activity editor | 1,078 | 1,082.02 | 1,137 |

The local CI-configured build and all ten checks passed, with four existing Turbopack tracing warnings. The full configured frontend suite passed 828 tests. Focused tests verified deduplication, missing assets and thresholds at byte precision. Local tests used the integration temporary directory after the system temporary filesystem returned a quota error.

## Dashboard translation isolation

The dashboard layout supplies a forked i18next store for its user administration, Atlas, MCP and organisation settings strings. Shared feature labels stay in the common English resource. The dashboard uses the original fallback rules without changing the global store. The two resources contain all 9,840 original key values, with 1,956 moved to the dashboard resource. Its nested locale path keeps it out of the application-language discovery checks.

The CI-configured build passed, as did all ten bundle budgets and 829 frontend tests. First-load JavaScript estimates fell by 23.07 KiB gzip on login, learner activity and activity editor routes. The dashboard home increased by 1.21 KiB gzip. These are local manifest measurements. A Chromium smoke test against the standalone build and a disposable PostgreSQL database verified synthetic administrator sign-in, the translated user list and search field, and client-side navigation to Invite Members without missing translation keys or hydration errors.

## Markdown fence timing follow-up

At integration revision `2af79479d`, all 35 Markdown tests passed in isolation with their existing assertions. The previously failing fence input took 28.11 ms in the median of seven best-of-five local samples. An experimental parser guard for inline formulas increased that measurement to 36.07 ms and was discarded. The earlier parallel failure reported 350.53 ms for the full input. The isolated result does not establish the cause of that delay. The API test suite was started with four workers against this revision for a separate parallel verification.

## Current API and hosted-video regression checkpoint

At `444613047`, the API run with four workers passed 10,761 tests, skipped 23 and failed three. The caption success fixture had used a dynamic page without caption metadata. The editor block catalogue exceeded its existing 5,000-character limit. The caption fixtures now exercise hosted video, and the catalogue instructions were shortened without removing block entries. All 47 focused caption-router and editor-content tests passed after these changes. The Markdown fence timing assertion failed again under parallel execution at 418.23 ms. Another full pass after the fixes remains open.

Chromium on a disposable database verified the native hosted player could fetch a ready WebVTT track, filter the transcript and seek to its three-second cue in an eight-second video. Media and captions returned HTTP 206 and 200 respectively. The browser also confirmed that playing and pausing stored position and playback speed. Restoring both values together after a reload timed out, so browser acceptance for resume remains open.

## Hosted-video reload and parallel timing follow-up

The hosted player initialises saved position and speed when metadata arrives, when playback data arrives first, or when it attaches to an element with metadata already available. Chromium restored 1.5× speed and the saved position near three seconds after a reload of the synthetic lesson, even with the initial metadata event blocked by the browser harness. The same run confirmed that the authorised caption track still loaded and that search and timestamp seeking worked. All 37 focused frontend tests passed, including player account isolation and restore on the loaded-data event. The production build and all ten bundle budgets passed. Targeted lint reported six existing warnings and no errors.

A controlled shared-CPU test reproduced the wall-clock fence failure. The fastest of five conversions took 1,242.31 ms elapsed and 93.96 ms in parser thread CPU time, compared with 0.18 ms for the quarter input. The growth assertion now measures parser CPU time, retains the same growth threshold and allowance, and keeps the original 10-second elapsed ceiling. The 82-test parallel selection for Markdown, editor content and captions passed. A full four-worker API run was started with all three corrections.

## Public activity sitemap

Studytomy uses the existing anonymous course metadata to construct the public activity sitemap. The route now requires a public, published course, an unlocked chapter and a published, unlocked activity. Its response opts out of shared caching so a crawler does not receive a stale release window. Course metadata bypasses its Redis cache for courses with an active drip schedule. Ordinary anonymous course metadata still uses its existing cache.

The route-level test reproduced five excluded URLs in the original output and passed after filtering. The course metadata regression reproduced an anonymous Redis cache lookup for a scheduled course and passed after the bypass. All 150 focused course, cache and drip tests passed, with an existing unawaited-coroutine warning. This adaptation keeps Studytomy's sitemap contract and avoids introducing LearnHouse's separate public Markdown endpoints.

## Live sitemap, delegated logout and regression results

The production build and all ten route asset budgets passed. The running standalone server returned an anonymous activity sitemap with the public lesson and excluded the sign-in-only and future-dated lessons from a synthetic PostgreSQL course. Its response specified `Cache-Control: no-store`. The disposable PostgreSQL 19 and pgvector 0.8.7 regression selection passed 104 tests against Alembic head `2d6a1b7c9e40`.

The applicable session-provenance change from #1358 blocks API-token-minted access and refresh credentials at the account-wide logout endpoint. Browser sign-out still clears the local session through the existing web proxy. Signed bearer and refresh fixtures previously received HTTP 200. Both now receive HTTP 403 and leave the account's session generation untouched. All 37 focused auth tests passed. Studytomy does not mint the upstream embed credential.

The prior full API run passed 10,763 tests with 23 skips and one failure. The Markdown fence conversion still exceeded the CPU threshold. Plain and code-only inline input now bypasses the link lookup tables. In an alternating local CPU-time comparison, the fence sample median fell from 378.22 ms to 217.09 ms. The mixed and autolink controls measured 804.67 to 819.26 ms and 358.40 to 384.62 ms respectively under concurrent local load, so these controls establish no speedup. The 79 focused API tests passed and 1,000 deterministic comparison inputs produced identical Markdown document structures. The full API verification is being rerun after these changes.

The first full web run passed 829 tests and timed out while loading the editor quiz preview test. Stubbing the unrelated session and organisation providers and decorative icons left the real editor modal, request and assertions in place. All 830 web tests passed on the next full run.

## Ollama connection reuse and syllabus archive verification

Native Ollama chat and embedding requests now share the existing bounded OpenAI SDK connection pool on the active application event loop. Ollama retains its own model profile, endpoint defaults and environment-based authentication. The cache separates SDK providers, base URLs and effective credential and transport settings. Application shutdown closes both kinds of connection. The 33 focused provider tests passed, including the new check for chat/embedding reuse, credential rotation, provider and endpoint separation, and closure.

The same loopback chat workload used 20 TCP connections for 20 requests before the change and one connection after it. Median warm request time was 68.26 ms before and 45.10 ms after. These are local synthetic service timings. No database, embedding dimensions or configuration changed.

Separately, the current local authoring checkout's read-only archive verifier reconciled all 77 Dropbox PDFs with their sealed packages. It reported 7,902 physical pages, 501 OCR pages and 64 pages for review. This verified the archives without indexing them again or changing their existing pending approval status. The full API rerun for the preceding integration revision remains in progress.

## OpenAI SDK gateway pooling

DeepSeek, Moonshot and OpenRouter now use the existing application-owned OpenAI SDK pool. Each keeps its native provider and model profile. Cache scopes include provider identity, key and relevant environment settings, plus the explicit OpenRouter application title. Endpoint, proxy and attribution changes cannot accidentally reuse an incompatible wrapper. Model names still select their own profiles on the shared SDK client.

All 36 focused provider tests passed. The new tests reproduced separate clients before the change and verified reuse across model names, separate clients after credential or environment changes, correct OpenRouter attribution and closure at shutdown. In a 20-request loopback run against the Moonshot-compatible wire format, connections fell from 20 to one. Median warm wall-clock time was 56.33 ms before and 11.79 ms after, with other tests running on the same host. These measurements do not establish hosted-provider latency. The current API suite started before the gateway changes.

## Full API rerun follow-up

The run started at `d589d0ce8` passed 10,765 tests and skipped 23. It failed the Markdown comment scaling case and the RAG scheduler's timestamp comparison fixture. The fixture had copied a later activity index time onto the course row after indexing the course first. The test now deliberately separates the two index timestamps by one second and restores the course's own value. The deterministic fixture failed against its original restoration and passed after correction. Scheduler production code is unchanged.

Markdown now accumulates adjacent text in pieces and joins once, avoids link indexes when the corresponding syntax is absent, and processes long literal text runs in one operation. The time-limit assertions are unchanged. A deterministic comparison preserved the parsed documents and serialised output on 1,200 cases. Alternating local measurements gave medians of 20.14 to 1.80 ms for the fence case, 164.81 to 161.69 ms for the comment case, 71.15 to 72.97 ms for mixed markup and 32.08 to 25.88 ms for autolinks. All 113 focused Markdown, editor and RAG scheduler tests passed. A new full run covers this checkpoint and the intervening provider changes.

## Gemini connection lifecycle

Native Gemini chat and embedding calls now share a transport for an identical credential and endpoint on the same application loop. The existing limit of 16 scopes is shared across providers. Gemini receives the transport created by its pinned Pydantic AI adapter, preserving its timeout, proxy and connection settings. The pool closes both the SDK resources and the injected transport. The cache keys the effective Gemini endpoint, including the SDK's process-wide override, and the relevant environment settings. The capacity fallback keeps the SDK-owned construction path.

All 37 provider tests and 36 application lifespan tests passed. The new test verified chat and embedding reuse, rotation, endpoint changes, reuse from the existing Gemini embedding fallback, and transport closure. A 20-request synthetic Gemini chat benchmark used 20 TCP connections before the change and one after it. The measured median warm request was 136.45 ms before and 11.99 ms after. A separate 20-request loopback run alternated chat turns and 768-dimensional embedding queries on one TCP connection. Host load varied, so these timings do not establish production latency. The broad API run already underway started before this integration.

## Anthropic and Mistral connection lifecycle

Anthropic and Mistral now use the existing application-owned provider pool. The Anthropic SDK closes its own transport. The pool closes Mistral's injected asynchronous transport and exits the SDK's synchronous context at shutdown. The pool keys by provider and explicit credential and accounts for endpoint, proxy and other relevant environment settings. Constructors and model profiles are unchanged outside the active application pool. Bedrock continues to resolve its AWS credential chain and SDK session per construction, pending verification of AWS profiles, endpoint configuration and refreshable credentials before sharing that session.

All 41 focused provider and lifespan tests passed. A six-request loopback Anthropic SDK benchmark used six TCP connections before the change and one after it, with median warm requests of 3.13 ms and 1.56 ms respectively. The application-level Anthropic benchmark did not produce a timing, and no hosted-provider performance is claimed. Mistral has provider reuse and shutdown coverage, with no separate wire benchmark.

The full API rerun at `ff0fd6f1b` passed 10,771 tests with 23 skipped and 209 warnings. It included the Markdown and RAG scheduler corrections and preceded the Gemini, Anthropic and Mistral pooling commits.

## Native activity editor browser acceptance

The standalone production server returned 404 for the public activity editor link because a subsequent proxy pass sent the internal editor URL to an organisation route. The proxy now preserves the query and passes the internal editor route through with trusted tenant headers and cookies. The regression test exercised both paths on a synthetic school host. Authorization remains in the existing editor API.

Chromium used a synthetic administrator, a disposable PostgreSQL database and the real editor endpoints. Opening an existing activity and invoking Save without a content change sent no update request and left version 1 intact. Editing the text sent exactly one successful update, version 2 survived reload, and version 1 appeared in Version History. A separate anonymous browser context verified the public activity rendered the saved text, inline formula and accessible chart data table. The run did not exercise managed release approval or collaboration.

The production build and all ten bundle budgets passed. All 831 frontend tests and all 10,774 API tests passed. The API run skipped 23 tests and reported 209 existing warnings. It used backend revision `329481b76`; the subsequent proxy fix changed only the web application.

## Managed release and guardian report acceptance

A new disposable PostgreSQL 19 database at Alembic head `2d6a1b7c9e40` exercised the real API with synthetic staff, learner and guardian accounts. A teacher created a private PDF lesson, curriculum mapping, diagnostic item and blueprint. An independent educator published the definitions and release after the API rejected course self-review. An unverified requester was denied the dependent learner's consent notice. In Chromium, the verified guardian accepted the learning notice, and the learner opened the reviewed PDF, submitted a correct diagnostic answer and saw one independent evidence family with more evidence still needed.

The report-review-only role initially received 404 from the course workspace. The configuration API now requires both the scoped report permission and existing native course access, then returns published or retired curriculum choices without authoring data. The web workspace shows the report panel for this role. Chromium verified a teacher-authored draft contained the diagnostic result, another educator reviewed and published it to the sole verified guardian, the guardian saw the disclosed evidence without the staff commentary, and the pending requester received no report. Course content review and award paths still denied the report-only account.

The focused configuration and adaptive API selection passed four tests, including separate tests for missing staff scope and missing native access. The production build, ten bundle budgets and all 831 web tests passed. Synthetic approval and disclosure evidence applies only to this disposable scenario.

## Hosted HLS browser and scoped report database checks

On the standalone local build against disposable PostgreSQL, Chromium decoded an eight-second synthetic H.264 HLS video through the native activity streaming endpoints for a synthetic signed-in learner. It fetched the playlist, transport stream segment and AES-128 key through the application and sought to the matching caption cue. A signed-out request to the same key was denied. In a separate activity with a missing HLS playlist, the player requested the progressive fallback, received a range response and kept the transcript and timestamp seek working. This check used local private storage, without exercising presigned object storage or any external player.

The PostgreSQL adaptive curriculum/report regression passed on PostgreSQL 19 with pgvector 0.8.7 and Alembic head `2d6a1b7c9e40`. This verifies the separate report-only workspace permission after the authoring grant has been revoked.


## UP-08 expandable lesson sections

The section uses LearnHouse’s `toggleBlock` document type and its title, initial open state and child blocks. Authors can insert it from the slash menu and edit the title or presentation default. The learner reader uses a keyboard-accessible native disclosure. Each reader can expand a section independently. The authoring and learner schemas preserve upstream icon and frame metadata for transfer. This adaptation uses the native disclosure appearance. The block can contain existing lesson blocks and is suitable for worked examples and hints that the current learner may read.

The activity save rejects invalid title or open settings and empty or directly inline block bodies before creating a version. Native course transfers preserve the full JSON. The HTML importer supports explicitly marked Studytomy and LearnHouse blocks and retains its prior compatibility with generic HTML disclosures. AI Markdown edits retain a reference to the original block. RAG includes the section title and readable child content under the existing source and access checks. The nested quiz regression verifies that the answer key stays out of extracted text.

The focused verification passed 134 HTML importer tests, 86 activity and RAG tests, two native transfer tests, all 832 frontend tests and all 48 collaboration tests. The collaboration build passed. Scoped API lint passed. Scoped frontend lint reported 48 warnings in existing code and zero errors. The full API run on preceding backend revision `bc77b789f` passed 10,776 tests and skipped 23. It failed one Markdown growth assertion, with 0.079 s CPU for a quarter of the input and 1.091 s for the full input. All 35 Markdown tests passed on the isolated rerun. The earlier failure remains recorded. The full API rerun on the expandable-section revision `52f75e877` passed 10,780 tests with 140 skips and 209 warnings. The PostgreSQL opt-in suite ran separately after the subsequent reindex change.

Chromium verified sign-in, the real activity editor, an unchanged save at version 1, one successful save creating version 2, title persistence after reload and version 1 in history. A separate anonymous reader opened the saved section, which started collapsed, and displayed the existing inline formula and chart data. The browser fixture used synthetic lesson content in the disposable PostgreSQL 19 database.

The production build and all ten bundle budgets passed. Compared with the preceding report-workspace build, estimated first-load JavaScript moved from 1,058.95 to 1,059.76 KiB gzip for the activity editor and from 1,136.56 to 1,136.65 KiB for the learner activity. These are local manifest estimates. Editor interaction latency has no before-and-after measurement. The final build used a 6 GiB Node heap for local TypeScript checking. A follow-up added a plain-text, collapsed fallback for malformed stored title and open settings. Both clipboard regressions and all 833 frontend tests passed.

The adaptation uses existing AGPL-covered editor infrastructure and has no dependency, database, configuration or service changes. Revert this commit to remove the extension. If a later rollout creates sections, export the affected lesson documents and convert sections to ordinary blocks before editing them through an older release, which has no expandable section node.


## UP-02 syllabus reindex storage and reviewer authority

The retry endpoint reads the source version and releases its request transaction before fetching the private PDF. It verifies the stored digest and chunks the immutable accepted page text. The endpoint checks reviewer access before reading reusable vectors and releases the connection again before the embedding provider call. A single locked write path rechecks reviewer access and source-version state before writing replacement vectors or recording a failed attempt. A caller explicitly keeping its own transaction retains that transaction. Failed replacement of a ready index keeps the previous vectors.

The disposable PostgreSQL 19 and pgvector 0.8.7 run measured one checked-out connection during the private PDF read before this change and zero after it. It measured zero during the provider call. Tests used synthetic approved decisions and committed a staff-scope revocation in a separate database transaction during storage, successful embedding and failed embedding. The storage revocation prevented any provider call. All three revocations left persisted status, attempts and vectors unchanged. All 53 syllabus unit and PostgreSQL integration tests passed on Alembic `2d6a1b7c9e40`. The repository-wide PostgreSQL-marked run on the same Alembic revision passed 107 tests and skipped 10 on a separate fresh database. Focused lint and diff checks passed. The measurements describe this local pool and do not establish production throughput.

No database schema, dependency, service or runtime configuration changed. Revert this commit to recover the prior retry path. The subsequent upload adaptation below covers private writes, duplicate cleanup, permission revocation and an uncertain database commit.


## UP-02 syllabus upload storage lifecycle

The upload endpoint allocates a unique private file reference, checks author access, releases its database connection and writes the PDF. It then locks the organisation, rechecks author access and resolves duplicate content or assigns the next immutable version. The staged file becomes readable through the syllabus API once its version is committed and the existing access checks permit it. Callers that explicitly retain an enclosing transaction keep their existing storage and persistence sequence.

The endpoint releases its transaction before deleting a rejected or duplicate staged file. If cancellation interrupts the write, the synchronous storage worker settles before cleanup starts. If the database commit acknowledgement is lost, the private file is retained because the version may already reference it. An unreconciled private file may require operational cleanup after an ambiguous commit or a failed storage deletion.

On disposable PostgreSQL 19 with pgvector 0.8.7, the upload held zero connections during the PDF write and cleanup. Two concurrent identical uploads produced one committed version and removed only the losing file. The tests also covered rejected writes, authorisation failure before and after storage, and cancellation. All 57 syllabus tests passed, along with scoped lint and diff checks. Revert the upload adaptation commit to restore the previous sequence. Existing storage references and schema remain compatible.

### Upload recovery and lesson creation checks

The upload route regression commits a synthetic PDF version on PostgreSQL, simulates a lost acknowledgement and retries the same request. The retry returns the existing version with its private PDF intact. The simultaneous duplicate case also runs through the upload route. Both cases passed.

Activity creation applies the same chart and expandable-section validation as activity updates, after course authorisation and before persistence or indexing. Targeted regression tests rejected malformed chart and disclosure blocks with HTTP 422 and verified that neither activity rows nor indexing jobs were created. The activity and HTML importer selection passed all 164 tests. The existing lesson JSON structure and API response contracts are used by both routes.

The PostgreSQL-marked regression on upload implementation revision `7640a39c1` passed 110 tests with 10 skips on a fresh PostgreSQL 19 and pgvector 0.8.7 database. The later API route recovery selection passed both cases on that disposable database. The activity router, ownership, metadata, orphan recovery and indexing selection passed 86 tests with one skip and two existing mock warnings.


## UP-08 tabbed lessons

The editor, version preview and learner reader register the upstream `tabs` and `tabItem` document types. Teachers can rename, add and remove panels within the two-to-eight-panel limit. The learner presentation uses native radio controls with local selection and shows all panel content in print. Changing the selected panel does not change the lesson document, permissions or learning evidence. Upstream variant and icon attributes remain transferable metadata. This adaptation uses the portal's existing visual style.

Activity creation and updates validate panel structure. Clipboard and marked HTML import preserve the panel titles and content. The HTML importer flattens unsupported tab groups to ordinary lesson content. Native course transfer preserves the JSON. Grounding includes readable panel titles and contents and applies the existing conditional visibility rules. The shared-index regression verifies that a restricted answer nested in a tab stays out of extracted text.

Chromium verified an unchanged save, authoring a tab rename, adding and removing a panel, persistence after reload, version history and learner keyboard selection. The browser used synthetic content on the existing disposable PostgreSQL test database. The initial browser check caught misplaced translation keys. The lesson editor translations and expandable section keys now resolve from the correct namespace, with English and Arabic test coverage. All 835 web tests and ten bundle budgets passed, as did production type checking and build. The focused API selections passed 206 and 100 tests, with overlapping activity checks. API and extension lint passed.

The manifest estimated editor hydration assets at 1,060.77 KiB gzip versus 1,059.76 KiB before tabs, and learner activity assets at 1,136.68 KiB versus 1,136.65 KiB. The local bundle check measures compressed asset sizes. The shared collaboration service was not changed and live concurrent authoring of tab panels was not exercised. The current adaptation uses existing database schema and dependencies. Before reverting to an older release, export lesson documents that contain tabs and flatten those panels to ordinary lesson blocks.

### Lesson links open the target panel

A lesson link to a heading now opens the containing tab and any collapsed section around that heading. The reader handles repeated links, including selecting another panel and following the same link again. On direct fragment navigation or reload, the client reveals the heading after the editor mounts and scrolls it into view. Ordinary link clicks use browser fragment navigation. Changes to the visible panel are local UI state.

The earlier build reproduced the failure by staying on the first panel after a contents link pointed to the second. Chromium verified the corrected behaviour for repeated clicks, a reload with the fragment in the URL, and a heading inside a collapsed section. A focused DOM test verified that a heading selects the correct panel in each nested tab group. All 836 web tests, production build and type checking, targeted lint and all ten bundle budgets passed. The local first-load estimates were 1,136.68 KiB gzip for the learner activity route and 1,061.20 KiB for the editor route.


## UP-08 hosted image galleries

The editor, version preview and reader support the upstream `gallery` structure for portal-hosted image blocks. Authors upload through the existing activity-scoped image endpoint and can add descriptions, choose the layout or remove an image from the gallery. The renderer builds media URLs from the current activity. The gallery accepts up to 40 images, with grid, horizontally scrollable row and image column layouts. Arbitrary remote URLs are outside the gallery format. Existing ordinary image import still handles external image links under its existing rules.

The clipboard preserves hosted image references and descriptions. Marked HTML with packaged images uses the existing media sink to create activity-local image blocks. Unsupported galleries fall back to ordinary lesson content. The native course import regression verified that the imported gallery points at the new activity and block, the filename is remapped, and the image bytes and caption are retained. Grounding indexes alternative text and captions with the existing activity scope and avoids emitting storage references.

All 212 focused API checks and 838 web tests passed. The typed production build and all ten bundle budgets passed. Local first-load estimates for the learner activity and editor routes were 1,136.83 and 1,062.15 KiB gzip respectively, versus 1,136.68 and 1,061.20 KiB before galleries. The lazy image view loads separately from those hydration estimates. Chromium verified uploads, caption and alternative text editing, removal, layout selection, version history, and delivery of the remaining image in the public learner fixture. The first browser pass timed out before learner playback. An instrumented rerun on the same build passed. Live concurrent gallery authoring remains unverified.

The implementation uses the existing activity document and storage models. Before reverting to a client that lacks the gallery node, export affected lessons and convert gallery entries to ordinary image blocks.

The access regression retrieved a real uploaded gallery image on a public synthetic lesson, changed the lesson to authenticated access, and confirmed that an anonymous request to the same media URL was denied. The full API selection passed 10,788 tests with 147 skips and 209 warnings. On a separate freshly migrated disposable PostgreSQL 19 and pgvector 0.8.7 database, the PostgreSQL-marked suite passed 111 tests with 10 skips. Both runs used the gallery application code in revision `376e1d179`.


## UP-08 before-and-after image comparisons

The lesson editor and reader support the upstream `imageCompare` node for two portal-hosted files. Teachers can upload or replace each image, label both sides, add alternative text, choose a horizontal or vertical reveal and set its starting position. Learners manipulate the overlay with a native range control. Selection stays local to the reader. Print shows both images separately. Galleries and comparisons share the existing activity-scoped upload and media URL handling.

Activity persistence validates the orientation, reveal bounds and hosted image references. Clipboard HTML carries the comparison metadata. Marked LMS HTML with available packaged images produces a comparison block, and unsupported image groups fall back to ordinary content. Native course import rebinds comparison references to the imported activity and images. RAG extracts labels and alternative text through the existing lesson authorisation and conditional content filters.

Chromium verified both uploads, saved labels and orientation, delivery of both learner images, keyboard adjustment and the initial position after reload. The regression run also verified gallery image delivery through the shared media controls. The focused API selection passed 214 tests, including the imported block and malformed reference checks. The native course transfer fixture selection passed all three tests after adding comparison references. All 840 frontend tests passed, along with scoped lint, production build and ten bundle budgets. The estimated learner activity bundle was 1,136.94 KiB gzip versus 1,136.83 KiB before comparisons. The editor was 1,062.86 KiB versus 1,062.15 KiB. These sizes measure the local first-load manifest. Live concurrent authoring remains unverified.

The adaptation uses the existing activity content and media storage models. Export and flatten affected lesson blocks to ordinary image pairs before reverting to an older reader without the comparison schema.


### Public lesson search metadata

The lesson page now derives search and social metadata from the same anonymous course outline used by the activity sitemap. The selector checks organisation and course identity, publication, chapter and activity access, and the separate paid-access marker. Lessons outside that set return a neutral title and noindex metadata. This path reads the slim outline once and uses the existing API access and cache rules. The reader continues to enforce access independently.

Before the change, focused tests reproduced privileged titles in metadata generated for both public and locked lessons. The new tests cover unauthenticated projection, paid markers, draft and scheduled lessons, and mismatched course and organisation identifiers. The local production fixture verified the public title and sitemap entry, noindex for authenticated-only and scheduled lessons in both anonymous and signed-in sessions, and immediate removal from metadata and the sitemap after locking the public lesson. The production build, targeted lint, all 842 frontend tests and ten bundle budgets passed. The local learner activity route estimate was 1,136.91 KiB gzip. This increment adapts the public metadata behaviour of #1358 to the portal's existing outline and does not add an SEO Markdown endpoint.

### Editor quiz refinement scope and database lifetime

The editor quiz router rebuilds refinement context from the latest three saved quiz drafts belonging to the requesting user, organisation and exact activity. Standalone drafts have their own scope. The public response still returns editor IDs, requested and generated counts, and a session identifier. Model history carries compact questions and keys from the authorised drafts. Quiz refinement uses these existing durable records instead of reading general-purpose Redis conversation text. Existing saved drafts remain usable when their scope matches. Deleting every draft for a session removes its refinement context.

The router releases the request's read transaction before external generation and rechecks editor authority and the lesson snapshot before saving the result. Provider cancellation, revoked authority and stale source reject the draft and refund reserved credits. The synthetic PostgreSQL test observed one checked-out connection during model setup and zero during provider execution on both an initial and a refinement request.

In a synthetic ten-question quiz with four options each, one serialised draft went from 5,861 to 2,356 UTF-8 bytes. Five drafts in the old history totalled 29,305 bytes, versus 7,068 bytes for the three-draft limit. These figures measure only the draft serialisation. Provider token use and hosted latency were not measured. All 52 focused quiz and session tests passed. The refinement regression passed against PostgreSQL 19 and pgvector 0.8.7 on Alembic `2d6a1b7c9e40`. Targeted lint and diff checks passed.


Quiz history now rechecks current edit access for each source course before showing its saved lesson-based drafts. One query resolves the activity-to-course relationships within the current organisation, with one access check per distinct course. A teacher who can no longer edit a source lesson does not receive its saved prompts or answer keys. Own standalone drafts stay available under the existing organisation membership rule.

When a refinement becomes unavailable, the editor retains the preview and requested-count notice. Generating a new draft takes an explicit button click. Chromium exercised this path with intercepted synthetic quiz responses and verified that the fresh request omits the old session identifier. The current activity, quiz, session and assignment test selection passed 74 tests. All 842 web tests, the production build and ten bundle budgets passed. Scoped frontend lint recorded two existing warnings and zero errors. The full API run at `a7e329d39`, before the history-display and UI recovery changes, passed 10,795 tests with 148 skips and 209 warnings.


### Assignment draft refinement and connection release

The assignment authoring endpoint now loads up to three saved turns for the requesting author, organisation and course. It releases the request transaction after extracting bounded course context and before invoking the model. Before saving a generated draft it rechecks organisation policies, course edit access without request-cache reuse, and the course's activity IDs, current versions and update timestamps. Rejected stale results and cancelled generation refund reserved credits. The quiz endpoint also bypasses the request-level access cache for its post-model check. Assignment history excludes courses the author can no longer edit. The editor retains the current preview when refinement is unavailable and provides the existing fresh-generation action.

The disposable PostgreSQL 19 and pgvector 0.8.7 checks observed one checked-out connection during each assignment context read and zero during each synthetic model request. They covered same-course refinement, cross-course denial before credit reservation, stale activity rejection with a refund and revoked-access history filtering. These results cover the model call boundary. PDF or media reads performed during context extraction, live-provider latency, and mounted-browser assignment acceptance remain unmeasured. Source comparisons cover activity records, so independent media storage or course ordering changes that do not update an activity record fall outside the comparison.

Both PostgreSQL refinement checks passed. The broader API selection passed 242 tests before adding the explicit cancellation regression. The final assignment, quiz and session security selection passed 77 tests. All 842 web tests, the production build with TypeScript and all ten JavaScript route budgets passed. Scoped lint recorded one existing warning and zero errors. The changes use existing history records. No migration or configuration change is required. Revert the integration commit to roll back the code.

The assignment editor requests history for its current course. The optional `course_uuid` API filter verifies edit access and applies course scope before pagination. Existing organisation-wide callers retain their permission-filtered response. The history tab waits for the course lookup and ignores responses from an earlier tab or course. The disposable PostgreSQL test verifies that a newer draft from a second course cannot displace an eligible draft on either of two one-row pages. It also verifies denial of the course-filtered request after edit permission is revoked. Both PostgreSQL checks and 56 focused API tests passed. All 842 web tests, the production build and ten route bundle budgets passed. Scoped frontend lint was clean.


### Dashboard role labels

Recent Members, organisation member filters and role selectors, and organisation role lists and permission dialog titles now use the existing role translation keys for the four built-in role UUIDs. Custom roles and legacy rows without a built-in UUID retain their original names. The dashboard continues to use the existing English interface setting and permission model. Role identifiers submitted to the API are unchanged.

Five focused tests passed against the English locale, covering all four built-in roles and the custom and legacy name fallback. Scoped lint retained one pre-existing memoization warning and reported no errors.

The full web suite passed 847 tests. The production build and ten route budgets passed. The dashboard home bundle increased from 823.01 to 823.13 KiB gzip, below its 863 KiB budget. This display-only change requires no migration or configuration update.


### Assignment quiz answer controls

The teacher's Add answer button sits beneath the answer rows so all rows have the same width. It uses native button semantics and is available to repair an existing question with no options. The existing five-option limit is enforced in the state update as well as the button. The change preserves the saved option shape and keeps the control out of learner and grading views.

A mounted component regression failed on the previous editor because the button was missing. With the fix, the test verifies that a teacher can focus the button, restore an empty question and add up to five options. A sixth activation leaves the count unchanged.

The editor reuses the existing quiz label and adds no locale keys. All 848 web tests passed, including translation coverage and the mounted regression. Scoped lint reported two existing hook warnings and zero errors.

The final quiz-control production build, TypeScript check and ten route budgets passed.

### Full API regression follow-up

The full API run started during assignment refinement before the request-cache bypass and course-history pagination follow-ups. It finished with 10,796 passes, 149 skips and 209 warnings. The later changes have separate focused API and disposable PostgreSQL coverage. This full run had no PostgreSQL test database configured, so its skip count includes the PostgreSQL-specific checks.

### Assignment quiz browser acceptance

Chromium exercised the production build from `816da7779` at a 390 × 844 viewport with a synthetic instructor who owned the course. The fixture used a saved legacy quiz with zero options. After dismissing the normal onboarding dialog, Enter and Space activated Add Answer, the control disabled at five options, and the real task-save request returned HTTP 200. Reloading the assignment restored all five answer texts and the one marked correct answer from PostgreSQL. The instructor remained denied access to organisation user and invitation listings. The browser harness used loopback services and a disposable PostgreSQL database.

### Assignment draft history browser acceptance

Chromium verified the current-course assignment history and task insertion on the `816da7779` production build with an authenticated synthetic instructor. The instructor owned two courses and had saved generation records in both. The History tab sent the current course UUID to the real FastAPI history endpoint, which returned only that course's draft from PostgreSQL. Opening the draft left the assignment unchanged. The instructor explicitly added the reviewed task, the real create-task request returned HTTP 200, and the task survived reload alongside the original task. The browser used loopback services and seeded results, so the run made no external model request.

### Assignment task save recovery

The native create-task endpoint accepts an optional idempotency key. It checks current course authorisation before claiming or replaying the key and commits the task and the existing Studytomy idempotency record together. The record holds the task reference and a request fingerprint. Reusing a key for a changed payload returns HTTP 409. Clients that omit the header keep the existing behaviour. No migration is required.

The AI assignment preview assigns a separate key to each task, drops confirmed successes from the retry list, and retains an unchanged payload for any save whose outcome could not be confirmed. Retry protection in the editor applies while the same preview is open. Reopening a saved draft starts a new insertion. Chromium with a synthetic instructor and disposable PostgreSQL verified that simultaneous equal-key requests returned the same task, a changed payload returned 409, and retrying after an intentionally dropped committed response saved no duplicate. The previously confirmed task was not posted again.

The API selection passed 216 tests plus the separately run replay and authorisation regression. All 848 web tests, the production build, TypeScript and ten route budgets passed. Dashboard home moved from 823.13 to 823.23 KiB gzip against its 863 KiB budget.


### UP-01 Bedrock connection reuse

The application pool now owns the Bedrock Runtime client for explicit bearer tokens and AWS environment credentials. The cache is scoped to the event loop, effective AWS environment, explicit token and AWS config file metadata. Region, endpoint and credential changes select another client. Profile- and role-based credential discovery without explicit credentials continues through the SDK per construction. Custom SDK data paths also retain the existing behaviour. The change does not alter model selection, embedding fallback, request settings or the installed SDK's per-stream cleanup.

A synthetic loopback Converse benchmark measured eight TCP connections for eight unpooled calls and one TCP connection for eight pooled calls. Median warm model construction plus SDK request time was 193.99 ms unpooled and 48.21 ms pooled on this host. The benchmark used a local HTTP fixture and generated no hosted AWS traffic.

The focused provider and lifespan selection passed 43 tests. It covers credential rotation, configured endpoint changes, edits to an environment-expanded AWS config file, shutdown, and the unreused profile-discovery path. No database or deployment change is required.

### UP-02 syllabus topic provider connection release

Syllabus topic retrieval now releases its read transaction before query embedding. The semantic lookup accepts the returned vector only if the configured embedding space stayed the same. Before constructing the answer prompt, the service rechecks membership, the selected published curriculum, source approval and consent. It releases the connection again before the answer model request and rechecks eligibility before returning citations. A cancelled answer refunds its reserved credit.

The disposable PostgreSQL 19 and pgvector 0.8.7 regression reproduced one checked-out connection during query embedding before the change. After the change, it observed zero connections during both synthetic provider calls. Revoking one of two relevant mathematics sources in a concurrent transaction during embedding excluded that source from the answer prompt and the returned citations. The retained citation matched the approved excerpt and physical page. The test also verified the cancellation refund. The complete focused syllabus selection passed 59 tests. Hosted-provider relevance and latency, and approval of the actual syllabus corpus for model processing, remain outside this evidence.

### UP-06 syllabus citation diversity

Syllabus topic retrieval now uses the same topic token rules on both sides of literal phrase matching. It suppresses repeated excerpts within a source version and physical page, and prioritises distinct pages before using spare result slots for additional excerpts from a page. Result limits, original text, approval checks and embedding-space filters remain in place.

On disposable PostgreSQL 19 with pgvector 0.8.7, a synthetic Grade 8 triangle-area question had two relevant physical pages. The original ranking returned no citations. With phrase matching alone, all eight returned citations pointed to page 2, giving page Recall@8 of 0.50. The complete change cited pages 2 and 3 once each, giving page Recall@8 of 1.00, with excerpts checked against the fixture pages and authenticated PDF URL fragments. The same run passed the existing science paraphrase, curriculum code, scope and unsupported-question checks. All 59 syllabus tests passed. The comparison used lexical search and synthetic sources. It does not measure recall with hosted embedding models or with the real corpus.

### UP-06 diversity before the lexical candidate limit

With 40 matching chunks on one physical page, the earlier 32-row lexical candidate limit excluded the second relevant page before final citation ranking. When that limit is saturated by chunks from repeated pages, the service now makes a bounded second selection that prioritises one representative per physical page. Both selections use the same authorisation scope. Term frequency also counts physical pages so duplicate chunks cannot make unrelated passage terms appear artificially rare.

The original saturated fixture returned only page 2. After the changes it returned pages 2 and 3 with their original citations, while preserving the unsupported-query rejection. All 59 focused syllabus tests passed on disposable PostgreSQL 19 and pgvector 0.8.7. Large-corpus latency and resource use remain unmeasured for this fallback.


### UP-08 code block presentation

Existing code blocks keep their node type, source text and language. The authoring editor can set a file name and choose whether to wrap long lines. The learner, version preview and static renderer display the saved presentation. The learner canvas deliberately uses an internally editable editor for text selection, so the controls are enabled only by explicit authoring configuration. Clipboard HTML carries the presentation attributes and the HTML importer reads them. The document-operation schema accepts a bounded file name and a boolean wrap flag. Markdown code fences and grounding retain the code text.

The API import and document-schema selection passed 238 tests. The focused web regression covers legacy JSON defaults, presentation metadata through HTML serialisation, authoring configuration and the editor translation keys.

Chromium verified an authorised author applying both settings, saving through the real API, and opening activity version 2 with both values intact. At a mobile viewport, the anonymous reader saw the file name, preserved Python code and computed wrapping, with no editing controls. The production build, TypeScript, all 850 web tests and ten route budgets passed. The activity editor bundle was 1063.33 KiB gzip against its 1137 KiB budget. Live collaborative editing and the remaining line-numbering and highlighting controls are still open.


### UP-08 code line numbers and highlights

Teachers can show logical line numbers and mark lines using comma-separated numbers or ranges such as 2,4-6. Dynamic editor and learner views use ProseMirror decorations. The static reader splits highlighted tokens at newlines and uses the same marker style. Markers are hidden from assistive technology and carry no selectable text. Plain code, language metadata and syntax highlighting are preserved. Clipboard HTML and the HTML importer preserve the new presentation attributes, and the document-operation schema accepts typed, bounded settings.

All 851 web tests, 238 focused API tests and 48 collaboration service tests passed. The production build, TypeScript and all ten route bundle budgets passed. The API run through the previous integration checkpoint passed 10,801 tests with 150 skips and 209 warnings. It started before the code presentation improvements, which have separate focused coverage.

Chromium verified authoring, saving and reloading the numbered code block and highlighted second line. The mobile learner rendered both markers, preserved the original Python source and showed no authoring controls. Editor bundle size was 1064.30 KiB gzip against its 1137 KiB budget. Live collaborative editing of these settings remains unverified.

### UP-08 mixed lesson embeds and collaboration format

An embedded mixed-content lesson reproduced a TipTap static-renderer failure on the expandable section's HTML fallback. Expandable sections, tabs, galleries and before-and-after comparisons now register their existing learner components through the shared static-renderer adapter. Static tab content uses the same panel structure as the course reader. This preserves the schema used for authoring and HTML transfer.

A two-replica Yjs regression merged a collaborator's code and file-name edits with the author's line-number and highlight edits. Both replicas reconstructed identical TipTap JSON with the merged source text and no presentation widgets in the document. This verifies the representation and merge behaviour. The current Hocuspocus server still serves boards, and live collaborative activity editing remains open.

Chromium verified the same saved lesson in the course reader and a real anonymous embed backed by the API. The embed rendered the numbered and highlighted code with verbatim source text, opened a disclosure, switched tabs and displayed the chart caption. The fixture contained an empty gallery. Hosted gallery and comparison images were not re-exercised in this embed run. All 852 web tests, the production build, TypeScript and ten bundle checks passed. Scoped lint reported one existing console warning and zero errors.

### UP-08 hosted images in anonymous embeds

Chromium exercised a synthetic lesson against local Next.js, FastAPI, PostgreSQL and Redis at product revision `c1bd866e0`. An administrator uploaded a gallery image and both comparison images in the lesson editor. After saving, all three distinct hosted images decoded in the course reader and in the anonymous embed. Each embed image URL returned HTTP 200, and the comparison slider responded to the right arrow key.

The administrator then locked the lesson through the activity API. A fresh anonymous context received HTTP 403 when requesting each of the same three image URLs directly. This verifies denial for new anonymous requests after the lock takes effect. The check used local media storage and synthetic image files.

## Integration security and recovery checkpoint

At revision `0f2e0bd29`, Gitleaks 8.30.1 completed a redacted scan of the tracked source archive and the integration commits since the merge base. Both commands exited successfully with no diagnostics. The scan scope was the integration history and tracked source at that revision. Dependency advisories and the repository-wide history workflow require separate evidence.

The integration diff contains no Alembic migrations. A fresh disposable PostgreSQL 19 database with pgvector 0.8.7 migrated to `2d6a1b7c9e40`. Separately, a custom-format dump of the synthetic browser fixture database restored in a single transaction into a new local database. The source and restored databases matched on PostgreSQL and pgvector versions, Alembic head, 138 activity rows and 64 course rows. The restore exercised the synthetic local fixture and counted those records. Production backup recovery and object-storage restoration remain outside this check.

A loopback FastAPI instance using the restored database and a separate empty Redis verified application recovery. A synthetic educator signed in and loaded the saved activity version, including the hosted gallery and comparison block metadata. An anonymous request returned the intended lock metadata with an empty lesson body and no details. This confirms that the restored records retain access controls on the exercised API routes.

### Web dependency advisory

OSV-Scanner 2.7.1 found one advisory across seven tracked lockfiles at the security checkpoint. ESLint's transitive `cross-spawn` dependency resolved to 7.0.6, which is affected by a Windows command-injection advisory. The web manifest now pins the patched 7.1.0 release, and Bun changed only that lock resolution and its override entry. A frozen install resolved 7.1.0, a Linux process-launch smoke test preserved arguments with a space and an empty argument, and a repeat OSV scan of the patched source returned zero findings. Windows execution was outside the local test environment. Roll back this dependency change independently only if necessary, understanding the previous release reintroduces the advisory. [Maintainer advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)

At `8d42302e5`, all 852 web tests passed after moving test fixtures to a workspace temporary directory to avoid the host's temporary-filesystem quota. The Next.js production build, TypeScript phase and all ten route budgets passed. The build emitted four dynamic filesystem tracing warnings. All 48 collaboration tests and the collaboration TypeScript build passed after using a shorter temporary path for the Node IPC socket.

## Combined syllabus package integration

The local product integration combines the reviewed syllabus package branch at `f56c02be1` with the selective LearnHouse branch at `33904ca8a`. Plain PDF uploads retain short database transactions and duplicate detection. Package revisions retain independent review, exact rights checks and the additive `a62df18c93e4` migration. Initial package imports and index retries enforce the local embedding requirement down to each batch dispatch. The visual-answer path retains source and consent rechecks, and releases the read transaction before generation.

A disposable PostgreSQL database migrated to `a62df18c93e4`. The focused package, syllabus library and migration selection passed 78 tests with one historical populated-upgrade test deselected. Two separate focused regressions passed for local-only embeddings and verified JPEG model input. These tests used synthetic records. The real syllabus archives have separate conversion evidence, and remain subject to rights and educator review before learner release.

The separate historical recovery test passed on the combined branch. It bootstrapped the historical native schema at `4f3346af9`, populated a synthetic course and completion record, backed up and restored the database, then upgraded through the current application bootstrap. On the selective integration parent, the complete web ESLint rerun passed with 976 non-fatal warnings after fixing the two test lint errors. The repository history scan accepted one recorded historical signing key with confirmed rotation and reported no unresolved findings.

The combined web suite passed all 853 tests and scoped ESLint passed for all seven changed syllabus web files. A pinned local MiniLM snapshot was exercised offline through the same document embedding interface used by package ingestion. It produced a nonzero vector stored in the existing 768-element format, with the model's 384 native dimensions followed by zero padding. This is a compatibility smoke test on one synthetic excerpt. Retrieval quality and corpus completeness require separate evidence.

The combined production build passed TypeScript and all ten route budgets after the first TypeScript worker reached the host's default Node heap limit. The retry used an 8 GiB heap ceiling. For syllabus visual answers, the read transaction now closes before private figure storage is read. Regression tests verify transaction closure before image I/O, continued JPEG grounding and credit refund when cancellation occurs during the read.

The full preceding API run at `0f2e0bd29` finished with 10,923 passes, 30 skips and one failure. The email header test mocked Resend while the regression harness configured SMTP, so the test selected the loopback SMTP transport. The test now explicitly supplies its intended mock provider configuration. All 21 unsubscribe and email header tests passed when rerun with the same SMTP environment. This test change does not alter email delivery code.

Chromium verified the combined syllabus authoring workflow using disposable PostgreSQL at `a62df18c93e4`, private local storage and the pinned offline MiniLM model. A synthetic educator staged a package and signed in through the normal login screen. The API returned private, non-cacheable review evidence and denied unscoped learner and anonymous access. The educator filtered unresolved page issues in the browser and opened the authenticated original page image. The synthetic package remained pending review. No corpus source permissions were changed.

Chromium verified the synthetic syllabus mapping from staging through independent approval. The author selected the exact page 201 quotation. A separate reviewer opened the authenticated original, saw printed page 197, approved the mapping and inspected the quotation in the changed release candidate. The database recorded the exact candidate ID and package fingerprint in the mapping audit event.

Managed text and hosted media lessons now have a learner-facing syllabus evidence control. Its citation and original-page endpoints recheck release authority, lesson progression, current curriculum, mapping and source permissions. Two focused tests passed for refusing evidence reads until the lesson progression check succeeds. Scoped ESLint passed. A learner browser check against a published synthetic release remains open.

The learner citation change at `0e93c1f8f` passed the production build, TypeScript and all ten route budgets. A cloned synthetic release without current learning authority was denied at the learner catalogue before any citation content was returned. Read-only diagnosis confirmed that the fixture's D-03, D-05, D-09 and D-11 policy windows had expired. Positive browser verification requires a fresh fixture with active policy dates.

With fresh active synthetic policies, the teacher published a lesson activity and an independent reviewer recorded the reviewed release. An authorised guardian supplied learning terms consent for the learner. In Chromium the learner opened the released lesson, viewed the exact syllabus quotation and loaded the authenticated page image. The citation and page endpoints returned private, non-cacheable responses. Anonymous and unassigned accounts could not open the same URLs. The current focused syllabus, content evidence and migration selection passed 113 tests on PostgreSQL.

After a synthetic reviewer revoked the approved mapping, the learner's citation list became empty and the previously valid page URL returned HTTP 404 with private, no-store caching. The authorised lesson index remained available. The previous full combined API run finished with 10,958 passes, 30 skips and two failing pre-package test expectations. The trigger installation test now expects all three syllabus guards and the migration contract pins the additive package head. Both corrected test files passed their reruns.

Managed tutoring now offers deeper explanations only when the current release, learner authority and reviewed guidance policy permit them. Syllabus excerpts must be named by the guidance policy, present in the exact released lesson and concept, and retain retrieval and external model rights. The provider must return a verbatim quotation from the selected excerpt. The response includes the source title and PDF page. If evidence changes during generation or before a stored result is read, the earlier syllabus-grounded result is withheld. The focused guidance suite passed 29 tests with a mocked provider, including invalid quotation, out-of-range citation and withdrawn evidence cases. Live provider and the new browser action remain to be verified.

Chromium verified the managed deeper-explanation action on a fresh synthetic release with active learner consent. A local provider stub verified that it received the authorised quotation for the exact release. The learner saw the explanation, verbatim quote and PDF page. After the reviewer revoked the mapping, the original turn read returned no result. An unrelated account and a learner whose guardian withdrew guidance consent were denied recovery.

The first browser run exposed the previous durable turn constraint. Additive migration `e58c91b74daa` accepts the new action and keeps the existing state and result checks. A downgrade attempt on the disposable browser database refused to discard the completed topic-depth turn and preserved both the row and revision. The focused PostgreSQL and guidance suite passed 42 tests. All 853 web tests, TypeScript, the production build and ten route budgets passed. The provider calls were stubbed locally.

A fresh Chromium context with no tutor session storage resumed the same authorised managed tutoring session and received the previously completed explanation and quotation. The browser issued no new turn request, and the allowance remained unchanged. The resume route uses the same current evidence and consent checks as the direct turn route. Revoking the synthetic mapping removed the retained answer from both routes, and withdrawing guardian guidance consent denied recovery. The local provider stub was used throughout. The 36 focused tests, scoped ESLint, TypeScript, production build and all ten route budgets passed.

## Unified learning integration

The local learning workflows branch at `845ffef6a` was combined with the syllabus integration at `b5b7a56a7` in a separate worktree. Conflict resolution kept local-only package embedding, vector reuse, short syllabus database transactions and refund handling. It also retained the newer exact chunk catalogue audit, timed exams, role-specific reporting and mastery workspaces, reviewed study sequences, and the release-scoped PDF evidence viewer. SQL bootstrap on a fresh PostgreSQL 19 database reached `d4c8a7f1926b`.

The preceding full API run finished with 10,844 passes, one failure, 30 skips and 118 fixture errors. It started on a checkout at syllabus migration `a62df18c93e4`, then read the later tutor migration from the same checkout during the run. The database fixture rejected the head mismatch. This run does not establish the result for either coherent revision. Run final regressions from a pinned checkout and a fresh database migrated with that checkout.

Unified revision `2af1eb763` passed the production build, TypeScript and all ten JavaScript route budgets. The first focused API selection passed 72 tests with four database-gated skips. Gitleaks reported no findings in the commits introduced by combining the two local branches. The full API runner now uses a separate detached checkout at the exact revision, so new application or migration edits cannot change the running test files.

The unified frontend suite passed all 863 tests. The unified commit preserves the same lockfiles as the remediation revision that OSV scanned previously. A separate local file manifest records the exact unified build revision and its modified paths. The pinned full validation checkout remains at `2af1eb763` while subsequent documentation is committed to the development branch.

The unified PostgreSQL selection passed all 113 tests on PostgreSQL 19 with pgvector 0.8.7 and revision `d4c8a7f1926b`. The selection included the historical populated database restore, syllabus package and retrieval checks, guidance, content review, exam papers, report recommendations and curriculum API tests. The full suite started separately on a freshly migrated disposable database from the detached `2af1eb763` checkout.

On the unified revision, the CLI production bundle and CLI TypeScript check passed. The collaboration service built successfully and all 48 collaboration tests passed. The guardian fixture provisioned six isolated signed-in accounts through loopback and reached the three Chromium acceptance cases against the unified build.

Two of the three unified guardian browser cases passed, covering stale curriculum repair and a requester withdrawing a guardian request without receiving report authority. The study sequence case reached reviewed report publication but timed out waiting for the learner's action button after returning from the linked lesson. A direct authenticated API probe of the same synthetic release returned the ready sequence and one reviewed action both before and after opening the lesson. The browser case needs a fresh trace rather than an API-only pass. The timed examination fixture also needs a rerun with its original lab-origin environment.

### TypeScript compiler evaluation

PR #1375 proposed an aliased TypeScript 7.0.2 checker, a separate type generation step and disabling Next.js's own build-time error check. A local scratch install compared both compilers on the unified web source with no output or incremental state. TypeScript 6 completed in 298.48 seconds at 2,602,532 KiB peak RSS. TypeScript 7 completed in 17.40 seconds at 2,433,896 KiB. Both exited successfully without diagnostics. The commands ran once, sequentially, on a host also running regression jobs. These timings are observations rather than a controlled speedup estimate. Repository dependencies, build settings and CI gates were left intact. Full web ESLint exited successfully with 974 warnings and zero errors.

PR #1377 was checked against the unified runtime. The combined image starts one standalone web server under PM2. The adaptive learning and content-review requests inspected use `cache: 'no-store'` and retain backend authorisation. Cross-instance tag invalidation is deferred until a deployment topology and a shared-cache route warrant a two-instance expiry and revocation test. Redis configuration and frontend dependencies retain the verified local setup.

The unified timed exam Chromium retry passed with the fixture's original local lab settings. An authorised moderator restored the original expired attempt. The learner resumed its saved answer in the browser, submitted the same attempt and received the expected synthetic objective grade of 20/20 through the standard API.

### Unified syllabus staging verification

The read-only audit exited successfully against the private authoring database and archive on the unified application revision `2af1eb763`. It verified 77 documents, 7,902 physical pages, 14,999 private files and 12,892 chunks with 768-dimensional vectors in one embedding space on pgvector 0.8.7. It recorded 501 OCR pages and 64 pages flagged for review. All 77 documents remained pending educator review with unverified content rights. This audit establishes archive and database coverage for the staged corpus. Learner retrieval from these documents still requires the applicable rights and review approvals.

The isolated Chromium retry reproduced the study-sequence failure after returning from the current practice lesson. The preceding study-sequence request returned HTTP 200 in 2.29 seconds with one unacknowledged educator action that the learner could acknowledge. The subsequent lesson index returned HTTP 200 in 1.70 seconds and had `requires_first_use: false`. The browser dispatched the next study-sequence request but captured no response during the assertion window, while the API access log recorded HTTP 200. Earlier study-sequence requests in that run ranged from 0.70 to 5.65 seconds. The retry also confirmed that the stale report version and guardian acknowledgement requests were denied. These observations leave response delivery or latency to investigate before changing the browser or service behaviour.

A narrower authenticated Chromium probe reused the failed run's synthetic fixture and instrumented the time from ASGI request entry to response-body send. The browser successfully returned from the practice lesson three times. It then acknowledged the educator action and displayed the persisted acknowledgement after reload. ASGI and browser timings matched closely on these successful reads. Under concurrent API regression load, one study-sequence read took 8.61 seconds in both measurements. This isolates a repeatable latency signal inside the API path on that run, while the earlier stalled request still lacks matched timing. The probe did not exercise reassessment or guardian report revocation.

### Pinned full API suite

The full PostgreSQL 19 API regression run at application revision `2af1eb763` finished with 11,005 passed, 30 skipped, 209 warnings and two failures in 26 minutes 43 seconds. Both failed cases shared a report-only configuration fixture whose scope mock returned the same authorisation for assessment moderation and progress-report review. The fixture now grants only the requested report capability, checks both course-scoped authorisation decisions, and asserts that moderation and topic-timeline access remain disabled. All three parameterised cases passed after the test correction in `5035e64a6`. This correction changes only the regression test.

The complete guardian and study-sequence Chromium case passed in 1.1 minutes on a fresh synthetic PostgreSQL 19 cluster after the full API suite stopped. This run kept the original assertions and verified the diagnostic and reassessment, educator action acknowledgement and staff follow-up, verified-recipient disclosure, report replacement and stale review handling, and denial of report and study-action access after authority revocation. A test-only ASGI probe recorded successful study-sequence reads from 0.54 to 2.62 seconds before revocation, with 543 SQL executions on reads before report publication and 1,196 on the reviewed-action reads. The isolated run establishes functional acceptance for the complete case and a query-count baseline for investigation. The earlier timeouts under concurrent test load remain recorded.

Study sequence now reuses its authorised lesson index when resolving educator actions for the same release. The report path still validates the current published report, release curriculum, and each linked lesson's source. The matched Chromium scenario passed on a second fresh PostgreSQL 19 cluster. Reviewed-action reads fell from 1,196 to 1,098 SQL executions, 98 fewer per request. Reads before report publication stayed at 543. The three reviewed-action ASGI durations were previously 1.080, 1.741, and 1.078 seconds, compared with 1.007, 1.636, and 1.027 seconds after the change. These are single-journey measurements. Seven focused report tests passed, including reuse and denial when the lesson source is unavailable. The full API suite was started from a detached worktree at `911c83b0c`.

A request-local SQL profile identified current policy approval validation as the largest source of database calls in the study sequence. Policy reads now load the required approvals, owner assignments and current organisation membership counts in one statement per policy. They continue to validate effective dates, organisation scope, owner identity and required approval evidence on each read. Thirty-four focused governance and report tests passed on PostgreSQL 19, including expired owners, removed members and missing evidence. In the instrumented browser run, matched study-sequence requests fell from 543 to 260 SQL executions before publication and from 1,098 to 529 after publication. The concurrent run advanced through learner acknowledgement and report replacement publication but the guardian detail view remained unavailable after polling during the unpublished draft interval. Its 404 correctly hid the report, then the client stopped polling. This run provides the query-count comparison and exposes a report replacement recovery gap. It did not pass the complete browser journey.

The guardian report view now clears the prior report immediately on a 404 and allows up to three further checks on the existing 30-second polling interval when the page had already displayed a report. A manual retry remains available when the replacement takes longer. Initial unavailable reports do not start follow-up polling, and every retry goes through the current backend authorisation. The Chromium journey passed on a fresh synthetic PostgreSQL 19 cluster after explicitly forcing the guardian page to observe the unpublished replacement interval. It confirmed the original report disappeared, the published replacement appeared, and a revoked guardian remained unable to access the report. The production web build, ten bundle budgets, scoped ESLint and all 863 frontend tests passed. Two bundle-fixture tests in the initial web test invocation hit the temporary filesystem quota and passed when the same suite ran with a temporary directory on the workspace filesystem.

### Commercial and authorization boundary verification

Twenty-seven checkout, Sri Lankan family-policy, and protected release tests passed on the integrated application revision `f7d4fe8a2`, with separate disposable PostgreSQL 19 and Redis instances. The selection included retention of the approved checkout terms, payment confirmation before allocation, exact private receipt access, refund reconciliation, concurrent allocation and entitlement separation between siblings. It also covered dependent learner activation and consent. An initial run using a separate PostgreSQL database but the regression suite's Redis endpoint returned an unexpected 401 in the paid checkout case. With a separate Redis instance the same case passed. This is local synthetic payment and entitlement evidence. Real provider settlement, approved market rules and commercial activation remain outstanding.

The redacted Gitleaks scan found no findings in the 20 commits between `2af1eb763` and the reviewed worktree at `7ec1912a8`. The worktree diff against the Studytomy base passed Git whitespace validation. The exact file manifest was regenerated from the base and current integration revision.

### Populated guardian workflow backup and recovery

A custom-format PostgreSQL backup of the completed guardian browser fixture was restored into a new disposable database. PostgreSQL 19, pgvector 0.8.7, Alembic head `d4c8a7f1926b`, and content fingerprints for 62 selected tables matched. The compared rows included the managed release, two learning attempts, eight report versions, two recipient records, two review requests, two guardian relationships and the consent event. The current migration runner reconciled zero revisions. The API at `f7d4fe8a2` started against the restored database and separate Redis. The revoked guardian received a private 404 and an empty report list. The staff reviewer retained course report-review access, while access to the now-ineligible learner's individual report and action acknowledgements remained denied. The first probe assumed that staff could still open the individual report after revocation. The browser contract requires denial in that state, and the corrected probe passed. This verification covers the synthetic database and API, alongside the earlier separate file-store restore.

The complete API rerun at `911c83b0c` finished with 11,009 passed, 30 skipped and 209 warnings in 19 minutes 45 seconds. A separate full run started from `f7d4fe8a2` to include the batched approval reads and latest integration state.

### Managed release orientation

Application revision `24f18fe16` adds reviewed curriculum objectives to the private managed lesson index. The learner sees up to eight ordered objectives mapped to available lessons in the frozen release binding, and the first available lesson is marked before an access window starts. Unmapped lessons and unavailable lessons do not contribute objectives. The A/B release regression verifies distinct objectives for each revision, including a retained retired curriculum, and omission for a mismatched binding. The complete Chromium journey passed with both reviewed objectives visible before first use and absent after access was revoked. Nineteen focused PostgreSQL tests, all 863 web tests, scoped lint, the production build and ten bundle budgets passed.

### Support when learning is restricted

On application revision `24f18fe16`, a restored synthetic learner with revoked learning authority opened a denied lesson, followed the portal's Contact support link, and submitted a case through the real browser form. The API created a private receipt and routed the case to a current staffed owner under a fixture-only support policy with distinct lead and backup staff. Replaying the exact command returned the same receipt. A different signed-in member could not read it, and the learner could not use the staff endpoint. The assigned staff owner progressed the case to under review, and the learner saw the persisted status through the browser. This verifies the authenticated support route, recovery by idempotent replay, and case scope after learning authority is withdrawn. Safeguarding routing, real response targets and operational approval remain separate outstanding decisions.

### Managed tutoring on the unified orientation build

On application revision `24f18fe16`, independent approval published a synthetic syllabus mapping for a reviewed PDF lesson. The verified guardian accepted the separate learning and guidance notices. In Chromium the learner requested a deeper explanation, saw the exact retained quotation and physical page citation, and resumed the same turn in a fresh browser context without a new turn request or allowance debit. Revoking the mapping withheld the saved explanation. An unrelated signed-in user and the learner after guidance consent withdrawal were both denied recovery. The test used a local generation and credit stub to inspect provider input. It verifies the portal's authorisation, citation and durable recovery path, while provider quality and real billing remain outside this fixture. An initial invocation used a stale button label and did not send a turn request. The rerun matched the current label and passed.

### Timed assessments, rubric feedback and appeals

Two isolated Chromium checks passed on application revision `24f18fe16`. In the timed examination, an authorised moderator restored the original expired attempt. The learner resumed the saved response and submitted the same attempt, which received 20/20 through the ordinary scoring path. In the rubric journey, an independent reviewer approved the exact release, the learner saw the criteria before hand-in, and the teacher could finalise only after marking both criteria. The learner saw the published 7/8, the criterion marks and teacher feedback. A saved revision kept unpublished feedback private until the teacher finalised it. The learner appealed the exact superseding result, the original marker was denied moderation, and an independent moderator recorded the corrected 6/8. Read-only PostgreSQL verification matched both frozen rubric versions, the appeal and the independent correction.

The full API run on `f7d4fe8a2` completed with 11,009 passed, 30 skipped and 209 warnings in 18 minutes 41 seconds. The separate full run for `24f18fe16`, which adds managed lesson orientation, has started on a fresh database.

### Native course portability

The current mounted API at application revision `24f18fe16` passed a native ZIP round trip with a synthetic private course. A teacher created a chapter with inline mathematics, an expandable worked example, tabbed content and an uploaded PDF. The teacher exported the course, analysed the downloaded ZIP, imported it under a new course ID as a private unpublished draft, and exported the imported copy. The course clone produced a third course ID. The source, imported and cloned archives retained the exact lesson document and original PDF bytes. A signed-in learner was denied access to the private export and import. This probe ran on disposable PostgreSQL 19 and Redis with native sessions and the mounted API routes.

A redacted Gitleaks scan of the full integration range from `ac748ef25` through `03d2854ca` scanned 158 commits and reported no leaks. Git whitespace validation on the complete diff passed.

### Managed learning path and laboratory acceptance

Application revision `24f18fe16` passed a fresh managed learning-path journey. Independent review released a required course and elective. An authorised learner finished the required course, unlocked the elective and completed the path. The two exact released course-completion records accounted for the path progress.

On the same application revision, the pinned momentum build passed artefact verification and all eight deterministic model tests. The browser journey passed against PostgreSQL 19 and the repository's static host. It covered the sandboxed experiment and CSV export, practical-assignment handling, a separate graded assessment and private certificate issuance after completion. The test checks the assessment rows separately from the refresh action and still requires exactly one listed assessment. A generic static serving attempt lacked the generated CORS headers for the immutable module and failed to render it. The repository's host served those headers with the sandbox intact. All approvals and learner records in these runs were synthetic. Real curriculum, rights and safeguarding acceptance remains outstanding.

### Independent learner sharing and withdrawal recovery

Chromium exercised the privacy page on application revision `24f18fe16` with a synthetic independent learner and current recorded participation decision. The learner reviewed and saved a time-limited grant for a progress-report summary, then reloaded to confirm the saved choice. The browser harness forwarded the withdrawal to the real API, verified that PostgreSQL-backed processing acknowledged it, and dropped that response at the browser boundary. Retrying reused the same idempotency key and returned the same withdrawn receipt. The withdrawn state persisted after reload. The intended recipient had no report access in this fixture, where no report had been published to them. This run verifies the sharing preference and withdrawal workflow. The earlier guardian journey separately verified loss of access to an actual published report after authority revocation.

### Local mathematics and science retrieval evaluation

A disposable PostgreSQL 19 fixture used the pinned local MiniLM model and 768-dimensional vectors for seven synthetic sources spanning mathematics, optics, motion, plant biology and physical science. The evaluation used ten answerable questions with exact source-page labels, two expected-empty questions, and a pending source containing an exact match. Each mode ran twelve times per question with interleaved order. The paired baseline used the prior alias table. The result is a targeted engineering fixture. Its labels still need independent educator review and representative syllabus coverage for release acceptance.

| Mode | Recall@5 before → after | Top citation accuracy before → after | Median retrieval before → after |
|---|---:|---:|---:|
| Lexical | 0.55 → 0.75 | 0.60 → 0.80 | 9.15 → 9.30 ms |
| Hybrid with local embeddings | 0.55 → 0.75 | 0.60 → 0.80 | 15.80 → 16.30 ms |

Revision `151de7ef6` recognises refraction questions about objects appearing bent in water and conservation questions about isolated collisions. These scoped aliases recover the two corresponding science citations. Both expected-empty questions remained empty, and the pending source was excluded throughout. The hybrid mode added latency and returned the same measured relevance on this fixture. The distance threshold and retrieval policy remain as configured. Fraction paraphrases and complete triangle-page coverage remain open for testing on independent labels. All 64 focused syllabus tests passed, including additional positive and negative alias cases. The exact-revision full API suite recorded 11,013 passed, 30 skipped, and 209 warnings in 16 minutes 42 seconds.

### Fraction paraphrase follow-up

Revision `32ec591ee` maps addition with unlike denominators to the complete phrase **common denominator**, and rewriting a fraction without changing its value to **equivalent fraction**. The phrase match recognises regular plurals. A partial match to either word alone receives no phrase-based preference. The same scope, review, rights, and embedding restrictions apply.

On the same 12-question interleaved synthetic fixture, using the preceding science aliases as the baseline, Recall@5 rose from 0.75 to 0.95 and top-citation accuracy rose from 0.80 to 1.00 in both modes. Both expected-empty questions stayed empty and the pending exact match was excluded. Median lexical retrieval was 13.10 ms before and 12.60 ms after. Median hybrid retrieval was 20.44 ms before and 21.70 ms after. The remaining recall miss was the triangle altitude page, which lacks explicit triangle-area wording in its stored excerpt. This fixture supports the fraction terminology changes and leaves representative relevance and performance acceptance open. All 66 focused syllabus tests passed on PostgreSQL 19. The full API run already in flight is pinned to the preceding science alias revision.

### Learner citation and source revocation

Chromium on application revision `32ec591ee` found the exact approved page-one PDFs for synthetic fraction addition and optical refraction paraphrases. Both PDFs rendered in the learner view. An unrelated question returned the insufficient-evidence state with zero citations. On the mounted API, pending sources were absent from learner search and direct PDF delivery. Author self-approval was denied. After independent review, the PDFs became visible. Revocation removed both versions from search and denied both original PDF URLs again. This run used synthetic sources and the local indexing model, with no AI-generation consent. The full API suite for this exact application revision was queued behind the in-flight science revision run.

### Hosted lesson playback on the current build

Chromium verified the native hosted player with three separate synthetic eight-second activities on `32ec591ee`, using the normal private activity and streaming endpoints. WebVTT filtering sought to the three-second cue, and the player recovered the saved position and 1.5× playback rate after reload. The healthy HLS activity decoded its playlist and segment. When the playlist for a second HLS activity was missing, the player used the original progressive file and retained transcript seeking. This verifies hosted delivery of prepared media and captions. HyperFrames rendering, narration and external video providers remain separate from the verified playback workflow.

### Grounded draft database lifecycle and educator acceptance

On `85083fbc0`, lesson and quiz drafting release their read transaction after authorising the exact draft and sources, before waiting for generation. A fresh database transaction revalidates access before returning the proposal. Cancellation refunds the draft reservation. The PostgreSQL test measured one checked-out pool connection before the change and zero after at provider entry. All 11 focused grounded-material and retrieval tests passed on PostgreSQL 19, covering cancellation, source revocation during generation, private draft saves and MCP boundaries.

The current Chromium editor uploaded a synthetic PDF, requested a grounded preview from a local model stub, edited the suggested paragraph, and saved it through the unpublished draft endpoint. A separate browser readback of that same saved draft verified the edited text, exact retained quotation and citation invalidation after source revocation. The save returned HTTP 200 and reloaded the editor, which interrupted the browser harness's attempt to read the response body. The independent readback established persistence. The model and credit stub limits this browser evidence to portal behaviour. The PostgreSQL test separately exercised the credit refund call and the transaction boundary.

### Grounded draft topic matching

Revision `46f71e0f5` uses the syllabus search's existing English plural normalisation to match educator topics against selected PDF excerpts. The regression reproduced a 422 for **Energies** against an authorised excerpt containing **energy**. The same request now returns a review-required preview with the original text and page-three citation. The change applies to source selection and preserves exact quotation validation and teacher publication controls. All 77 focused grounded drafting, retrieval, and syllabus tests passed in 30.91 seconds against disposable PostgreSQL 19. Ruff passed for the four changed Python files.

In Chromium, a teacher entered **Fractions** after uploading a synthetic PDF whose excerpt used **fraction**. The provider stub received only that authorised excerpt. The editor returned a page-one citation, saved the teacher's edited paragraph as unpublished, and displayed the original quotation on reload. Revoking the PDF invalidated the saved citation.

### Geometry retrieval and citation control

A paired PostgreSQL 19 benchmark tested adding an altitude phrase for triangle-area queries. The 14-question synthetic fixture included a second triangle-area question, rectangle-area and non-geometry controls, and aircraft and parallelogram distractor pages. In both retrieval modes Recall@5 rose from 0.917 to 1.000 and top-citation accuracy stayed at 1.000. Median lexical latency rose from 41.77 to 45.78 ms and median hybrid latency from 67.37 to 73.17 ms in this run. The candidate retrieved three distractor pages for both triangle questions. The baseline already returned some irrelevant pages, including a rectangle formula for the triangle question. A separate claim-validation check showed that the alias would also admit an exact parallelogram quotation as a triangle-area explanation. The alias remains experimental. The geometry regression protects the existing claim-validation boundary. Independent educator-labelled retrieval and improvements to candidate precision remain open.

### Local HyperFrames lesson media

The original [equivalent-fractions composition](../../scripts/educational-media/equivalent-fractions/index.html) and its WebVTT sidecar exercise the requested local renderer without a new application service. The example uses only authored HTML, CSS and teaching text. It does not include curriculum PDFs, proprietary media, remote assets or learner information. HyperFrames CLI 0.8.185 declares Apache-2.0 and a Node.js 22 minimum. The local-render CLI path uses Chromium and FFmpeg. The separate cloud path uploads compositions and was excluded. [HyperFrames CLI documentation](https://github.com/heygen-com/hyperframes/blob/main/packages/cli/README.md)

A disposable tool directory used the pinned CLI, the locally installed Playwright Chromium headless shell, FFmpeg and FFprobe. The system Chrome capture failed with `Page.captureScreenshot: Target closed`. One worker in low-memory mode with the explicit Playwright browser rendered successfully in 8.5 seconds. FFprobe confirmed H.264, 640 × 360, 144 frames and six seconds. Decoded frame samples confirmed that the second fraction bar appears after its scheduled start. The composition linter reported zero errors and one editor-layout warning for the nested fraction bar. The MP4 remained local.

With a trusted FFmpeg and FFprobe already on PATH and a pinned Chromium executable, the isolated local render command is `HYPERFRAMES_NO_TELEMETRY=1 HYPERFRAMES_BROWSER_PATH=/path/to/chromium hyperframes render scripts/educational-media/equivalent-fractions --workers 1 --fps 24 --quality draft --no-browser-gpu --low-memory-mode -o equivalent-fractions.mp4`. Run it from the repository root. This verifies template rendering and leaves hosted upload, caption attachment, narration, source lineage and review workflow verification open for the actual rendered asset.

The follow-up against `403cffea3` uploaded the actual HyperFrames MP4 through the normal teacher-authenticated multipart endpoint. PostgreSQL and the mounted API returned an unpublished hosted activity. The teacher streamed the stored file with the same SHA-256 digest as the renderer output. Anonymous access to the video and caption paths returned 401, and an unrelated learner received 403. Injecting caption readiness in the upload metadata had no effect, and the authorised caption URL returned 404. The portal currently exposes AI-caption configuration and private WebVTT delivery. The teacher upload flow still needs a sidecar import operation that validates the cues, ties storage to the exact video revision, preserves the old track on failure, and applies review and publication permissions.

The hosted-video API now accepts teacher-authored WebVTT for unpublished activities. It checks course update authority before processing, writes to a private generation, then rechecks authority and the exact video filename under the activity lock before committing the track. Existing tracks remain readable when validation or storage fails. The player, lesson grounding and release media enumeration use the existing caption path resolver. An uploaded track stays attached to its video when AI captions are disabled, and the AI worker skips manually supplied languages. The API asks the teacher to wait if automatic caption generation is queued or running.

The mounted API test uploaded and streamed the exact English sidecar for the HyperFrames MP4. It confirmed that a malformed replacement preserved the prior track, disabling AI captions preserved the authored track, and an unrelated learner could neither attach nor read it. All 48 focused caption tests passed. The editor control and the full review-to-learner browser journey for imported tracks remain open.

The hosted-video editor exposes an English and Arabic WebVTT upload section for drafts. It lists saved authored tracks separately from AI settings, displays server validation feedback, and keeps the draft open for corrections. When a replacement video is selected, the editor requires that video to be saved before uploading its captions. The web request regression verifies the multipart contract and validation response. All 864 web tests and scoped ESLint passed. The full API run pinned to the earlier fraction revision `32ec591ee` recorded 11,015 passed, 30 skipped and 209 warnings. That run preceded the caption upload changes.

The caption regression suite now also simulates a video replacement during the storage write and a failed storage write while replacing an existing track. The first returned 409, removed only the staged caption and left the new video without the stale track. The second returned 503 and kept the prior track's generation. All 50 focused caption tests passed. The initial production build exhausted the default Node heap during TypeScript checking. A second build was started with a 6 GiB Node heap and a private temporary directory.

Managed review now recognises an uploaded, ready caption even when independent AI generation failed. Before the fix, that mixed state blocked the review candidate. The new end-to-end API regression verifies that a second educator can approve the uploaded track, a change to its bytes invalidates preflight, and the release keeps a hash-bound copy of the reviewed bytes. The legacy-caption variant also passed. All 38 tests passed on a fresh PostgreSQL 19 database at Alembic head `d4c8a7f1926b`.

The retried production web build completed TypeScript checking and emitted its standalone output. All ten configured gzip bundle budgets passed. A first browser attempt reached the real course editor but its onboarding dialog intercepted the click. The retry dismisses onboarding using the standard Skip action.

Chromium verified the teacher editor on the production bundle. A malformed WebVTT upload returned 422 and displayed its validation error. The teacher selected the actual HyperFrames sidecar and retried. The upload returned 200, displayed the saved English track, and the track remained listed after reloading and reopening the video editor. This browser exercise left the synthetic lesson unpublished. The managed release acceptance above verifies the reviewed copy through the API.

### Managed learner playback of rendered lesson media

Chromium verified the full media path on application revision `664b03dc1`. A synthetic teacher uploaded the actual HyperFrames MP4 and WebVTT through the hosted-video API. An independently scoped reviewer approved the curriculum and media and published a managed course release. The teacher's attempt to self-review the course was denied. A verified guardian accepted the dependent learner's notice through the normal portal. The learner opened the released lesson from the course catalogue, decoded the retained six-second 640-pixel video and played the English caption track. Chromium confirmed the track was showing and contained the original cue. The guardian and pending requester were denied when requesting the same caption URL.

The fixture seeded a synthetic course-access grant directly into its disposable PostgreSQL database. The browser exercised consent and the normal learner first-use path. A direct lesson link before first use was unavailable, consistent with the current first-use gate. This run covers the retained MP4 and caption delivery, independently from payment or an enrolment purchase.

### Local narration for the equivalent-fractions template

The [narration preparation script](../../scripts/educational-media/equivalent-fractions/prepare_narration.py) reads the two authored WebVTT cues, generates local WAV files and places each take at its caption start time. It checks that the speech fits its cue and creates a new composition directory. A synthetic four-second take for a two-second cue was rejected without producing a partial composition. The local command is `python3 scripts/educational-media/equivalent-fractions/prepare_narration.py /path/to/new-composition`. It expects eSpeak NG on PATH and can take its executable path via `--espeak`. The demo uses the upstream eSpeak NG 1.52.0 binary separately from the application. eSpeak NG is licensed GPL-3.0-or-later. No synthesis binary or voice package is distributed in this repository. [eSpeak NG](https://github.com/espeak-ng/espeak-ng)

Render the prepared directory using the same pinned HyperFrames CLI and Chromium settings as the silent template. The older FFmpeg build used for the silent sample rejected the audio mix. FFmpeg 7.0.2 rendered the narrated sample in 11.1 seconds. FFprobe confirmed six seconds of H.264 and AAC, and decoded PCM contained speech in both cue windows and silence after the final take. A local frame export produced a thumbnail. The lesson text, captions, voice and visual assets stayed local. This is a reusable local template. It adds no application renderer, cloud integration or provider dependency. [HyperFrames audio guide](https://github.com/heygen-com/hyperframes/blob/main/docs/guides/voice-and-audio.mdx)

Chromium also verified the narrated output through a fresh managed release. A teacher uploaded the rendered H.264/AAC asset and WebVTT sidecar, an independent reviewer published the release, and the verified guardian accepted the notice. The synthetic learner opened the lesson from the catalogue, and Chromium reported decoded audio bytes while the English caption was showing. The guardian and the pending requester could not fetch that caption. This run used a seeded synthetic access grant in disposable PostgreSQL, as in the silent playback run.

Caption uploads and AI caption settings now compare language codes case-insensitively, matching the managed release validator. A teacher can replace `en-AU` with `en-au` without creating a duplicate language or breaking the original caption URL. Existing legacy duplicate spellings still resolve their exact matching track. Two regressions reproduced duplicate authoring and AI requests before the fix. All 52 focused caption tests passed.

The mounted API on disposable PostgreSQL 19 confirmed that replacing a teacher upload with a case-only language variant stored a single current track and returned the replacement bytes from both URL spellings. The exact application revision `ca14259b9` is queued for full API regression behind the earlier grounded authoring run.

### Authored caption portability

Native ZIP export now includes only the currently playable caption objects for each hosted video. The regression reproduced inclusion of both a superseded generation and an unreferenced legacy caption. The export still carries a current legacy track when the player resolves it. The mounted API test exported a teacher's private course, inspected its one current WebVTT file, imported into a new private unpublished course and streamed the exact replacement bytes through the new activity's caption URL. The synthetic learner could neither export the source course nor access the imported caption. All 83 focused transfer and caption tests passed with five warnings.

The full API run pinned to `cfac0ce7b` finished with 11,015 passed, 30 skipped and 209 warnings in 21 minutes 27 seconds. The separate run pinned to `ca14259b9` has started on PostgreSQL 19. Both revisions precede this export change.

### Author-scoped reusable animation projects

The managed draft API can prepare a HyperFrames equivalent-fractions project for educator-supplied integers. It reuses the current draft lesson authorisation, requires an authenticated native educator with course update permission, and is disabled by default. An opt-in local runtime can set `LEARNHOUSE_STUDYTOMY_MEDIA_TEMPLATES_ENABLED=true`. The endpoint checks tenant and lesson membership, limits the subdivided bar to 24 parts, and accepts no HTML or external assets. The private ZIP contains the composition, English WebVTT and a manifest recording the draft lesson revision, template version and teacher-review requirement. Generating the ZIP does not attach it to the lesson or publish content.

On PostgreSQL 19 the focused test verified opt-in, learner and cross-tenant denial, lesson/course mismatch, parameter rejection and exact package contents. The exported 2/3 and 6/9 composition rendered locally as a six-second H.264 video. A decoded frame measured 224 and 226 shaded pixels respectively across the identical-width bars. The authoring UI and an in-portal background render operation remain open.

### Teacher animation project editor

An eligible managed draft page now shows **Fraction animation** in the lesson editor when the media-template capability is enabled. The form validates the educator's fractions and submits the saved lesson revision. If another edit has advanced the revision, the API returns a conflict and the editor asks the teacher to reload. The tool downloads the project for rendering and review.

The local production build passed TypeScript and all 865 web tests passed. The focused API run passed 34 tests against the disposable environment, including the PostgreSQL authorisation and stale-version case. Chromium verified the supported download path and the ZIP contained the selected 2/3 and 6/9 example, its captions and review metadata. The first browser download was cancelled in the default temporary directory. Configuring an owner-only browser download directory on the workspace filesystem passed. The SDK snapshot was regenerated and its consistency check passed. This editor follow-up was kept outside PR #18.

### Operator-configured rendering from the editor

When the private media-template capability is enabled and the operator supplies executable paths in `LEARNHOUSE_STUDYTOMY_HYPERFRAMES_EXECUTABLE` and `LEARNHOUSE_STUDYTOMY_HYPERFRAMES_BROWSER`, the editor can request a rendered bundle. FFmpeg must be on the API process PATH. The action returns the project ZIP with a six-second MP4, a PNG thumbnail and the existing WebVTT sidecar. It uses the trusted template and numeric inputs. The renderer receives a temporary work directory and a small environment without application credentials. One Redis-backed lease limits rendering across API processes. The server bounds renderer and encoder time and the output sizes. It releases the database connection during rendering, rechecks permission in a fresh session, and rejects changes to the lesson revision or access before download. The teacher can review the download and upload it through the normal governed media workflow.

A local render with the configured HyperFrames CLI, Chromium, FFmpeg and disposable Redis produced the exact bundle. The focused PostgreSQL test verified the initial gate, no checked-out connection at the rendering stage, and rejection of both a concurrent revision change and loss of educator rights. Three renderer tests passed for concurrency, reduced environment and cancellation. The editor test verified the render request and retry state. The production web build and all 865 web tests passed. Chromium rendered and downloaded the selected 2/3 and 6/9 example. The ZIP contained the MP4, thumbnail, English WebVTT and review manifest. This synchronous render action remains opt-in and does not add a persistent rendering queue or a new service.

### Narration from the draft editor

An operator can also set `LEARNHOUSE_STUDYTOMY_NARRATION_EXECUTABLE` to a local eSpeak NG executable and optionally `LEARNHOUSE_STUDYTOMY_NARRATION_DATA` to its installed data directory. Eligible teachers can select **Add local English narration** before rendering. The portal synthesizes only the template's caption text, aligns the two WAV takes to the caption windows, and includes both takes and their provenance in the private ZIP. It checks that each take fits its cue and that the resulting MP4 contains a decodable audio track. Failure returns an error and releases render capacity.

Chromium submitted the narration request and downloaded the bundle via the editor. The downloaded MP4 contained six-second H.264 and AAC streams, with measured speech in both caption windows. The largest supported diagram was also rendered locally with narration. The production build, 865 web tests, five focused renderer tests, PostgreSQL route test and SDK generation check passed. Local synthesis remains operator-configured and disabled when its executable is absent.

### Hosted video drafts from the lesson editor

Educators with course update and activity creation permission can render an equivalent-fractions animation into an unpublished hosted video in the source lesson's chapter. The API rechecks the source revision and chapter after rendering. The draft uses existing protected media storage, authored captions and publication review. Retrying the same request returns the existing draft.

A loopback acceptance check used a disposable PostgreSQL database, Redis and synthetic teacher account. HyperFrames and local eSpeak produced the narrated MP4. The teacher received an authenticated range response and WebVTT track, anonymous media access was denied, and FFmpeg decoded the H.264 and AAC streams. The PostgreSQL regression also verifies learner rejection and storage metadata. The frontend regression checks the request, error feedback and idempotency key reuse.

### Managed playback and release recovery

A synthetic browser journey exercised the rendered video after independent review and publication. My learning downloaded the reviewed PNG and WebVTT over the existing grant- and consent-checked media service. Learners could search the downloaded transcript, seek to a caption, and recover playback speed and position when reopening the same release. The browser stores playback preferences per learner, organisation, course, release and activity. Completion continues through the explicit lesson acknowledgement.

The educator renderer remains opt-in. Disabling `LEARNHOUSE_STUDYTOMY_MEDIA_TEMPLATES_ENABLED` closes the render and attachment entry points. Existing hosted drafts and released media can still use native playback. The change adds no migration and bundles no rendering binaries, voices or external media. The configured local operator supplies HyperFrames, Chromium, FFmpeg and optional eSpeak. Published manifests retain checksums and private storage references for the reviewed assets. Poster delivery additionally requires a current accessibility policy that permits PNG.

For a code rollback, retain the database and private media files together. A previous application revision can still play the retained video and captions. Keep the poster blobs with the release so its manifest can be replayed after restoring the feature. Use existing versioned withdrawal and review workflows for individual releases. An ambiguous attachment commit can leave private staged files; reconcile the activity and idempotency record before removing any storage keys.

## Triangle Area authoring and Zapier isolation (5 December 2026)

The isolated `codex/close-verified-gaps-20261205` change (implementation commits `4d040a1c278f61e28db5511c1ac138e5dd05973c` and `f9c4a451deb325843ffd35ab9f2c455a47822214`) adds a second trusted authoring template beside equivalent fractions. Its discriminated request contract accepts only `equivalent-fractions` and `triangle-area`; triangle base and perpendicular height are strict integers from 2 through 12. The repository-owned composition draws the altitude and right-angle marker, shows the half-rectangle relationship, computes area by integer arithmetic, and supplies three four-second English caption cues in a 12-second composition. Template metadata defines separate caption/video/poster/download filenames and the poster frame while retaining the existing fraction filenames, six-second timing, and request behaviour.

The existing private authoring route checks the draft lesson and revision, releases the database session before rendering, and rechecks access and revision afterward. The hosted attachment reuses the existing renderer lease, bounded subprocesses, private storage, cleanup, permission recheck and idempotency flow; it creates an unpublished hosted-video activity in the source chapter. No migration or media binary was added. Unit tests cover strict parameters, exact areas, trusted composition structure, caption windows, renderer narration metadata and the frontend request/retry flow. The available environment did not contain HyperFrames, Chromium, FFmpeg, eSpeak or the PostgreSQL/browser stack, so actual triangle media decoding, managed playback, guardian access and revocation were not verified. Keep `LEARNHOUSE_STUDYTOMY_MEDIA_TEMPLATES_ENABLED` unset until local rendering and educator review acceptance is completed. For rollback, leave the existing media-template flag off; if drafts already exist, preserve their normal hosted media and review records.

Zapier's dedicated API now checks `LEARNHOUSE_STUDYTOMY_ZAPIER_ENABLED`, which is false unless explicitly set to `true`. The gate follows normal API-token authentication. Generic dispatch filters Zapier rows even for targeted pings/retries and calculates the active cache from the filtered rows. Existing authorised organisation admins can inspect, deactivate or delete persisted rows through the normal webhook management API. The dashboard shows a disabled-state section only when such rows exist, with no connect or enable control. No database schema or subscription rows changed. Focused tests and the full API suite verified no Zapier delivery while disabled and unchanged manual webhook delivery. To roll back the integration code, keep the variable unset and retain the existing endpoint records; disabling integration does not resolve the separate review of learner-data disclosure through generic manual webhooks.

Verification identities and blocked acceptance are recorded in [Local Verification](LOCAL-VERIFICATION.md#verified-implementation-gap-sweep-5-december-2026). No latency or retrieval improvement is claimed from these code changes.

## Pending-task acceptance continuation (5 December 2026)

The verification branch was cut from refreshed `origin/main` at `eab5a442ea376c099ba71fb5df5d957e51c5dc2a`. It did not import upstream LearnHouse code or change the adopted upstream baseline. Existing pool, RAG, tutoring, study-step, media, assessment/editor and Zapier implementations were validated selectively. Synthetic PostgreSQL retrieval measurements and local provider-loopback results are recorded in [Local Verification](LOCAL-VERIFICATION.md#pending-task-acceptance-continuation-5-december-2026); neither was used to enable experimental runtime tuning or external services. The only code changes in this continuation are two test-fixture corrections for the fresh PostgreSQL setup.

The 77-package National Syllabus reconciliation passed read-only with the checkpoint vector digest, but source rights, official syllabus metadata and educator approvals remain unresolved. Local PostgreSQL 19 persistence across restart passed; Docker-based CLI backup/restore, container smoke tests, real media rendering and signed browser acceptance were unavailable. See the per-finding status and exact remaining gates in [Implementation Status](IMPLEMENTATION-STATUS.md#pending-task-acceptance-continuation-5-december-2026). No new LearnHouse release or PR was adopted by this verification pass.

### AI quiz validation follow-up (5 December 2026)

The native quiz-draft validator had accepted two distinct answer options despite its own generation prompt requiring three to five. `apps/api/src/services/ai/quiz.py` now enforces that bounded option count after duplicate/blank filtering. Existing response metadata exposes the retained count and the editor reports shortfalls; no new response fields, schema, migration or upstream code were added. Synthetic service/router/exam-paper tests passed **30**, the rubric exact-total regression passed **1**, objective scoring/numeric-equivalence tests passed **93**, and Ruff passed. Keep AI final grading disabled and teacher review mandatory. The full editor/import/export/collaboration/version-history acceptance remains partial pending the documented browser/PostgreSQL environment. This selective fix is recorded at `f1bbde9e10bbb930fe310a15db626f4843bed1a9` over `origin/main` `2fcb88bcd4c20be1b44ce779f8d1545bf10ffa4d`; no upstream release or PR was adopted.

## UP-02 non-streaming AI and audio block lifecycle (6 December 2026)

This increment starts from merged `origin/main` `385277075d472a2a476c34b3b790970877e28530` on `codex/up02-nonstreaming-ai-lifecycle`. Quiz and assignment generation already release their sessions before model work. Audio speech/script, image and scenario generation now release request sessions before provider work; image refinement also reads its private source outside a database transaction. The image path rechecks org membership, MFA and course-authoring permission before storage and again before history persistence. Scenario generation rechecks the same authoring scope and exact activity content snapshot before saving Redis refinement history or durable history. Audio block creation snapshots the activity/org/course relationship, releases the session before file validation/upload, and checks the relationship and edit access again before inserting the block. A rejected post-upload audio/image write removes its unreferenced private object when cleanup succeeds. Cancellation during provider work refunds the reservation on these routes.

The focused audio/image/scenario, audio block, and authoring/session security selection passed **145 tests** on commit `6744cd17c5e7c580aa37de63e0d56b841d07f52a`. Ruff, Python compilation and `git diff --check` passed. GitHub [CI Build](https://github.com/nirzaf/studytomyportal/actions/runs/47574873011) and [repository security](https://github.com/nirzaf/studytomyportal/actions/runs/47574872977) both passed on that commit; CI included the full API suite, PostgreSQL 19 integration, web, collaboration, package, image-smoke, documentation and security jobs. The local full-suite attempt was interrupted after 2,704 passed, 16 skipped and 39 warnings, so it is not counted as a completed local suite. No PostgreSQL pool-utilisation or hosted provider-latency measurement was made. No migration, dependency, lockfile, runtime configuration or curriculum data changed. Rollback is the isolated integration commit; it restores the prior request-session lifetime and scenario-history write ordering.

## Stable pypdf 7 candidate review (6 December 2026)

LearnHouse stable 1.4.5 includes [PR #1259](https://github.com/learnhouse/learnhouse/pull/1259), merged as `d5498a530db9e4da485e8061246eefbc3ebfee75`. The PR changes the API pin from pypdf `6.21.4` to `7.0.1`. The Studytomy review tree is `a83f40aa706daf7bc2694af761b504cd736ef783`; the recorded upstream adoption baseline remains `144c843b4a7910a3340b73e17f0f576afec4cb87`.

The target parser call sites are limited to `PdfReader`, `.pages`, `PageObject.extract_text()`, and `pypdf.errors.PdfReadError` in `apps/api/src/services/ai/rag/formats.py` and `apps/api/src/services/studytomy/syllabus_packages.py`. The target runtime is Python 3.14.7; pypdf 7.0.1 declares Python `>=3.10` and BSD-3-Clause. The locked `cryptography` version is 50.0.2, above pypdf 7's minimum. The upstream 7.0.0 release hardens object-stream offsets, XFA decoding work and image-size limits; 7.0.1 additionally determines image buffers from actual bytes per pixel and avoids parsing text-free content streams during text extraction. The package parser is exposed to supplied PDF bytes, so this security hardening is relevant. No direct CVE is asserted for this candidate.

For compatibility only, pypdf 7.0.1 was installed into a temporary directory and selected with `PYTHONPATH`; the repository pin and lockfile were not changed. Syllabus package/library and RAG source/pipeline/media tests passed **163**, with **3 skipped**. The read-only corpus verifier then reconciled all **77 PDFs**, **7,902 physical pages**, **501 OCR pages** and **64 pages flagged for review** against the existing sealed packages. It performed no database write, embedding request, external model call or package mutation. This full-corpus run establishes parser/package compatibility for the supplied library, not runtime performance or learner retrieval quality. No matched pypdf 6 versus 7 performance benchmark was run.

**Decision: RECOMMEND, P1 security/reliability, APPROVAL PENDING.** The candidate preserves existing parser entry points and adds no database, API, permission, storage or curriculum-policy change. After explicit approval, the proposed patch is limited to the pypdf pin in `apps/api/pyproject.toml` and regenerated `apps/api/uv.lock`; run the focused parser suites, full applicable API suite, and the same read-only corpus reconciliation. Do not re-embed the corpus. Rollback is the two-file dependency diff. No adoption or release is recorded yet.

## UP-12 AI grading PR review (6 December 2026)

The complete [LearnHouse PR #1385](https://github.com/learnhouse/learnhouse/pull/1385) was reviewed at head `15eff1ee60882d8bbbf310fa9ccd7a25823ec41d`; it changes six Python files and adds focused material and route tests. The change bounds bulk processing to five concurrent submissions, releases the database connection while reading files and calling the model, retries one invalid structured result, separates stable teacher-authored prompt context from per-learner submissions, flags empty files, and reduces the bulk estimate to one query. The grader supports both `SUGGEST` and `AUTO` modes; `AUTO` applies grades through the assignment grading path after model output normalisation. The source prompt includes learner answers, uploaded files, transcripts, and selected video frames.

The target has no equivalent `services/ai/grading` or `assignment_ai_grading` modules, API schema, persisted AI-grade record, or AI-grading model route. Studytomy instead retains deterministic objective grading, educator-authored manual rubrics, immutable managed assessment attempts, versioned result evidence, and an independent appeal workflow. A direct port would bypass those records and, through `AUTO`, violate the prohibition on AI-issued final grades. `SUGGEST` is not safe to activate by itself: it would send minors' submitted work and media to a configured provider and would need an approved data-transfer policy, assessment scope, rubric/source version binding, independent educator confirmation, audit history, and appeal behaviour.

**Decision: DEFER direct adoption; teacher-reviewed suggestions remain approval-dependent.** No grader code or route was added. If assessment, privacy, and business owners later approve suggestion-only grading, adapt the generation and validation ideas behind an advisory record linked to the immutable attempt and exact rubric revision; require educator confirmation before writing any result. Keep `AUTO` unavailable. The existing manual and deterministic grading paths remain the source of final scores.

## AI course finalization and Sentry compatibility (6 December 2026)

Reviewed against Studytomy `1fcbdb0a837733e33315c2e895dd38eeee45d1a1`. The upstream [LearnHouse PR #1383](https://github.com/learnhouse/learnhouse/pull/1383), merged as [`a5d88c75fbd7be61f67d0f776740d7553a931686`](https://github.com/learnhouse/learnhouse/commit/a5d88c75fbd7be61f67d0f776740d7553a931686), batches chapter and activity persistence but still commits the initial course and resource-author records separately. Studytomy now creates the course, creator authorship, ordered chapters, course/chapter links, activities, chapter/activity links and plan-based usage ledger event within one SQLAlchemy transaction. Generated IDs come from `flush()`; transaction exit performs the single commit. Authorisation and quota checks run before writes, and the course-limit read bypasses its Redis configuration cache. The existing unpublished state and course/activity metadata are retained.

`Course.creation_draft_uuid` stores the unique `courseplanning:<session_uuid>` key. A retry verifies the organisation, creator and planned content before returning the complete committed structure; mismatched content is rejected with an additive `409` response. The SDK OpenAPI and TypeScript snapshots were regenerated for that response, and the package generator check now passes. The unique constraint fences concurrent finalisers, and a losing request reads the winning result after rollback. Structural exceptions, including usage-ledger insertion failures, roll back all rows. Cache invalidation and Redis planning-session persistence run after commit. Failed cache invalidation is logged and retried on an idempotent request. If Redis session persistence fails, a retry reconstructs the response from PostgreSQL and does not duplicate the course, usage event or analytics call. Analytics remains the existing optional best-effort hook, which catches and logs its own failures; no durable analytics outbox was introduced.

The isolated feature branch is `codex/atomic-course-finalize-sentry-cap`; atomic finalisation is recorded in local commit `8e47cbae8`. The combined focused API selection passed **100 tests with 1 skip**; the skip is the PostgreSQL concurrency test because `STUDYTOMY_TEST_DATABASE_URL` was not configured. The SQLite failure-injection tests cover failures while adding each structural model and confirm rollback. The PostgreSQL duplicate/concurrent-finalization path is therefore **not verified** in this environment. Scoped Ruff, `compileall`, and `git diff --check` passed. No database migration, saved-data mutation, provider call or external notification was used.

The upstream [LearnHouse PR #1388](https://github.com/learnhouse/learnhouse/pull/1388), merged as [`f6ff75479791537031a84dab4ab69c3c74c9e5ff`](https://github.com/learnhouse/learnhouse/commit/f6ff75479791537031a84dab4ab69c3c74c9e5ff), addresses Sentry SDK v3 removing `send_default_pii`. Studytomy already pins `sentry-sdk[fastapi]==2.74.0` in both `apps/api/pyproject.toml` and `apps/api/uv.lock`; API startup passes `send_default_pii=False`. The only runtime-policy change is a Renovate `<3` cap until a separate migration to v3's privacy configuration is tested. Non-networked startup tests pass with Sentry disabled and with a fake `.invalid` DSN, and assert PII sending stays disabled. The guard and its startup tests are in local commit `96a88ca58`. Dependency files and Sentry runtime configuration were not changed.

**Rollback:** revert the atomic-finalisation implementation commit to restore the prior per-record commits and remove the AI planning use of `creation_draft_uuid`; revert the separate Renovate guard commit to remove only the Sentry major-version cap. The existing course-draft use of `creation_draft_uuid` remains supported. No migration rollback is needed. Do not push or merge this local feature branch without separate authorisation.

## LearnHouse Community safeguards and compatibility review (14 December 2026)

Reviewed against Studytomy `4ed8c1a40d52bb65e582311f41ccdbe40da49ac1`. The stable LearnHouse 2.0.0 source is `c6d3ed7099af7235036c45581ee5bb4eaf615a5a`; it is a reference, not a Studytomy version upgrade. The recorded adoption commit remains `144c843b4a7910a3340b73e17f0f576afec4cb87`; no adopted release tag is recorded.

LearnHouse PR [#1406](https://github.com/learnhouse/learnhouse/pull/1406), merged as `efdca78421ba81056d11cc460a75919358a00df2`, adds an instance check-in service and startup scheduler. Studytomy contains no such runtime module, scheduler hook, or vendor endpoint. A focused source regression test now guards against those upstream markers appearing in API runtime source. This is an explicit integration exclusion; it does not prohibit Sentry or other approved, purpose-specific integrations. No network behaviour was added.

LearnHouse PR [#1410](https://github.com/learnhouse/learnhouse/commit/8893f04c53b0b93da66d0658dfe094e5904df518) documents a WorkOS/cryptography compatibility constraint and adds a Renovate `<51` cap. Studytomy already groups WorkOS and cryptography updates but lacked the cap. The cap is now scoped to `cryptography`; the exact application pins and `uv.lock` are unchanged. Review the selected WorkOS release's dependency metadata and authentication regression tests before lifting it.

PRs [#1396](https://github.com/learnhouse/learnhouse/pull/1396) and [#1417](https://github.com/learnhouse/learnhouse/pull/1417) contain broad dependency drift. No complete resolved-package advisory audit was performed for this change, so no CVE or vulnerability remediation is claimed and no broad lockfile update was applied. PostgreSQL collation maintenance from mixed-edition PR [#1413](https://github.com/learnhouse/learnhouse/pull/1413) is deferred; no current database collation mismatch was verified and no database was queried.

The reports/blocks work in [#1416](https://github.com/learnhouse/learnhouse/pull/1416) and the count correction in [#1420](https://github.com/learnhouse/learnhouse/pull/1420) are Community code but require a Studytomy-specific moderation model, authorisation, tenant behaviour and additive schema. They remain unimplemented. The video thumbnail work in [#1404](https://github.com/learnhouse/learnhouse/pull/1404) is Community code, but its upstream public file classification cannot be used for restricted Studytomy lessons. This branch adds teacher-managed private posters for hosted videos using the existing activity authorisation and private content route; the feature is partial pending database-backed upload/read/revocation and browser acceptance. LearnHouse 2.0 manual translations remain unimplemented and migration-dependent; no full 2.0 upgrade or version relabel occurred.

The root [AGENTS.md](../../AGENTS.md) now requires narrow compatibility layers over identified LearnHouse Community components, preservation of upstream interfaces where practical, a recorded source SHA/local delta, and compatibility tests for future selective adoption. This is a design requirement, not a guarantee that arbitrary future upstream changes will apply without reconciliation.

**Verification status:** `uv sync --frozen` completed from the existing API lock. The focused API selection `uv run --no-sync pytest -q src/tests/services/test_video_activity_updates.py src/tests/services/test_video_activity_service.py src/tests/routers/test_content_files_router.py src/tests/core/test_learnhouse_checkin_exclusion.py` passed (48 tests). `bun run test` passed (924 tests); Next route type generation plus TypeScript checking and `NODE_OPTIONS=--max-old-space-size=6144 bun run build` passed on the local branch. Full `bun run lint` exited successfully with 0 errors and 976 warnings; a baseline warning-count comparison was not run. `bun run check:js-budget` passed at the repository's current route budgets. Ruff and Python `compileall` passed for changed API sources. Python parsed the Renovate JSON and asserted the `<51` cryptography rule; `git diff --check` passed. The new thumbnail routes were added to `packages/sdk/openapi.json` and `packages/sdk/src/generated/schema.ts`; package `bun run build` and `bun run check` passed after generation. No PostgreSQL/migration test, full dependency vulnerability audit, signed browser/media journey or production check was run. No database migration, application dependency, runtime version or lockfile changed. No LearnHouse 2.0 release was adopted.

## LearnHouse 1.4.5 selective integration checkpoint (9 December 2026)

This addendum records a new local review; it does not relabel the Studytomy Portal as a full LearnHouse 1.4.5 upgrade. The reviewed Studytomy base is `212fcb29cd86e31602d1e64caae9d5e8e61e7812` (`main`). LearnHouse 1.4.4 is `15ccdfe3eabd81cd9deea1ee7565552b66b775ad`; stable 1.4.5 is `6e5f3d20e6c058db3356110fcc6cbdd8fcb07a1d`. The exact 1.4.4-to-1.4.5 tree delta is 89 files, 3,933 insertions and 869 deletions. The recorded adoption point remains `144c843b4a7910a3340b73e17f0f576afec4cb87`. It is not an ancestor of 1.4.5: their merge base is `92138121125f6de29600c4e719b8668d5fd7719c`, with 225 upstream commits after that recorded point. No wholesale merge, package-version relabel or upstream baseline change was made.

This update supersedes the 6 December pypdf candidate's `APPROVAL PENDING` disposition: the current task explicitly authorises the stable-release adaptation and applicable compatible dependency fixes, and the focused plus full API compatibility checks below passed.

### Release-delta decisions

| Slice | Status | Evidence and decision |
|---|---|---|
| Board role in organisation board listings | **Already implemented** | `BoardReadWithRole` and `get_boards_by_org()` return the authenticated caller's role after the existing organisation-membership check. The Studytomy native-board authorisation guards remain. |
| Discussion comment totals | **Already implemented** | List/detail responses include grouped `comment_count`; Studytomy's private community visibility filtering remains in the count path. |
| Idempotent discussion reaction state | **Already implemented** | `ReactionRequest.active` supports repeatable set/remove calls while preserving the existing toggle contract, access checks and privacy behaviour. |
| Organisation-filtered certificates | **Already implemented** | `/courses/certifications/user/all?org_id=…` scopes to the requested organisation and still intersects with any held-organisation session boundary. |
| External embed SDK, bearer CORS and embed sessions | **Deferred** | The release adds new bearer-token issuance, session, CORS and organisation-policy surfaces for the React/Vue SDKs. Studytomy has no approved external-embed workflow. Introducing these routes would widen the authentication and cross-tenant boundary without a product requirement or end-to-end security acceptance. No embed feature is enabled. |
| Assignment UI extraction for embedded activities | **Deferred** | Upstream moves a large inline activity implementation into reusable embed-oriented components. Studytomy already has the assignment controls in its activity route, with local retry and assessment behaviour. No defect was reproduced to justify a broad move that could disturb those workflows. |
| npm publish workflow retry changes | **Deferred / not Portal runtime** | These changes publish upstream SDK packages from release tags. The Portal does not consume those packages or own their publishing workflow. |
| `google-genai`, WorkOS and `react-i18next` versions | **Deferred** | The upstream bumps include major AI-provider and frontend library changes and a WorkOS update. No reviewed 1.4.5 behaviour requires them in Studytomy; they need their own call-site and compatibility review. Existing pins remain unchanged. |
| PDF parser | **Adopted selectively** | The application pin is now `pypdf==7.3.1`, with only the matching `uv.lock` package metadata changed. LearnHouse 1.4.5 pins 7.0.1; pypdf 7.3.1 was chosen because it is a later compatible 7.x release with additional security hardening. Its official release notes list bounded CMap, named-destination and outline work. The installed distribution reports BSD-3-Clause. This is not a claim of a specific CVE. |

The board, community, reaction and certificate changes were verified against the current Studytomy services, routers and tests. The focused regression selection passed **156 tests** with one warning. The API release-tag and security behaviour was not replaced with upstream code. The `1.4.5` version fields remain unchanged in application/package manifests because the embed and package-release parts were deliberately not adopted.

### Dependency and test evidence

The PDF call sites in `apps/api/src/services/ai/rag/formats.py`, `apps/api/src/services/studytomy/syllabus_packages.py`, and the benchmark parser use `PdfReader`, `.pages`, `PageObject.extract_text()` and `pypdf.errors.PdfReadError`; the compatibility-focused tests passed with pypdf 7.3.1. The pypdf 7.0.1 release notes describe image-buffer sizing hardening and text-extraction improvements; later 7.x security notes are available in the [official pypdf 7.3.1 release](https://github.com/py-pdf/pypdf/releases/tag/7.3.1).

Verification on this local branch:

- `uv tool run --from uv==0.10.7 uv lock --check` — passed; this is the uv version pinned by the API container.
- `uv tool run --from uv==0.10.7 uv sync --frozen` — passed and installed the pinned pypdf version.
- `uv run --no-sync ruff check src --exclude src/tests` — passed.
- PDF parser overlay selection (`test_syllabus_packages.py`, `test_documentpdf_service.py`, `test_rag_pipeline.py`) with pypdf 7.3.1 — **68 passed, 3 skipped**.
- Release behaviour selection (boards, communities, reactions, certificates and privacy/security tests) — **156 passed**; one RuntimeWarning in `test_communities_router.py` reported an un-awaited mocked `AsyncSession.commit`.
- CI-equivalent isolated API suite, after the pypdf lock sync: `TESTING=true PYTHON_DOTENV_DISABLED=true LEARNHOUSE_DISABLE_EE=1 LEARNHOUSE_DEMO_ENABLED=0 LEARNHOUSE_REDIS_CONNECTION_STRING=redis://127.0.0.1:1/0 uv run --no-sync pytest -n auto -q -m 'not studytomy_postgres and not ollama' --tb=short` — **11,048 passed, 22 skipped, 209 warnings** in 187.41 seconds. PostgreSQL and Ollama-marked tests were excluded by the command; this is not a PostgreSQL acceptance result.
- `uv pip check` — passed for 115 installed packages. `git diff --check` passed.

No web code, API contract, migration, database data, learner records, syllabus package or vector was changed. Web build/browser acceptance was not run because no frontend code or behaviour changed. No real curriculum PDF or database was accessed for this update. Existing AGPL notices remain; no LearnHouse Enterprise or embed SDK code was copied.

**Disposition: PARTIAL selective 1.4.5 adaptation; not a full 1.4.5 upgrade.** The compatible PDF parser hardening is adopted. The externally embedded learner product and its bearer-session security changes are deferred pending an approved use case and scoped-role, consent, origin and cross-tenant acceptance. AI/WorkOS/i18n dependency changes are also deferred. No migrations are needed. Roll back the parser update by reverting the isolated dependency commit, which restores only `apps/api/pyproject.toml` and `apps/api/uv.lock`; revert this review addendum separately if needed. The adopted upstream baseline remains unchanged.

## Local candidate verification (14 December 2026)

Studytomy Portal branch `codex/learnhouse-2.0-english-features` starts at `38ae36e428afd1297fe1fa3ff9cb4e0b4cd18481`. The [1.4.5 comparison point](https://github.com/learnhouse/learnhouse/tree/6e5f3d20e6c058db3356110fcc6cbdd8fcb07a1d) and [stable 2.0.0 reference](https://github.com/learnhouse/learnhouse/tree/c6d3ed7099af7235036c45581ee5bb4eaf615a5a) were checked using the peeled tag objects. The recorded adoption commit `144c843b4a7910a3340b73e17f0f576afec4cb87` is an ancestor. The adopted release tag remains unverified. Neither the baseline nor the 1.4.4 manifests changed.

### Selected behavior and compatibility

- `8efd803cd` ensures that a synthetic password in `apps/e2e/core/instance.ts` contains a digit even if the generated suffix contains only letters. Production password validation is unchanged.
- `c1f922cdc` completes a private hosted-video path related to [#1404](https://github.com/learnhouse/learnhouse/pull/1404). In `apps/api/src/services/courses/activities/video.py`, the locked read in `_load_video_for_update` clears session membership cache entries and avoids reusing the pre-upload request decision. A revocation during storage must deny the write and compensate for the staged file. No public thumbnail classification, new API or permission grant was added.
- `afa3b6e89` selectively adapts [flashcard study](https://github.com/learnhouse/learnhouse/commit/119e50e7661e50f6bb61054b1980937fc95ad5db) in the existing web editor’s `Extensions/Flipcard` directory. `FlipcardGridExtension.tsx` keeps the existing TipTap document and editor. `FlashcardStudy.tsx` mounts only in the learner study view. This also prevents the React SDK reader from rendering duplicate questions. `flashcardStudyModel.ts` repeats cards marked Again or Hard, advances on Got it and supports a missed-card round. Self-ratings disappear on close or reload. They do not affect grades, completion, recommendation or mastery data. Existing collaboration, transfer and RAG formats remain unchanged.
- `342a6b5b8` extends `src/tests/core/test_learnhouse_checkin_exclusion.py` in the API. The real startup hook is exercised with known service starters and database calls isolated. A controlled clock advances 144 ten-minute intervals. The test checks that only the expected cleanup task was queued and that the monitored HTTP, DNS and socket paths were unused. It complements the static guard against [#1406](https://github.com/learnhouse/learnhouse/pull/1406). This is a simulated startup check, not a production network audit.

### Reproduction and observations

Use the isolation settings in `.github/workflows/ci-build.yml`, synthetic identities and distinct loopback databases ending in `_test`. All services were local. The signed browser runs used the matching working sources before commit, with web and API identity `bb907f96e6a00d709c27386d6e5c11102a6ef18e7b378f55decd4da533d5a104`. The later startup test and documentation did not change those application sources.

| Location | Commands and observed result |
|---|---|
| apps/web | `bun run lint` exited 0 with 976 warnings. `bun run test` passed 929 tests in 132 files. `bun ./node_modules/next/dist/bin/next typegen`, `bun ./node_modules/typescript/bin/tsc --noEmit`, `NODE_OPTIONS=--max-old-space-size=6144 bun run build` and `bun run check:js-budget` passed. |
| packages | `bun run build && bun run check && bun run test` passed after removing duplicate question rendering. SDK 118, React 28 and Vue 10 tests passed. |
| apps/collab | `bun run test && bun run build` passed with 48 tests. |
| apps/e2e | `bun run typecheck`, `bun run test:database-guard`, `bun run test:browser-egress`, `bun run test:identity` passed. The guards ran 3, 1 and 4 tests respectively. |
| apps/api | `uv run --no-sync ruff check src --exclude src/tests`, focused Ruff on both changed tests and `uv run --no-sync python -m compileall -q src` passed. `uv run --no-sync pytest -q src/tests/core/test_learnhouse_checkin_exclusion.py src/tests/core/test_core_events_runtime.py --tb=short` passed 14 tests. |
| apps/api, PostgreSQL | With the CI schema bootstrap and `STUDYTOMY_TEST_PG_TOOLS_CONTAINER` set, `uv run --no-sync pytest -q src/tests/core/test_migrations_postgres.py -m studytomy_postgres --tb=short` passed 6 tests. `uv run --no-sync pytest -q src/tests/studytomy -m studytomy_postgres --tb=short` passed 123 tests, 578 deselected and zero skipped. |
| Repository | Pinned OSV-Scanner from `.github/workflows/repository-security.yml` checked all nine lockfile inputs, including the 140-package benchmark inventory. It exited 0 with no issues reported. This scan alone cannot establish absence of vulnerabilities. No upgrade or lockfile change resulted. |

For browser reproduction use the repository identity script before booting both servers, the documented authenticated `E2E_SKIP_BOOT=1` configuration and the local Playwright binary. Run `./node_modules/.bin/playwright test features/studytomy/tests/{27-video-thumbnail-live,28-flashcard-study-live}.spec.ts --workers=1 --project=chromium --reporter=list` in Bash. Both passed. The current CI browser selections 03, 04, 18, 24, 25 and 26 also passed in two invocations. The intercepted practice and recovery tests do not verify real AI providers.

The poster test uploaded a synthetic locally recorded WebM and a JPEG. A private course without a linked group admits organisation members by design. The test attached a restricted group before publication, observed anonymous 401 and nonmember 403, then authorised playback, image decode and HTTP 403 on the same URL after group removal. The author removed the poster. The mobile flashcard test used a signed-in learner at 390 CSS pixels, keyboard reveal, missed-card retry, session reset and an API content and revision comparison. These tests do not cover external providers, object-store expiry, all captions or HLS combinations.

### Restore evidence and limits

The synthetic CLI bootstrap and a second populated database with three courses were independently dumped with `pg_dump -Fc` and restored with `pg_restore --single-transaction --exit-on-error` into fresh databases. PostgreSQL 19.0, pgvector 0.8.7 and Alembic head `e91a6f4c2b7d` matched. The libc locale was `en_US.utf8`, recorded and installed versions both 2.36. No invalid index or mismatched versioned collation was observed. No reindex or version refresh was justified. This does not establish production compatibility or recovery of external storage.

The first restored run had 117 passes and six failures. Four synthetic role inserts collided with fixed installer IDs, a catalogue test rejected the async driver URL, and a concurrent RAG test underfilled once. A separate migration invocation lacked matching dump tools and skipped one test. The six failures passed on focused retry using the synchronous loopback PostgreSQL URL after the role sequence had advanced. The second populated restore used the disposable role-sequence alignment from `src/tests/studytomy/provision_live_e2e.py` before fixture inserts. Those six cases and both poster cases in `test_video_thumbnail_postgres.py` passed together. The RAG result warrants monitoring. No ranker, authorisation or installer change was made.

### Dependency and scope decisions

`uv pip check --python .venv/bin/python` verified 115 installed packages in the API environment. WorkOS 10.7.0 declares `cryptography~=50.0` and 50.0.2 is installed. FastAPI 0.162.0, SQLModel 0.0.44, Sentry SDK 2.74.0 and pypdf 7.3.1 remain pinned. The web installation uses Next.js 16.4.6 and TypeScript 6.0.3. The existing Bun override resolves both react-katex and rehype-katex to KaTeX 0.19.1 despite their declared 0.16 ranges. A local React server-rendered inline formula produced the same `katex-base` class as the installed stylesheet without a render error. The Renovate cap below 0.17 conflicts with the current web override. Review all workspaces before changing that automation rule. A single formula is insufficient evidence for a dependency change.

| Area | Disposition |
|---|---|
| Adaptive learning, quizzes, labs, tutoring, retrieval, paths, chapter release, interactive video and transcripts | Preserve the existing implementations. No new AI handoff, model, assessment authority, data retention or retrieval behaviour. The synthetic browser suite does not certify every workflow. |
| Other Experiences blocks | Partial. No new serialised nodes. Require schema, reader, version history, extraction, import/export, SDK and collaborative editor round trips before admitting additional types. |
| Learner edit suggestions | Deferred. The upstream contribution model requires new persistence. Define private reviewer scope, retention, source-version conflict behaviour and approved publication through the existing educator review process. |
| Reports, blocks and visible reply counts | [#1416](https://github.com/learnhouse/learnhouse/pull/1416) and [#1420](https://github.com/learnhouse/learnhouse/pull/1420) remain separate from the stable release. Require safeguarding escalation, evidence and retention decisions and specific additive migration approval. Proprietary messaging remains outside Community scope. |
| Manual translations | Deferred. Confirm instructional locales and translation rights, independent equivalence review, source-version invalidation and local schema approval. English remains the learner default. |
| Proprietary services, new integrations, automated grading and upstream instance telemetry | Excluded. Existing AGPL notices and attribution remain intact. No new external runtime or media dependency. |

### Local rollback

Revert the feature commits separately on the local review branch. Revert `afa3b6e89` for grid-only reading. Existing saved cards need no conversion. Reverting `c1f922cdc` restores the old cached authorisation risk, so keep poster writes unavailable if that protection must be rolled back. Retain private media and metadata. Revert `8efd803cd` only for the synthetic fixture, and `342a6b5b8` only for the startup test. The prohibition on instance telemetry remains. There is no database downgrade, feature activation, lockfile restore or change of upstream baseline.

### Security scan boundaries

The workflow-pinned Gitleaks image scanned the tracked archive at `342a6b5b8` and passed. An initial broad local history run from an empty working directory omitted the tracked fingerprint file. That run failed with 119 redacted findings. Commit ancestry and the existing exact fingerprints accounted for 65 baseline entries, one owner-reviewed baseline entry and 53 entries outside this branch. None were introduced by the four local commits. The separate `git --log-opts=HEAD` Gitleaks run with the tracked `.gitleaksignore` and `scripts/check_gitleaks_history.py` exited 0 with the repository's existing rotation warning. No ignore rule was added. The candidate result does not certify all local refs or the hosted check. No credential was rotated in this work.

### Final API regression

From `apps/api`, the CI-isolated command `uv run --no-sync pytest -n auto -q -m "not studytomy_postgres and not ollama" --tb=short` ran with four workers. Two earlier runs timed out in one and then both subprocess-based Sentry startup cases during concurrent checks. The three tests in `src/tests/test_sentry_startup.py` passed separately. The final full selection including the additional startup guard exited 0 with **11,083 passed, 22 skipped and 209 warnings**. No timeouts, markers or assertions were relaxed. PostgreSQL results are recorded separately above. No live model was exercised.

## Interactive practice on existing decks (17 December 2026)

Starting at Studytomy Portal `1dcdd4ab8f945465688c1595778fa4896237ad63`, the local branch selectively adapts [Match](https://github.com/learnhouse/learnhouse/blob/c6d3ed7099af7235036c45581ee5bb4eaf615a5a/apps/web/components/Objects/Editor/Extensions/Experiences/Match/matchModel.ts) and [Speed Round](https://github.com/learnhouse/learnhouse/blob/c6d3ed7099af7235036c45581ee5bb4eaf615a5a/apps/web/components/Objects/Editor/Extensions/Experiences/SpeedRound/speedRoundModel.ts). Learners can connect pairs, play memory or choose a timed round on an existing grid of two to eight nonempty cards with distinct questions and distinct answers. Timed practice uses one deadline for the deck, defaults to 30 seconds and has no points, penalties or grade writes. Closing the mode discards the session. The editor and saved document stay canonical. This does not import upstream serialised Experiences nodes.

Local verification passed 931 web tests, TypeScript, focused ESLint, the Next.js production build and route budgets. Package build, contract checks and tests passed with SDK 118, React 29 and Vue 10. A temporary Chromium harness used the built React reader, synthetic course metadata and a two-card fixture. Keyboard interactions and horizontal overflow checks passed at 320, 390, 768, 1024 and 1440 CSS pixels. The 15-second round expired at 390 pixels. Signed-in portal and database acceptance were not run for this slice.

Rollback by reverting the practice commit. There are no schema changes or learner records to convert. The remaining block types require separate content contracts and reader compatibility tests. Existing approval gates for learner contributions, moderation and translations still apply.
