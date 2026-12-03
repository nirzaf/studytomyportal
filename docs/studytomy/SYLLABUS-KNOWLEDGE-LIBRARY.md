# Syllabus Knowledge Library and Explore Topics

## Scope and current status

This feature adds an organization-scoped PDF reference library and a student-facing, source-first topic search. It reuses the existing FastAPI, PostgreSQL/pgvector, curriculum, policy, consent, private file-storage, embedding, and AI-provider paths. It does not create a course or change the existing course/lesson RAG routes.

Alembic revision `d9f74c2a81e6` introduced the source library. Revision `a62df18c93e4` adds immutable package provenance and applies larger PDF limits only to package imports. The existing PostgreSQL vector and full-text indexes serve both source types. See the [local verification record](LOCAL-VERIFICATION.md).

No official syllabus PDF or copyright permission is bundled with this implementation. A source is searchable by learners only after it has a nonempty permission evidence reference, a different educator has approved the indexed version, and the source passes the active D-16 content-rights review gate. Educators must confirm source rights before approval. The feature does not make rights determinations or claim that a source is official based on its title or publisher text.

## Lifecycle and storage

Each organization owns logical sources and immutable numbered PDF versions. Versions record jurisdiction, grade, subject, language, edition, effective cohort, publisher, source type/revision, original filename, SHA-256, size, page count, rights evidence, ingestion state and independent review evidence. Rights fields supplied by the uploader remain claims: an independent approving educator must record the license/permission reference, which changes the version to `verified_permitted`. Identical PDF bytes are deduplicated within the organization. The PDF bytes are stored through the existing private file-storage utility; database rows contain only the private storage reference and extracted page text.

Uploads are limited to 4 MiB and 200 pages and are extracted/indexed synchronously using the existing PDF and embedding utilities. Page numbers are the original one-based PDF page numbers. Image-only PDFs, PDFs with any page lacking extractable text, and unreadable PDFs are retained in a failed state with actionable OCR or upload guidance and cannot be approved; this avoids silently indexing incomplete material. Oversized uploads are rejected before PDF parsing. Embedding/provider errors are explicit failed states; a reviewer with source-update permission can retry up to five total attempts (one initial attempt plus four retries). There is no OCR service or background worker added here.

Chunks are indexed in PostgreSQL with the existing 768-dimension embedding space and PostgreSQL full-text search. Retrieval uses full-text and exact-term search first; semantic search is optional and runs only when student AI safeguards permit it. Only ready, permitted, approved versions in the requesting organization can enter student results or AI context. Approval of a new version supersedes the source's prior approved version under an organization lock. Revocation changes its retrieval eligibility immediately and revokes its mappings. PDF bytes and audit evidence remain stored after revocation; physical retention/deletion follows the existing D-13 policy and is not implemented by this feature.

## Review and syllabus coverage

Educators need the applicable `adaptive_curriculum_author` or `content_release_review` capability and the matching service-owner scope on the `syllabus_library` function. An author can stage sources, propose mappings and refresh the index of their own pending package. An independent reviewer can approve, reject or revoke versions and mappings. Source approval requires active D-16 rights evidence. Mapping creation records an exact extracted-page quote and requires a published curriculum revision and concept. Only an official `syllabus` source may propose an `official` mapping. A different educator and active D-02 policy are required to approve mappings.

Open **Mapping candidates** on a package version to inspect its retained concepts, objectives, page ranges and quotes. For an approved, indexed source, **Use candidate as evidence** fills the mapping form when the quote can be recovered verbatim from one eligible physical page. The author selects the published curriculum and concept and submits the mapping for independent review. The creation event records the candidate ID and package fingerprint when the submitted source, page and quote match the candidate. A package's `checked` status describes the retained candidate record. Curriculum coverage uses the educator-approved mapping.

Coverage is derived for each cited PDF page only from approved source versions, approved mappings whose page range includes that page, and published curriculum revisions. An unrelated mapping elsewhere in the same PDF cannot mark the cited page as in-syllabus:

- **Confirmed in selected syllabus**: an approved official-syllabus mapping to the selected curriculum revision.
- **Mapped to another approved syllabus**: an official-syllabus mapping to a published revision other than the selected revision (or when no current revision was selected).
- **Supplementary evidence**: an approved supporting-source mapping; it does not establish official syllabus inclusion.
- **Unverified**: no applicable approved mapping exists, or the current D-02 policy is not active.

A source mention or a search miss never establishes official inclusion or exclusion.

Lesson references reuse the existing `StudyConceptActivity` curriculum links: the student activity page shows approved syllabus-source passages only when the current activity version/digest is linked to a concept in a published curriculum revision. The read endpoint also runs the normal course/activity reader gate, including publication, chapter lock, paid access, and drip checks. No direct association is inferred from course text or source similarity.

In the lesson editor, open **Syllabus evidence** to check the excerpts for the saved lesson version. If another session has saved a newer version, reload the editor. Reviewed packages can show the original image for the exact physical page containing the quotation when the current permissions allow retrieval. The whole PDF remains subject to its separate publication permission.

For a managed course, **Content review** shows the eligible syllabus citations for the exact candidate. The candidate digest includes each citation's source version, original PDF SHA-256, package fingerprint when available, page range, quote and linked lessons. If a citation is approved, revoked or loses retrieval permission, the next candidate reflects the change and any earlier approval covers only its original digest. Recorded releases preserve their reviewed snapshot.

