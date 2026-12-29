# Studytomy RAG benchmark runbook

**Status as of 24 December 2026:** benchmark tooling is implemented for private, offline candidate preparation and synthetic retrieval checks. No 600-page corpus run, independent-label run, parser comparison, real PostgreSQL comparison, or learner-scope evaluation has been completed for this change. Production ranking, APIs, indexes, approvals, rights, schema, application runtime dependencies, CI workflow configuration and deployment remain unchanged; only the benchmark-only pypdf control pin was remediated.

## Scope and decision

The benchmark CLI lives in `apps/api/scripts/studytomy_rag_benchmark.py`. It consumes immutable source/package identities, writes owner-only artefacts outside Git, and uses disposable PostgreSQL temporary relations for candidate ranking. Its synthetic fixture proves the workflow and scoring code only; it is not curriculum evidence.

| Candidate | Decision | Basis and remaining gate |
|---|---|---|
| Existing sealed-package/native selective-OCR path | **ADOPT FOR OFFLINE PREPARATION** | Use as the baseline. The package schema, OCR provenance and original page mapping remain unchanged. |
| Text-only pypdf 7.3.1 | **BLOCKED** | It remains a control arm only; no same-page human-reference fidelity run has been completed. The 24 December security update changed the pinned parser identity, so prior parser caches and worker audits are not reusable. |
| MarkItDown 0.1.10 | **BLOCKED** | Local per-page adapter is prepared, but no parser run or human-reference fidelity score exists. |
| LiteParse 2.22.0 | **BLOCKED** | Local adapter is prepared; its beta page/block mapping has not passed the frozen source checks. |
| Docling 2.156.0 | **BLOCKED** | Package licence is MIT, but every exact local model and its license/artifact digest must be separately supplied and audited. |
| MinerU and PyMuPDF4LLM | **REJECT FOR THIS RUN** | Excluded by the task's licence gate. They are not installed or invoked. |
| Tika | **DEFERRED** | No current non-PDF use case. |
| DeepTutor v1.7.5 | **ADAPT AS ENGINEERING REFERENCE ONLY** | Resolved tag: `a3bbcc70b34bd19d603fd1c702cc40c5936105a7`. Only the content-addressed cache, durable progress journal, validation and recoverable indexing patterns informed this offline tool. No application or source code was imported. Its Apache-2.0 licence does not grant rights to curriculum content. |
| SQLite, PocketBase, FAISS, LlamaIndex, GraphRAG, LightRAG, PageIndex, external parsers | **REJECT** | They add unneeded persistence, services, runtime behaviour or disclosure risk and are outside the approved architecture. |

The parser dependency manifest is benchmark-only and does not modify `pyproject.toml`, `uv.lock`, or the syllabus-tool requirements. It directly pins pypdf 7.3.1, MarkItDown 0.1.10, LiteParse 2.22.0 and Docling 2.156.0. The worker closure remains a hash-locked Linux/Python 3.14.7 set of 140 distributions. The 24 December pin refresh, hashes, scanner result, regeneration command and worker-adoption gates are recorded below. A complete per-wheel license/SBOM review, Docling model inventory, and a fresh full worker install plus `uv pip check` remain required before any real parser worker can run.

## Safety and data contracts

