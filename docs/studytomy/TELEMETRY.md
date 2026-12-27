# Studytomy Portal telemetry

The three servers export traces, metrics and trace-linked logs to Loglane via
OpenTelemetry over HTTP/protobuf. Browser code receives no ingest credentials.

| Service name | Runtime | Local environment file | Health request |
| --- | --- | --- | --- |
| `studytomy-api` | Python, FastAPI | `apps/api/.env` | `GET /api/v1/health` |
| `studytomy-web` | TypeScript, Next.js on Node.js | `apps/web/.env.local` | `GET /api/health` |
| `studytomy-collab` | TypeScript, Hocuspocus on Node.js | `apps/collab/.env` | `GET /health` |

## Configure a server

Use the ignored environment file or inject these variables into the running
server through its secret store. Replace the placeholders before starting it.

```dotenv
OTEL_SERVICE_NAME=<service name from the table>
OTEL_EXPORTER_OTLP_ENDPOINT=https://otel.logs.studytomy.com
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
OTEL_EXPORTER_OTLP_HEADERS=x-loglane-token=<ingest token>,x-loglane-dataset=my-app
OTEL_RESOURCE_ATTRIBUTES=deployment.environment=development,service.version=1.4.4
```

Set the environment and version to match the release. Each SDK appends
`/v1/traces`, `/v1/logs` and `/v1/metrics` to the base URL. Keep the read API key
in the user's MCP configuration. Never use a `NEXT_PUBLIC_` variable for either key.
For a standalone Next.js build, supply the variables to the Node process at runtime.
Restart the service after changing its configuration. To disable export, remove
the endpoint or set `OTEL_SDK_DISABLED=true` and restart.

## Check a request

1. Start the service and request its health route. The API health check needs
   a reachable PostgreSQL database.
2. In [Loglane](https://logs.studytomy.com), open **Explore**, select **my-app**
   and the last 15 minutes, then filter `$metadata.service` by the service name.
   Allow a minute or two for indexing.
3. Open the request trace and match the HTTP status and span ID to its
   `HTTP request completed` log. The API trace should include a database read.
   The same events are available via the `loglane` MCP tool `tools.telemetryQuery`.

Next.js supplies web request spans. The SDK instruments server HTTP clients,
SQLAlchemy and Redis where used. Exported request data is limited to route
templates, methods, status codes and operation metadata. Application logs
keep severity and trace context with generic messages. Raw log text, URLs,
SQL, Redis arguments, request bodies, exception messages and stacks are
excluded to protect learner data. A hard process exit can interrupt batched
exports. Treat missing events as inconclusive when investigating a crash.

---

[Home](../../README.md) · [Documentation](README.md) · [Project status](12-project-status/README.md)
