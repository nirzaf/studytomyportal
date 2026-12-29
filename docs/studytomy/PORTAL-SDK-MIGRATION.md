# Studytomy Portal API migration

> Historical evidence. See the [implementation dashboard](12-project-status/README.md) for the current review and remaining acceptance checks.

## Recovery point and scope

The 24 December 2026 review starts at `29bc930d29a98b5c7551b1683b8919fa8ac63cd0` on main, fetched from origin. Local checkpoint `checkpoint/pre-portal-sdk-29bc930d` and feature branch `feature/portal-generated-sdk` point back to this commit. The adopted LearnHouse baseline remains `144c843b4a7910a3340b73e17f0f576afec4cb87`. See [selective changes](LEARNHOUSE-2.0.1-SELECTIVE.md). There is no database migration or runtime platform change in this plan.

## Baseline

| Area | Status before work | Evidence |
| --- | --- | --- |
| Community Edition HTTP surface | Implemented | Offline import of apps/api/app.py with Enterprise disabled yields 868 operations on 731 paths, 868 unique operation IDs and 875 component schemas. OpenAPI exposure remains development-only. Middleware covers CORS, CSRF and body limits. |
| Public SDK | Partial | packages/sdk/scripts/generate.mjs already generates types from 818 operations, 686 paths and 829 schemas after filtering private prefixes. Its manually curated resources are an independent public API. |
| Portal request integration | Partial | apps/web/services/utils/ts/requests.ts constructs per-call headers, cookies, no-store options and multipart bodies. secureFetch checks getAPIUrl(), including the relative custom-domain proxy. errorHandling, session markers and auth events handle existing failure behaviour. Some services read a raw Response or stream. |
| Typed internal SDK and drift gate | Missing | No private portal workspace or generated request bindings. Public generation checks cover the filtered SDK only. |
| Backend and CI | Partial | apps/api/pyproject.toml and .github/workflows/ci-build.yml already use uv, Ruff, pytest-xdist and independent jobs. Repository security is separate. No deployment workflow. |
| Cross-role acceptance and speed targets | Unverified | Historical [implementation status](IMPLEMENTATION-STATUS.md) is not current acceptance. Exercise existing synthetic tests and compare like-for-like runs. |

Recreate the inventory with installed web dependencies and `node scripts/portal-inventory.mjs --full` at this revision of the script. The public OpenAPI document is the endpoint and wire-schema inventory. The report adds file and line locations for declarations and calls. From 1,255 tracked web JS/TS files excluding tests and generated SDK code, the AST scan found 1,572 named interfaces/type aliases, 302 in services, 104 inline object declarations matching an API schema name and 90 also matching its field names. Matching names alone do not establish type or permission equivalence. The scan identified 914 request or data hook sites including 460 direct fetch/secureFetch sites in services. These include dynamic, specialised and non-API traffic.

## Acceptance checklist

- Repeat the offline export with no real credentials, server, database or external model. Check full operation coverage, serialised bytes and SDK compilation.
- Preserve public resource methods and FastAPI operation IDs. Require review of incompatible schemas. Keep secrets, tokens and per-tenant headers out of generated source and shared mutable state.
- Migrate domain services incrementally, starting with adaptive learning. Keep presentation models, authorisation-sensitive projections, specialised transports and unsupported endpoints explicit.
- Verify generated and legacy calls against synthetic fixtures, including validation, streamed bodies, role boundaries and SSR. Preserve existing security and regression suites.
- Measure build and feedback costs, record any failures, and review generated diffs before merging. No release or deployment is part of this work.

## Implementation and coverage

The [private SDK](../../packages/api-sdk/README.md) generates all 868 HTTP operations, including 875 component schemas on 731 paths. Each FastAPI operation ID maps to exactly one function in the generated client. Generation checks duplicate IDs, unresolved references, unexpected route parameters, missing responses and missing bindings. The raw FastAPI schema had the same hash before and after the service changes. The public LearnHouse snapshot retains 818 operations. This first comparison uses the existing public snapshot because the starting revision has no private snapshot. Later comparisons use the full private snapshot.