- Set an owner-only work directory outside the checkout. It is created with mode `0700`; files are written atomically with mode `0600`. The tool refuses Git paths, unsafe paths, symlinks, networked parser workers, non-loopback PostgreSQL, and database names without the `_test` suffix.
- Real inventory requires exact source SHA-256 rights evidence including `local_processing`. Retrieval also rechecks the current package `retrieval` permission, staff capability, organisation, source version, package fingerprint and review state. Missing evidence blocks the stage. The rights file is an evidence pointer and hash, not a legal determination made by the tool.
- Existing source PDFs and sealed packages are read-only. The preparation report and sealed packages are validated; originals are never re-ingested, rewritten, approved or re-embedded. Parsing is capped at 600 sampled physical pages. The tool does not run a corpus-wide parser pass.
- The deterministic sample uses seed `20261207`, prioritises all selected `review_required` pages, then targets the requested native-text/OCR/table/formula/diagram/unusual-layout strata. Page classes are accepted only from the owner-supplied human page-review manifest. Shortages and unknown metadata are reported; no missing label is inferred from parser output.
- A page-review manifest binds source SHA-256 and physical page to human-supplied page classes and a human-reference digest. The tool verifies manifest schema and digest shape, but cannot authenticate the educator or verify the contents of an external human reference from the digest alone. Keep the actual reference and approval trail owner-only.
- Retrieval labels must use the existing schema-version-1 `Benchmark` contract. The tool additionally requires immutable source/version/page identity, educator-supplied relevance grades, unique case IDs, development/held-out source-group separation, at least 100 cases in each split, and an explicit frozen-label digest. Label-origin fields are assertions, not identity verification; an independent reviewer must supply and retain the provenance.
- Only English, Maths and Science are eligible for the real candidate scope. Staff search remains staff-only and may include pending-review source versions only when the existing staff permission permits it. It is not learner evidence. Learner retrieval is marked **BLOCKED** until a learner identity, exact released curriculum, consent and permissions can be revalidated through the existing learner path.
- The native course RAG flow is separate and unchanged. Its 1,000-row prefilter, null-activity behaviour, readable-chunk filter, embedding-space fence and opt-in exact fallback remain intact.
- Candidate vectors use only the existing local FastEmbed provenance and 768-dimensional storage space. Exact source/model identity must match; finite, nonzero, 768-dimensional vectors are required. New candidate vectors are held in memory and a temporary relation; there are no application-table writes or embedding-provider calls.
- Output artefacts contain hashes, metrics, page identities and bounded redacted errors. The parser output and candidate chunks remain private because they can contain textbook material. Do not copy run artefacts into Git, issue trackers or external telemetry.

## Synthetic command workflow

Run from `apps/api`. Set `STUDYTOMY_RAG_WORK_DIR` to a new owner-only directory outside the checkout. The following fixture has no PDF, credentials, private curriculum content, database or network dependency:

```bash
RUN_ID=synthetic-20261206-a

uv run --no-sync python -m scripts.studytomy_rag_benchmark inventory \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$RUN_ID" --synthetic
uv run --no-sync python -m scripts.studytomy_rag_benchmark parse \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$RUN_ID" --synthetic
uv run --no-sync python -m scripts.studytomy_rag_benchmark chunk \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$RUN_ID" \
  --parser synthetic_fixture --chunker baseline
uv run --no-sync python -m scripts.studytomy_rag_benchmark retrieve \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$RUN_ID" --synthetic \
  --parser synthetic_fixture --chunker baseline
uv run --no-sync python -m scripts.studytomy_rag_benchmark compare \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$RUN_ID" \
  --parser synthetic_fixture --chunker baseline --split development
uv run --no-sync python -m scripts.studytomy_rag_benchmark compare \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$RUN_ID" \
  --parser synthetic_fixture --chunker baseline --split heldout --unblind-heldout
uv run --no-sync python -m scripts.studytomy_rag_benchmark resume \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$RUN_ID"
```

The synthetic held-out command deliberately requires `--unblind-heldout`. Its decision remains `BLOCKED` and runtime activation remains disabled. Repeating a stage with the same run ID verifies its inputs and artefact checksums; changed source code, parser/model configuration, manifest or labels require a new run ID. Resume reports validated checkpoint hashes and the next action; it does not infer success for an interrupted stage.

## Real-corpus preparation

Do not run these commands until the operator verifies the local source root and sealed-package checkpoint, exact per-source processing rights, a disposable package audit, and a matching local database backup. Keep each output path private. The documented 77 PDFs, 7,902 pages, 501 OCR pages, 64 flagged pages and 12,892 vectors are historical checkpoint counts only; this task did not remeasure them.

