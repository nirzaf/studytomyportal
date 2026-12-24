# Studytomy Portal API migration

## Recovery point and scope

The 24 December 2026 review starts at `29bc930d29a98b5c7551b1683b8919fa8ac63cd0` on main, fetched from origin. Local checkpoint `checkpoint/pre-portal-sdk-29bc930d` and feature branch `feature/portal-generated-sdk` point back to this commit. The adopted LearnHouse baseline remains `144c843b4a7910a3340b73e17f0f576afec4cb87`. See [selective changes](LEARNHOUSE-2.0.1-SELECTIVE.md). There is no database migration or runtime platform change in this plan.

## Baseline

| Area | Status before work | Evidence |
| --- | --- | --- |
| Community Edition HTTP surface | Implemented | Offline import of apps/api/app.py with Enterprise disabled yields 868 operations on 731 paths, 868 unique operation IDs and 875 component schemas. OpenAPI exposure remains development-only. Middleware covers CORS, CSRF and body limits. |
| Public SDK | Partial | packages/sdk/scripts/generate.mjs already generates types from 818 operations, 686 paths and 829 schemas after filtering private prefixes. Its manually curated resources are an independent public API. |
| Portal request integration | Partial | apps/web/services/utils/ts/requests.ts constructs per-call headers, cookies, no-store options and multipart bodies. secureFetch checks getAPIUrl(), including the relative custom-domain proxy. errorHandling, session markers and auth events handle existing failure behavior. Some services read a raw Response or stream. |
| Typed internal SDK and drift gate | Missing | No private portal workspace or generated request bindings. Public generation checks cover the filtered SDK only. |
| Backend and CI | Partial | apps/api/pyproject.toml and .github/workflows/ci-build.yml already use uv, Ruff, pytest-xdist and independent jobs. Repository security is separate. No deployment workflow. |
| Cross-role acceptance and speed targets | Unverified | Historical [implementation status](IMPLEMENTATION-STATUS.md) is not current acceptance. Exercise existing synthetic tests and compare like-for-like runs. |

Recreate the inventory with installed web dependencies and `node scripts/portal-inventory.mjs --full` at this revision of the script. The public OpenAPI document is the endpoint and wire-schema inventory. The report adds file and line locations for declarations and calls. From 1,255 tracked web JS/TS files excluding tests and generated SDK code, the AST scan found 1,572 named interfaces/type aliases, 302 in services, 104 inline object declarations matching an API schema name and 90 also matching its field names. Matching names alone do not establish type or permission equivalence. The scan identified 914 request or data hook sites including 460 direct fetch/secureFetch sites in services. These include dynamic, specialized and non-API traffic.

## Acceptance checklist

- Repeat the offline export with no real credentials, server, database or external model. Check full operation coverage, serialized bytes and SDK compilation.
- Preserve public resource methods and FastAPI operation IDs. Require review of incompatible schemas. Keep secrets, tokens and per-tenant headers out of generated source and shared mutable state.
- Migrate domain services incrementally, starting with adaptive learning. Keep presentation models, authorization-sensitive projections, specialized transports and unsupported endpoints explicit.
- Verify generated and legacy calls against synthetic fixtures, including validation, streamed bodies, role boundaries and SSR. Preserve existing security and regression suites.
- Measure build and feedback costs, record any failures, and review generated diffs before merging. No release or deployment is part of this work.
