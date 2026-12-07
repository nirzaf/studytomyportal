# Studytomy RAG benchmark runbook

**Status as of 6 December 2026:** benchmark tooling is implemented for private, offline candidate preparation and synthetic retrieval checks. No 600-page corpus run, independent-label run, parser comparison, real PostgreSQL comparison, or learner-scope evaluation has been completed for this change. Production ranking, APIs, indexes, approvals, rights, schema, dependencies, CI and deployment remain unchanged.

## Scope and decision

The benchmark CLI lives in `apps/api/scripts/studytomy_rag_benchmark.py`. It consumes immutable source/package identities, writes owner-only artifacts outside Git, and uses disposable PostgreSQL temporary relations for candidate ranking. Its synthetic fixture proves the workflow and scoring code only; it is not curriculum evidence.

| Candidate | Decision | Basis and remaining gate |
|---|---|---|
| Existing sealed-package/native selective-OCR path | **ADOPT FOR OFFLINE PREPARATION** | Use as the baseline. The package schema, OCR provenance and original page mapping remain unchanged. |
| Text-only pypdf 6.21.4 | **ADAPT FOR FUTURE GATED RUNTIME** | Control parser only; compare on the same frozen pages and require educator page references. |
| MarkItDown 0.1.10 | **ADAPT FOR FUTURE GATED RUNTIME** | Local per-page PDF adapter; its exposed structure is limited. No parser run has been made. |
| LiteParse 2.22.0 | **ADAPT FOR FUTURE GATED RUNTIME** | Local adapter with OCR disabled and selected-page configuration. Its page/block mapping must pass the frozen source checks; the reviewed release is beta. |
| Docling 2.156.0 | **BLOCKED** | Package license is MIT, but every exact local model and its license/artifact digest must be separately supplied and audited. |
| MinerU and PyMuPDF4LLM | **REJECT FOR THIS RUN** | Excluded by the task's license gate. They are not installed or invoked. |
| Tika | **DEFERRED** | No current non-PDF use case. |
| DeepTutor v1.7.5 | **ADAPT AS ENGINEERING REFERENCE ONLY** | Resolved tag: `a3bbcc70b34bd19d603fd1c702cc40c5936105a7`. Only the content-addressed cache, durable progress journal, validation and recoverable indexing patterns informed this offline tool. No application or source code was imported. Its Apache-2.0 license does not grant rights to curriculum content. |
| SQLite, PocketBase, FAISS, LlamaIndex, GraphRAG, LightRAG, PageIndex, external parsers | **REJECT** | They add unneeded persistence, services, runtime behavior or disclosure risk and are outside the approved architecture. |

The parser dependency file is benchmark-only and does not modify `pyproject.toml` or `uv.lock`. It directly pins pypdf 6.21.4, MarkItDown 0.1.10, LiteParse 2.22.0 and Docling 2.156.0. The source records direct artifact hashes and package-license references in `apps/api/scripts/requirements-rag-benchmark.txt`. A complete transitive SBOM, per-wheel license evidence and any Docling model inventory must be supplied in the private worker audit before the real parser stage will run. No parser package or model was installed for this change. The tool refuses to run an unaudited worker.

## Safety and data contracts

- Set an owner-only work directory outside the checkout. It is created with mode `0700`; files are written atomically with mode `0600`. The tool refuses Git paths, unsafe paths, symlinks, networked parser workers, non-loopback PostgreSQL, and database names without the `_test` suffix.
- Real inventory requires exact source SHA-256 rights evidence including `local_processing`. Retrieval also rechecks the current package `retrieval` permission, staff capability, organization, source version, package fingerprint and review state. Missing evidence blocks the stage. The rights file is an evidence pointer and hash, not a legal determination made by the tool.
- Existing source PDFs and sealed packages are read-only. The preparation report and sealed packages are validated; originals are never re-ingested, rewritten, approved or re-embedded. Parsing is capped at 600 sampled physical pages. The tool does not run a corpus-wide parser pass.
- The deterministic sample uses seed `20261207`, prioritizes all selected `review_required` pages, then targets the requested native-text/OCR/table/formula/diagram/unusual-layout strata. Page classes are accepted only from the owner-supplied human page-review manifest. Shortages and unknown metadata are reported; no missing label is inferred from parser output.
- A page-review manifest binds source SHA-256 and physical page to human-supplied page classes and a human-reference digest. The tool verifies manifest schema and digest shape, but cannot authenticate the educator or verify the contents of an external human reference from the digest alone. Keep the actual reference and approval trail owner-only.
- Retrieval labels must use the existing schema-version-1 `Benchmark` contract. The tool additionally requires immutable source/version/page identity, educator-supplied relevance grades, unique case IDs, development/held-out source-group separation, at least 100 cases in each split, and an explicit frozen-label digest. Label-origin fields are assertions, not identity verification; an independent reviewer must supply and retain the provenance.
- Only English, Maths and Science are eligible for the real candidate scope. Staff search remains staff-only and may include pending-review source versions only when the existing staff permission permits it. It is not learner evidence. Learner retrieval is marked **BLOCKED** until a learner identity, exact released curriculum, consent and permissions can be revalidated through the existing learner path.
- The native course RAG flow is separate and unchanged. Its 1,000-row prefilter, null-activity behavior, readable-chunk filter, embedding-space fence and opt-in exact fallback remain intact.
- Candidate vectors use only the existing local FastEmbed provenance and 768-dimensional storage space. Exact source/model identity must match; finite, nonzero, 768-dimensional vectors are required. New candidate vectors are held in memory and a temporary relation; there are no application-table writes or embedding-provider calls.
- Output artifacts contain hashes, metrics, page identities and bounded redacted errors. The parser output and candidate chunks remain private because they can contain textbook material. Do not copy run artifacts into Git, issue trackers or external telemetry.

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