```bash
uv run --no-sync python -m scripts.studytomy_rag_benchmark inventory \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$STUDYTOMY_RAG_RUN_ID" \
  --source-root "$SYLLABUS_PDF_ROOT" --packages "$SYLLABUS_WORK/packages" \
  --rights-manifest "$STUDYTOMY_RIGHTS_MANIFEST" \
  --page-review-manifest "$STUDYTOMY_PAGE_REVIEW_MANIFEST" --limit 600 --seed 20261207
```

The inventory does not open a PDF unless its exact digest has `local_processing` rights. It requires the existing preparation report and package files and verifies each authorised PDF against its package. If page-review classifications are absent, the sample reports the resulting shortages. Unknown grade, subject, medium, edition or cohort remains null and is excluded from narrow retrieval evaluation.

Provision a separate Python 3.14.7 worker only after the direct/transitive SBOM, exact wheel hashes, licence evidence, OCR configuration and local model hashes have been reviewed. Pass its interpreter and owner-only audit to `parse`; parser subprocesses use bubblewrap with network unshared, source and package mounts read-only, bounded CPU/memory and timeout/cancellation. Docling converts each full source document to preserve layout provenance, but the score includes only selected pages and records the full processed-page scope. The tool will not download a model.

```bash
uv run --no-sync python -m scripts.studytomy_rag_benchmark parse \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$STUDYTOMY_RAG_RUN_ID" \
  --source-root "$SYLLABUS_PDF_ROOT" --packages "$SYLLABUS_WORK/packages" \
  --rights-manifest "$STUDYTOMY_RIGHTS_MANIFEST" --org-scope "$SYLLABUS_ORG_UUID" \
  --worker-python "$STUDYTOMY_BENCHMARK_PYTHON" \
  --dependency-audit "$STUDYTOMY_BENCHMARK_AUDIT" \
  --parser native_selective_ocr_baseline --parser text_only \
  --parser markitdown --parser liteparse --parser docling
uv run --no-sync python -m scripts.studytomy_rag_benchmark chunk \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$STUDYTOMY_RAG_RUN_ID" \
  --parser native_selective_ocr_baseline \
  --chunker baseline --chunker heading_aware \
  --chunker semantic_section --chunker heading_overlap64
```

`chunk` uses the current syllabus chunker as the baseline and a 350-token maximum window. Candidate strategies are separately signed; semantic sections keep tables/formulas atomic and flag oversized blocks. All spans stay on their original physical page. Parser fidelity still requires independently authored page references; parser outputs are never used as their own ground truth.

Real retrieval requires independently supplied, frozen labels and a confirmed loopback PostgreSQL 19 / pgvector 0.8.7 clone. The database URL must resolve to a database ending `_test`; do not point it at the authoring or production database. The current baseline invokes the existing `search_private_packages()` staff service with staff capability checks and measures five warm-ups plus five timed requests. This is a service-level baseline, **not** an authenticated HTTP/browser run of `POST /api/v1/studytomy/orgs/{org_uuid}/syllabus-packages/search`. The existing `evaluate_package_retrieval()` endpoint evaluator remains the route-level acceptance path and must be run separately against the verified disposable API. Learner evaluation is not substituted with staff output.

```bash
uv run --no-sync python -m scripts.studytomy_rag_benchmark retrieve \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$STUDYTOMY_RAG_RUN_ID" \
  --parser native_selective_ocr_baseline --chunker baseline \
  --label-file "$STUDYTOMY_FROZEN_LABELS" --split development \
  --rights-manifest "$STUDYTOMY_RIGHTS_MANIFEST" \
  --org-uuid "$SYLLABUS_ORG_UUID" --actor-uuid "$STUDYTOMY_STAFF_UUID" \
  --database-env STUDYTOMY_TEST_DATABASE_URL
uv run --no-sync python -m scripts.studytomy_rag_benchmark compare \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$STUDYTOMY_RAG_RUN_ID" \
  --parser native_selective_ocr_baseline --chunker baseline \
  --label-file "$STUDYTOMY_FROZEN_LABELS" --split development
```

Complete the development comparison and independent owner review before running retrieval on held-out labels. Only then run `retrieve --split heldout` and `compare --split heldout --unblind-heldout`. The existing package search and learner topic endpoints have different access rules and result contracts; do not use staff-only pending-review results as learner acceptance.

