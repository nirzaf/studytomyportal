"""Hosted upload staging tests use real files and the native tool registry."""

import asyncio
import base64
import hashlib
import io
import json
import os
import re
import stat
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from types import SimpleNamespace

import pytest
from fastapi import HTTPException

from src.core.events import events
from src.db.users import APITokenUser
from src.services.ai.tools import (
    ToolContext,
    ToolRegistry,
    make_synthetic_request,
    run_tool,
)
from src.services.mcp import transfer_store as store

WHO = store.Owner(1, 7, "mcp:grant_one")
OTHERS = [
    replace(WHO, org_id=2),
    replace(WHO, user_id=9),
    replace(WHO, scope_key="mcp:grant_two"),
]
DATA = b"\x00\x00\x00\x18ftypmp42" + bytes(range(256))
SHA = hashlib.sha256(DATA).hexdigest()


@pytest.fixture(autouse=True)
def root(tmp_path, monkeypatch):
    path = tmp_path.resolve() / "transfers"
    monkeypatch.setattr(store, "ROOT", path)
    return path


def stage(who=WHO):
    upload = store.begin_upload(who, "Sample lesson.MP4", len(DATA))
    store.upload_chunk(who, upload["file"], 0, DATA)
    return store.finish_upload(who, upload["file"], SHA)


def test_retry_offsets_and_final_digest(root):
    upload = store.begin_upload(WHO, "Sample lesson.MP4", len(DATA), SHA)
    file = upload["file"]
    assert re.fullmatch(store.UPLOAD_PATTERN, file) and file.endswith(".mp4")
    assert upload["chunk_bytes"] == store.CHUNK_BYTES
    assert upload["offset"] == 0 and not store.list_files(WHO)["items"]
    for _ in range(2):
        assert store.upload_chunk(WHO, file, 0, DATA[:4])["offset"] == 4
    for offset, data in [(0, b"changed"), (5, DATA[5:]), (4, DATA), (4, b"")]:
        with pytest.raises(HTTPException):
            store.upload_chunk(WHO, file, offset, data)
    with pytest.raises(HTTPException, match="size"):
        store.finish_upload(WHO, file)
    store.upload_chunk(WHO, file, 4, DATA[4:])
    with pytest.raises(HTTPException, match="SHA-256"):
        store.finish_upload(WHO, file, "f" * 64)
    assert not store.list_files(WHO)["items"]
    entry = store.finish_upload(WHO, file)
    assert entry["mime_type"] == "video/mp4" and entry["name"] == "Sample lesson.MP4"
    assert entry["sha256"] == SHA and entry["bytes"] == len(DATA)
    assert store.finish_upload(WHO, file, SHA) == entry
    assert store.list_files(WHO) == {"items": [entry], "next_offset": None}
    with pytest.raises(HTTPException, match="complete"):
        store.upload_chunk(WHO, file, 0, DATA)
    with store.open_upload(WHO, file, SHA) as (found, stream):
        assert found == entry and stream.read() == DATA and not stream.writable()
    assert stream.closed
    if os.name != "nt":
        assert stat.S_IMODE(root.stat().st_mode) == 0o700
        assert all(stat.S_IMODE(f.stat().st_mode) == 0o600 for f in root.iterdir())


@pytest.mark.parametrize("other", OTHERS)
def test_grant_org_and_member_are_all_required(other):
    file = stage()["file"]
    assert store.list_files(other)["items"] == []
    for operation, args in (
        (store.upload_chunk, (0, DATA)),
        (store.finish_upload, ()),
        (store.discard_upload, ()),
    ):
        with pytest.raises(HTTPException) as err:
            operation(other, file, *args)
        assert err.value.status_code == 404
    with pytest.raises(HTTPException), store.open_upload(other, file, SHA):
        pytest.fail("Another principal could read a staged file")
    assert store.discard_upload(WHO, file)["discarded"]
    assert not store.list_files(WHO)["items"]


@pytest.mark.parametrize(
    "name",
    [
        "../lesson",
        "C:\\work\\file",
        "name:x",
        "/file",
        ".env",
        "x\n.mp4",
        "NUL",
        "a" * 201,
    ],
)
def test_reject_paths_and_unsafe_filenames(name):
    with pytest.raises(HTTPException):
        store.begin_upload(WHO, name, 4)
    with pytest.raises(HTTPException):
        store.discard_upload(WHO, name)


