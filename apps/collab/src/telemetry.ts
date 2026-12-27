import { subscribe } from 'node:diagnostics_channel'
import { logs, ROOT_CONTEXT, SeverityNumber, SpanKind, SpanStatusCode, trace } from '@opentelemetry/api'
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-proto'
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-proto'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http'
import { IORedisInstrumentation } from '@opentelemetry/instrumentation-ioredis'
import { UndiciInstrumentation } from '@opentelemetry/instrumentation-undici'
import { envDetector, resourceFromAttributes } from '@opentelemetry/resources'
import { BatchLogRecordProcessor } from '@opentelemetry/sdk-logs'
import { createAllowListAttributesProcessor, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics'
import { NodeSDK } from '@opentelemetry/sdk-node'
import { BatchSpanProcessor, type ReadableSpan } from '@opentelemetry/sdk-trace'

const scope = 'studytomy-collab'
const labels = ['http.method', 'http.request.method', 'http.status_code', 'http.response.status_code',
  'db.system', 'db.system.name', 'db.operation.name']

// Never export document names, Redis keys/arguments, client addresses or tokens.
class CollabSpans extends BatchSpanProcessor {
  onEnd(span: ReadableSpan) {
    const fields = Object.fromEntries(Object.entries(span.attributes).filter(([key]) => labels.includes(key)))
    const method = fields['http.request.method'] ?? fields['http.method'] ?? 'HTTP'
    const db = fields['db.system'] ?? fields['db.system.name']
    const server = span.kind === SpanKind.SERVER
    if (server) {
      const path = span.attributes['url.path'] ?? span.attributes['http.target']
      fields['http.route'] = path === '/' || path === '/health' ? path : '/other'
      const failed = span.status.code === SpanStatusCode.ERROR
      logs.getLogger(scope).emit({
        context: trace.setSpanContext(ROOT_CONTEXT, span.spanContext()),
        body: failed ? 'HTTP request failed' : 'HTTP request completed',
        severityNumber: failed ? SeverityNumber.ERROR : SeverityNumber.INFO,
        attributes: fields,
      })
    }
    const name = db ? `Redis ${fields['db.operation.name'] ?? 'command'}`
      : server ? `${method} ${fields['http.route']}` : `${method} client`
    super.onEnd({
      ...span, name, attributes: fields, spanContext: () => span.spanContext(), duration: span.duration,
      status: { code: span.status.code }, links: [],
      events: span.events.filter(e => e.name === 'exception').map(e => ({
        name: 'exception', time: e.time, attributes: { 'exception.type': 'ServerError' },
      })),
    })
  }
}

function startTelemetry() {
  if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT || process.env.OTEL_SDK_DISABLED === 'true') return
  const sdk = new NodeSDK({
    serviceName: process.env.OTEL_SERVICE_NAME || scope,
    resource: resourceFromAttributes({ 'service.version': '1.4.4', 'deployment.environment': process.env.NODE_ENV ?? 'development' }),
    resourceDetectors: [envDetector],
    instrumentations: [
      new HttpInstrumentation(), new UndiciInstrumentation(),
      // Board updates can run after the HTTP upgrade, outside a request span.
      new IORedisInstrumentation({
        requireParentSpan: false,
        // Do not serialize board keys or document bytes into the span.
        dbStatementSerializer: command => command,
      }),
    ],
    spanProcessors: [new CollabSpans({ exporter: new OTLPTraceExporter() })],
    logRecordProcessors: [new BatchLogRecordProcessor({ exporter: new OTLPLogExporter() })],
    metricReaders: [new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter(),
      exportIntervalMillis: Number(process.env.OTEL_METRIC_EXPORT_INTERVAL) || 60_000,
    })],
    views: [{ instrumentName: '*', attributesProcessors: [createAllowListAttributesProcessor(labels)] }],
  })
  sdk.start()
  for (const [level, severityNumber] of Object.entries({ log: 9, info: 9, warn: 13, error: 17 })) {
    subscribe(`console.${level}`, () => {
      if (trace.getActiveSpan()) logs.getLogger(scope).emit({ body: `Server console.${level}`, severityNumber })
    })
  }
  // Observe crashes without intercepting Node's fatal error handling.
  process.on('uncaughtExceptionMonitor', () => {
    const active = trace.getActiveSpan()
    const span = active ?? trace.getTracer(scope).startSpan('server error')
    span.recordException({ name: 'ServerError', message: 'Unhandled server error' })
    span.setStatus({ code: SpanStatusCode.ERROR })
    logs.getLogger(scope).emit({
      context: trace.setSpanContext(ROOT_CONTEXT, span.spanContext()),
      severityNumber: SeverityNumber.ERROR, body: 'Unhandled server error',
    })
    if (!active) span.end()
  })
  return sdk
}

const sdk = startTelemetry()

export async function shutdownTelemetry() {
  await sdk?.shutdown().catch(() => console.warn('[collab] Telemetry shutdown failed'))
}