## Retrieval arms and measurements

The temporary PostgreSQL relation contains only the selected, authorised sample and is rolled back after each run. The tool requires PostgreSQL 19, pgvector 0.8.7, transaction-local HNSW scan settings and the actual temporary HNSW plan before reporting C/D. The current extension `hnsw.ef_search` is recorded; D uses `strict_order` and `max_scan_tuples=20000` only inside the benchmark transaction.

| Arm | Method |
|---|---|
| A_service | Existing `search_private_packages()` staff service-level search, including its authorization/query-embedding overhead. This is not HTTP/browser latency. |
| A_matched | The same staff ranking semantics over the frozen candidate chunks with the same precomputed query vector used by B–G; ranking-only comparison baseline. |
| B | Exact authorised cosine ranking, choosing the best chunk per physical page before top-k. |
| C | Filtered HNSW with iterative scans off. |
| D | Filtered HNSW with transaction-local strict iterative scans. |
| E | PostgreSQL `simple` FTS plus exact, parameterised identifier matching using existing query-term helpers. |
| F | Exact dense top 32 and lexical top 32, one-based RRF with `k=60`, then deterministic page deduplication. |
| G | Blocked unless a pinned, local, licence-reviewed English cross-encoder and artefact are provided. If enabled in a future isolated run, at most 30 authorised fused candidates may be reranked. |

The report computes Recall/Precision@1/5/10, MRR@10, nDCG@10, MAP, Hit@5, underfill, exact source-version/page/figure citation accuracy, expected-empty abstention and leakage counts. It records each plan with `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`, temporary relation bytes, local embedding calls/cache hits and stage timing. On a five-observation timed sample, reported p95/p99 are the observed maximum (nearest-rank); do not interpret them as a stable tail estimate. No amount of synthetic scoring satisfies corpus acceptance.

Page-level figure provenance and chunk-level figure association are stored separately. A page's sealed `PageMap`/`Figure` IDs verify which original figures belong to the cited page; they do not prove a parser associated that figure with a retrieved chunk. Chunk associations are retained only when a parser block identifies the same original figure ID. Label-file `label_origin` and declared strata are data assertions, not independent review receipts; the comparison does not convert them into passing evidence.

The strict human-reference fidelity schema, scorer, `fidelity` command and synthetic contract check are implemented. Real page-reference fidelity scores (CER/WER, headings, reading order, tables, formulas and figure/caption association) remain **BLOCKED** until private, independently authored references are supplied. Exact route-level staff API evaluation inside this CLI; learner-scope evaluation; target 8-vCPU/32-GB performance; independently judged held-out retrieval; answer-grounding judgments; and the complete real comparison of every activation threshold also remain **BLOCKED**. Do not promote a parser, chunker, ranking arm, or learner feature on this tooling status alone.

## Checkpoint and recovery behavior

The run journal records stage, status, input digests, heartbeat, artefact hashes, counters and a bounded redacted error. Parser cache keys include organisation scope, PDF SHA-256, parser/version/signature, adapter configuration, worker dependency-audit digest, model-tree digest, adapter schema revision and page selection. Embedding changes do not invalidate parse outputs; they do require a new embedding/index stage identity. Every artefact is checksummed when read. Run locking prevents simultaneous writers, and each stage input binding rejects a changed configuration under an old run ID. Failed or cancelled work leaves prior sealed files and application indexes untouched.

Recovery is `resume` with the same owner-only work directory and run ID after resolving the recorded failure. If source bytes, rights, worker artefacts, parser configuration, model, code revision, selected pages or labels changed, create a new run ID; do not edit the previous journal or replace a completed candidate. The existing syllabus package archives and live database are not rollback targets because this tool does not modify either.

## Verification recorded for this change

Only synthetic and focused software checks are reported as completed. Exact final commands/results are appended in the implementation status entry. No source PDF was opened, no real parser was run, no embeddings were requested, no local database was queried, and no real label or permission was created. The historical corpus/vector values above have not been refreshed.

