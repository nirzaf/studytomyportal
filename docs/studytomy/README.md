[Home](../../README.md) › [Documentation site](../README.md) › Engineering

# Studytomy documentation

Start with the [implementation dashboard](12-project-status/README.md), [workspace architecture](ARCHITECTURE.md) or [complete inventory](INVENTORY.md). The [maintenance guide](MAINTENANCE.md) explains how to update these records.

## Choose your starting point

| Role | First steps |
| --- | --- |
| New developers | [Setup and tests](DEVELOPER-WORKFLOW.md) and [contributing](../../CONTRIBUTING.md) |
| Architects | [Application boundaries](ARCHITECTURE.md) and [credential decision](ADR-LEARNER-CREDENTIALS.md) |
| Frontend engineers | [Design system](../../DESIGN.md), [Portal](../../apps/web/README.md), [public website](../../apps/website/README.md), [Practice Ground](../../apps/practice/README.md) and [shared Tomy](../../packages/tomy/README.md) |
| Backend engineers | [API workflow](API-PRODUCTIVITY.md) and [schema changes](MIGRATION-AND-ROLLBACK.md) |
| AI engineers | [Retrieval evaluation](GROUNDED-RETRIEVAL-EVALUATION.md) and [source permissions](SYLLABUS-KNOWLEDGE-LIBRARY.md) |
| Curriculum specialists | [Decision baseline](SRI-LANKA-DECISION-BASELINE.md), [lesson checks](TOPIC-LEARNING-LOOP.md) and [Momentum lab](VIRTUAL-LAB-MOMENTUM-PILOT-SPEC.md) |
| QA engineers | [Browser scenarios](../../apps/e2e/features/studytomy/ACCEPTANCE.md) and [verification log](LOCAL-VERIFICATION.md) |
| DevOps engineers | [Deployment](DEPLOYMENT.md), [operations](OPERATIONS.md), [recovery](POSTGRESQL-19-UPGRADE.md) and [security](../../SECURITY.md) |
| Product owners | [Launch gates](12-project-status/README.md) and [family checklist](../../Studytomy-FAMILY-LEARNING-ATOMIC-IMPLEMENTATION-SPEC.md) |
| AI coding agents | [Instructions and approval boundaries](../../AGENTS.md) |

## Find a task

Read only the documents needed for the task. Source, mounted routes and tests are authoritative; plans and historical test counts are not current implementation proof.

