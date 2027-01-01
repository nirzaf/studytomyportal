[Home](../../README.md) › [Documentation](README.md) › Architecture

# How the independently operated applications fit together

Source reviewed on 2026-12-27 at [d336f3ef0](https://github.com/nirzaf/studytomyportal/tree/d336f3ef0a79d89827a06a0d8587ababe804d9a8).

## Workspaces and deployable outputs

The [root manifest](../../package.json) and [lock](../../bun.lock) install two Next.js apps together with Bun 1.5.0. [check-shared](../../scripts/check-shared.mjs) compares physical resolutions for React, Next.js, Tailwind and type packages with the standalone Portal versions. Neither application imports the other's runtime.

| Component | Source of dependencies | Output and ownership |
| --- | --- | --- |
| Website | [Website manifest](../../apps/website/package.json), root lock | [Static export](../../apps/website/next.config.mjs) under `apps/website/out`. Website operators own form submissions. |
| Portal | [Web manifest](../../apps/web/package.json), [standalone lock](../../apps/web/bun.lock) for image builds | Next.js server and browser assets. The [combined image](../../Dockerfile) excludes the public site. |
| API | [Python project](../../apps/api/pyproject.toml), [uv lock](../../apps/api/uv.lock) | FastAPI services own Portal data and authorisation. |
| Collaboration | [Source entry](../../apps/collab/src/index.ts), [lock](../../apps/collab/bun.lock) | TypeScript compiles during the build. Node runs the server. |
| Tooling | [CLI](../../apps/cli/package.json), [E2E](../../apps/e2e/package.json), [docs](../package.json), [packages](../../packages/package.json) | Independent frozen installs. Use [lockfile checks](../../scripts/lockfiles.sh) after manifest edits. |

Manifests and locks are the dependency inventory. The [earlier README](https://github.com/nirzaf/studytomyportal/blob/d336f3ef0a79d89827a06a0d8587ababe804d9a8/README.md) preserves the historical dependency tables, original product journeys and proposals.

## Trust boundaries

[Public destinations](../../apps/website/src/config/portal.ts) allow fixed links to the LMS. The public site uses direct contact links by default. If enabled, [website forms](../../apps/website/src/lib/api.ts) submit to fixed same-origin paths without credentials or redirects. Website configuration is public in browser bundles. Keep service secrets on the owning backend. A website visit carries no Portal authority. The LMS authenticates the user and authorises each operation against the organisation and resource.

```mermaid
flowchart TD
  E[Educator] --> V[Review lesson and approved material]
  V --> F[Released lesson version]
  F --> Q[Server scores topic check]
  Q -->|Needs help| G[Retrieve authorized evidence]
  G --> H[Cited explanation or reviewed fallback]
  H --> R[Different reviewed retry]
  R --> Q
  Q -->|Meets criteria| T[Topic outcome]
  Q --> L[Attempt history]
  T --> L
  L --> A[Scoped staff review]
```

This diagram describes the [acceptance target](TOPIC-LEARNING-LOOP.md). The [router](../../apps/api/src/router.py) mounts [adaptive handlers](../../apps/api/src/routers/studytomy/adaptive.py) under `/studytomy/adaptive`. GET and POST on `/orgs/{org_uuid}/me/topic-check` delegate to [read_topic_check and submit_topic_check](../../apps/api/src/services/studytomy/topic_check.py). Check membership, release access, retry history and fallback behaviour against the [browser scenario](../../apps/e2e/features/studytomy/tests/21-managed-pdf-topic-check-live.spec.ts).

[CourseChapter](../../apps/api/src/db/courses/course_chapters.py) orders chapters within a course and organisation. [Activities](../../apps/api/src/db/courses/activities.py) hold lesson content. [Evidence](../../apps/api/src/db/studytomy/adaptive_evidence.py) and [reports](../../apps/api/src/db/studytomy/adaptive_reports.py) require separate review and disclosure checks. Verify schema changes against [Alembic revisions](../../apps/api/migrations/versions) and [rollback guidance](MIGRATION-AND-ROLLBACK.md).

[Private syllabus ingestion](SYLLABUS-KNOWLEDGE-LIBRARY.md) requires rights, approved use and source review. [Grounding](../../apps/api/src/services/studytomy/grounding.py) limits retrieval to permitted evidence. Recheck permissions at delivery. Generated drafts require educator review and cannot grant access or determine final grades.

## Operations

The [website workflow](../../.github/workflows/website.yml) checks the static export. The [build workflow](../../.github/workflows/ci-build.yml) tests application components. Release each application independently with explicit approval. For Portal releases record the exact revision, image and rollback target, verify a database backup, review migrations and check service health plus the signed-in journey. A backup listing alone cannot establish recoverability.

---

[← Developer workflow](DEVELOPER-WORKFLOW.md) · [Documentation](README.md) · [Status →](12-project-status/README.md)

Related reading includes the [dated architecture inventory](AGENT-ARCHITECTURE-GUIDE.md), [operations guide](OPERATIONS.md) and [telemetry policy](TELEMETRY.md).

## Monorepo migration target

The history-preserving import and workspace migration are tracked in
[the migration checkpoint](MONOREPO-MIGRATION.md). The following diagram
shows the intended independently deployed structure; it is not a claim
of completed acceptance or authorised cutover.

```mermaid
flowchart TD
    R["studytomyportal"]
    R --> A["apps"]
    R --> P["packages"]
    R --> D["Infrastructure & CI/CD"]
    A --> W["website · Next.js"]
    A --> L["web · LMS"]
    A --> G["practice · TanStack Start"]
    A --> B["api · FastAPI"]
    P --> T["Shared Tomy"]
    P --> U["Shared UI"]
    P --> S["API SDK"]
    T --> W
    T --> L
    T --> G
    U --> T
    U --> W
    U --> L
    W --> X["studytomy.com"]
    L --> Y["lms.studytomy.com"]
    G --> Z["practice.studytomy.com"]
```

Existing collaboration, labs, E2E, CLI, packages and documentation tooling
remain intact. No new data-sharing service or identity store is introduced.