## Remediation follow-up — 6 December 2026

This addendum records remediation against base `6f2ab6de31a0f8374ebaac74245b06e052b60c97`. The checkout remains on that revision with local, uncommitted benchmark-only changes. No application runtime, API, schema, index, source package, CI workflow, or production setting was changed.

### Finding dispositions

| Finding | Status | Observed evidence and remaining gate |
|---|---|---|
| DT-01 | **PARTIAL** | Staff lookup now queries mapped `User.user_uuid` and `Organization.org_uuid`, constructs the established `PublicUser` contract, and repeats capability/rights checks at admission, after embedding, and before publication. A PostgreSQL fixture covers mapped identity and revocation logic, but the complete retrieval path has not executed against PostgreSQL 19. |
| DT-02 | **BLOCKED** | F-arm SQL binds the dense candidate limit in rank and plan queries; local setting restoration uses savepoint rollback and SQLSTATE-safe failure reporting. The disposable PostgreSQL selection did not run locally. The prior pinned CI job failed at the HNSW capability probe before ranking or rollback assertions. |
| DT-03 | **PARTIAL** | Result rows require returned version/page/chunk/text identity and a frozen snapshot; unverified identity is counted separately from observed unauthorised rows. Synthetic policy and ranker tests pass. Actual PostgreSQL negative-control and isolation evidence remains uncollected. |
| DT-04 | **PARTIAL** | `A_service` and `A_matched` are separate; variant identity binds parser, chunker, split, labels, source/chunk snapshot, embedding signature, actor/org and implementation. No real same-corpus timing or fidelity comparison has run. |
| DT-05 | **BLOCKED** | Adoption gates reject missing, synthetic, incomplete or target-mismatched evidence. Rights, independent human references and labels, learner acceptance, answer review, and target-hardware measurements are unavailable. No candidate is selected or activated. |
| DT-06 | **PARTIAL** | A CPython 3.14.7 Linux worker closure is hash-locked and installs/checks successfully in an isolated environment. The package/license inventory is incomplete for 19 of 140 distributions, and OSV coverage remains unresolved. No security scan is reported clean. |
| RAG-04 | **PARTIAL** | Baseline and DeepTutor reference identities are fixed. Local corpus rights, source checkpoint, and disposable PostgreSQL snapshot are not verified. |
| RAG-05 | **BLOCKED** | Synthetic manifest checks pass; no authorised 600-page sample, human references, or 200 independently labelled split cases are available. |
| RAG-06 | **PARTIAL** | Parser adapters and isolated worker dependency closure are prepared. Real parser execution is blocked by source rights, licence evidence, model artefacts, and sandbox prerequisites. |
| RAG-07 | **PARTIAL** | Synthetic cache/recovery works. There is no real candidate artefact or publication receipt; approved application indexes remain untouched. |
| RAG-08 | **BLOCKED** | No human-reference fidelity metrics have been measured. |
| RAG-09 | **BLOCKED** | PostgreSQL 19/pgvector 0.8.7 ranking and plan checks were not run locally; learner-scope evaluation is also unavailable. |
| RAG-10 | **BLOCKED** | No real held-out, performance, citation, or answer-grounding gate passed. Runtime activation remains disabled. |

### PostgreSQL and security-scan evidence