def test_check_digest_before_consumer_reads_and_reject_hardlinks(root, tmp_path):
    file = stage()["file"]
    with pytest.raises(HTTPException), store.open_upload(WHO, file, "0" * 64):
        pytest.fail("Wrong digest accepted")
    blob = root / (file + ".blob")
    blob.write_bytes(bytes(len(DATA)))
    with pytest.raises(HTTPException), store.open_upload(WHO, file, SHA):
        pytest.fail("Tampered upload accepted")
    external = tmp_path / "external"
    external.write_bytes(DATA)
    blob.unlink()
    os.link(external, blob)
    with pytest.raises(HTTPException), store.open_upload(WHO, file, SHA):
        pytest.fail("Linked upload accepted")
    assert external.read_bytes() == DATA


def test_quota_includes_unfinished_reservations_and_different_grants(monkeypatch):
    monkeypatch.setattr(store, "MAX_MEMBER_BYTES", 15)
    monkeypatch.setattr(store, "MAX_TOTAL_BYTES", 20)
    first = store.begin_upload(WHO, "part.pdf", 15)
    with pytest.raises(HTTPException, match="quota"):
        store.begin_upload(OTHERS[-1], "next.pdf", 1)
    with pytest.raises(HTTPException, match="quota"):
        store.begin_upload(OTHERS[0], "next.pdf", 6)
    store.discard_upload(WHO, first["file"])
    monkeypatch.setattr(store, "MAX_MEMBER_FILES", 1)
    with ThreadPoolExecutor(4) as pool:
        attempts = [
            pool.submit(store.begin_upload, WHO, "part.pdf", 1) for _ in range(4)
        ]
    assert sum(not f.exception() for f in attempts) == 1
    assert all(f.exception().status_code == 429 for f in attempts if f.exception())


def test_only_idle_expired_records_removed(monkeypatch, root):
    clock = [100]
    monkeypatch.setattr(
        store, "time", SimpleNamespace(time=lambda: clock[0], monotonic=lambda: 0)
    )
    upload = stage()
    pending = store.begin_upload(WHO, "part.pdf", 1)
    with store.open_upload(WHO, upload["file"], SHA) as (_, stream):
        with pytest.raises(HTTPException) as err:
            store.discard_upload(WHO, upload["file"])
        assert err.value.status_code == 409
        clock[0] += store.TTL_SECONDS
        assert store.cleanup_expired() == 1
        assert not store.list_files(WHO)["items"] and stream.read() == DATA
        with pytest.raises(HTTPException):
            store.upload_chunk(WHO, pending["file"], 0, b"1")
    assert store.cleanup_expired() == 1
    assert {p.name for p in root.iterdir()} == {".lock"}


def test_private_browser_outputs_are_never_uploads(root):
    output = store.save_download(
        WHO, b"secret-value", name="receipt.json", sensitive=True
    )
    assert "secret-value" not in json.dumps(output)
    file = output["file"]
    assert re.fullmatch(store.DOWNLOAD_PATTERN, file)
    assert output["expires_at"] <= store.time.time() + store.RECEIPT_TTL_SECONDS
    assert not store.list_files(WHO)["items"]
    with pytest.raises(HTTPException), store.open_upload(WHO, file, output["sha256"]):
        pytest.fail("Private output accepted as an upload")
    with pytest.raises(HTTPException):
        store.discard_upload(WHO, file)
    for who in OTHERS:
        with pytest.raises(HTTPException), store.open_download(who, file):
            pytest.fail("Another principal could access a receipt")
    with store.open_download(WHO, file) as (entry, stream):
        assert entry == output and stream.read() == b"secret-value"
    with pytest.raises(HTTPException), store.open_download(WHO, stage()["file"]):
        pytest.fail("Upload accepted as a private output")
    assert all(
        "receipt" not in p.name and WHO.scope_key not in p.name for p in root.iterdir()
    )
    assert WHO.scope_key not in (root / (file + ".meta")).read_text()