The web app receives 816 browser-safe API route bindings and 50 server-only bindings. The two remaining GET and HEAD operations serve local content outside the API prefix. The workspace client still covers them. The web transport builds request URLs at call time, escapes raw path segments, preserves the existing query encoder and accepts the caller's request options and fetch implementation. Web adapters return native responses for existing parsers. SWR and React Query keep their existing caches. No public schema endpoint, new client runtime dependency, new identity store, Enterprise implementation or database migration was added.

Reproduce the web inventory from the repository root after installing web dependencies. Both commands use the unchanged public schema reference. Append `--full` for locations, operation IDs and field-set matches.

```sh
node scripts/portal-inventory.mjs --ref 29bc930d29a98b5c7551b1683b8919fa8ac63cd0
node scripts/portal-inventory.mjs
```

| Measurement | Before | After | Interpretation |
| --- | ---: | ---: | --- |
| Service calls using fetch or secureFetch directly | 460 | 45 | 415 fewer direct calls, a 90.2% reduction |
| Web calls using fetch or secureFetch directly, including services | 618 | 176 | 442 fewer direct calls, a 71.5% reduction |
| Generated operation calls, including URL and adaptive builders | 0 | 777 | 505 in services. These include URL construction without a network request. |
| Same schema name and matching field set | 90 | 1 | 98.9% reduction |
| Object declarations with at least three fields matching any schema | 196 | 1 | 99.5% reduction. See [method and remaining candidate](SDK-TYPES.md). |

The 90.2% figure measures replacement of direct calls in the service layer. Several remaining fetches already use a generated URL. Some functions select multiple operations or send no request until an action is confirmed. Counting each use as a distinct migrated endpoint would overstate coverage. The inventory cannot prove that every dynamic call or manual view model is interchangeable with a generated operation.

### Boundaries and exceptions

| Case | Reason and verification |
| --- | --- |
| Adaptive assessment, guardian and learner requests | The wrappers preserve organisation scope, idempotency, stale-version handling and cancellation. Callers use generated paths. Existing relative-path interfaces remain for compatibility. Account, assessment, sharing and certificate tests exercise them. |
| AI, messaging and media | SSE readers, Yjs WebSockets, upload progress, binary bodies and signed downloads retain their transports. Generated paths are used for supported HTTP contracts. Service tests cover split AI events, abort signals, multipart bodies, media URLs and download bytes. |
| Authentication and Next.js routes | Token rotation, identity callbacks, CSRF, the custom-domain proxy, MFA cookies and same-origin billing gateways keep their existing transport. Session and signup tests check headers, cookies and allowed fields. The protected API-token schema download is excluded from FastAPI discovery. |
| Private or absent contracts | The browser cannot import server-only pack operations. The cloud-only plan update, disabled demo client, Enterprise SSO, audit and superadmin paths, external providers and analytics keep their existing gates. No replacement was inferred for legacy quiz, chapter metadata, organisation admin or assignment-list paths without a matching operation. Existing analytics and billing tests still exercise exclusions and server-only headers. Unsupported live integrations remain unverified. |
| Presentation and partial schemas | Editor drafts, streaming events, opaque JSON, role-specific views and error parsing remain explicit. A generated type cannot supply an omitted schema or establish authorisation. Tenant separation, privacy and answer confidentiality remain enforced in FastAPI. |

## Measurements and verification

The [backend measurements](API-PRODUCTIVITY.md) include the import procedure and raw schema digest. A five-owner page went from eight SQL queries to two. A two-worker sample of 29 identical Python tests took 53.65 s before and 47.41 s after, including process startup. Import wall time averaged 32.31 s before and 33.27 s after. Loading fewer modules did not yield a measurable wall-time gain in that sample.