In **My learning**, managed text, PDF and hosted video lessons can show **Syllabus evidence** from their recorded release. Each citation must still match the retained source and mapping and pass current retrieval rules. Citation and page-image requests require current learner authority, consent and access to that exact release and lesson. For PDF and hosted video, the request also checks the current progression and accessibility policies for the retained media. Opening a citation requires an active grant. An approved mapping added after release takes effect for learners after a new release includes it. A withdrawal hides the citation on the next evidence read and blocks new image requests for it.

For a managed text lesson's **Explore this topic further** action, D-10 can name eligible versions in `materials.adaptive_guidance.syllabus_source_version_uuids` when release-bound topic depth is approved. The source must also retain its exact package fingerprint and current D-16 `retrieval` and `external_model` permissions. The tutor sends at most three reviewed excerpts from the selected concept and release after checking the learner's current guidance consent and provider policy. A returned quote must match its indicated excerpt. The portal supplies the source title and physical page range. Removing any excerpt used in the provider request withholds its retained response on recovery.

The syllabus library shows the source version ID and package fingerprint for each package. In **Staff workspaces → Policy decisions**, **Review decision values** shows the exact policy body before a named owner approves it. Policy review uses the owner's current organization assignment. The course editor's governance panel also links to this workspace. An administrator can start a replacement draft from an approved version, retaining its existing values for review and editing. For a future-dated replacement, the current version remains effective through its existing end date or the replacement start, whichever is earlier.

## API surface

All endpoints require an authenticated session and organization membership. Educator operations additionally enforce the scoped author or reviewer capability at the service boundary. Responses use private/no-store headers.

| Method and path (under `/api/v1/studytomy`) | Purpose |
|---|---|
| `GET /orgs/{org_uuid}/syllabus-sources?limit=...` | List versions for source managers. |
| `POST /orgs/{org_uuid}/syllabus-sources` | Multipart PDF upload with a JSON `metadata` form field. |
| `POST /orgs/{org_uuid}/syllabus-packages/preflight` | Validate one multipart `file` ZIP and report its original PDF checksum, fingerprint, coverage, unresolved issues, existing revision and estimated index chunks. |
| `POST /orgs/{org_uuid}/syllabus-packages` | Stage a ZIP and its local embeddings through the source library. Supply the preflight fingerprint as `expected_fingerprint` to bind staging to that checked ZIP. |
| `POST /orgs/{org_uuid}/syllabus-packages/search` | Preview pending and approved packages for the authorized staff account. |
| `GET /orgs/{org_uuid}/syllabus-sources/{version_uuid}/review-pages` | Read a page of retained review evidence. Set `needs_review=true` to see pages with unresolved issues or a review-required disposition. |
| `GET /orgs/{org_uuid}/syllabus-sources/{version_uuid}/mapping-candidates` | Read checksum-verified package candidates and any usable single-page evidence, with `offset` and `limit` pagination. |
| `GET /orgs/{org_uuid}/syllabus-sources/{version_uuid}/pages` | Inspect extracted pages for source managers. Use `?page=201` to return only that physical page and its original image reference where retained. |
| `GET /orgs/{org_uuid}/syllabus-sources/{version_uuid}/figures/{figure_id}` | Read a verified original page or figure. Learner access also requires the applicable `curriculum_uuid` and active retrieval permission. |
| `POST /orgs/{org_uuid}/syllabus-sources/{version_uuid}/review` | Independently approve or reject a version with evidence. |
| `POST /orgs/{org_uuid}/syllabus-sources/{version_uuid}/retry-index` | Retry failed embedding indexing, up to five total attempts. |
| `POST /orgs/{org_uuid}/syllabus-sources/{version_uuid}/revoke` | Revoke a source version with evidence. |
| `GET /orgs/{org_uuid}/syllabus-mappings` | List curriculum mappings for source managers. |
| `POST /orgs/{org_uuid}/syllabus-mappings` | Propose a page-evidence mapping. |
| `POST /orgs/{org_uuid}/syllabus-mappings/{mapping_uuid}/review` | Independently review a mapping. |
| `GET /orgs/{org_uuid}/explore/curricula` | List published curriculum choices. |
| `GET /orgs/{org_uuid}/syllabus-curricula/{curriculum_uuid}/concepts` | List published concepts for mapping. |
| `POST /orgs/{org_uuid}/explore/topics` | Search approved PDFs and optionally request a consent-gated grounded answer. |
| `GET /orgs/{org_uuid}/syllabus-sources/{version_uuid}/pdf` | Read an approved PDF for organization members; page selection is a client-side PDF fragment. |
| `GET /orgs/{org_uuid}/course-activities/{activity_uuid}/syllabus-sources` | Read current mapped passages and permitted original-page image references, subject to activity access. Send `activity_version` to require that exact saved lesson version. |

The Explore request accepts a bounded `query`, optional jurisdiction/grade/subject/language/edition, optional selected published curriculum UUID, and up to ten source version UUIDs for follow-up searches. A response carries each citation's source/version IDs, title, publisher, edition, original page, passage, PDF URL and coverage classification. Generated explanations are limited to four concise claim blocks.

## Learner privacy and AI behavior

