# Studytomy Managed-Course Access Path Inventory

**Historical inventory:** the table below preserves the 2026-11-16 inspection. As of 2026-11-17, local code includes `Course.studytomy_managed`, managed release/grant resolvers and related access checks. See [source-backed documentation review](docs/studytomy/DOCUMENTATION-REVIEW.md). Do not interpret the old missing-feature statements as today's inventory, or infer that every route has since passed acceptance.

**Review date:** 2026-11-16<br>
**Checkout HEAD:** `2c1062a6872cb5c9bc041c6258e2c79085a1f897` (`main`, same as `origin/main`)<br>
**Scope:** Static source inventory for TASK-025/TASK-026. The worktree is dirty, so findings describe the inspected files as they exist in this checkout, not the checked-in revision or deployed behavior.

## Boundary as inspected 2026-11-16

The Studytomy model/service tree inspected on 2026-11-16 had no managed-course marker and no purchase-backed course-grant resolver. Existing Studytomy Portal resource access still controlled public/published courses, authors, organization roles, user groups, and the upstream paid-access hook. A future managed course therefore had to be protected across every path below before it could be advertised. Do not add a blanket restriction to ordinary Community courses.

TASK-024 also depends on confirmed-collection work (TASK-021), learner eligibility (TASK-009), and business events (TASK-004). The order/collection and identity-policy decisions remain unresolved. This inventory does not authorize a grant, sale, learner access, or production migration.

## Primary learner content and submission paths

| Route / path | Current source gate | Studytomy gap or follow-up |
|---|---|---|
| `GET /api/v1/courses/{course_uuid}`, `GET /api/v1/courses/id/{course_id}`, and `GET /api/v1/courses/{course_uuid}/meta` | `services/courses/courses.py:get_course`, `get_course_by_id`, and `get_course_meta` call `check_resource_access`; the metadata endpoint then builds a user-specific chapter/activity projection. | No Studytomy managed marker or independent learner grant is checked before course metadata is returned. Add the managed-resource decision ahead of the ordinary access fallback. Preserve the current path for unmanaged courses. |
| `GET /api/v1/chapters/course/{course_id}/page/{page}/limit/{limit}` and deprecated `GET /api/v1/chapters/course/{course_uuid}/meta` | `services/courses/chapters.py:get_course_chapters` checks course READ, then applies upstream paid access, user-group locks, drip release, and dynamic-content rendering. The deprecated route delegates to that tree service. | These are additional tree routes and carry lesson content. They need the same managed-course decision as course metadata; a tree-level cache or caller-supplied course/activity pair must not bypass it. |
| `GET /api/v1/activities/{activity_uuid}`, `GET /api/v1/activities/id/{activity_id}`, and `GET /api/v1/activities/chapter/{chapter_id}` | `services/courses/activities/access.py` centralizes course READ, unpublished-content hiding, the upstream paid-access hook, locks, and drip checks; direct reads and chapter lists use redaction. | These checks have no Studytomy grant input. Route and parent relationships must be verified with the managed-course gate; do not trust a caller-supplied activity UUID without its actual course. |
| `GET` and `HEAD /api/v1/content/{file_path:path}` | `routers/content_files.py` verifies course/org and activity/course binding for activity assets, routes submission files through a separate owner/instructor check, and denies unrecognized private course subtrees. | Activity assets use the upstream reader gate only. Test direct URLs, range/HEAD requests, model answers, and requests begun before grant expiry/revocation under the same managed-resource rule. |
| `GET` and `HEAD /api/v1/media/{media_uuid}/file`, `GET` and `HEAD /api/v1/media/shared/{token}/file` | `services/media/media.py` checks media resource access; share-token resolution rechecks the requesting user. | Course-to-media ownership/attachment is not established by the media UUID alone. Trace course-activity references and link creation/expiry before treating this as covered for managed course assets. |
| `/api/v1/assignments/{assignment_uuid}/...` read, draft, file, task-submission, and submission routes | `authorize_assignment_access` applies course RBAC to sessions and checks published/paywall/lock access on session READ when an activity is associated. Assignment service functions separately enforce instructor operations and submission-file ownership. | The token submit-on-behalf path is materially different: it requires `assignments.create`, an explicit target user, and target membership in the course organization, then writes as that target. It does not call the learner activity-reader gate and does not apply the learner deadline check. Preserve token actor and target separately; managed assessments need explicit assignment-scoped authority and the same grant/policy invariants before this path may write. This is an acceptance gap for future managed courses, not a change to the general Studytomy Portal token contract in this inventory. |
| `POST /api/v1/ai/rag/search` | `services/ai/rag/access.py` scopes courses through ordinary RBAC and filters activity chunks by publication, locks, drip, and upstream paid access before returning results. | Course/chunk scope has no Studytomy grant check. Managed access must filter before vector retrieval and again before returning snippets; check group-chat co-readers and cache invalidation as part of implementation. |
| Activity AI start/message and streaming routes under `/api/v1/ai` | `services/ai/ai.py:_authorize_activity_ai_access` checks organization membership/MFA and calls the RAG activity reader before provider spend. The Studytomy D-10/D-12 gate currently rejects protected learners before provider-backed AI execution while policy is unapproved. | The existing reader check has no Studytomy course grant. Keep the policy gate and add the managed-resource rule only after AI eligibility and consent decisions are approved. Audit editor routes separately; they are not learner entitlement. |
| `GET /api/v1/courses/{course_uuid}/export` | `services/courses/transfer/export_service.py:export_course` requires course UPDATE before creating an export archive. | Current role gate limits this to editors/administrators, but confirm no alternate batch/export/import path returns managed content to a learner. Keep export authorization distinct from learner course entitlement. |

