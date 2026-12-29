# Studytomy Portal API development

Reviewed on 24 December 2026 against Studytomy Portal `29bc930d29a98b5c7551b1683b8919fa8ac63cd0` and the recorded LearnHouse baseline `144c843b4a7910a3340b73e17f0f576afec4cb87`. The repository remains in local development.

## Existing behavior and scope

| Area | Before this change | Local change |
| --- | --- | --- |
| Python environment | Implemented in `apps/api/pyproject.toml` and `uv.lock` with Python 3.14.7, Ruff, pytest and xdist | BasedPyright 1.40.3 in the dev group. No new runtime packages. |
| Lint, formatting and type checks | Application lint implemented. Progressive formatting and type gates missing. | One explicit six-module scope for Ruff formatting and BasedPyright standard checks. Extend the list after fixing diagnostics in each new module. |
| Session lifecycle | Implemented in `src/core/events/database.py` with a yield dependency whose return annotation described the yielded value | An async iterator annotation and an early-exit close check. Transactions remain service-owned. |
| Tenant lookup | Implemented separately in consent, family, private files and offer routers | One lookup in `src/routers/studytomy/dependencies.py`. Only the four identical lookups were combined. Membership, MFA, role, guardian and subject checks remain with the existing services. |
| Error contracts | Partially typed in `src/services/studytomy/errors.py` | A typed dictionary describes existing required and optional detail fields. Existing HTTP statuses and omission rules are preserved. |
| Owner and staff directories | Organisation filtering implemented. Query count increased with distinct users on the page. | `src/services/studytomy/policies.py` selects only IDs and public UUIDs for the bounded tenant page. Pagination, ordering and missing-identity errors have regression tests. |
| Startup | API import also loaded the installation CLI, registered conversion commands and reconfigured standard streams | `src/core/events/autoinstall.py` imports the installer only when a fresh organisation needs bootstrap. Existing installations still refresh default roles. |

## Developer checks

Run from `apps/api`. The CI toolchain uses uv 0.12.13.

```sh
uv sync --frozen --python 3.14.7
uv lock --check
uv run --no-sync ruff check src --exclude src/tests
uv run --no-sync python -m scripts.check_api_format
uv run --no-sync basedpyright
uv run --no-sync pytest -q src/tests/studytomy/test_api_dependencies.py src/tests/studytomy/test_governance_queries.py src/tests/studytomy/test_domain_scaffolding.py
uv run --no-sync pytest -n 2 --dist worksteal -q -m "not studytomy_postgres and not ollama" --tb=short
```

The format check reads `[tool.basedpyright].include` and never writes files. Apply `uv run --no-sync ruff format <file>` to an individual opted-in module. Keep normal application lint active across `src`. Run PostgreSQL-marked suites separately, serially, with an explicitly provisioned disposable loopback `_test` database. Live Ollama calls remain opt-in. The benchmark worker requires Linux and a separately audited environment.

## Adding a domain

First check whether an existing LearnHouse router and service already support the requirement. For a new approved Studytomy domain, `uv run --no-sync python -m scripts.new_studytomy_domain lesson_notes` writes one router, one service and one cross-organisation test under their existing `src/*/studytomy` directories. The command refuses existing modules and invalid names. The router stays unregistered and the service denies access even for members.

1. Define the public projection and constrained request schema. Avoid exposing database models, answer keys or internal role data. Keep session-only operations on the session principal.
2. Resolve the organisation, enforce membership and check resource-specific authority before reading or writing. Pass the same request session into the service. Make mutations transactional, with the existing idempotency and event helpers where required.
3. Test authorised access, wrong organisation, wrong principal, validation and errors before registering the router in `src/router.py`. Add the new files to the progressive checks when they pass.
4. From the repository root run `bun run sdk:generate` and `bun run sdk:check`. Review the generated contract, authorisation tests and browser wrapper together. Never expose production OpenAPI as a shortcut.

## Local evidence

On the Windows development VM, the five-row synthetic owner page executed eight SQL statements before the change. The test now enforces at most two, including the ordered tenant-page query, and confirms neither password nor email is selected. The staff-scope test allows at most three including the owner lookup. Both use the normal async SQLModel session with SQLite fixtures. PostgreSQL latency and production load remain unverified.

The same 29 mastery, diagnostic-selection and objective-scoring cases ran with `pytest -n auto` and `PYTEST_XDIST_AUTO_NUM_WORKERS=2`. One run per revision measured 53.65 s before and 47.41 s after including process startup, with pytest reporting 37.42 s and 33.42 s respectively. These single observations under variable competing load cannot establish a general speedup.

An additional two-worker `--dist worksteal` run of those 29 cases and 13 new tests passed all 42. The focused route, event, query and dependency selection passed 88 tests with six skips. Seven scaffold tests also passed. These selections overlap. The progressive type and format checks and application Ruff lint passed. Full CI, browser acceptance and live database checks require separate evidence.

### FastAPI import and schema timing

Four fresh Python 3.14.7 processes ran in A/B/B/A order while the wider suite was running. Each used the same environment and a Python import hook to compile the nine changed application modules from either the baseline Git blobs (A) or local files (B), with the same libraries. Dotenv, demo mode and EE were disabled. Measurements use `time.perf_counter()` around `from app import app` and then `app.openapi()`. CPU seconds use `time.process_time()` around import only. No database lifespan, Redis, network server or production credentials were involved.

| Measure | Baseline | Modified |
| --- | --- | --- |
| Import wall seconds | 38.279, 26.336 | 41.610, 24.937 |
| Import process CPU seconds | 11.156, 11.656 | 11.016, 11.031 |
| OpenAPI wall seconds | 12.195, 13.399 | 10.151, 9.079 |
| Loaded modules | 2,739 and 2,740 | 2,704 both runs |
| CLI imported | Yes | No |

The import wall-time means were 32.31 s and 33.27 s. The process loaded fewer modules but these noisy observations do not establish a startup speedup. All four schema results had 731 paths and identical SHA-256 `88d3d84c2694f928eddbb477220d85f8299c0602c24b9c65f528b9ca7b038fc0` for `json.dumps(app.openapi(), sort_keys=True).encode()`. This is the raw application schema before SDK-specific transformations. A full startup benchmark would require disposable database and cache services.

## Update and recovery

During selective upstream adoption, reconcile the CLI import in `autoinstall.py` and session annotation in `database.py` with the candidate's lifespan and session API. Verify the four tenant lookups still share identical behaviour before retaining that helper. Repeat the query, access, type and SDK checks against the named candidate. The isolated parser lock has a separate [benchmark procedure](RAG-BENCHMARK.md).

This API change needs no database migration or backfill. To roll it back, revert the backend change together with any automation depending on its scripts and rerun `uv sync --frozen`, affected tests and SDK drift checks.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