The Explore page is available to organization members without course enrollment. Source search is PostgreSQL-only. AI and semantic query embedding are attempted only after the learner has a same-organization active learner profile, all required current D-01/D-02/D-10/D-12/D-13/D-16 policies, organization AI enabled, and current purpose-bound `syllabus_exploration` consent under D-12. If the approved D-12 policy does not authorize that exact scope, the learner sees approved excerpts without an AI explanation. No profile or consent is inferred. Provider context contains the question and only retrieved approved excerpts; PDF text is treated as untrusted. Structured answer claims must cite a known excerpt and include a quote present verbatim in both the stored PDF page and chunk. If any generated citation cannot be verified, the entire generated explanation is withheld and the learner receives approved passages instead. No source match produces an explicit insufficient-evidence response without calling the model.

General-knowledge answers are not implemented in this surface. Explore does not write grades, mastery, assessments, or curriculum approvals. AI failures leave approved excerpts visible; quota/rate-control failures may still be returned by the existing AI control path.

## Frontend routes

- Students: `/orgs/{orgslug}/explore` (also shown as **Explore Topics** in the organization menu when courses are enabled).
- Educators: `/orgs/{orgslug}/dash/studytomy/syllabus-library` (linked from the dashboard Courses menu).

In the educator library, search source versions by a title, subject, grade or filename fragment. Search applies across the organization’s catalog before pagination. Select **Packages pending review** or **Packages with flagged pages** to narrow the search to the latest versions in that queue.

The learner can select a syllabus for comparison while searching all approved resources, the selected syllabus, or the selected subject. Follow-ups can stay within the selected source set. Citations open authenticated PDF pages, and coverage labels reflect reviewed evidence. Published lessons show linked approved source passages when the existing curriculum lesson map is current. The educator page supports upload/version creation, extracted-page inspection, indexing retry, independent source review/revocation, and page-quote curriculum mapping/review.

In **Explore Topics**, select a syllabus and **Resources for this syllabus** to find its approved passages. Choose **Explain using this source** on a result to request an explanation of the submitted question using that exact source version. Initial discovery uses sources-only search. The explanation request checks the active D-10 scope, source rights, learner consent and allowance. Select the source-images option to include eligible figures.

Where source rights allow opening the full PDF, **Open PDF** starts the in-page reader at the physical page cited in Explore Topics or the lesson. The reader fetches through the authenticated PDF route, loads its renderer locally and offers adjacent-page navigation. A managed lesson uses its release-scoped citation route, which checks access to that exact lesson and the current mapping before returning PDF bytes. If access is withdrawn, the next open refreshes the source view.

## Local curriculum packages

Use the source checkout and the existing API environment. Install the optional tools from `apps/api` and point `PYTHONPATH` at the installation for both the preparation command and the API process.

```bash
syllabus_work="${XDG_DATA_HOME:-$HOME/.local/share}/studytomy/curriculum"
install -d -m 700 "$syllabus_work"
uv pip install --python .venv/bin/python --target "$syllabus_work/tools" -r scripts/requirements-syllabus.txt
export PYTHONPATH="$syllabus_work/tools:$PWD${PYTHONPATH:+:$PYTHONPATH}"

.venv/bin/python -m scripts.studytomy_syllabus_packages prepare \
  "$SYLLABUS_PDF_ROOT" "$syllabus_work/packages" \
  --workers 4 --tessdata "$SYLLABUS_TESSDATA"
```

Preparation recursively discovers PDFs, records one-based physical pages and embedded printed labels, extracts native text, and runs English OCR on low-text or damaged text pages when trained data is supplied. It keeps the original PDF, per-page renders, image crops, canonical chapter Markdown, provenance records, issue dispositions and SHA-256 checksums. It reuses an exact prepared ZIP and records failures in `preparation-report.json`. The original rendering preserves formulas, tables and vector diagrams for review. Structure and wording extracted from the page still need checking against the source.

Before importing a complete run or taking a checkpoint, verify that its report covers every current PDF and that each archive still matches the exact source bytes. The verification opens every package and checks its page count, image decoding, file checksums and fingerprint. It reports counts derived from the archives. This command reads the files locally and leaves them untouched.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages verify-corpus \
  "$SYLLABUS_PDF_ROOT" "$syllabus_work/packages"
```

Add `--metadata-evidence "$syllabus_work/metadata-review-evidence.json"` to write an owner-only review file at a new path. It includes the original PDF hash, package fingerprint, manifest fields and review checklist for each source. Excerpts from its first five physical pages identify possible grade or exam-level wording, institutions, syllabus timing, and printing or ISBN details. Each excerpt points to its physical page, original image and text block. Review extracted wording against the original page before entering verified values in the next package revision. Record curriculum applicability and usage rights through their regular approval workflows.

After staging or restoring a database checkpoint, use `audit-catalog` to reconcile the original PDFs and sealed packages with one organisation's stored source versions and pgvector chunks. Load the local database URL and pinned embedding settings from the authoring environment first. The command uses a read-only database snapshot and reports aggregate review and rights counts, embedding provenance and a digest over the ordered stored vectors. It reconstructs the expected chunk positions and text hashes with the same local tokenizer used for import. Missing, extra or substituted chunks fail the audit even without a prior vector digest. The audit makes no embedding requests.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages audit-catalog \
  "$SYLLABUS_PDF_ROOT" "$syllabus_work/packages" --org-uuid "$SYLLABUS_ORG_UUID"
```

Save the `vector_bytes_sha256` value with the checkpoint. For a restore check, point the environment at the restored loopback database and add `--expected-vector-sha256 "$SYLLABUS_VECTOR_SHA256"`. This verifies that the stored vector rows match the checkpoint, including their positions and text hashes.

