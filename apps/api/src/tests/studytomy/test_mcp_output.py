"""Offline streaming response tests for the local Studytomy Portal MCP bridge."""

import hashlib
import json
import os
import stat
from pathlib import Path

import httpx
import pytest

from scripts import studytomy_mcp_output as output
from scripts.studytomy_course_import import ImportProblem


@pytest.fixture
def root(tmp_path):
    path = tmp_path.resolve() / "exports"
    path.mkdir()
    return path


def stream(*chunks, mime="application/json", **headers):
    return httpx.Response(
        200, content=iter(chunks), headers={"Content-Type": mime, **headers}
    )


def test_join_generation_chunks_without_losing_the_completion_session():
    raw = b'data: {"type":"chunk","content":"a"}\n\n' * 250
    raw += b'data: {"type":"done","session_uuid":"session_example"}\n\n'
    out = output.result(stream(raw, mime="text/event-stream"), None)
    assert not out["truncated"]
    assert out["data"] == [
        {"type": "chunk", "content": "a" * 250},
        {"type": "done", "session_uuid": "session_example"},
    ]


def test_keep_only_editor_placeholder_names_when_requested():
    data = (
        b'[{"key":"support_email","variants":[{"key":"private"}]},{"key":"private123"}]'
    )
    assert output.result(stream(data), None)["data"] == [{"variants": [{}]}, {}]
    assert output.result(stream(data), None, editor_variables=True)["data"] == [
        {"key": "support_email", "variants": [{}]},
        {},
    ]


def test_long_video_caption_export(root):
    captions = b"WEBVTT\n\n" + b"cue\n" * 52000
    report = output.result(stream(captions, mime="text/vtt"), root)["download"]
    assert report["file"].endswith(".vtt")
    assert (root / report["file"]).read_bytes() == captions


def test_recursively_omit_credentials_and_signed_links():
    obj = {
        "course": "course_123",
        "name": "Basic English",
        "nested": [
            {"apiKey": "private", "id": 17, "cookies": ["private"]},
            {"access_token": "private", "client-secret": "private"},
            {"passWord": "private", "Authorization": "private"},
            {"text": "Bearer private"},
            "https://cdn.example.org/file?X-Amz-Signature=private",
            "https://user:private@example.org",
            "/some/file?sig=private",
            "lh_" + "private" * 7,
            "https://lms.studytomy.com/course/123",
        ],
        "signedUrl": "private",
        "headers": {"unrecognized": "private"},
    }
    response = stream(
        json.dumps(obj).encode(),
        mime="application/vnd.example+json; charset=UTF-8",
        **{"Set-Cookie": "secret=private", "X-Session": "private"},
    )
    result = output.result(response, None)
    assert "private" not in json.dumps(result)
    assert result["status"] == 200 and result["data"]["course"] == "course_123"
    assert result["data"]["name"] == "Basic English"
    assert result["data"]["nested"][0] == {"id": 17}
    assert result["data"]["nested"][-1] == "https://lms.studytomy.com/course/123"


@pytest.mark.parametrize("status,method", [(200, "HEAD"), (204, "PUT"), (205, "POST")])
def test_no_content_or_head_does_not_read(status, method):
    response = httpx.Response(
        status,
        request=httpx.Request(method, "https://example.invalid"),
        content=iter([b"unexpected"]),
    )
    assert output.result(response, None) == {"status": status, "data": None}
    assert not response.is_stream_consumed


def test_text_and_events_are_bounded_and_filtered(monkeypatch):
    response = stream(b"test ", b"response", mime="text/plain; charset=UTF-8")
    assert output.result(response, None) == {"status": 200, "data": "test response"}
    response = stream(b"Set-Cookie: private=123", mime="text/plain")
    assert output.result(response, None)["data"] is None
    response = stream(
        b"id: private\r\nevent: private\r\ndat",
        b'a: {"progress": 20,\r\ndata: "key":"private"}\r\n\r',
        b"\ndata: ok\n\ndata: [DONE]\n\n",
        mime="text/event-stream",
    )
    assert output.result(response, None) == {
        "status": 200,
        "data": [{"progress": 20}, "ok"],
        "truncated": False,
    }
    monkeypatch.setattr(output, "MAX_EVENTS", 1)
    response = stream(b"data: 1\n\ndata: 2\n\n", mime="text/event-stream")
    assert output.result(response, None) == {
        "status": 200,
        "data": [1],
        "truncated": True,
    }
    monkeypatch.setattr(output, "MAX_TEXT", 12)
    response = stream(b"data: unterminated private line", mime="text/event-stream")
    assert output.result(response, None) == {
        "status": 200,
        "data": [],
        "truncated": True,
    }
    with pytest.raises(ImportProblem, match="too large"):
        output.result(stream(b"excessive text", mime="text/plain"), None)


def test_malformed_oversized_and_error_bodies_stay_private(monkeypatch):
    monkeypatch.setattr(output, "MAX_JSON", 16)
    for response in [
        stream(b'{"private":"abc"}'),
        stream(b"private"),
        stream(b"[NaN]"),
        stream(b'{"ok": 1}', **{"Content-Encoding": "gzip"}),
        httpx.Response(401, json={"detail": "private"}),
        httpx.Response(
            302, headers={"Location": "https://example.invalid/?sig=private"}
        ),
    ]:
        with pytest.raises(ImportProblem) as error:
            output.result(response, None)
        assert "private" not in str(error.value)


@pytest.mark.parametrize(
    "mime,suffix",
    [
        ("application/zip", ".zip"),
        ("text/csv", ".csv"),
        ("video/mp4", ".mp4"),
        ("application/unknown", ".bin"),
    ],
)
def test_binary_downloads_are_private_exclusive_and_local(root, mime, suffix):
    data = b"example payload"
    args = {
        "Content-Disposition": 'attachment; filename="../../sensitive.bat"',
        "Content-Length": str(len(data)),
    }
    first = output.result(stream(data[:4], data[4:], mime=mime, **args), root)
    second = output.result(stream(data, mime=mime, **args), root)
    assert first["status"] == 200
    report = first["download"]
    assert report["file"] != second["download"]["file"]
    assert Path(report["file"]).name == report["file"]
    assert "sensitive" not in str(first) and str(root) not in str(first)
    assert report["file"].endswith(suffix)
    assert report["bytes"] == len(data)
    assert report["sha256"] == hashlib.sha256(data).hexdigest()
    saved = root / report["file"]
    assert saved.read_bytes() == data
    assert saved.stat().st_nlink == 1
    if os.name != "nt":
        assert stat.S_IMODE(saved.stat().st_mode) == 0o600
    assert len(list(root.iterdir())) == 2


def test_download_requires_canonical_directory(root):
    for folder in [None, root / "missing", root / ".." / root.name]:
        response = stream(b"test", mime="application/pdf")
        with pytest.raises(ImportProblem):
            output.result(response, folder)
        assert not response.is_stream_consumed and not list(root.iterdir())


def test_failed_downloads_clean_up_and_hide_sensitive_errors(root, monkeypatch):
    def broken():
        yield b"part"
        raise httpx.ReadError("private transport error")

    monkeypatch.setattr(output, "MAX_DOWNLOAD", 8)
    for response in [
        stream(b"part", mime="application/pdf", **{"Content-Length": "5"}),
        stream(b"part", b"excess", mime="application/zip"),
        httpx.Response(200, content=broken()),
    ]:
        with pytest.raises(ImportProblem) as error:
            output.result(response, root)
        assert "private" not in str(error.value)
        assert not list(root.iterdir())