| Check | Baseline | Migration observation | Limits |
| --- | --- | --- | --- |
| Windows web unit command | 134.24 s, 932 passed, 3 timeouts | 23.76 s, 949 passed at the adapter review | Different test counts and load. The timeouts preclude a speedup claim. |
| Windows TypeScript with fresh incremental metadata | 87.56 s, 10 missing image-type errors | 57.19 s, passed after Next.js declarations were available | Run type generation first on a clean checkout. |
| Windows public production build | 358.38 s | 217.31 s | Second run had a warm Next.js cache. |
| CI Build including queue | [328 s on main](https://github.com/nirzaf/studytomyportal/actions/runs/51332620266) | [296 s on the first green candidate](https://github.com/nirzaf/studytomyportal/actions/runs/51564401244) | Different events, hosted runner load, additional contract job and browser coverage. |
| CI Build with all adapters including queue | 328 s | [389 s](https://github.com/nirzaf/studytomyportal/actions/runs/51566900844) | The API job started 114 s after workflow creation and took 266 s. The suite reported 11,111 passes and 22 skips. |
| CI web build and browser job | 91 s and 219 s | 47 s and 208 s | Job durations include setup. The candidate ran 11 browser cases. |

### Matched web tests and bundle measurements

The [complete adapter revision](https://github.com/nirzaf/studytomyportal/actions/runs/51566900844) at `e9bb9cdc` passed 950 web tests locally in 43.01 s including locale preparation. Web CI also passed all 950. On the same Windows host, 131 byte-identical test files were selected by comparing file hashes from the baseline and candidate. Bun 1.4.5 ran `bun test --isolate` with those paths, the same frozen web dependencies and the same 5 s timeout. Each successful run executed 912 tests with 19,279 assertions.

| Run order | Baseline seconds | Candidate seconds |
| --- | ---: | ---: |
| First successful pair, candidate then baseline | 37.65 | 44.01 |
| Repeated, baseline then candidate | 29.12 | 20.90 |
| Repeated, candidate then baseline | 21.33 | 23.07 |
| Mean of three completed runs each | 29.37 | 29.33 |

The initial baseline archive lacked generated locales. The initial candidate also had three timeouts under load. Both failed attempts are excluded from the means. After preparing locales, the matched runs used separate source directories on the same VM with variable competing load. The variation between runs exceeded the mean difference. There is no evidence for a 30–50% overall local improvement.

Compared with main, the ten route bundles on `e9bb9cdc` increased by 10.61–10.73 KiB gzip. These routes share the generated operation factories and path strings. Type-only imports disappear at build time. All ten routes passed the existing size budgets. The deployed effect on load time and hydration is unknown. Hosted job queue times and build caches varied. Use the linked runs for individual job results. No general CI speedup is claimed.

### Platform limits

The broad Windows API run overlapped implementation. A subsequent rerun of its 24 affected files on the finished backend had 533 passes, 96 failures and two collection errors. Repeating with a shorter temporary directory gave 579 passes, 50 failures and the same collection errors. The two modules require POSIX `resource`. The remaining failures included course conversion, copy and migration paths, three file-permission checks and a provider cache timestamp check. Some logs explicitly reported Windows path limits. The cause of every conversion failure is unresolved. All 17 files with remaining failed assertions were unchanged from the baseline. Use Linux CI for the full supported run. Keep the Windows failures visible when reproducing the suite.

Use the latest checks on [PR 76](https://github.com/nirzaf/studytomyportal/pull/76) for the final revision. The earlier green run exercised API, database persistence and migration checks, public packages, web builds, synthetic teacher, learner and staff browser journeys, and container smoke tests. Separate scans cover dependencies and secrets. The Windows API suite also encountered POSIX-only imports and path-length failures. Live model calls, payment-provider transactions and a private-data guardian browser journey are outside the synthetic fixtures. These results do not establish production readiness.

## Updating and rolling back

For a selective LearnHouse change follow [upstream monitoring](UPSTREAM-MONITORING.md), including licensing and approval. Compare the router registrations and public SDK filtering against the named upstream SHA. Keep Studytomy service wrappers, generated artefacts and progressive checks isolated. Re-export both surfaces, review ID and wire changes, then run the [developer checks](DEVELOPER-WORKFLOW.md), full CI, role journeys, budgets and security scans.

To recover before merging, use a separate worktree at the checkpoint or the full baseline SHA. After a merge, revert the merge commit against its first parent in a reviewed recovery branch. Keep the web adapters, SDK, workflow and dependency locks in sync. Reinstall frozen dependencies, run the baseline component builds, tests and security checks and separately retain any required dependency fixes. No data rollback, backfill or deployment is involved.
