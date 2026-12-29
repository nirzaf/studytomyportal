# Studytomy Portal frontend contracts

The migration started at `29bc930d29a98b5c7551b1683b8919fa8ac63cd0` on the Studytomy fork. The recorded LearnHouse baseline is `144c843b`. The fork keeps the public service names and uses the generated FastAPI contract underneath them.

## What changed

- TypeScript services, hooks and components use type-only imports from `@services/api-sdk/types.gen`. Reuse a service's exported type in views. Use a direct alias for a complete schema. Use `Pick` for a deliberate subset and `Omit` for fields replaced by a local editor or view model. Use `Required` only where the consumer needs fully populated state, including server-populated defaults. Keep nullable responses distinct from absent properties.
- Eight Studytomy service modules use 87 generated operation references across privacy (26), family (22), readiness (14), content review (8), safeguarding (6), checkout (5), sharing (5) and adaptive learning (1). Shared review and governance helpers use the generated URL builder. The current adaptive attempt uses a generated path relative to its organisation. Direct calls retain the existing request options, session handling, cancellation, error translation, download and upload behaviour. These counts exclude calls in views and other service modules.
- `FamilyWorkspace.tsx` now submits the eligibility scopes `learning` and `independent_participation`, and the review outcome `review_required`, matching `StudyEligibilityDecisionCreate` in `apps/api/src/db/studytomy/family.py`. The previous UI values failed the server enum contract. The server still decides authorisation, eligibility and permitted control modes. The additional `learner_eligibility_review` capability defaults to false in the client fallback.

## Duplication measurement

Both scans use the same reference set of 829 public schemas in the baseline `packages/sdk/openapi.json`. For each tracked non-test `.ts` or `.tsx` file under `apps/web`, excluding generated SDK code, collect top-level named interfaces and object type aliases with at least three directly declared properties. Count a declaration once when its sorted property names equal a schema's sorted property names. This metric deliberately excludes anonymous objects, intersections, partial matches, nested types, enums and external SDK packages.

| Scope | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| All scanned web code | 196 | 1 | 99.5% |
| Services and shared types only | 122 | 1 | 99.2% |

Field names identify candidates. They do not establish semantic equivalence or measure network call migration. The remaining match is `UserSummary` in `services/messaging/messaging.ts`. Its fields coincide with a playground reaction user. The messaging endpoint supplies no corresponding named user schema, so coupling these domains would be misleading. The scan uses the public reference set for comparability and cannot measure every contract in the full generated SDK.

## Boundaries and checks

The generic `adaptiveRequest`, `guardianRequestClient` and `sharingRequest` callbacks retain their relative-path interfaces. Active guardian and sharing consumers call named operations. Adaptive callers supply generated paths scoped by their existing request context. Local projections remain useful where OpenAPI describes opaque objects, including question contents, AI editor blocks and role-specific views. An SDK type alone cannot validate untrusted JSON or authorise an action. Keep existing runtime checks, learner-safe projections, capability gates and server-side validation.

After changing FastAPI schemas, regenerate the SDK, inspect the contract diff, run the workspace type check and run the focused adapter checks from the repository root.

```sh
bun run sdk:generate
bun run sdk:check
bun run typecheck
cd apps/web
bun test --isolate ./tests/studytomy-sdk-adapters.test.mjs ./tests/studytomy-account-requests.test.mjs ./tests/studytomy-family-learning.test.mjs ./tests/account-privacy-route.test.mjs
```

The adapter tests exercise real request construction against controlled responses, including parallel session isolation, self-scoped consent, evidence transfers, idempotency, HTTP failures, cancellation signals and adaptive release scope. Live identity, storage and payment integration require separate environment checks. For selective LearnHouse updates, compare the incoming service signatures and repeat these checks. Roll back the adapter and view changes together before removing the generated dependency. This frontend change requires no database migration.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
