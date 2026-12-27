"""Server-side OTLP. Keep student content out of every exported signal."""

import os

from opentelemetry import metrics, trace
from opentelemetry._logs import SeverityNumber, get_logger, set_logger_provider
from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor
from opentelemetry.instrumentation.logging import LoggingInstrumentor
from opentelemetry.instrumentation.redis import RedisInstrumentor
from opentelemetry.instrumentation.requests import RequestsInstrumentor
from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
from opentelemetry.sdk._logs import LoggerProvider
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.metrics.view import View
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import Event, ReadableSpan, TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

_LABELS = {
    "http.method",
    "http.request.method",
    "http.status_code",
    "http.response.status_code",
    "http.route",
    "db.system",
    "db.system.name",
    "db.operation.name",
}


def _safe_span(span: ReadableSpan) -> ReadableSpan:
    # Client span names can contain full URLs, SQL or Redis commands. Only the
    # framework's matched server route template is safe to put in a name.
    fields = {k: v for k, v in (span.attributes or {}).items() if k in _LABELS}
    method = fields.get("http.request.method") or fields.get("http.method")
    database = fields.get("db.system.name") or fields.get("db.system")
    if database:
        operation = span.name.partition(" ")[0].upper()
        if operation in {
            "SELECT",
            "UPDATE",
            "INSERT",
            "DELETE",
            "GET",
            "SET",
            "DEL",
            "PING",
        }:
            fields["db.operation.name"] = operation
        name = f"{database} {fields.get('db.operation.name', 'query')}"
    elif method:
        name = f"{method} {fields.get('http.route', 'HTTP')}"
    else:
        name = "internal"
    events = [
        Event(
            "exception",
            {"exception.type": (e.attributes or {}).get("exception.type", "Error")},
            e.timestamp,
        )
        for e in span.events
        if e.name == "exception"
    ]
    return ReadableSpan(
        name=name,
        context=span.context,
        parent=span.parent,
        kind=span.kind,
        resource=span.resource,
        attributes=fields,
        events=events,
        status=trace.Status(span.status.status_code),
        start_time=span.start_time,
        end_time=span.end_time,
        instrumentation_scope=span.instrumentation_scope,
    )


class _Spans(BatchSpanProcessor):
    def on_end(self, span):
        safe = _safe_span(span)
        if safe.kind == trace.SpanKind.SERVER and safe.context:
            failed = safe.status.status_code == trace.StatusCode.ERROR
            get_logger("studytomy.http").emit(
                context=trace.set_span_in_context(trace.NonRecordingSpan(safe.context)),
                body="HTTP request failed" if failed else "HTTP request completed",
                severity_number=SeverityNumber.ERROR if failed else SeverityNumber.INFO,
                severity_text="ERROR" if failed else "INFO",
                attributes=safe.attributes,
            )
        super().on_end(safe)


class _Logs(BatchLogRecordProcessor):
    def on_emit(self, record):
        log = record.log_record
        # Only request-scoped logs. The local console still gets full details.
        if not log.trace_id or record.instrumentation_scope.name.startswith(
            "opentelemetry"
        ):
            return
        if record.instrumentation_scope.name != "studytomy.http":
            log.body = "Application log"
            log.attributes = {}
            log.event_name = None
            log.exception = None
        super().on_emit(record)


def instrument(app, engine):
    defaults = Resource(
        {
            "service.version": app.version,
            "deployment.environment": os.getenv("LEARNHOUSE_ENV", "development"),
        }
    )
    # Explicit OTEL_RESOURCE_ATTRIBUTES take precedence over application defaults.
    resource = defaults.merge(
        Resource.create(
            {"service.name": os.getenv("OTEL_SERVICE_NAME", "studytomy-api")}
        )
    )
    traces = TracerProvider(resource=resource)
    traces.add_span_processor(_Spans(OTLPSpanExporter()))
    trace.set_tracer_provider(traces)
    logs = LoggerProvider(resource=resource)
    logs.add_log_record_processor(_Logs(OTLPLogExporter()))
    set_logger_provider(logs)
    metrics.set_meter_provider(
        MeterProvider(
            resource=resource,
            views=[View(instrument_name="*", attribute_keys=_LABELS)],
            metric_readers=[PeriodicExportingMetricReader(OTLPMetricExporter())],
        )
    )
    LoggingInstrumentor().instrument(set_logging_format=False)
    SQLAlchemyInstrumentor().instrument(engine=engine.sync_engine)
    HTTPXClientInstrumentor().instrument()
    RequestsInstrumentor().instrument()
    RedisInstrumentor().instrument()
    FastAPIInstrumentor.instrument_app(app, exclude_spans=["receive", "send"])
