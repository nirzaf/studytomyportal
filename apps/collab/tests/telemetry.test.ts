import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { it } from 'node:test'
import { SpanKind, SpanStatusCode, trace } from '@opentelemetry/api'
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-proto'
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-proto'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import type { ReadableLogRecord } from '@opentelemetry/sdk-logs'
import type { ReadableSpan } from '@opentelemetry/sdk-trace'

it('correlates failed HTTP requests and observes Redis without exporting board data', async t => {
  // The test runner isolates this file. Keep the real processors and intercept
  // all three exporters before the service installs its global providers.
  for (const key of Object.keys(process.env)) {
    if (key.startsWith('OTEL_')) delete process.env[key]
  }
  process.env.OTEL_EXPORTER_OTLP_ENDPOINT = 'http://127.0.0.1:1'
  const spans: ReadableSpan[] = []
  const logs: ReadableLogRecord[] = []
  const collectSpans: OTLPTraceExporter['export'] = (batch, done) => {
    spans.push(...batch)
    done({ code: 0 })
  }
  const collectLogs: OTLPLogExporter['export'] = (batch, done) => {
    logs.push(...batch)
    done({ code: 0 })
  }
  const skipMetrics: OTLPMetricExporter['export'] = (_, done) => done({ code: 0 })
  t.mock.method(OTLPTraceExporter.prototype, 'export', collectSpans)
  t.mock.method(OTLPLogExporter.prototype, 'export', collectLogs)
  t.mock.method(OTLPMetricExporter.prototype, 'export', skipMetrics)
  const { shutdownTelemetry } = await import('../src/telemetry.ts')
  const request = trace.getTracer('test').startSpan('GET /private-board', {
    kind: SpanKind.SERVER,
    attributes: {
      'http.request.method': 'GET', 'http.response.status_code': 500,
      'url.path': '/private-board', 'url.query': 'token=private-board',
    },
  })
  request.recordException(new Error('private-board'))
  request.setStatus({ code: SpanStatusCode.ERROR, message: 'private-board' })
  request.end()

  // A board read outside the HTTP upgrade span should still be recorded.
  const { Redis, AbstractConnector } = createRequire(import.meta.url)('ioredis') as typeof import('ioredis')
  class Offline extends AbstractConnector {
    constructor() { super(0) }
    async connect(): Promise<never> { throw new Error('private-board offline') }
  }
  const redis = new Redis({ lazyConnect: true, Connector: Offline })
  redis.on('error', () => {}) // Assert the queued command's error below.
  try {
    await assert.rejects(redis.get('private-board'), /private-board offline/)
  } finally {
    redis.disconnect()
    await shutdownTelemetry()
  }

  const http = spans.find(s => s.kind === SpanKind.SERVER)
  assert.equal(http?.name, 'GET /other')
  assert.equal(http.events[0]?.attributes?.['exception.type'], 'ServerError')
  const log = logs.find(l => l.body === 'HTTP request failed')
  assert.equal(log?.spanContext?.traceId, request.spanContext().traceId)
  assert.equal(log.spanContext.spanId, request.spanContext().spanId)
  assert.ok(spans.some(s => s.attributes['db.operation.name'] === 'get'))
  for (const span of spans) {
    assert.doesNotMatch(JSON.stringify([span.name, span.attributes, span.events, span.status]), /private-board/)
  }
  assert.doesNotMatch(JSON.stringify(logs.map(l => [l.body, l.attributes])), /private-board/)
})
