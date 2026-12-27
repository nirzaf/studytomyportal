import { subscribe } from 'node:diagnostics_channel'
import { logs, metrics, ROOT_CONTEXT, SeverityNumber, SpanKind, SpanStatusCode, trace } from '@opentelemetry/api'
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-proto'
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-proto'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http'
import { UndiciInstrumentation } from '@opentelemetry/instrumentation-undici'
import { envDetector, resourceFromAttributes } from '@opentelemetry/resources'
import { BatchLogRecordProcessor } from '@opentelemetry/sdk-logs'
import { createAllowListAttributesProcessor, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics'
import { NodeSDK } from '@opentelemetry/sdk-node'
import { BatchSpanProcessor, type ReadableSpan } from '@opentelemetry/sdk-trace'

const scope = 'studytomy-web'
const labels = ['http.method', 'http.request.method', 'http.status_code', 'http.response.status_code']
const state = globalThis as typeof globalThis & { studytomyWebSdk?: NodeSDK }

// Next's default span names, error descriptions and fetch URLs can contain
// private query strings. Retain the matched route template, never the raw URL.
class WebSpans extends BatchSpanProcessor {
  onEnd(span: ReadableSpan) {
    // Next creates a root span per route module at startup. Keep errors and
    // request children, without sending an unrelated trace for each import.
    if (span.instrumentationScope.name === 'next.js' && span.kind === SpanKind.INTERNAL &&
        !span.parentSpanContext && span.status.code !== SpanStatusCode.ERROR &&
        !span.events.some(event => event.name === 'exception')) return

    const a = span.attributes
    const fields = Object.fromEntries(Object.entries(a).filter(([key]) => labels.includes(key)))
    const method = a['http.request.method'] ?? a['http.method'] ?? 'HTTP'
    const server = span.kind === SpanKind.SERVER
    const route = server ? a['next.route'] ?? a['http.route'] : undefined
    if (typeof route === 'string' && !/[?#@]/.test(route)) fields['http.route'] = route
    const failed = span.status.code === SpanStatusCode.ERROR
    if (server) {
      metrics.getMeter(scope).createCounter('studytomy.http.requests').add(1, fields)
      logs.getLogger(scope).emit({
        context: trace.setSpanContext(ROOT_CONTEXT, span.spanContext()),
        body: failed ? 'HTTP request failed' : 'HTTP request completed',
        severityNumber: failed ? SeverityNumber.ERROR : SeverityNumber.INFO,
        attributes: fields,
      })
    }
    const operation = a['next.span_type']
    const internal = typeof operation === 'string' && /^[a-zA-Z]+\.[a-zA-Z]+$/.test(operation)
      ? operation : 'Next.js'
    const name = server ? `${method} ${fields['http.route'] ?? 'request'}`
      : span.kind === SpanKind.CLIENT ? `${method} client` : internal
    super.onEnd({
      ...span, name, attributes: fields, spanContext: () => span.spanContext(), duration: span.duration,
      status: { code: span.status.code }, links: [],
      events: span.events.filter(e => e.name === 'exception').map(e => ({
        name: 'exception', time: e.time, attributes: { 'exception.type': 'ServerError' },
      })),
    })
  }
}

export function recordServerError(error: unknown) {
  const active = trace.getActiveSpan()
  const span = active ?? trace.getTracer(scope).startSpan('server error')
  span.recordException({ name: 'ServerError', message: 'Server operation failed' })
  span.setStatus({ code: SpanStatusCode.ERROR })
  logs.getLogger(scope).emit({
    context: trace.setSpanContext(ROOT_CONTEXT, span.spanContext()),
    severityNumber: SeverityNumber.ERROR,
    body: error instanceof TypeError ? 'Server TypeError' : 'Server error',
  })
  if (!active) span.end()
}

export function startTelemetry() {
  if (state.studytomyWebSdk) return
  const sdk = new NodeSDK({
    serviceName: process.env.OTEL_SERVICE_NAME || scope,
    resource: resourceFromAttributes({ 'service.version': '1.4.4', 'deployment.environment': process.env.NODE_ENV }),
    resourceDetectors: [envDetector],
    // Next.js creates the inbound spans. Undici covers Node's native fetch.
    instrumentations: [new HttpInstrumentation({ disableIncomingRequestInstrumentation: true }), new UndiciInstrumentation()],
    spanProcessors: [new WebSpans({ exporter: new OTLPTraceExporter() })],
    logRecordProcessors: [new BatchLogRecordProcessor({ exporter: new OTLPLogExporter() })],
    metricReaders: [new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter(),
      exportIntervalMillis: Number(process.env.OTEL_METRIC_EXPORT_INTERVAL) || 60_000,
    })],
    views: [{ instrumentName: '*', attributesProcessors: [createAllowListAttributesProcessor(labels)] }],
  })
  sdk.start()
  state.studytomyWebSdk = sdk
  for (const [level, severityNumber] of Object.entries({ log: 9, info: 9, warn: 13, error: 17 })) {
    subscribe(`console.${level}`, () => {
      if (trace.getActiveSpan()) logs.getLogger(scope).emit({ body: `Server console.${level}`, severityNumber })
    })
  }
  process.on('uncaughtExceptionMonitor', recordServerError)
}