For local filesystem storage, add `--content-root "$SYLLABUS_STORAGE_ROOT"`. Use the directory containing `content/`, including when checking a restored copy. The read-only audit compares the original PDF, Markdown, JSON records, page renders, figures, manifest and checksum inventory against the sealed archive. It reports `verified_private_files` and fails on missing, altered or redirected files. Run an authorised retrieval smoke test against the restore to check that the application can serve the verified evidence.

Run the import against a loopback-only authoring API with private storage, a separate PostgreSQL database, the `vector` extension and a normal syllabus author session. Configure `LEARNHOUSE_AI_EMBEDDING_PROVIDER=fastembed`, `LEARNHOUSE_AI_EMBEDDING_MODEL`, `LEARNHOUSE_AI_EMBEDDING_MODEL_REVISION` and `LEARNHOUSE_AI_EMBEDDING_LOCAL_MODEL_PATH` for an already downloaded model snapshot. `HF_HUB_OFFLINE=1` keeps model loading offline. For `sentence-transformers/all-MiniLM-L6-v2`, FastEmbed reads `model.onnx` and the four tokenizer and model configuration JSON files at the root of that directory. A trusted, pinned quantized graph can be exposed at that filename. The provider records the artifact hash and the model's native 384 dimensions. Zero extension preserves cosine distance in the existing 768-column. Use the same files, model revision and provider for queries and future restore tests. The embedding configuration applies to the whole API process, so isolate a new candidate from any existing course index. [Sentence Transformers ONNX files](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/main/onnx)

Load `STUDYTOMY_LOCAL_IMPORTER_EMAIL` and `STUDYTOMY_LOCAL_IMPORTER_PASSWORD` from owner-only environment configuration. Run the API from the same checkout as the CLI so staging enforces `expected_fingerprint`. For a completed corpus, `--verified-pdf-root` checks the current source bytes and every archive before sign-in, uses only the ZIPs listed in the preparation report, and binds each upload to its verified fingerprint. `--preflight` checks the exact uploads without writing. Omit it to stage the verified corpus. Save the command's JSON lines alongside the preparation report.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages import \
  "$syllabus_work/packages" --api http://127.0.0.1:1352 \
  --org-slug "$SYLLABUS_ORG_SLUG" --org-uuid "$SYLLABUS_ORG_UUID" \
  --verified-pdf-root "$SYLLABUS_PDF_ROOT" \
  --preflight
```

Use `--follow-preparation` for a directory that is still being filled. This mode stages available archives as they appear. Run the completed-corpus check afterward to reconcile the full input directory.

The importer verifies the exact PDF page count, image format and pixel count, canonical Markdown, issue and mapping records, and archive checksums. The archive limit is 512 MiB compressed and expanded, with a 96 MiB original PDF and up to 1,200 PDF pages per package. Successful imports write all chunks and the source version together. Private file writes are compensated on a failed commit. The same fingerprint returns the existing version. An interrupted source can be retried with the same ZIP. Package ingestion and private search use local inference or PostgreSQL text search.

For educator review, `unpack PACKAGE WORKDIR` creates a private editing copy. Review the page map, block and figure records, issue dispositions and exact source metadata. Mark pages containing assessment keys or marking guidance as `restricted`. To preserve changes, increment `package_revision` in `manifest.json` exactly once and run `seal PREVIOUS_ZIP WORKDIR NEW_ZIP`. Sealing preserves the original PDF identity and regenerates canonical Markdown, coverage and checksums. Revision artifacts go through the same preflight and import routes.

For a source that spans several grades, an educator can prepare a separate draft for one grade after checking which physical pages apply. For example, use `draft-grade-package ORIGINAL_ZIP GRADE_ZIP --grade 10 --pages 3-8,12` to retain the selected source ranges for Grade 10. The resulting package starts at revision 1, retains the original PDF and parent fingerprint for staff evidence, and marks the other pages restricted. Existing restrictions on selected pages are preserved. Any restricted page prevents learner access to the complete original PDF. Edition, cohort, rights and mapping approval start afresh for the draft. Stage it through the regular package workflow and use `seal` for later revisions.

The bulk converter starts with an empty `records/curriculum-mappings.jsonl`. Educators can add sourced candidates to a working copy before sealing the next revision, or submit a mapping directly from an approved source page in the library.

In the source library, use **Filter source versions** to select **Packages pending review**. This lists the latest pending revision of each package, including revisions needing metadata and those waiting for independent approval. For page checks, select **Packages with flagged pages** to focus on revisions with unresolved issues or a review-required page. **Inspect pages** opens those versions with **Needs review only** selected. Switch to **All source versions** for version history and regular PDF sources. Each page shows its physical and printed number, recorded issues and dispositions, extracted text, and a button to open the retained original page image. The API verifies the issue record against the package checksum before returning it.

After sealing corrections, open **Stage a syllabus package**, choose the ZIP and select **Validate package**. Use **Stage for review** to index the checked revision and submit it for independent approval. Preflight identifies an exact replay. It rejects skipped revisions and changes to the original PDF under the same package ID. A later staging error can be retried with the same ZIP.

Preflight and the pending source card list the specific curriculum fields to verify, the number of pages marked for review, open issues and the package draft state. Use **Inspect pages** to read the original evidence, issue details and the recorded reason for a restricted, excluded or review-required page. The server checks the page map against the retained package checksum before showing the reason. The independent reviewer still needs permitted-use evidence under D-16 before approval.

The **Add a PDF source** form lists regular PDF sources for revision. Use **Stage a syllabus package** to revise a packaged source. If a historical source already has both formats and ends with a regular PDF, use a separate package ID for the next sealed package. Reviewers can inspect or reject a historical regular PDF in a package's history. Approval of a pending revision in that history requires a sealed package.

Approve the latest staged package revision. Older pending revisions remain available for page inspection and rejection. If the latest revision is rejected, seal a new revision to continue review. Staging leaves an existing approval in place until a replacement is approved. Retrieval continues to follow the active policy and source rights.

Use **Go to page** to reach a physical page directly. Once the package is approved, **Use this page as evidence** fills the source and page numbers in the mapping form. Choose the curriculum and concept, then enter an exact quote. The form uses the selected source's actual page count, including packages of up to 1,200 pages. An independent reviewer can open each cited page from the mapping queue, see the quote highlighted where it appears, and check the original page image when the source has a retained render.

### Local package retrieval evaluation

Keep an independent educator's held-out labels in an owner-only JSON file. Use schema version 1 and a `cases` array. Each case has a unique `id`, a `query`, a `subject`, a `category` and a `relevant` array. Optional `grade` and `source_version_uuid` values scope the search. Categories are `visual`, `formula`, `table_graph`, `conceptual`, `multi_section` and `missing_or_wrong_scope`.

Label each expected result with the exact package `fingerprint` and one-based physical `pdf_page`. Supply the retained `figure_id` for visual evidence. Use an empty `relevant` array for an expected-empty case. Save labels before inspecting results and keep held-out cases separate from ranking development.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages evaluate \
  "$syllabus_work/held-out.json" --api http://127.0.0.1:1352 \
  --org-slug "$SYLLABUS_ORG_SLUG" --org-uuid "$SYLLABUS_ORG_UUID"
```