## Privileged, integration, and persistent paths requiring follow-up

These paths are not certified by the primary reader gate and need route/service-level inspection and tests before TASK-026 can be complete:

| Surface | Evidence located | Required follow-up |
|---|---|---|
| Admin enrollment, completion, grading, certificates, and progress APIs | Mounted under `/api/v1/admin`; implementations are in `routers/admin.py` and `services/admin/admin.py`. | Inventory every write that can enroll a learner, record completion/grade, or issue/revoke an award. Verify staff authority, actual learner identity, assignment policy, and that managed-course access does not turn into an assessment/deadline bypass. |
| API-token assignment integrations | Assignment router admits API tokens; `authorize_assignment_access` uses the token's `assignments` rights bucket. | Add managed-resource checks against both the token actor and the target learner. Test tampered target/course/activity combinations and preserve auditable actor/subject values. |
| AI tools, agent runner, and MCP | The Studytomy policy gate is mounted in the shared agent/MCP tool runner. `services/mcp/server.py`, `services/ai/tools/*`, and MCP OAuth routes define additional tool/resource paths. | Trace each course/activity lookup, RAG source, assignment mutation, and tool result end to end. Current policy denial is not a substitute for entitlement checks once a tool is approved. |
| Organization/course search and calendar projections | Routers are mounted under `/api/v1/search` and `/api/v1/calendar`; source services include `services/search/search.py` and `services/calendar/sources/courses.py`. | Verify course/activity search snippets and upcoming assignment metadata use the same managed-resource and learner-subject checks as direct reads. |
| Collaborative boards / Hocuspocus | `apps/collab/src/index.ts` validates board membership at authentication; `accessRecheck.ts` periodically rechecks open connections and drops revoked/expired sessions. | Establish whether a board can expose managed course content and how board membership is granted. If connected to a managed course, bind its room and every reconnect/recheck to the same learner grant and course scope. |
| Course clone, bulk transfer, import/export, and RAG reindex | Course transfer functions live under `services/courses/transfer`; import/export handlers are mounted with the courses router. RAG index is an organization-admin operation. | Complete a route-by-route read of archive contents, temporary URLs, background indexing, ownership, and all batch endpoints. Ensure the index cannot disclose content after revocation and exports remain staff-only. |
| Cached course metadata and in-flight streams | `get_course_meta` shares Redis metadata only for anonymous views because authenticated chapter/activity output is user-dependent. AI and media routes can stream responses. | Include grant version/revocation in any authenticated cache key; recheck before disclosure where a stream can outlive access. Keep anonymous public-course caching unchanged. |

