[Home](../../README.md) › [Documentation](README.md) › Architecture

# How the independently operated applications fit together

[Source baseline](https://github.com/nirzaf/studytomyportal/tree/1e1a3f2fc9916847f16fc3ef0d7b00c4861ec070) · [Migration evidence](MONOREPO-MIGRATION.md) · [Deployment records](https://github.com/nirzaf/studytomyportal/releases)

The root workspace supplies build inputs to three frontends. A package import shares code. Access to an account, a submitted answer or a protected document still requires the owning application's authorisation.

## Workspaces and deployable outputs

The [root manifest](../../package.json) and [lock](../../bun.lock) install the Next.js website and Portal, TanStack Start Practice, and the Tomy, UI, game engine and learning types packages with Bun 1.5.0. [check-shared](../../scripts/check-shared.mjs) compares physical resolutions for React, Next.js, Tailwind and type packages with the standalone Portal versions. Each frontend builds and serves its own assets.

| Component | Source of dependencies | Output and ownership |
| --- | --- | --- |
| Website | [Website manifest](../../apps/website/package.json), root lock | [Static export](../../apps/website/next.config.mjs) under `apps/website/out`. Website operators own form submissions. |
| Practice Ground | [Practice manifest](../../apps/practice/package.json), root lock | Vite builds a Hostinger site and separate Cloudflare output. The [Practice workflow](../../.github/workflows/practice.yml) checks and publishes each artifact independently. |
| Shared games | [Engine](../../packages/game-engine/index.ts), [learning types](../../packages/learning-types/index.ts) | Framework-independent actions, session state, hints, adaptive reviews and scoring. Both apps bundle the same rules. |
| Tomy and UI | [Companion](../../packages/tomy/README.md), [visual practice](../../packages/ui/README.md) | TypeScript, styles, character art and static recordings bundled by consumers. No shared login or runtime server. |
| Portal | [Web manifest](../../apps/web/package.json), [standalone lock](../../apps/web/bun.lock) for image builds | Next.js server and browser assets. The [combined image](../../Dockerfile) excludes the public site. |
| API | [Python project](../../apps/api/pyproject.toml), [uv lock](../../apps/api/uv.lock) | FastAPI services own Portal data and authorisation. |
| Collaboration | [Source entry](../../apps/collab/src/index.ts), [lock](../../apps/collab/bun.lock) | TypeScript compiles during the build. Node runs the server. |
| Tooling | [CLI](../../apps/cli/package.json), [E2E](../../apps/e2e/package.json), [docs](../package.json), [packages](../../packages/package.json) | Independent frozen installs. Use [lockfile checks](../../scripts/lockfiles.sh) after manifest edits. |

Manifests and locks are the dependency inventory. The [earlier README](https://github.com/nirzaf/studytomyportal/blob/d336f3ef0a79d89827a06a0d8587ababe804d9a8/README.md) preserves the historical dependency tables, original product journeys and proposals.

## Shared games, playground and virtual lab

Both hosts expose `/games` and `/games/<gameId>`. The [ID allowlist](../../packages/game-engine/ids.ts) and [learning contracts](../../packages/learning-types/index.ts) constrain game definitions. The [pure engine](../../packages/game-engine/index.ts) applies controls, hints, feedback, adaptive reviews, rewards and bonus rules. Its entry point has no framework, registry, network or storage dependencies.

The [React player](../../packages/game-player/load.ts) loads the requested rules and scene using explicit dynamic imports. Flat pictures work without WebGL. Compatible devices can switch to an optional 3D model where provided. Each host stages its own illustrations from the shared covers directory. The [Portal gallery](../../apps/web/components/Studytomy/Games/Playground.tsx) uses a small [generated index](../../packages/game-engine/catalogue.ts) derived from Practice lesson metadata and cover hashes. Run `bun run --cwd apps/practice games:specs` after changing a game, its curriculum placement or its artwork.

The [Portal player](../../apps/web/components/Studytomy/Games/GameStudio.tsx) keeps a guided session and a separate [experiment](../../packages/game-engine/lab.ts) in memory. Open `/games/orbit-station?mode=lab` to start in the virtual lab. Choose any of eight core scenarios and compare the last two distinct runs. Resetting or changing a scenario clears the notebook. Switching modes preserves the challenge. Reloading clears both. Plank Bridge Builders retains the original guided bridge drawing and keyboard controls. This is a new Studytomy UI over the LearnHouse Community Edition baseline `144c843b`. It changes no course, grade or authentication API.

[Practice Ground](../../apps/practice/components/learning/games/game-player.tsx) retains lesson narration, profile saves and rewards. Neither host transfers game results to the other or converts scores into course grades. Use `bun run check:shared` for package resolution, the [catalogue tests](../../apps/practice/lib/games/catalogue.test.ts) for parity and the [Portal browser journeys](../../apps/e2e/features/studytomy/tests/29-game-playground.spec.ts) for both modes.

## From an approved script to playback

```mermaid
flowchart LR
  Text["Approved tips, challenge lines and voice profile"] --> Batch["Isolated CPU worker"]
  Batch --> Cache["Persistent recordings and receipts"]
  Cache --> Verify["Decode and validate each MP3"]
  Verify --> Tips["204 individual tips and manifest"]
  Verify --> Replies["38 challenge lines with offsets in one MP3"]
  Replies --> Next["Next.js staging for website and Portal"]
  Tips --> Next
  Tips --> Vite["Vite staging for Practice"]
  Next --> Local["Same-origin playback"]
  Vite --> Local
```

The [offline generator](../../scripts/tomy-voice/README.md) uses a fixed input catalogue. CI verifies both manifests and audio hashes without running inference. The website and Portal select a reaction and its explanation locally. Practice keeps its own game recordings and uses the published lesson grade to suggest a tip band. A profile or spoken-text change requires new matching assets. A worker outage does not invalidate the recordings already deployed.

The Practice narration Worker is a separate Cloudflare deployment. It has its own release identity and provider preflight. The offline generator has no public inference route. Neither the Portal nor the website depends on another site's availability to play a packaged tip.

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

The [website workflow](../../.github/workflows/website.yml) checks the static export. The [build workflow](../../.github/workflows/ci-build.yml) tests application components. The [Practice workflow](../../.github/workflows/practice.yml) validates the game client, records and Worker. [Affected-project selection](CI-AFFECTED-PROJECTS.md) and the [release gates](DEPLOYMENT.md) determine which artifacts can ship. For Portal releases record the exact revision, image and rollback target, verify a database backup, review migrations and check service health plus the signed-in journey. A backup listing alone cannot establish recoverability.

---

[← Developer workflow](DEVELOPER-WORKFLOW.md) · [Documentation](README.md) · [Status →](12-project-status/README.md)

Related reading includes the [dated architecture inventory](AGENT-ARCHITECTURE-GUIDE.md), [operations guide](OPERATIONS.md) and [telemetry policy](TELEMETRY.md).