The command uses the loopback staff preview and the existing local session environment. It reports mean recall at five, single-evidence hit rate, results for expected-empty cases, semantic hits and p50/p95 latency overall and by category. It saves the benchmark file hash in the report and emits case IDs and counts. A transport, permission or response error stops the run. Evaluate learner authority, generated answers, citation accuracy and visual interpretation in their respective approved workflows.

Add `--as-learner` to exercise **Explore Topics** within a published syllabus. Use `STUDYTOMY_LOCAL_LEARNER_EMAIL` and `STUDYTOMY_LOCAL_LEARNER_PASSWORD` from an owner-only local environment. Include `selected_curriculum_uuid` in each case and identify expected evidence by the approved `version_uuid` and physical `pdf_page`. Visual cases still require a retained `figure_id`. Supply `source_version_uuid` to target a single source when checking an access boundary. For a wrong-grade, subject, or edition case, select the corresponding published curriculum and label the result as expected-empty. The report scores the first five returned citations. The sources-only route uses lexical search and makes no generation calls.

### Generated-answer evaluation

For an organization policy that enables syllabus exploration, D-10 owner approval checks the named curriculum and source versions together. The source must match the curriculum's jurisdiction, language, subject, level, edition and cohort. Package versions must also match the board. Completeness and source matching are checked when each owner records approval. The learner API still checks publication, rights, consent, the configured provider and allowance at request time.

Use `evaluate --as-learner --collect-answers "$syllabus_work/answer-review.json"` with the same loopback arguments to request governed explanations. Use a new output path and an approved test learner, provider, syllabus and source. This option requests generation through the regular API and may consume the learner's approved allowance. Include an exact `source_version_uuid` in each case and an educator-authored `answer_key` for answerable cases. The answer key stays in the private local review file.

The terminal summary counts generated answers, abstentions, unavailable cases and claims citing labeled evidence. Citation recall covers the citations returned with the answer. The owner-only review file contains the claims, quotations and passages needed for educator judgment. For each generated answer, set `educator_verdict` to `correct`, `partial` or `incorrect` and set each claim's `educator_support` to `supported` or `unsupported` after checking the cited evidence. Leave these fields empty for cases without a generated answer.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages score-answers "$syllabus_work/answer-review.json"
```

Scoring runs offline and requires a completed set of judgments. The correct-and-supported rate uses all answerable cases. The claim support rate uses all generated claims. Expected-empty cases and unavailable cases have their own totals.

An educator can submit a package as `ready_for_review` after resolving issues and recording the board, edition, cohort, publisher, grade and supporting evidence. Independent approval requires an exact fingerprint and rights reference in D-16 `review_approvals.syllabus_packages`, with `retrieval` in its `allowed_uses`. Learner package results are limited to an applicable published curriculum when searching **Resources for this syllabus**. Each use rechecks the active decision. The full PDF requires `publication` permission and no restricted pages. The AI explanation requires `external_model` permission in addition to the existing exact-source D-10 model approval and purpose-specific learner consent. Authorized image inputs carry actual verified JPEG bytes. Excerpts and original page images remain available through authenticated citation actions under the applicable permissions.

For portability, capture a consistent logical PostgreSQL dump, the private content tree and the prepared packages after imports finish. Keep the model identity and archive hashes with the checkpoint and keep credentials separate. Restore into a fresh disposable database with a compatible `pgvector` version. Compare the source hashes, exact chunk vectors and figure bytes before opening the restored library to any users. If application rollback is needed, preserve the package data in a separate database. The new migration refuses downgrade while package rows exist.

## Migration, verification and rollback

Apply revision `d9f74c2a81e6` only through the approved migration process after verifying the target database backup, `pgvector` extension/version, storage configuration and learner/policy gates. The revision creates four new tables and provenance triggers. Its downgrade drops those tables, indexes and triggers; it does not delete private PDF objects. Before any approved rollback, stop consumers, take a database/storage backup, preserve audit/rights records under D-13, then remove retained private files only through the separately approved retention process.

The implementation adds focused PDF/citation/coverage unit tests and an opt-in PostgreSQL retrieval isolation test. The latter requires `STUDYTOMY_TEST_DATABASE_URL` to point to an already migrated loopback PostgreSQL database ending `_test`; it never migrates or falls back to the application database. See the final task report for checks actually run and limitations. No production migration, official-source import, rights decision, policy approval, or deployment is included.

## Local curriculum packages

Use the source checkout and the existing API environment. Install the optional tools from `apps/api` and point `PYTHONPATH` at the installation for both the preparation command and the API process.

```bash
syllabus_work="${XDG_DATA_HOME:-$HOME/.local/share}/studytomy/curriculum"
install -d -m 700 "$syllabus_work"
uv pip install --python .venv/bin/python --target "$syllabus_work/tools" -r scripts/requirements-syllabus.txt
export PYTHONPATH="$syllabus_work/tools:$PWD${PYTHONPATH:+:$PYTHONPATH}"

