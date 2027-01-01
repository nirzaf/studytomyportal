# Studytomy monorepo developer workflow

Use the repository root for the commands below. The root install covers `apps/web`, `apps/website`, `apps/practice`, `packages/tomy` and `packages/ui`. The Portal image retains its standalone lock. Five other Bun installs have independent locks and the Python environment stays in `apps/api`. Use the Bun version in [`.bun-version`](../../.bun-version), Node 26 (match the exact `PRACTICE_NODE_VERSION` in the [Practice workflow](../../.github/workflows/practice.yml) for release artifacts), uv 0.12.13 and Python 3.14.7.

## Prepare a checkout

Run each install from the repository root on Windows, macOS or Linux.

```sh
bun install --frozen-lockfile
bun run check:shared
bun run --cwd apps/practice cf-typegen
bun install --cwd apps/collab --frozen-lockfile
bun install --cwd apps/cli --frozen-lockfile
bun install --cwd apps/e2e --frozen-lockfile
bun install --cwd docs --frozen-lockfile
bun install --cwd packages --frozen-lockfile
uv sync --project apps/api --frozen --python 3.14.7
bun run --cwd apps/e2e install-browsers
```

The last command installs the Chromium revision required by the browser guard tests. In a minimal Linux environment install the Playwright OS dependencies as in [CI](../../.github/workflows/ci-build.yml). If a Windows clone fails with `Filename too long`, use a shorter checkout path or Git's per-repository long-path setting during clone.

The Practice type generator creates local declarations for Cloudflare APIs. Run it before standalone Practice type checks, especially after a fresh checkout. A full Git history lets the release selector compare the original standalone Practice tree with the imported workspace.

## Daily commands

| Command | What runs |
| --- | --- |
| `bun run dev:practice` | Run Practice Ground on port 3003. See the [Practice guide](../../apps/practice/README.md). |
| `bun run dev:all` | Run all three frontends in parallel. Start any required backend services separately. |
| `bun run --cwd apps/practice check` | Generate and check curriculum data, run unit tests, type-check, lint and check formatting. |
| `bun run test:tomy` | Test the shared character package, pronunciation and catalogue selection. |
| `bun scripts/ci/check-tomy-boundaries.mjs` | Check shared package ownership, profile, dialogue and recording hashes. Pass `apps/website/out` after a website build to verify the staged files. |
| `bun run dev:website` | Preview the static website on port 3002. See the [website guide](../../apps/website/README.md). |
| `bun run docs:verify` | Check navigation, register, inventory and repository hygiene. See the [maintenance guide](MAINTENANCE.md). |
| `bun run dev` | Start the SDK watcher and Next.js on `127.0.0.1`. Stop both with Ctrl+C. |
| `bun run sdk:generate` | Export Community Edition OpenAPI offline and update the portal package and web bindings. |
| `bun run sdk:watch` | Regenerate on contract changes without starting a web server. |
| `bun run sdk:check` | Check committed output for drift, then type-check the package. |
| `bun run typecheck` | Run BasedPyright, SDK, web, CLI, collaboration and E2E checks. Next.js generates route declarations before Node runs the installed web TypeScript compiler in incremental mode. |
| `bun run lint` | Run web ESLint, API Ruff checks and the progressive Python formatting gate. |
| `bun run test:affected` | Select isolated test groups from the diff against `origin/main`. |
| `bun run test:api` | Run isolated API tests with SQLite. PostgreSQL and live Ollama tests have separate prerequisites. |
| `bun run test:web` | Run the existing web locale preparation and isolated web unit tests. |
| `bun run verify` | Run lint, type checks and all local groups including both SDKs, package builds, collaboration, CLI, browser guards, momentum pilot, documentation snippets and automation tests. |

For signed-in development, configure the web app for an existing **local** API. The root dev command leaves the database, cache, migrations, credentials and containers alone. For the CLI-managed local stack follow [the source setup](../../CONTRIBUTING.md) and run only `bun run sdk:watch` alongside it, since the CLI starts its own Next.js process. Stop concurrent writers before building or verifying.

