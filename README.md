# Studytomy

<img src="apps/web/public/studytomy-logo.png" alt="Studytomy" width="180" />

Studytomy helps students explore a concept, practise it and check their understanding. This monorepo contains three independently released learning experiences.

| Start here | What you can do | Source |
| --- | --- | --- |
| [Studytomy](https://studytomy.com/) | Try an interactive lesson or take a guided tour without an account. | [Website](apps/website/README.md) |
| [Studytomy Portal](https://lms.studytomy.com/) | Follow assigned courses, submit work and review progress. Educators manage content and assessment. | [Portal](apps/web/README.md) |
| [Practice Ground](https://practice.studytomy.com/) | Explore games and worked examples, then practise at your own pace. | [Practice](apps/practice/README.md) |

[Architecture](docs/studytomy/ARCHITECTURE.md) · [Local setup](docs/studytomy/DEVELOPER-WORKFLOW.md) · [Check a deployment](https://github.com/nirzaf/studytomyportal/releases) · [Contribute](CONTRIBUTING.md)

## Overview

The initial learning scope is English, Mathematics and Science for Sri Lankan learners. Studytomy Portal builds on LearnHouse Community Edition.
Educators choose the syllabus edition, review materials and decide what counts as evidence of learning.
Access to learner records depends on permissions and, for family access, verified relationships.

## Meet Tomy

Open **Ask Tomy → Voice settings → Study tips**. Pick a grade band or the teacher and parent option, then choose **Show a tip**. Select **Read this tip** to hear it. Choosing **Another tip** stops the current recording. You can also read silently.

The [shared Tomy package](packages/tomy/README.md) supplies the character, speech controls and 204 recorded tips. Automatic speech starts off on all three sites. Each site serves its own audio and remembers its own settings.

In the website and Portal **Quick challenge**, choose **Read to me** after an answer to hear Tomy react and explain it. The 38 reactions, follow-up clues and endings share one audio file. The browser selects the right part locally, keeping the chosen answer out of the request. The [offline generator](scripts/tomy-voice/README.md) receives approved scripts only.

## Current Implementation Status

| Area | Evidence and limits |
| --- | --- |
| Learning applications | Two Next.js frontends and a TanStack Start application share UI packages. Each release has its own checks and revision. |
| Course catalogue | Pagination was verified in production at [d336f3ef0](https://github.com/nirzaf/studytomyportal/commit/d336f3ef0a79d89827a06a0d8587ababe804d9a8). |
| Adaptive learning and AI | Source and focused tests exist. Educator review and permitted sources govern each rollout. |
| Family services and commerce | Partial. Guardian authority, payment handling and launch decisions need end-to-end evidence. |
| Virtual labs | Momentum is a bounded pilot awaiting scientific and classroom validation. |

The [implementation dashboard](docs/studytomy/12-project-status/README.md) separates code, verification, deployment and business approval.

The [Studytomy Portal playground](https://lms.studytomy.com/games) and [Practice Ground](https://practice.studytomy.com/games) share all 113 games. Try a guided challenge or [run Orbit Station in the virtual lab](https://lms.studytomy.com/games/orbit-station?mode=lab). Change a setting and compare your last two runs side by side. Portal scores and observations are ungraded and reset on reload. Practice Ground keeps its own progress and rewards.

## Monorepo architecture

```mermaid
flowchart TD
  Voice["Offline voice generator"] -->|Reviewed recordings| Tomy["packages/tomy"]
  UI["packages/ui"] --> Tomy
  UI --> Site
  UI --> LMS
  Tomy --> Site["Website · Next.js static export"]
  Tomy --> LMS["Studytomy Portal · Next.js"]
  Tomy --> Games["Practice Ground · TanStack Start"]
  Contracts["packages/learning-types"] --> Engine["packages/game-engine"]
  Engine --> Player["packages/game-player"]
  Player --> LMS
  Player --> Games
  LMS --> API["FastAPI"]
  LMS --> Collab["Yjs and Hocuspocus"]
  API --> DB[("PostgreSQL and pgvector")]
  API --> Cache[("Redis")]
  API --> Store["Private learning content"]
  Games --> Records["Practice records"]
  Games --> Worker["Practice narration Worker"]
```

The top arrows show code and assets included at build time. The lower arrows show runtime services. Sharing a character does not share accounts or student records. The Portal API checks the learner, organisation and resource on each protected request. [Follow the data flows](docs/studytomy/ARCHITECTURE.md) or [trace a topic check](docs/studytomy/TOPIC-LEARNING-LOOP.md).

## Repository Structure

| Path | Responsibility |
| --- | --- |
| [apps/website](apps/website/README.md) | Public pages and static export |
| [apps/practice](apps/practice/README.md) | Games, learning activities, Practice records and narration |
| [packages/game-engine](packages/game-engine/index.ts) and [packages/learning-types](packages/learning-types/index.ts) | Framework-independent sessions, game rules and learning contracts for the Portal and Practice Ground |
| [packages/game-player](packages/game-player/load.ts) | On-demand React scenes, optional 3D views, accessible controls and cover illustrations |
| [packages/tomy](packages/tomy/README.md) and [packages/ui](packages/ui/README.md) | Shared companion, narration and visual practice components |
| [scripts/tomy-voice](scripts/tomy-voice/README.md) | Private batch generation, validation and publication tooling |
| [apps/web](apps/web/README.md) | Learner and staff interface |
| [apps/api](apps/api) | Domain services, migrations and tests |
| [apps/collab](apps/collab) | Shared editing with Hocuspocus and Yjs |
| [apps/cli](apps/cli/README.md) and [apps/e2e](apps/e2e/README.md) | Local setup and browser journeys |
| [packages/api-sdk](packages/api-sdk/README.md) | Generated Portal API contract and clients |
| [docs](docs/README.md) | Documentation site and engineering guides |

## Quick Start

Use Bun 1.5.0 and Node 26. See the [developer workflow](docs/studytomy/DEVELOPER-WORKFLOW.md) for component versions.
Start with the public site, which requires no service credentials for browsing.

```sh
git clone https://github.com/nirzaf/studytomyportal.git
cd studytomyportal
bun install --frozen-lockfile
bun run check:shared
bun run test:website
bun run dev:website
```

Open [localhost on port 3002](http://localhost:3002).
The website uses direct contact links by default. See [optional website forms](apps/website/README.md#optional-website-forms) for configuration.
For Portal development, install the component dependencies and Python environment using the [developer workflow](docs/studytomy/DEVELOPER-WORKFLOW.md).
Use synthetic accounts and isolated databases.

### Work on another part of the repository

| Task | From the repository root |
| --- | --- |
| Start Practice on port 3003 | `bun run dev:practice` |
| Start the Portal frontend and SDK watcher | `bun run dev` |
| Start the three frontends together | `bun run dev:all` |
| Check shared Tomy behaviour and recording integrity | `bun run test:tomy` and `bun scripts/ci/check-tomy-boundaries.mjs` |
| Select local tests for the current diff | `bun run test:affected` |

The frontend commands leave the API, databases and collaboration server under separate control. Follow the [developer workflow](docs/studytomy/DEVELOPER-WORKFLOW.md) for services, independent lockfiles and full verification.

## From a change to a release

CI follows workspace dependencies. A Tomy change exercises all three applications. A website-only change can ship independently. For each target, the [deployment selector](docs/studytomy/CI-AFFECTED-PROJECTS.md) compares the candidate against the last verified public revision, so an earlier failed delivery remains visible.

After a deployment verifies its public revision, [GitHub Releases](https://github.com/nirzaf/studytomyportal/releases) records its target, change list, prior revision, workflow and recovery guidance. Match the **target and commit** when checking a rollout. The latest release may belong to a different application. See the [deployment guide](docs/studytomy/DEPLOYMENT.md).

## Documentation

- [Start by role or task](docs/studytomy/README.md)
- [Review content before publication](docs/studytomy/CONTENT-PUBLICATION-PATHS.md)
- [Run browser acceptance scenarios](docs/LOCAL_END_TO_END_TESTING.md)
- [Find documentation and historical evidence](docs/studytomy/INVENTORY.md)

## Roadmap

Prioritise same-version lesson checks, accessible recovery after interruptions and independent review of learner outcomes.
Agree on [curriculum scope](docs/studytomy/SRI-LANKA-DECISION-BASELINE.md) and [family service decisions](Studytomy-FAMILY-LEARNING-ATOMIC-IMPLEMENTATION-SPEC.md) before expanding a pilot.

## Contributing

Read [contributor guidance](CONTRIBUTING.md) and [agent instructions](AGENTS.md).
Run `bun run docs:verify` and the affected tests before submitting changes.
Include evidence of what you tested and any scenarios that still need verification.

## Security

Use the [private reporting procedure](SECURITY.md) for vulnerabilities.
Keep credentials, student records and private documents out of commits, screenshots and public issues.

## Licence

Studytomy Portal extends LearnHouse Community Edition under the [GNU AGPL v3](LICENSE).
Preserve copyright notices, attribution and corresponding-source obligations for modified network deployments.
Review third-party assets and educational content separately before redistribution.
Enterprise implementations require separate licensing. Studytomy branding and content remain subject to the client agreement. This repository grants no exclusive trademark rights.