.venv/bin/python -m scripts.studytomy_syllabus_packages prepare \
  "$SYLLABUS_PDF_ROOT" "$syllabus_work/packages" \
  --workers 4 --tessdata "$SYLLABUS_TESSDATA"
```

Preparation recursively discovers PDFs, records one-based physical pages and embedded printed labels, extracts native text, and runs English OCR on low-text or damaged text pages when trained data is supplied. It keeps the original PDF, per-page renders, image crops, canonical chapter Markdown, provenance records, issue dispositions and SHA-256 checksums. It reuses an exact prepared ZIP and records failures in `preparation-report.json`. The original rendering preserves formulas, tables and vector diagrams for review. Structure and wording extracted from the page still need checking against the source.

Before importing a complete run or taking a checkpoint, verify that its report covers every current PDF and that each archive still matches the exact source bytes. The verification opens every package and checks its page count, image decoding, file checksums and fingerprint. It reports counts derived from the archives. This command reads the files locally and leaves them untouched.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages verify-corpus \
  "$SYLLABUS_PDF_ROOT" "$syllabus_work/packages"
```

Add `--metadata-evidence "$syllabus_work/metadata-review-evidence.json"` to write an owner-only review file at a new path. It includes the original PDF hash, package fingerprint, manifest fields and review checklist for each source. Excerpts from its first five physical pages identify possible grade or exam-level wording, institutions, syllabus timing, and printing or ISBN details. Each excerpt points to its physical page, original image and text block. Review extracted wording against the original page before entering verified values in the next package revision. Record curriculum applicability and usage rights through their regular approval workflows.

After staging or restoring a database checkpoint, use `audit-catalog` to reconcile the original PDFs and sealed packages with one organisation's stored source versions and pgvector chunks. Load the local database URL and pinned embedding settings from the authoring environment first. The command uses a read-only database snapshot and reports aggregate review and rights counts, embedding provenance and a digest over the ordered stored vectors. It makes no embedding or model requests.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages audit-catalog \
  "$SYLLABUS_PDF_ROOT" "$syllabus_work/packages" --org-uuid "$SYLLABUS_ORG_UUID"
```

Save the `vector_bytes_sha256` value with the checkpoint. For a restore check, point the environment at the restored loopback database and add `--expected-vector-sha256 "$SYLLABUS_VECTOR_SHA256"`. This verifies that the stored vector rows match the checkpoint, including their positions and text hashes.

For local filesystem storage, add `--content-root "$SYLLABUS_STORAGE_ROOT"`. Use the directory containing `content/`, including when checking a restored copy. The read-only audit compares the original PDF, Markdown, JSON records, page renders, figures, manifest and checksum inventory against the sealed archive. It reports `verified_private_files` and fails on missing, altered or redirected files. Run an authorised retrieval smoke test against the restore to check that the application can serve the verified evidence.

Run the import against a loopback-only authoring API with private storage, a separate PostgreSQL database, the `vector` extension and a normal syllabus author session. Configure `LEARNHOUSE_AI_EMBEDDING_PROVIDER=fastembed`, `LEARNHOUSE_AI_EMBEDDING_MODEL`, `LEARNHOUSE_AI_EMBEDDING_MODEL_REVISION` and `LEARNHOUSE_AI_EMBEDDING_LOCAL_MODEL_PATH` for an already downloaded model snapshot. `HF_HUB_OFFLINE=1` keeps model loading offline. For `sentence-transformers/all-MiniLM-L6-v2`, FastEmbed reads `model.onnx` and the four tokenizer and model configuration JSON files at the root of that directory. A trusted, pinned quantized graph can be exposed at that filename. The provider records the artifact hash and the model's native 384 dimensions. Zero extension preserves cosine distance in the existing 768-column. Use the same files, model revision and provider for queries and future restore tests. The embedding configuration applies to the whole API process, so isolate a new candidate from any existing course index. [Sentence Transformers ONNX files](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/main/onnx)

Load `STUDYTOMY_LOCAL_IMPORTER_EMAIL` and `STUDYTOMY_LOCAL_IMPORTER_PASSWORD` from owner-only environment configuration. Run the API from the same checkout as the CLI so staging enforces `expected_fingerprint`. For a completed corpus, `--verified-pdf-root` checks the current source bytes and every archive before sign-in, uses only the ZIPs listed in the preparation report, and binds each upload to its verified fingerprint. `--preflight` checks the exact uploads without writing. Omit it to stage the verified corpus. Save the command's JSON lines alongside the preparation report.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages import \
  "$syllabus_work/packages" --api http://127.0.0.1:1352 \
  --org-slug "$SYLLABUS_ORG_SLUG" --org-uuid "$SYLLABUS_ORG_UUID" \
  --verified-pdf-root "$SYLLABUS_PDF_ROOT" \
  --preflight
```