The synthetic held-out command deliberately requires `--unblind-heldout`. Its decision remains `BLOCKED` and runtime activation remains disabled. Repeating a stage with the same run ID verifies its inputs and artifact checksums; changed source code, parser/model configuration, manifest or labels require a new run ID. Resume reports validated checkpoint hashes and the next action; it does not infer success for an interrupted stage.

## Real-corpus preparation

Do not run these commands until the operator verifies the local source root and sealed-package checkpoint, exact per-source processing rights, a disposable package audit, and a matching local database backup. Keep each output path private. The documented 77 PDFs, 7,902 pages, 501 OCR pages, 64 flagged pages and 12,892 vectors are historical checkpoint counts only; this task did not remeasure them.

```bash
uv run --no-sync python -m scripts.studytomy_rag_benchmark inventory \
  --work-dir "$STUDYTOMY_RAG_WORK_DIR" --run-id "$STUDYTOMY_RAG_RUN_ID" \
  --source-root "$SYLLABUS_PDF_ROOT" --packages "$SYLLABUS_WORK/packages" \
  --rights-manifest "$STUDYTOMY_RIGHTS_MANIFEST" \
  --page-review-manifest "$STUDYTOMY_PAGE_REVIEW_MANIFEST" --limit 600 --seed 20261207
```

The inventory does not open a PDF unless its exact digest has `local_processing` rights. It requires the existing preparation report and package files and verifies each authorized PDF against its package. If page-review classifications are absent, the sample reports the resulting shortages. Unknown grade, subject, medium, edition or cohort remains null and is excluded from narrow retrieval evaluation.

Provision a separate Python 3.14.7 worker only after the direct/transitive SBOM, exact wheel hashes, license evidence, OCR configuration and local model hashes have been reviewed. Pass its interpreter and owner-only audit to `parse`; parser subprocesses use bubblewrap with network unshared, source and package mounts read-only, bounded CPU/memory and timeout/cancellation. Docling converts each full source document to preserve layout provenance, but the score includes only selected pages and records the full processed-page scope. The tool will not download a model.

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

The temporary PostgreSQL relation contains only the selected, authorized sample and is rolled back after each run. The tool requires PostgreSQL 19, pgvector 0.8.7, transaction-local HNSW scan settings and the actual temporary HNSW plan before reporting C/D. The current extension `hnsw.ef_search` is recorded; D uses `strict_order` and `max_scan_tuples=20000` only inside the benchmark transaction.

| Arm | Method |
|---|---|
| A | Existing current staff service-level package search, with its current dense/lexical RRF behavior. |
| B | Exact authorized cosine ranking, choosing the best chunk per physical page before top-k. |
| C | Filtered HNSW with iterative scans off. |
| D | Filtered HNSW with transaction-local strict iterative scans. |
| E | PostgreSQL `simple` FTS plus exact, parameterized identifier matching using existing query-term helpers. |
| F | Exact dense top 32 and lexical top 32, one-based RRF with `k=60`, then deterministic page deduplication. |
| G | Blocked unless a pinned, local, license-reviewed English cross-encoder and artifact are provided. If enabled in a future isolated run, at most 30 authorized fused candidates may be reranked. |

The report computes Recall/Precision@1/5/10, MRR@10, nDCG@10, MAP, Hit@5, underfill, exact source-version/page/figure citation accuracy, expected-empty abstention and leakage counts. It records each plan with `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`, temporary relation bytes, local embedding calls/cache hits and stage timing. On a five-observation timed sample, reported p95/p99 are the observed maximum (nearest-rank); do not interpret them as a stable tail estimate. No amount of synthetic scoring satisfies corpus acceptance.

The implementation currently leaves these acceptance items **BLOCKED**: page-reference fidelity scores (CER/WER, headings, reading order, tables, formulas and figure/caption association); exact route-level staff API evaluation inside this CLI; learner-scope evaluation; target 8-vCPU/32-GB performance; independently judged held-out retrieval; answer-grounding judgments; and the complete automated comparison of every activation threshold. Do not promote a parser, chunker, ranking arm, or learner feature on this tooling status alone.

## Checkpoint and recovery behavior

The run journal records stage, status, input digests, heartbeat, artifact hashes, counters and a bounded redacted error. Parser cache keys include organization scope, PDF SHA-256, parser/version/signature, adapter configuration, worker dependency-audit digest, model-tree digest, adapter schema revision and page selection. Embedding changes do not invalidate parse outputs; they do require a new embedding/index stage identity. Every artifact is checksummed when read. Run locking prevents simultaneous writers, and each stage input binding rejects a changed configuration under an old run ID. Failed or cancelled work leaves prior sealed files and application indexes untouched.

Recovery is `resume` with the same owner-only work directory and run ID after resolving the recorded failure. If source bytes, rights, worker artifacts, parser configuration, model, code revision, selected pages or labels changed, create a new run ID; do not edit the previous journal or replace a completed candidate. The existing syllabus package archives and live database are not rollback targets because this tool does not modify either.

## Verification recorded for this change

Only synthetic and focused software checks are reported as completed. Exact final commands/results are appended in the implementation status entry. No source PDF was opened, no real parser was run, no embeddings were requested, no local database was queried, and no real label or permission was created. The historical corpus/vector values above have not been refreshed.