## Completion criteria for TASK-025/TASK-026

1. Add the managed-resource marker, grant resolver, and shared reader policy only after their dependent collection, eligibility, and policy contracts exist.
2. Route every learner-facing course tree, direct activity, file, media, assignment, AI/RAG, token, and collaboration access through that policy while preserving upstream checks.
3. Retain the authenticated actor separately from the actual learner for delegated integrations; deny managed writes unless the target learner independently satisfies access, assessment, and deadline rules.
4. Add route-level regression cases for mismatched parent/course/activity IDs, direct file URLs and Range/HEAD, grant revocation during cache/stream use, token submit-on-behalf, and alternate exports/tools.
5. Verify ordinary unmanaged public/published Community courses retain their current behavior. No production activation while the applicable D-01/D-03/D-05/D-07/D-09/D-10/D-11/D-12 gates remain open.

## Criterion 4 evidence map (23 December 2026)

Checked at `main` `20e5f2aac`. Each row names the focused tests that exercise the path for a managed course. These are in-process API tests with synthetic rows, not a signed-in browser journey, so they support TASK-026 but do not accept it.

| Criterion 4 case | Focused tests |
|---|---|
| Mismatched parent, course and activity IDs | `tests/services/test_activity_reader_gates.py` (activity UUID under the wrong course is 404); `tests/security/test_content_access.py::test_activity_path_with_foreign_org_segment_is_404`; `tests/security/test_content_authz_round3.py::test_managed_course_files_require_staff_and_private_cache` (forged organization segment is 404, upper-cased course UUID is refused) |
| Direct file URLs, Range and HEAD | `test_managed_course_files_require_staff_and_private_cache` (S3 and local routers: anonymous and learner refused, private cache only); `tests/routers/test_managed_content_stream_revocation.py` (full and Range responses on both routers) |
| Grant revocation during a stream | `tests/routers/test_managed_content_stream_revocation.py`: a failed per-chunk recheck ends the body before the next chunk is fetched or sent, and the first chunk is rechecked too; `tests/routers/test_media_stream_db_release.py` (request session released before streaming) |
| Grant revocation and caches | Course metadata is cached only for anonymous readers of published, undripped courses (`services/courses/courses.py:get_course_meta`), and anonymous readers cannot read a managed course; `tests/services/test_courses_service.py` and `tests/services/test_courses_cache_service.py` cover the cache conditions |
| Token submit-on-behalf | `tests/services/test_assignment_api_token_access.py::test_assignment_token_cannot_read_or_write_managed_assessment`; `tests/security/test_resource_access.py::test_managed_course_resources_deny_tokens_before_permission_bypass` |
| Alternate exports and tools | `tests/services/test_export_service.py::test_batch_export_denies_managed_course_before_serialization`; `tests/services/ai_tools/test_course_copy.py::test_copy_rejects_managed_source_and_destination_before_writes`; `tests/services/ai_tools/test_grading.py`; `tests/security/test_rag_access_scope.py::test_managed_course_is_excluded_from_native_ai_search`; `tests/services/test_rag_query_service.py` |
| Search and calendar projections | `tests/security/test_content_authz_round3.py::test_managed_draft_hidden_from_group_listing_and_count`; `tests/services/test_calendar_sources.py::test_sources_respect_the_feature_toggle` (managed deadlines come from the released projection) |
| Library media referenced by a managed course | `tests/security/test_media_file_access.py` (managed references and immutable release references block native media access; unmanaged references do not) |

Still open for TASK-026: collaborative boards (no managed-course binding was found for board rooms, so whether a board can carry managed content needs a decision before tests can be written), and the live grant-revocation journey against PostgreSQL and a browser.

This is a static inventory, not a complete access review or runtime acceptance result. Unreviewed surfaces above remain open work.

---

[Home](README.md) · [Documentation](docs/studytomy/README.md) · [Project status](docs/studytomy/12-project-status/README.md)