Use `--follow-preparation` for a directory that is still being filled. This mode stages available archives as they appear. Run the completed-corpus check afterward to reconcile the full input directory.

The importer verifies the exact PDF page count, image format and pixel count, canonical Markdown, issue and mapping records, and archive checksums. The archive limit is 512 MiB compressed and expanded, with a 96 MiB original PDF and up to 1,200 PDF pages per package. Successful imports write all chunks and the source version together. Private file writes are compensated on a failed commit. The same fingerprint returns the existing version. An interrupted source can be retried with the same ZIP. Package ingestion and private search use local inference or PostgreSQL text search.

For educator review, `unpack PACKAGE WORKDIR` creates a private editing copy. Review the page map, block and figure records, issue dispositions and exact source metadata. Mark pages containing assessment keys or marking guidance as `restricted`. To preserve changes, increment `package_revision` in `manifest.json` exactly once and run `seal PREVIOUS_ZIP WORKDIR NEW_ZIP`. Sealing preserves the original PDF identity and regenerates canonical Markdown, coverage and checksums. Revision artifacts go through the same preflight and import routes.

For a source that spans several grades, an educator can prepare a separate draft for one grade after checking which physical pages apply. For example, use `draft-grade-package ORIGINAL_ZIP GRADE_ZIP --grade 10 --pages 3-8,12` to retain the selected source ranges for Grade 10. The resulting package starts at revision 1, retains the original PDF and parent fingerprint for staff evidence, and marks the other pages restricted. Existing restrictions on selected pages are preserved. Any restricted page prevents learner access to the complete original PDF. Edition, cohort, rights and mapping approval start afresh for the draft. Stage it through the regular package workflow and use `seal` for later revisions.

The bulk converter starts with an empty `records/curriculum-mappings.jsonl`. Educators can add sourced candidates to a working copy before sealing the next revision, or submit a mapping directly from an approved source page in the library.

In the source library, use **Filter source versions** to select **Packages pending review**. This lists the latest pending revision of each package, including revisions needing metadata and those waiting for independent approval. For page checks, select **Packages with flagged pages** to focus on revisions with unresolved issues or a review-required page. **Inspect pages** opens those versions with **Needs review only** selected. Switch to **All source versions** for version history and regular PDF sources. Each page shows its physical and printed number, recorded issues and dispositions, extracted text, and a button to open the retained original page image. The API verifies the issue record against the package checksum before returning it.

After sealing corrections, open **Stage a syllabus package**, choose the ZIP and select **Validate package**. Use **Stage for review** to index the checked revision and submit it for independent approval. Preflight identifies an exact replay. It rejects skipped revisions and changes to the original PDF under the same package ID. A later staging error can be retried with the same ZIP.

Preflight and the pending source card list the specific curriculum fields to verify, the number of pages marked for review, open issues and the package draft state. Use **Inspect pages** to read the original evidence, issue details and the recorded reason for a restricted, excluded or review-required page. The server checks the page map against the retained package checksum before showing the reason. The independent reviewer still needs permitted-use evidence under D-16 before approval.

The **Add a PDF source** form lists regular PDF sources for revision. Use **Stage a syllabus package** to revise a packaged source. If a historical source already has both formats and ends with a regular PDF, use a separate package ID for the next sealed package. Reviewers can inspect or reject a historical regular PDF in a package's history. Approval of a pending revision in that history requires a sealed package.

Approve the latest staged package revision. Older pending revisions remain available for page inspection and rejection. If the latest revision is rejected, seal a new revision to continue review. Staging leaves an existing approval in place until a replacement is approved. Retrieval continues to follow the active policy and source rights.

Use **Go to page** to reach a physical page directly. Once the package is approved, **Use this page as evidence** fills the source and page numbers in the mapping form. Choose the curriculum and concept, then enter an exact quote. The form uses the selected source's actual page count, including packages of up to 1,200 pages. An independent reviewer can open each cited page from the mapping queue, see the quote highlighted where it appears, and check the original page image when the source has a retained render.

### Local package retrieval evaluation

Keep an independent educator's held-out labels in an owner-only JSON file. Use schema version 1 and a `cases` array. Each case has a unique `id`, a `query`, a `subject`, a `category` and a `relevant` array. Optional `grade` and `source_version_uuid` values scope the search. Categories are `visual`, `formula`, `table_graph`, `conceptual`, `multi_section` and `missing_or_wrong_scope`.

Label each expected result with the exact package `fingerprint` and one-based physical `pdf_page`. Supply the retained `figure_id` for visual evidence. Use an empty `relevant` array for an expected-empty case. Save labels before inspecting results and keep held-out cases separate from ranking development.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages evaluate \
  "$syllabus_work/held-out.json" --api http://127.0.0.1:1352 \
  --org-slug "$SYLLABUS_ORG_SLUG" --org-uuid "$SYLLABUS_ORG_UUID"