After changing an endpoint run `bun run sdk:generate`, review the diff and run `bun run sdk:check`. To compare against the merge target locally, fetch its history and run `bun run --cwd packages/api-sdk compatibility --base origin/main`. The published LearnHouse SDK retains its existing release and snapshot checks under `packages/sdk`. A change affecting both surfaces must satisfy both sets of checks.

## Test selection and failures

- Preview with `bun run test:affected --dry-run`, choose a comparison ref with `--base <ref>`, or force every group with `--all`.
- [The selector](../../scripts/developer.mjs) compares the merge base against both staged and working changes and includes untracked files. Moves count on both sides. Component tests alone can stay within their component. An API source change selects API, SDK, web, public package and E2E guard suites. The renderer imports web sources directly, so web changes also exercise its package build. Unrecognized paths, an empty diff, Git failures and unavailable base history all fall back to all isolated suites.
- Independent groups run in two lanes. Locale generation and the dependent renderer build share a lane. A failed command stops that group and makes the final exit status nonzero. The runner prints the component and command so it can be reproduced directly. The API suite defaults to two local pytest workers. Set `PYTEST_XDIST_AUTO_NUM_WORKERS` to adjust the limit.
- For missing executables or modules repeat the corresponding frozen install. For stale generated output rerun generation and inspect changes before committing. For missing Next.js route types use `bun run typecheck` so `next typegen` runs first.
- On Windows the root API test runner waits up to 20 ms to connect to the intentionally unavailable loopback test cache. This avoids repeated two-second waits during request-heavy tests. Application configuration and Linux CI keep their existing connection behaviour. Use Linux for the complete API suite because some test modules import the POSIX `resource` module.
- Local verification does not start infrastructure or execute live learner journeys. Use only disposable local databases and synthetic accounts for the separate [browser suite](../../apps/e2e/README.md). Tests requiring private fixture paths, including the dependent guardian browser scenario, need their documented fixtures.

## Pull requests and recovery

[CI Build](../../.github/workflows/ci-build.yml) uses the [affected-project plan](CI-AFFECTED-PROJECTS.md) independently of local test selection. The contract job installs frozen dependencies, tests the selector, regenerates offline in check mode, compiles the SDK, checks compatibility against the pull request base and runs the package tests. Pushes compare against the previous commit recorded by GitHub. Manual runs compare against the first parent.

Bun caches contain downloaded dependencies. uv caches are keyed by the API lock. The public build reuses Next.js build cache entries within the same platform and toolchain. The disposable browser stack does not save its runtime configuration, credentials, storage state or database in these caches. CI keeps PostgreSQL, container builds, JavaScript budgets and synthetic teacher, learner and staff browser journeys separate from the unit suites.

Require **Full regression** and both [repository security checks](../../.github/workflows/repository-security.yml) on the exact candidate before merging. The regression job rejects failed, cancelled or unexpectedly skipped required dependencies. Security runs separately. A maintainer must configure required checks in GitHub rulesets for server-side enforcement. Workflow changes alone do not change branch permissions. Deployment runs separately after these checks pass on `main`, with each target’s deployment and environment protections; see [Studytomy deployment](DEPLOYMENT.md).

For comparison, the [main build on 23 December 2026](https://github.com/nirzaf/studytomyportal/actions/runs/51332620266) at `29bc930d29a98b5c7551b1683b8919fa8ac63cd0` completed 16 jobs in 328 seconds including queue time. API tests took 212 seconds, web tests 110 seconds, web build 91 seconds and browser acceptance 219 seconds from job start to completion. Compare the same event type, cache state and runner class. These timings do not establish a speedup.

To roll back orchestration, revert the developer command and CI changes together and use the component scripts from the [root README](../../README.md). Keep the SDK drift and compatibility checks in place while web consumers still import generated bindings. The orchestration change requires no database rollback.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
