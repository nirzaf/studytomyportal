"""Managed course files stop streaming once access is withdrawn mid-response.

TASK-026 (Studytomy-ACCESS-PATH-INVENTORY.md, completion criterion 4) asks
for regression cases where a grant is revoked while a direct file or Range
response is still being consumed. Both the object-storage and local-disk
routes revalidate each chunk in a fresh session; these tests pin that a
failed recheck ends the body before any later chunk is sent, and that the
first chunk is never sent without a recheck either.
"""

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import src.routers.content_files as content_files
import src.routers.local_content as local_content

MANAGED_PATH = "orgs/org/courses/course/activities/activity/documentpdf/lesson.pdf"


async def _body(response) -> bytes:
    return b"".join([chunk async for chunk in response.body_iterator])


def _revalidation(*answers: bool):
    calls = []

    async def revalidate(path, _request, _user):
        calls.append(path)
        return answers[min(len(calls) - 1, len(answers) - 1)]

    return revalidate, calls


class _Body:
    def __init__(self, data: bytes):
        self._data = data

    def read(self) -> bytes:
        return self._data

    def close(self) -> None:
        pass


class _S3:
    def __init__(self, payload: bytes):
        self.payload = payload
        self.ranges: list[str] = []

    def head_object(self, **_kwargs):
        return {"ContentLength": len(self.payload)}

    def get_object(self, *, Range, **_kwargs):
        self.ranges.append(Range)
        start, end = (int(value) for value in Range.removeprefix("bytes=").split("-"))
        return {"Body": _Body(self.payload[start : end + 1])}


def _patch_object_storage(monkeypatch, payload: bytes, *answers: bool):
    s3 = _S3(payload)
    revalidate, calls = _revalidation(*answers)
    monkeypatch.setattr(content_files, "CHUNK_SIZE", 4)
    monkeypatch.setattr(content_files, "_check_content_access", AsyncMock(return_value=False))
    monkeypatch.setattr(content_files, "enforce_managed_course_file_access", AsyncMock(return_value=True))
    monkeypatch.setattr(content_files, "revalidate_managed_file", revalidate)
    monkeypatch.setattr(content_files, "get_storage_client", lambda: s3)
    monkeypatch.setattr(content_files, "get_s3_bucket_name", lambda: "bucket")
    return s3, calls


async def _serve_object(headers=None):
    return await content_files.serve_content_file(
        request=SimpleNamespace(headers=headers or {}),
        file_path=MANAGED_PATH,
        current_user=MagicMock(),
        db_session=AsyncMock(),
    )


async def test_object_storage_stream_stops_when_access_is_revoked_mid_response(monkeypatch):
    s3, calls = _patch_object_storage(monkeypatch, b"AAAABBBBCCCC", True, False)

    response = await _serve_object()

    assert response.status_code == 200
    assert response.headers["cache-control"] == content_files.content_cache_control(False)
    assert await _body(response) == b"AAAA"
    assert calls == [MANAGED_PATH, MANAGED_PATH]
    # The third chunk is never fetched once the recheck fails.
    assert s3.ranges == ["bytes=0-3", "bytes=4-7"]


async def test_object_storage_range_request_sends_nothing_after_revocation(monkeypatch):
    s3, calls = _patch_object_storage(monkeypatch, b"AAAABBBBCCCC", False)

    response = await _serve_object({"range": "bytes=4-11"})

    assert response.status_code == 206
    assert response.headers["content-range"] == "bytes 4-11/12"
    assert await _body(response) == b""
    assert calls == [MANAGED_PATH]
    assert s3.ranges == ["bytes=4-7"]


async def test_object_storage_unmanaged_private_file_is_not_rechecked(monkeypatch):
    s3, calls = _patch_object_storage(monkeypatch, b"AAAABBBB", False)
    monkeypatch.setattr(content_files, "enforce_managed_course_file_access", AsyncMock(return_value=False))

    response = await _serve_object()

    assert await _body(response) == b"AAAABBBB"
    assert calls == []


def _local_file(monkeypatch, tmp_path, payload: bytes):
    root = tmp_path / "content"
    target = root / MANAGED_PATH
    target.parent.mkdir(parents=True)
    target.write_bytes(payload)
    monkeypatch.setattr(local_content, "CONTENT_DIR", root)
    monkeypatch.setattr(local_content, "_check_content_access", AsyncMock(return_value=False))
    monkeypatch.setattr(local_content, "enforce_managed_course_file_access", AsyncMock(return_value=True))


async def _serve_local(headers=None):
    return await local_content.serve_local_content(
        request=SimpleNamespace(headers=headers or {}),
        file_path=MANAGED_PATH,
        current_user=MagicMock(),
        db_session=AsyncMock(),
    )


async def test_local_stream_stops_when_access_is_revoked_mid_response(monkeypatch, tmp_path):
    # The local route reads 64 KiB chunks; three chunks need a larger file.
    chunk = 64 * 1024
    payload = b"A" * chunk + b"B" * chunk + b"C" * 10
    _local_file(monkeypatch, tmp_path, payload)
    revalidate, calls = _revalidation(True, False)
    monkeypatch.setattr(local_content, "revalidate_managed_file", revalidate)

    response = await _serve_local()

    assert response.status_code == 200
    assert response.headers["cache-control"] == content_files.content_cache_control(False)
    assert await _body(response) == b"A" * chunk
    assert calls == [MANAGED_PATH, MANAGED_PATH]


async def test_local_range_request_sends_nothing_after_revocation(monkeypatch, tmp_path):
    _local_file(monkeypatch, tmp_path, b"AAAABBBBCCCC")
    revalidate, calls = _revalidation(False)
    monkeypatch.setattr(local_content, "revalidate_managed_file", revalidate)

    response = await _serve_local({"range": "bytes=4-7"})

    assert response.status_code == 206
    assert response.headers["content-range"] == "bytes 4-7/12"
    assert await _body(response) == b""
    assert calls == [MANAGED_PATH]
