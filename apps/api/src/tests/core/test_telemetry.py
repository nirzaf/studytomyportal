"""The exported request shape must stay safe even when auto-instrumentation adds fields."""

from unittest.mock import patch

from opentelemetry import trace
from opentelemetry._logs import LogRecord
from opentelemetry.sdk._logs import ReadWriteLogRecord
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.sdk.trace import Event, ReadableSpan
from opentelemetry.sdk.util.instrumentation import InstrumentationScope

from src.core.telemetry import _Logs, _safe_span


def test_http_error_preserves_route_and_type_without_message_or_credentials():
    span = ReadableSpan(
        name="GET /profiles/private?code=secret",
        kind=trace.SpanKind.SERVER,
        attributes={
            "http.route": "/profiles/{id}",
            "http.request.method": "GET",
            "http.response.status_code": 500,
            "url.full": "https://example.invalid/profiles/private?code=secret",
            "http.request.header.authorization": "secret",
        },
        events=[
            Event(
                "exception",
                {"exception.type": "ValueError", "exception.message": "secret"},
            )
        ],
        status=trace.Status(trace.StatusCode.ERROR, "secret"),
    )
    safe = _safe_span(span)
    assert safe.name == "GET /profiles/{id}"
    assert safe.attributes["http.response.status_code"] == 500
    assert safe.status.status_code == trace.StatusCode.ERROR
    assert safe.events[0].attributes == {"exception.type": "ValueError"}
    assert "secret" not in safe.to_json()


def test_database_query_preserves_operation_without_sql_or_parameters():
    safe = _safe_span(
        ReadableSpan(
            name="SELECT private",
            attributes={"db.system": "postgresql", "db.statement": "SELECT 'private'"},
        )
    )
    assert safe.name == "postgresql SELECT"
    assert "private" not in safe.to_json()


def test_application_log_keeps_trace_but_drops_free_text_and_extras():
    ctx = trace.SpanContext(1, 2, False)
    log = LogRecord(
        context=trace.set_span_in_context(trace.NonRecordingSpan(ctx)),
        body="private",
        attributes={"student": "private"},
        exception=ValueError("private"),
    )
    record = ReadWriteLogRecord(
        log_record=log, instrumentation_scope=InstrumentationScope("portal")
    )
    with patch.object(BatchLogRecordProcessor, "on_emit") as emit:
        _Logs.on_emit(_Logs.__new__(_Logs), record)
        emit.assert_called_once_with(record)
    assert (log.trace_id, log.span_id) == (1, 2)
    assert log.body == "Application log"
    assert log.attributes == {}
    assert log.exception is None