```

The command uses the loopback staff preview and the existing local session environment. It reports mean recall at five, single-evidence hit rate, results for expected-empty cases, semantic hits and p50/p95 latency overall and by category. It saves the benchmark file hash in the report and emits case IDs and counts. A transport, permission or response error stops the run. Evaluate learner authority, generated answers, citation accuracy and visual interpretation in their respective approved workflows.

Add `--as-learner` to exercise **Explore Topics** within a published syllabus. Use `STUDYTOMY_LOCAL_LEARNER_EMAIL` and `STUDYTOMY_LOCAL_LEARNER_PASSWORD` from an owner-only local environment. Include `selected_curriculum_uuid` in each case and identify expected evidence by the approved `version_uuid` and physical `pdf_page`. Visual cases still require a retained `figure_id`. Supply `source_version_uuid` to target a single source when checking an access boundary. For a wrong-grade, subject, or edition case, select the corresponding published curriculum and label the result as expected-empty. The report scores the first five returned citations. The sources-only route uses lexical search and makes no generation calls.

### Generated-answer evaluation

For an organization policy that enables syllabus exploration, D-10 owner approval checks the named curriculum and source versions together. The source must match the curriculum's jurisdiction, language, subject, level, edition and cohort. Package versions must also match the board. Completeness and source matching are checked when each owner records approval. The learner API still checks publication, rights, consent, the configured provider and allowance at request time.

Use `evaluate --as-learner --collect-answers "$syllabus_work/answer-review.json"` with the same loopback arguments to request governed explanations. Use a new output path and an approved test learner, provider, syllabus and source. This option requests generation through the regular API and may consume the learner's approved allowance. Include an exact `source_version_uuid` in each case and an educator-authored `answer_key` for answerable cases. The answer key stays in the private local review file.

The terminal summary counts generated answers, abstentions, unavailable cases and claims citing labeled evidence. Citation recall covers the citations returned with the answer. The owner-only review file contains the claims, quotations and passages needed for educator judgment. For each generated answer, set `educator_verdict` to `correct`, `partial` or `incorrect` and set each claim's `educator_support` to `supported` or `unsupported` after checking the cited evidence. Leave these fields empty for cases without a generated answer.

```bash
.venv/bin/python -m scripts.studytomy_syllabus_packages score-answers "$syllabus_work/answer-review.json"
```

Scoring runs offline and requires a completed set of judgments. The correct-and-supported rate uses all answerable cases. The claim support rate uses all generated claims. Expected-empty cases and unavailable cases have their own totals.

An educator can submit a package as `ready_for_review` after resolving issues and recording the board, edition, cohort, publisher, grade and supporting evidence. Independent approval requires an exact fingerprint and rights reference in D-16 `review_approvals.syllabus_packages`, with `retrieval` in its `allowed_uses`. Learner package results are limited to an applicable published curriculum when searching **Resources for this syllabus**. Each use rechecks the active decision. The full PDF requires `publication` permission and no restricted pages. The AI explanation requires `external_model` permission in addition to the existing exact-source D-10 model approval and purpose-specific learner consent. Authorized image inputs carry actual verified JPEG bytes. Excerpts and original page images remain available through authenticated citation actions under the applicable permissions.

For portability, capture a consistent logical PostgreSQL dump, the private content tree and the prepared packages after imports finish. Keep the model identity and archive hashes with the checkpoint and keep credentials separate. Restore into a fresh disposable database with a compatible `pgvector` version. Compare the source hashes, exact chunk vectors and figure bytes before opening the restored library to any users. If application rollback is needed, preserve the package data in a separate database. The new migration refuses downgrade while package rows exist.

## Migration, verification and rollback

Apply revision `d9f74c2a81e6` only through the approved migration process after verifying the target database backup, `pgvector` extension/version, storage configuration and learner/policy gates. The revision creates four new tables and provenance triggers. Its downgrade drops those tables, indexes and triggers; it does not delete private PDF objects. Before any approved rollback, stop consumers, take a database/storage backup, preserve audit/rights records under D-13, then remove retained private files only through the separately approved retention process.

Focused checks cover PDFs, package validation, citations, coverage and PostgreSQL retrieval isolation. PostgreSQL test fixtures require an explicitly configured loopback database ending `_test`. Keep the dedicated authoring database outside the test runner. Real rights decisions, internal release approval and deployment remain separate operations.

### Local corpus checkpoint

The strict local authoring audit on 3 December 2026 reconciled all 77 supplied PDFs and 7,902 physical pages with the sealed archives and the private PostgreSQL catalog. It recorded 12,892 vectors at 768 dimensions and checked 14,999 private files. The packages contain 501 OCR pages and 64 pages flagged for source review. All 77 source versions were pending review with unverified rights at that checkpoint.

A separate encrypted checkpoint rehearsal verified the restored database, exact vector bytes, private asset hashes, sample retrieval order and a retrieved figure. The rehearsal reused the stored vectors. These checks cover private authoring and recovery. Learner access requires verified rights, independent educator approval, published curriculum and applicable disclosure permissions.

A follow-up read-only SQL check against the live loopback authoring database confirmed that all 77 package versions and 12,892 vectors are still present. Every stored vector has 768 dimensions. Zero versions currently meet both the verified-rights and educator-approval requirements.

The combined-branch `audit-catalog` rerun reconciled the 77 current Dropbox PDFs, sealed packages, 14,999 private files and 12,892 database vectors against the prior vector digest. It completed successfully in a read-only session with no embedding or external model requests. The live catalog still reports all 77 versions as pending review with unverified rights.