| Task | Start with | Then inspect |
|---|---|---|
| Recent user-visible changes | [Release notes](RELEASE-NOTES.md) | [GitHub Releases](https://github.com/nirzaf/studytomyportal/releases) for the exact target and verified commit |
| Change shared speech or animation | [Tomy integration](../../packages/tomy/INTEGRATION.md) and [voice profile](../../packages/tomy/voice-profile.json) | [Recording workflow](../../scripts/tomy-voice/README.md) and [asset checks](../../scripts/ci/check-tomy-boundaries.mjs) |
| Understand a build or skipped release | [Affected projects](CI-AFFECTED-PROJECTS.md) | [Deployment and rollback](DEPLOYMENT.md) and [migration checkpoints](MONOREPO-MIGRATION.md) |
| Any code change | Root `AGENTS.md` and applicable scoped instructions | Current HEAD, worktree/index, actual callers and tests |
| Local development and CI | [Developer workflow](DEVELOPER-WORKFLOW.md) | [Python tooling and service boundaries](API-PRODUCTIVITY.md) |
| API contracts and web services | [Portal SDK guide](../../packages/api-sdk/README.md) | [Migration evidence and rollback](PORTAL-SDK-MIGRATION.md) and [type coverage](SDK-TYPES.md) |
| Architecture or ownership | [Application boundaries](ARCHITECTURE.md) | Referenced models, services and contracts |
| Client or stakeholder walkthrough | [Client process overview](architecture/client-process-overview.html) | [Dashboard](12-project-status/README.md) and [Sri Lankan decision baseline](SRI-LANKA-DECISION-BASELINE.md) |
| Current vs. planned status | [Dashboard](12-project-status/README.md) | [Dated documentation review](DOCUMENTATION-REVIEW.md), [architecture inventory](ARCHITECTURE-IMPLEMENTATION-INVENTORY.md), and current source |
| Task or acceptance-checklist state | [Atomic implementation checklist](../../Studytomy-FAMILY-LEARNING-ATOMIC-IMPLEMENTATION-SPEC.md) | [Dashboard](12-project-status/README.md) for per-task evidence; the checklist is not acceptance proof |
| Frozen baseline and decision gates | [Baseline record](BASELINE.md) (see its §7 dated addendum) | Current source, migrations and tests |
| Local setup and verification | [Root README](../../README.md), [local-only policy](../../LOCAL-ONLY.md) | [Local verification log](LOCAL-VERIFICATION.md), [end-to-end testing runbook](../LOCAL_END_TO_END_TESTING.md), component manifests and test scripts |
| Inspect server requests and errors | [Loglane telemetry](TELEMETRY.md) | OpenTelemetry settings, service names, privacy filters and request verification |
| Learning, mastery, assessments | [Adaptive learning implementation](ALE-IMPLEMENTATION.md), [adaptive pilot runbook](ALE-LOCAL-PILOT.md) | `apps/api/src/routers/studytomy/adaptive.py`, `services/studytomy/adaptive_*`, native assignment callers and focused tests |
| Managed PDF topic check and lesson order | [Topic learning loop](TOPIC-LEARNING-LOOP.md) | `services/studytomy/topic_check.py`, `ManagedPdfTopicCheck.tsx`, the [live topic-check spec](../../apps/e2e/features/studytomy/tests/21-managed-pdf-topic-check-live.spec.ts), and `services/courses/chapters.py` |
| Content review or release | [Content publication paths](CONTENT-PUBLICATION-PATHS.md) | `services/studytomy/publication.py`, `releases.py`, course/activity access paths |
| Curriculum and syllabus scope | [Sri Lankan decision baseline](SRI-LANKA-DECISION-BASELINE.md) | Approved sources, rights records and the open `D-01`/`D-02` decisions |
| Interactive lesson UI | [Generative UI implementation](GENUI-IMPLEMENTATION.md) | AI learning surface contracts and lesson components |
| Grounded authoring or retrieval | [MCP draft authoring](MCP-DRAFT-AUTHORING.md), [grounded retrieval evaluation](GROUNDED-RETRIEVAL-EVALUATION.md) | `services/studytomy/grounding.py`, RAG authorisation tests |
| Manage courses, lessons, Library files and administration through MCP | [MCP tools and examples](MCP-TOOLS.md), [local portal server](COURSE-IMPORT-MCP.md#operate-the-portal-over-mcp), [ZIP imports](COURSE-IMPORT-MCP.md#import-a-course-or-folder), [hosted file tools](MCP-DRAFT-AUTHORING.md#upload-a-video-to-an-existing-lesson) | `apps/api/scripts/studytomy_course_import.py`, `apps/api/scripts/studytomy_portal_mcp.py`, `apps/api/src/services/mcp/server.py` |
| PDF syllabus sources, knowledge packages or Explore Topics | [Syllabus Knowledge Library](SYLLABUS-KNOWLEDGE-LIBRARY.md) | `scripts/studytomy_syllabus_packages.py`, private source and Explore routes, source review and consent gates |
| Staff PDF parser comparison | [LlamaParse pilot](LLAMAPARSE-PILOT.md) | [Offline RAG benchmark](RAG-BENCHMARK.md) and source rights review |
| Virtual laboratory work | [Momentum pilot specification](VIRTUAL-LAB-MOMENTUM-PILOT-SPEC.md), [repository research and adoption reference](VIRTUAL-LAB-REPOSITORY-RESEARCH.md) | `apps/labs/momentum-pilot`, `services/studytomy/virtual_labs.py`, managed lab specs |
| Support, safeguarding or privacy casework | [Support configuration](SUPPORT-CONFIGURATION.md), [safeguarding configuration](SAFEGUARDING-CONFIGURATION.md) | `services/studytomy/support.py`, `cases.py`, `safeguarding_retention.py` and their policy keys |
| Access-path or entitlement work | [Managed-course access inventory](../../Studytomy-ACCESS-PATH-INVENTORY.md) | `services/studytomy/access_policy.py`, `entitlements.py`, route-level tests |
| Migration, rollback or database version | [Migration and rollback notes](MIGRATION-AND-ROLLBACK.md), [PostgreSQL 19 upgrade note](POSTGRESQL-19-UPGRADE.md) | Actual Alembic graph and schema/bootstrap code; no implied production authorisation |
| Deploy or roll back the Portal | [Studytomy deployment](DEPLOYMENT.md) | The deploy workflows and `deploy/portal`; the environment reviewer and migration allowlist are the approvals |
| Operations or incident response | [Operations record](OPERATIONS.md) | Configured schedulers, workers, retention jobs and their enablement flags |
| Upstream security or feature review | [LearnHouse monitoring runbook](UPSTREAM-MONITORING.md) | Stable upstream source at the named commit and this fork's equivalent path. See the [28 December 2026 review](LEARNHOUSE-DEV-REVIEW-2026-12-28.md) for the latest adopted work and its rollback, the [2.0.1 selective integration](LEARNHOUSE-2.0.1-SELECTIVE.md) for the earlier release and [PR #1192](UPSTREAM-PR-1192-SECURITY-REVIEW.md) for an earlier security review. |
| Learner login design | [Credential ADR](ADR-LEARNER-CREDENTIALS.md) | Existing identity/auth contracts and explicit decisions |
| UI/UX implementation progress | [UI/UX implementation log](UI-UX-IMPLEMENTATION.md) | `DESIGN.md`, current route evidence and component tests |
| SDK or embedded renderer | `packages/sdk/README.md`, `packages/react/README.md`, `packages/vue/README.md` | Local manifests/generated contracts; published upstream packages are not unpublished fork code. Build each package before running its tests |
| Native CLI or E2E | [CLI guide](../../apps/cli/README.md), [E2E guide](../../apps/e2e/README.md) | Verify whether tests use the current local build or a published upstream image |

The [PostgreSQL 19 runbook](POSTGRESQL-19-UPGRADE.md) describes the current CLI-managed database image and retains dated migration rehearsals. For hosted build checks, security scans, and required checks on `main`, see the [local development guide](../../LOCAL-ONLY.md) and [security policy](../../SECURITY.md).

For product requirements and testable delivery order across authoring, learner experience and staff history, start with the [topic learning loop](TOPIC-LEARNING-LOOP.md).

## Working conventions

- Preserve LearnHouse's Next.js/React, FastAPI, PostgreSQL/pgvector and existing authentication/RBAC. No separate LMS, backend or identity store.
- Reuse domain services from HTTP/MCP; enforce current course/lesson and learner/guardian scope server-side. AI output does not grant permissions or final grades.
- Distinguish source-present, tested locally, committed/pushed and deployed. Record exact scope and fixture limitations for each test run; do not sum unrelated runs.
- Keep history, specifications and approval decisions intact. Update the current summary and add dated evidence rather than rewriting a baseline as though it had always contained the new code.
- Check for concurrent edits before writing. Stage only the task's reviewed files. No deployment, production migration or CI/CD is authorised by documentation updates.

## Monorepo migration

- [Migration status and baseline](MONOREPO-MIGRATION.md)
- [Practice Ground documentation](../../apps/practice/docs/README.md)
- [Shared Tomy](../../packages/tomy/README.md)

- [Shared UI](../../packages/ui/README.md)

See the [affected-project CI/CD](CI-AFFECTED-PROJECTS.md) selection matrix and baseline.
