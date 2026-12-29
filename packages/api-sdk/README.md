# Studytomy Portal API client

This private Bun workspace follows the Community Edition FastAPI application. The published [LearnHouse SDK](../sdk) keeps its own filtered schema, curated methods and release process. The two packages share the [offline exporter](../sdk/scripts/export-openapi.mjs). The web app and its Docker image can still build from `apps/web` alone.

## Change an endpoint

1. Follow the [backend guide](../../docs/studytomy/API-PRODUCTIVITY.md). Define constrained Pydantic input, an authorised response projection and stable, unique operation IDs. Keep existing IDs, methods, URLs, nullability, defaults, error formats and permissions for existing clients. Include tests for denial, cross-organisation access and invalid input.
2. Install the [frozen dependencies](../../docs/studytomy/DEVELOPER-WORKFLOW.md). From the root, run the commands below. For continuous editing use `bun run sdk:watch` or `bun run dev`. Stop the watcher before running a separate generator.
3. Inspect the diff in `openapi.json`, generated functions, types and web bindings. Commit them with the endpoint and adapter tests. If the public API also changed, run `bun run --cwd packages/sdk generate` and `bun run --cwd packages/sdk generate:check`. Preserve its exclusions.

```sh
bun run sdk:generate
bun run sdk:check
bun run --cwd packages/api-sdk compatibility --base origin/main
bun run --cwd packages/api-sdk test
bun run typecheck
bun run test:affected
```

The exporter imports `app` in an isolated Python process, disables dotenv and Enterprise mode and calls `app.openapi()` without ASGI startup. No database, Redis, API credentials, external model or live schema endpoint are needed. Use `LEARNHOUSE_API_PYTHON` to select a prepared interpreter if necessary. The default is the local API virtual environment with a frozen uv fallback. Production schema exposure is unchanged.

The committed snapshot preserves FastAPI output. For code generation only, [contract.mjs](scripts/contract.mjs) supplies omitted parent path parameters for the existing assignment-task and webhook-event handlers. A new undeclared parameter outside that scope fails generation. Never edit `generated/`, either generated web file or the schema snapshot by hand.

## Use a generated client

For a trusted server-side workspace consumer, create a fresh client for each request. The operation owns the API prefix. Use a configured origin, never a host from a request header. Keep the token in the authenticated server context and pass it only to the intended API. The example assumes an authorised session and validated route parameters.

```ts
import {
  createPortalClient,
  apiReadCurrentAttemptApiV1StudytomyAdaptiveOrgsOrgUuidMeAttemptsCurrentGet as currentAttempt,
} from '@studytomy/api-sdk'

export function readAttempt(
  origin: string, token: string, org_uuid: string, activity: string, signal: AbortSignal,
) {
  const client = createPortalClient(origin, { token })
  return currentAttempt({
    client, path: { org_uuid }, signal,
    query: { source_activity_uuid: activity, purpose: 'diagnostic' },
  })
}
```

Handle `result.error`, transport failures and `result.response?.status` before reading data. A successful result can be null. Never log session headers, private responses or learner input. The generator follows the declared schemas. A generic object response or an undocumented error requires runtime checks. JSON dates and UUIDs remain strings. Keep monetary amounts in the units specified by the endpoint.

## Add a web service

Use the generated operation in the existing service module. Import types with `import type`. Expose the minimum projection needed by the caller. This example returns an unconsumed response so an existing service can apply its own status and body handling.

```ts
import { apiGetCourse } from '@services/api-sdk/operations.gen'
import { RequestBodyWithAuthHeader, secureFetch } from '@services/utils/ts/requests'

export function requestCourse(course_uuid: string, token: string, signal: AbortSignal) {
  const init = RequestBodyWithAuthHeader('GET', null, null, token)
  return apiGetCourse({ course_uuid }, { ...init, signal }, '', secureFetch)
}
```

- Supply raw path segments once. The adapter encodes each segment. Keep the existing query encoder for arrays, pagination, ordering and optional fields. The adapter checks path types and HTTP methods. The full workspace client additionally types body and query options.
- For SWR or React Query, use `.url(params, suffix)` in the existing fetcher or cache-key flow. Use the existing null key, `skipToken` or enabled condition until the scope is available. A URL builder makes no request. Preserve identity-aware cache invalidation and avoid starting a second fetch. Server-only gateways that need an absolute URL use `.serverUrl(params)`. Adaptive helpers use `.adaptive(params)` inside the existing organisation-bound request.
- Keep auth rotation and session cookies in the Next.js auth proxy. Preserve CSRF, no-store, redirect rules, idempotency headers, timeouts, validation details, refresh events and abort signals. Keep multipart boundaries browser-managed. For XHR progress, downloads, SSE and WebSockets retain the specialised transport and use a generated URL where the contract allows. Never configure a shared singleton with a user's credentials.
- Import privileged operations only from `@services/api-sdk/server.gen` in server modules. Its `server-only` import enforces the Next.js build boundary. Billing keys must stay in their existing server-only adapters. Route availability in a generated file does not confer deployment or licensing rights.
- Check [adapter coverage](../../docs/studytomy/SDK-TYPES.md) and test one successful request plus rejection, encoding, cancellation and session isolation. Contract types cannot grant access, hide answer keys or validate untrusted JSON by themselves.

## Diagnose CI failures

The generator accounts for every operation, validates internal references and requires nonempty responses and unique IDs. A drift failure lists the affected files. Reinstall from the lock and regenerate locally with the CI versions. The compatibility check reads a Git revision, falling back to the public SDK snapshot only for revisions predating this package. Fetch the comparison ref if Git cannot resolve it.

Removed endpoints, changed IDs, modified security, incompatible parameters and changed response or schema shapes need review. The comparison intentionally flags some safe changes too. Prefer additive endpoints and optional fields. For a genuine breaking change keep the old contract available, version the new behaviour and follow the project approval process. Never replace the comparison base to turn a failing check green. Re-run the contract suite and the authorised journeys after each selective upstream change. See [migration and recovery](../../docs/studytomy/PORTAL-SDK-MIGRATION.md).
