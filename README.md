# Studytomy

<img src="apps/web/public/studytomy-logo.png" alt="Studytomy" width="180" />

Studytomy helps learners study a topic and check their understanding with lessons and quizzes.
This repository contains the public website and Studytomy Portal, an educator-led learning platform built on LearnHouse Community Edition.

## Overview

Our initial educational focus is English, Maths and Science for Sri Lankan learners.
Educators choose the syllabus edition, review materials and decide what counts as evidence of learning.
Access to learner records depends on permissions and, for family access, verified relationships.

## Core Capabilities

- Visitors can try sample activities on the public website and follow links to sign in or register on Studytomy Portal.
- Learners can browse courses, open authorised lessons and submit quizzes and assignments.
- Educators can organise chapters, review teaching materials and assess work against a rubric.
- The [topic learning loop](docs/studytomy/TOPIC-LEARNING-LOOP.md) describes how learners should be able to answer a reviewed question, read a cited explanation and try a different question.
- Administrators manage membership, roles, groups and learning access within an organisation.

## Current Implementation Status

| Area | Evidence and limits |
| --- | --- |
| Website and Portal | Two Next.js applications share a workspace and build separately. |
| Course catalogue | Pagination was verified in production at [d336f3ef0](https://github.com/nirzaf/studytomyportal/commit/d336f3ef0a79d89827a06a0d8587ababe804d9a8). |
| Adaptive learning and AI | Source and focused tests exist. Educator review and permitted sources govern each rollout. |
| Family services and commerce | Partial. Guardian authority, payment handling and launch decisions need end-to-end evidence. |
| Virtual labs | Momentum is a bounded pilot awaiting scientific and classroom validation. |

The [implementation dashboard](docs/studytomy/12-project-status/README.md) separates code, verification, deployment and business approval.

## Architecture at a Glance

```mermaid
flowchart LR
  B[Bun 1.5 workspace] --> W[Static website]
  B --> P[Studytomy Portal]
  W -->|Public links| P
  W -->|Optional forms| S[Same-origin website endpoints]
  P --> A[FastAPI]
  P --> C[Collaboration server]
  A --> D[(PostgreSQL and pgvector)]
  A --> R[Redis]
  A --> F[Private content storage]
```

The website and Portal have separate releases, sessions and data.
The Portal API checks permissions and owns learning records.
See [application boundaries](docs/studytomy/ARCHITECTURE.md) for data flows, build outputs and dependency ownership.

## Repository Structure

| Path | Responsibility |
| --- | --- |
| [apps/website](apps/website/README.md) | Public pages and static export |
| [apps/web](apps/web/README.md) | Learner and staff interface |
| [apps/api](apps/api) | Domain services, migrations and tests |
| [apps/collab](apps/collab) | Shared editing with Hocuspocus and Yjs |
| [apps/cli](apps/cli/README.md) and [apps/e2e](apps/e2e/README.md) | Local setup and browser journeys |
| [packages](packages) | Generated API clients and renderers |
| [docs](docs/README.md) | Documentation site and engineering guides |

## Quick Start

Use Bun 1.5.0 and Node 26.13.0 for the same toolchain as CI.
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