def test_download_stream_is_bounded_and_failed_writes_are_removed(monkeypatch, root):
    monkeypatch.setattr(store, "MAX_FILE_BYTES", 5)
    for source in (b"abcdef", io.BytesIO(b"abcdef"), iter((b"abc", b"def"))):
        with pytest.raises(HTTPException):
            store.save_download(WHO, source)
        assert not list(root.glob("*.blob")) and not list(root.glob("*.meta"))
    output = store.save_download(WHO, iter((b"a", b"b")), "test.csv")
    with store.open_download(WHO, output["file"]) as (entry, stream):
        assert entry["bytes"] == 2 and stream.read() == b"ab"


def test_limits_and_pagination():
    for size in [True, 0, -2, store.MAX_FILE_BYTES + 1]:
        with pytest.raises(HTTPException):
            store.begin_upload(WHO, "media.mp4", size)
    entries = [stage(), stage()]
    page = store.list_files(WHO, limit=1)
    assert page["next_offset"] == 1
    last = store.list_files(WHO, page["next_offset"], 1)
    assert last["next_offset"] is None
    assert {r["file"] for r in page["items"] + last["items"]} == {
        r["file"] for r in entries
    }
    with pytest.raises(HTTPException):
        store.list_files(WHO, limit=51)


async def test_sweeper_runs_at_start_and_stops(monkeypatch):
    called = asyncio.Event()
    loop = asyncio.get_running_loop()
    monkeypatch.setattr(
        store, "cleanup_expired", lambda: loop.call_soon_threadsafe(called.set)
    )
    task = asyncio.create_task(events._periodic_mcp_cleanup())
    await asyncio.wait_for(called.wait(), timeout=5)
    await events._stop_mcp_cleanup(task)
    assert task.cancelled()


async def test_registry_scopes_token_and_member_permissions(
    db, org, admin_user, regular_user, caplog
):
    registry = ToolRegistry()
    registry.register_all(store.SPECS)
    assert all(
        s.required_access == "write" and not s.audit_arguments for s in registry.specs()
    )
    ctx = ToolContext(
        make_synthetic_request(),
        db,
        admin_user,
        org,
        org.slug,
        mode="execute",
        surface="mcp",
        scope_key="mcp:grant_one",
    )
    begin = dict(name="Lesson.mp4", size=len(DATA), sha256=SHA)
    token = APITokenUser(
        org_id=org.id,
        user_uuid="token_one",
        created_by_user_id=admin_user.id,
        rights={"media": {"action_create": True}},
    )
    token_ctx = replace(ctx, user=token, scope_key="mcp:api_token:token_one")
    assert store.owner(token_ctx).user_id == admin_user.id
    for caller, reason in [
        (replace(ctx, read_only=True), "insufficient_scope"),
        (replace(ctx, user=regular_user), "http_403"),
        (replace(token_ctx, user=token.model_copy(update={"rights": {}})), "http_403"),
        (
            replace(
                token_ctx,
                user=token.model_copy(update={"created_by_user_id": regular_user.id}),
            ),
            "http_403",
        ),
        (
            replace(token_ctx, user=token.model_copy(update={"org_id": org.id + 1})),
            "org_mismatch",
        ),
    ]:
        outcome = await run_tool(registry, "begin_upload", begin, caller)
        assert outcome.denied_code == reason
    for caller in (ctx, token_ctx):
        started = await run_tool(registry, "begin_upload", begin, caller)
        assert started.result["chunk_bytes"] == store.MCP_CHUNK_BYTES
        file = started.result["file"]
        for invalid in (
            "not-valid-base64!",
            "A" * (store.MCP_CHUNK_BYTES * 4 // 3 + 4),
        ):
            outcome = await run_tool(
                registry,
                "upload_chunk",
                dict(file=file, offset=0, data_base64=invalid),
                caller,
            )
            assert outcome.denied_code in ("http_400", "invalid_args")
            assert invalid not in outcome.reason
        encoded = base64.b64encode(DATA).decode()
        sent = await run_tool(
            registry,
            "upload_chunk",
            dict(file=file, offset=0, data_base64=encoded),
            caller,
        )
        assert sent.result["offset"] == len(DATA)
        final = await run_tool(registry, "finish_upload", {"file": file}, caller)
        assert final.result["sha256"] == SHA and encoded not in caplog.text
        assert (
            await run_tool(registry, "discard_upload", {"file": file}, caller)
        ).result["discarded"]