The historical pinned PostgreSQL job at [run 47799516255, job 146561664785](https://github.com/nirzaf/studytomyportal/actions/runs/47799516255/job/146561664785) used PostgreSQL 19 and pgvector 0.8.7 with the expected Alembic head. It reported 117 passing tests and one failure in `test_benchmark_candidate_scope_hnsw_and_rollback`, at the transaction-local HNSW capability probe, before ranking and rollback assertions. That revision's exception handling suppressed the underlying SQL cause. This is a historical failure report, not evidence that the remediation now passes.

The local PostgreSQL acceptance selection exited with **29 skipped** because `STUDYTOMY_TEST_DATABASE_URL` was unset and the Docker socket was unavailable. No application database fallback or alternate database was used. Therefore the fixed SQL, transaction-local settings, HNSW plans, rollback, and real actor/revocation path remain unverified. The smallest unblock is a disposable loopback PostgreSQL 19 database with pgvector 0.8.7, migrated to the verified head, followed by the documented PostgreSQL test command. Capture only sanitised operation and SQLSTATE on any failure.

The final local PostgreSQL selection (run from `apps/api`) was:

```bash
env -u STUDYTOMY_TEST_DATABASE_URL uv run --no-sync pytest -q -m studytomy_postgres \
  src/tests/studytomy/test_rag_benchmark_postgres.py \
  src/tests/studytomy/test_syllabus_library_postgres.py \
  src/tests/studytomy/test_grounded_retrieval_postgres.py \
  src/tests/studytomy/test_native_hnsw_benchmark_postgres.py
```

The historical OSV job at [run 47799516319, job 146561665839](https://github.com/nirzaf/studytomyportal/actions/runs/47799516319/job/146561665839) failed resolving `torchvision==0.4.1.post2` from the direct benchmark requirements and resolved **zero ecosystems/packages**. This is a scanner-resolution failure, not a vulnerability finding and not a clean scan. Docker access was unavailable locally, so the exact pinned scanner container command could not be rerun. No CI scanner exclusion or ignore rule was added.

Historical verification, before the pypdf 7.3.1 refresh. `requirements-rag-benchmark.lock.txt` resolves the Linux x86_64 CPython 3.14.7 closure using uv 0.12.13: 140 distributions, lock SHA-256 `0e944cbe0f1ac61fffc0365ac0c46b320ba602340a4592b4c52419fcb78f28e6`; direct manifest SHA-256 `307da621a3a8027ad58d44d6d0c253863ae3dc6c6e322986b0b4cca35cbf0652`. A fresh isolated hash-required install and `uv pip check` passed. Nineteen distributions still need complete authoritative license-file/metadata evidence: `Jinja2`, `pdfplumber`, `tree-sitter`, `langcodes`, `tokenizers`, `pypdfium2`, `omegaconf`, `latex2mathml`, `markdown-it-py`, `kernels`, `flatbuffers`, `cuda-toolkit`, `markdownify`, `docling`, `safetensors`, `magika`, `markitdown`, `mdurl`, and `liteparse`. No parser model artefact was installed. Thus the closure is reproducible but its license/SBOM and OSV acceptance is **BLOCKED**.

### 24 December 2026 worker pin refresh

The isolated control now uses the API's pypdf 7.3.1 version. The parser, cache identity and worker audit share `PARSER_PINS`. Regenerating the Linux x86_64 lock with uv 0.12.13 and CPython 3.14.7 changed only pypdf and its two artefact hashes. The LF-normalised lock SHA-256 is `72129b74d684f241cae03730f78742858be79504e20c4d60763448585a123dde` and the direct manifest SHA-256 is `7b893f402a0075bd73d83a0af000f3cd01fd5c1ded4b8f52f5ff6acf473c054e`. pypdf 7.3.1 is newer than the 7.2.0 fixed version for GHSA-vxwm-8m4v-3m2w. The pinned OSV scanner command passed locally with `No issues found` after the refresh, using the repository's configured Pillow exception. Regenerate from the existing lock in `apps/api` to preserve unrelated pins.

```sh
uv pip compile --python 3.14.7 --python-platform x86_64-unknown-linux-gnu \
  --no-annotate --no-header --generate-hashes \
  --output-file scripts/requirements-rag-benchmark.lock.txt scripts/requirements-rag-benchmark.txt
```

Keep the two provenance comment lines when regenerating. Refresh the owner-provided audit for the new hashes. Previous benchmark results, artefacts, reviews, parser caches and worker audits cannot establish acceptance of this worker or be reused for it. The parser requires Linux process isolation and POSIX file locks. No benchmark run or model download is implied by dependency checks.

Recreate the isolated worker install with an explicit CPython 3.14.7 interpreter; do not install this closure into the API environment:

```bash
uv pip install --python "$STUDYTOMY_BENCHMARK_PYTHON" --require-hashes \
  -r scripts/requirements-rag-benchmark.lock.txt
uv pip check --python "$STUDYTOMY_BENCHMARK_PYTHON"
```

### Commands and measured results

From `apps/api`, the final focused unit/synthetic selection completed **167 passed, 3 skipped**:

```bash
uv run --no-sync pytest -q \
  src/tests/studytomy/test_rag_benchmark.py \
  src/tests/studytomy/test_syllabus_packages.py \
  src/tests/studytomy/test_syllabus_evaluation.py \
  src/tests/studytomy/test_syllabus_library_unit.py \
  src/tests/services/test_rag_query_service.py \
  src/tests/security/test_rag_access_scope.py
```

Ruff passed on every changed Python file; compileall and `git diff --check` passed. The parent CLI and all subcommand help pages (`inventory`, `parse`, `chunk`, `retrieve`, `compare`, `resume`, `freeze-labels`, and `fidelity`) exited successfully; the existing syllabus-package CLI help also passed. The synthetic inventory produced the same digest on repeat (`c9b9e67300ce7cafb9a6b55dde49f3c860b350d9640b2fa095995909cb78a6eb`); the synthetic fidelity fixture recorded reference digest `7a67e176147c958a5b31026bd1ee08c5a8a58281c08eb0e9ee7f19c3c08b141f`. The fixture completed inventory, parsing/cache reuse, chunking, retrieval, blocked development/held-out comparison, and resume. These synthetic results establish tooling behaviour only.

The PostgreSQL selection requested for the benchmark and related retrieval suites collected **29 skips** locally; it did not execute database tests. No 600-page parsing, private corpus audit, real retrieval, independent answer scoring, real-provider request, or performance measurement was performed. Host resources and synthetic observations are not represented as target-hardware acceptance.

### Candidate decision and rollback

| Candidate | Decision for this evidence set |
|---|---|
| Existing sealed-package/native selective-OCR baseline | **ADOPT FOR OFFLINE PREPARATION** as the comparison baseline only. |
| Text-only, MarkItDown, LiteParse, Docling parser outputs | **BLOCKED** pending rights, complete license/model audit, human references, and measured fidelity gates. |
| Exact cosine, filtered HNSW, iterative HNSW, FTS, RRF | **BLOCKED** pending actual PostgreSQL execution, independent held-out labels, verified provenance/isolation, and performance gates. |
| Cross-encoder reranker G | **BLOCKED**; no approved model artefact or licence evidence. |
| Runtime ranking, shadow evaluation, learner activation | **BLOCKED / DISABLED**; requires separate approval after all evidence gates pass. |

### Minimum inputs to resume blocked acceptance

1. An owner-only rights manifest with explicit `local_processing` and `retrieval` permission for each exact source digest, plus the authorised original/package checkpoint and a verified disposable catalogue snapshot. The tool must run `verify-corpus`/`audit-catalog` read-only before any source parse.
2. A disposable loopback PostgreSQL 19 + pgvector 0.8.7 database at the expected Alembic head, with permission to run the pinned CI container or an equivalent supported local stack. Do not use the authoring database.
3. Complete licence evidence for the 19 distributions listed above, a successful pinned OSV scan with demonstrated coverage of the full 140-package lock (or a verified lockfile-based invocation supported by the pinned scanner), audited local parser/model artefacts, and confirmed bubblewrap CPU/memory/network isolation.
4. Exact-page human references and at least 200 independent educator-labelled cases with source-group-disjoint development/held-out splits; a separately retained record proving critical strata were selected before unblinding; and independent answer/citation review. Label-file fields alone do not satisfy these receipts.
5. Verified 8-vCPU/32-GiB target hardware and the authenticated learner `sources_only` journey with applicable release and consent. Any later shadow or learner activation still needs separate approval.

Rollback is local and reversible: discard/revert only the benchmark scripts, tests, benchmark-only lock and these documentation updates. No database, production pointer, index, source package, or runtime setting needs restoration. Do not drop any database or delete prior artefacts as part of rollback.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
