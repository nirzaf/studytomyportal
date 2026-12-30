"""Private, short-lived staging for hosted Studytomy Portal MCP transfers.

Only the API processes use this directory. A handle names a file but never
authorizes access. Contexts come from authenticated grants, not tool input.
All workers must share the same local filesystem and advisory locks.
"""

import base64
import binascii
import hashlib
import json
import ntpath
import os
import re
import secrets
import stat
import time
from collections.abc import Iterable
from contextlib import ExitStack, contextmanager
from dataclasses import dataclass
from pathlib import Path
from typing import BinaryIO

import anyio
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field

from src.db.users import APITokenUser
from src.security.auth import resolve_acting_user_id
from src.security.file_validation import EXT_TO_CANONICAL_MIME
from src.security.org_auth import get_user_org_role, is_org_admin
from src.security.rbac import AccessAction
from src.services.ai.tools.base import ActionTier, ToolContext, ToolSpec

ROOT = Path(__file__).resolve().parents[3] / "data" / "mcp-transfers"
MAX_FILE_BYTES = 500 * 1024**2
MAX_MEMBER_BYTES = 1024**3
MAX_MEMBER_FILES = 64
MAX_TOTAL_BYTES = 8 * 1024**3
MAX_TOTAL_FILES = 1024
CHUNK_BYTES = 4 * 1024**2
MCP_CHUNK_BYTES = 192 * 1024
TTL_SECONDS = 3600
RECEIPT_TTL_SECONDS = 600
UPLOAD_PATTERN = r"^up_[0-9a-f]{32}\.[a-z0-9]{1,12}$"
DOWNLOAD_PATTERN = r"^dl_[0-9a-f]{32}\.[a-z0-9]{1,12}$"
SHA_PATTERN = r"^[0-9a-f]{64}$"
_MIME = {
    **EXT_TO_CANONICAL_MIME,
    ".csv": "text/csv",
    ".json": "application/json",
    ".md": "text/markdown",
    ".srt": "application/x-subrip",
    ".txt": "text/plain",
    ".vtt": "text/vtt",
}


@dataclass(frozen=True)
class Owner:
    org_id: int
    user_id: int
    scope_key: str

    def __post_init__(self):
        if (
            type(self.org_id) is not int
            or self.org_id <= 0
            or type(self.user_id) is not int
            or self.user_id <= 0
            or not isinstance(self.scope_key, str)
            or not self.scope_key.strip()
        ):
            raise HTTPException(403, "An authenticated member connection is required.")

    @property
    def member(self) -> str:
        return hashlib.sha256(f"{self.org_id}:{self.user_id}".encode()).hexdigest()

    @property
    def grant(self) -> str:
        return hashlib.sha256(f"{self.member}:{self.scope_key}".encode()).hexdigest()


def owner(ctx: ToolContext) -> Owner:
    if isinstance(ctx.user, APITokenUser) and ctx.user.org_id != ctx.org.id:
        raise HTTPException(403, "The token belongs to another organization.")
    return Owner(ctx.org.id, resolve_acting_user_id(ctx.user), ctx.scope_key)


def _upload_rights(rights: dict) -> set[tuple[str, str]]:
    # Staging does not grant access to any target. The consuming operation
    # still applies its own native resource, action and file type checks.
    return {
        (bucket, action)
        for bucket in (
            "media",
            "activities",
            "courses",
            "assignments",
            "communities",
            "discussions",
            "organizations",
            "podcasts",
            "users",
            "boards",
        )
        for action in ("action_create", "action_update", "action_update_own")
        if isinstance(rights, dict)
        and isinstance(rights.get(bucket), dict)
        and rights[bucket].get(action) is True
    }


async def require_upload_access(ctx: ToolContext) -> None:
    who = owner(ctx)
    if ctx.read_only:
        raise HTTPException(403, "Use a connection with write access.")
    token = isinstance(ctx.user, APITokenUser)
    allowed = _upload_rights(ctx.user.rights or {}) if token else None
    if not await is_org_admin(who.user_id, who.org_id, ctx.db_session):
        role = await get_user_org_role(who.user_id, who.org_id, ctx.db_session)
        member = _upload_rights(role.rights if role else {})
        allowed = member if allowed is None else member & allowed
    if allowed is not None and not allowed:
        raise HTTPException(403, "The member and connection need upload rights.")


def _check(value, message: str, status: int = 400):
    if not value:
        raise HTTPException(status, message)


def _valid_digest(value: str | None):
    _check(
        value is None or (isinstance(value, str) and re.fullmatch(SHA_PATTERN, value)),
        "Use a lowercase SHA-256 digest.",
    )


def _suffix(name: str) -> str:
    _check(
        isinstance(name, str)
        and 1 <= len(name) <= 200
        and name == name.strip()
        and name.isprintable()
        and not name.startswith((".", "~$"))
        and not ntpath.isreserved(name)
        and "/" not in name
        and "\\" not in name,
        "Use a safe filename without a path.",
    )
    ext = Path(name).suffix.lower()
    return ext if re.fullmatch(r"\.[a-z0-9]{1,12}", ext) else ".bin"


@contextmanager
def _private(path: Path, mode: str, *, lock=False, wait=False):
    """Do not follow links, open special files or overwrite an existing file."""
    flags = {
        "rb": os.O_RDONLY,
        "r+b": os.O_RDWR,
        "xb": os.O_WRONLY | os.O_CREAT | os.O_EXCL,
        "a+b": os.O_RDWR | os.O_CREAT,
    }[mode]
    flags |= getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0)
    flags |= getattr(os, "O_BINARY", 0)
    with os.fdopen(os.open(path, flags, 0o600), mode) as stream:
        info = os.fstat(stream.fileno())
        if not (
            stat.S_ISREG(info.st_mode)
            and info.st_nlink == 1
            and os.path.samestat(path.lstat(), info)
            and (
                os.name == "nt"
                or (info.st_uid == os.getuid() and not info.st_mode & 0o077)
            )
        ):
            raise OSError("Unsafe private file")
        if lock:
            deadline = time.monotonic() + (2 if wait else 0)
            while True:
                try:
                    if os.name == "nt":
                        import msvcrt

                        stream.seek(0)
                        msvcrt.locking(stream.fileno(), msvcrt.LK_NBLCK, 1)
                    else:
                        import fcntl

                        fcntl.flock(stream.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                    break
                except BlockingIOError, PermissionError:
                    _check(
                        time.monotonic() < deadline,
                        "Transfer in use. Retry shortly.",
                        409,
                    )
                    time.sleep(0.01)
        # Closing the descriptor releases the operating system lock, including
        # on worker termination. Only the short catalog lock may wait.
        yield stream


@contextmanager
def _catalog():
    """Serialize reservations, metadata commits and cleanup across workers."""
    try:
        ROOT.mkdir(parents=True, mode=0o700, exist_ok=True)
        info = ROOT.lstat()
        if (
            not stat.S_ISDIR(info.st_mode)
            or ROOT.resolve(strict=True) != ROOT
            or (
                os.name != "nt" and (info.st_uid != os.getuid() or info.st_mode & 0o077)
            )
        ):
            raise OSError("Unsafe transfer directory")
        with _private(ROOT / ".lock", "a+b", lock=True, wait=True):
            yield
    except OSError, json.JSONDecodeError, UnicodeError:
        raise HTTPException(503, "Private transfer storage is unavailable.") from None


def _load(file: str) -> dict:
    try:
        with _private(ROOT / (file + ".meta"), "rb") as stream:
            return json.loads(stream.read(4096))
    except FileNotFoundError:
        raise HTTPException(404, "Transfer unavailable or expired.") from None


def _save(record: dict):
    # Called only under the catalog lock. A crash leaves the previous record
    # intact. A stale temporary file is harmless and reusable on the next save.
    pending = ROOT / ".pending"
    pending.unlink(missing_ok=True)
    try:
        with _private(pending, "xb") as stream:
            stream.write(json.dumps(record).encode())
        os.replace(pending, ROOT / (record["file"] + ".meta"))
    finally:
        pending.unlink(missing_ok=True)


def _entry(record: dict) -> dict:
    return {
        k: record[k]
        for k in ("file", "name", "bytes", "mime_type", "sha256", "expires_at")
    }


def _remove(file: str):
    # The catalog lock prevents another worker acquiring the blob between
    # our lock check and unlink. Windows requires closing it before unlink.
    path = ROOT / (file + ".blob")
    try:
        with _private(path, "r+b", lock=True):
            pass
        path.unlink()
    except FileNotFoundError:
        pass
    (ROOT / (file + ".meta")).unlink(missing_ok=True)


def _records():
    for path in ROOT.glob("*.meta"):
        file = path.stem
        if re.fullmatch(UPLOAD_PATTERN, file) or re.fullmatch(DOWNLOAD_PATTERN, file):
            record = _load(file)
            if record["file"] != file:
                raise OSError("Invalid transfer record")
            yield record


def _sweep() -> int:
    now = time.time()
    removed = 0
    for record in _records():
        if record["expires_at"] <= now:
            try:
                _remove(record["file"])
            except HTTPException as exc:
                if exc.status_code != 409:
                    raise
            else:
                removed += 1
    return removed


def cleanup_expired() -> int:
    if not ROOT.exists():
        return 0
    with _catalog():
        return _sweep()


def _reserve(
    who: Owner,
    name: str,
    size: int,
    expected: str | None,
    *,
    download=False,
    sensitive=False,
) -> dict:
    suffix = _suffix(name)
    _valid_digest(expected)
    _check(type(size) is int and size > 0, "Specify the exact file size in bytes.")
    _check(size <= MAX_FILE_BYTES, "Transfer size limit exceeded.", 413)
    file = ("dl_" if download else "up_") + secrets.token_hex(16) + suffix
    with _catalog():
        _sweep()
        records = list(_records())
        own = [r for r in records if r["member"] == who.member]
        _check(
            len(records) < MAX_TOTAL_FILES
            and len(own) < MAX_MEMBER_FILES
            and sum(r["bytes"] for r in records) + size <= MAX_TOTAL_BYTES
            and sum(r["bytes"] for r in own) + size <= MAX_MEMBER_BYTES,
            "Temporary storage quota exceeded. Discard old uploads or wait for expiry.",
            429,
        )
        now = time.time()
        record = dict(
            file=file,
            member=who.member,
            grant=who.grant,
            name=name,
            bytes=size,
            created_at=now,
            expires_at=int(now) + (RECEIPT_TTL_SECONDS if sensitive else TTL_SECONDS),
            expected=expected,
            sha256=None,
            mime_type=_MIME.get(suffix, "application/octet-stream"),
        )
        _check(not (ROOT / (file + ".meta")).exists(), "Retry the transfer.", 409)
        _save(record)
        try:
            with _private(ROOT / (file + ".blob"), "xb"):
                pass
        except OSError:
            (ROOT / (file + ".meta")).unlink(missing_ok=True)
            raise
    return record


def _owned(who: Owner, file: str, download: bool) -> dict:
    pattern = DOWNLOAD_PATTERN if download else UPLOAD_PATTERN
    message = "Transfer unavailable or expired."
    _check(isinstance(file, str) and re.fullmatch(pattern, file), message, 404)
    record = _load(file)
    _check(
        record["file"] == file
        and record["grant"] == who.grant
        and record["member"] == who.member
        and record["expires_at"] > time.time(),
        message,
        404,
    )
    return record


@contextmanager
def _claim(who: Owner, file: str, *, download=False, write=False):
    # Keep only the transfer lock during hashing, upload or streaming. Never
    # wait for a busy transfer while holding the catalog lock.
    with ExitStack() as stack:
        with _catalog():
            record = _owned(who, file, download)
            stream = stack.enter_context(
                _private(ROOT / (file + ".blob"), "r+b" if write else "rb", lock=True)
            )
        yield record, stream


def begin_upload(who: Owner, name: str, size: int, sha256: str | None = None) -> dict:
    record = _reserve(who, name, size, sha256)
    return dict(
        file=record["file"],
        offset=0,
        chunk_bytes=CHUNK_BYTES,
        expires_at=record["expires_at"],
    )


def upload_chunk(who: Owner, file: str, offset: int, data: bytes) -> dict:
    _check(type(offset) is int and offset >= 0, "Use a nonnegative byte offset.")
    _check(
        isinstance(data, bytes) and 0 < len(data) <= CHUNK_BYTES,
        "Invalid chunk size.",
        413,
    )
    with _claim(who, file, write=True) as (record, stream):
        _check(not record["sha256"], "Upload already complete.", 409)
        _check(
            offset + len(data) <= record["bytes"],
            "Chunk exceeds declared file size.",
            413,
        )
        current = stream.seek(0, os.SEEK_END)
        if offset < current:
            # Allow a client to retry an acknowledged chunk after a disconnect.
            stream.seek(offset)
            _check(
                stream.read(len(data)) == data, "Chunk differs from stored bytes.", 409
            )
            return dict(file=file, offset=current)
        _check(offset == current, "Incorrect next byte offset.", 409)
        try:
            stream.write(data)
            stream.flush()
        except OSError:
            stream.truncate(current)
            raise HTTPException(503, "Unable to store the upload chunk.") from None
        return dict(file=file, offset=current + len(data))


def _hash(stream, size: int) -> str:
    _check(os.fstat(stream.fileno()).st_size == size, "Transfer size mismatch.", 409)
    stream.seek(0)
    digest = hashlib.file_digest(stream, "sha256").hexdigest()
    stream.seek(0)
    return digest


def finish_upload(who: Owner, file: str, sha256: str | None = None) -> dict:
    _valid_digest(sha256)
    with _claim(who, file) as (record, stream):
        digest = _hash(stream, record["bytes"])
        _check(
            all(
                value is None or value == digest
                for value in (record["expected"], sha256, record["sha256"])
            ),
            "Upload SHA-256 mismatch.",
        )
        if record["sha256"] is None:
            record["sha256"] = digest
            with _catalog():
                _save(record)
        return _entry(record)


def discard_upload(who: Owner, file: str) -> dict:
    with _catalog():
        _owned(who, file, False)
        _remove(file)
    return {"discarded": True}


def list_files(who: Owner, offset: int = 0, limit: int = 25) -> dict:
    _check(
        type(offset) is int and offset >= 0 and type(limit) is int and 1 <= limit <= 50,
        "Use a nonnegative offset and a limit from 1 to 50.",
    )
    with _catalog():
        records = [
            r
            for r in _records()
            if r["grant"] == who.grant
            and r["file"].startswith("up_")
            and r["sha256"]
            and r["expires_at"] > time.time()
        ]
    records.sort(key=lambda r: (r["created_at"], r["file"]))
    end = offset + limit
    return dict(
        items=[_entry(r) for r in records[offset:end]],
        next_offset=end if end < len(records) else None,
    )


@contextmanager
def open_upload(who: Owner, file: str, sha256: str):
    _valid_digest(sha256)
    with _claim(who, file) as (record, stream):
        _check(
            sha256 and sha256 == record["sha256"] == _hash(stream, record["bytes"]),
            "Select a verified upload using its SHA-256.",
            409,
        )
        yield _entry(record), stream


def save_download(
    who: Owner,
    source: bytes | BinaryIO | Iterable[bytes],
    name: str = "download.bin",
    sensitive: bool = False,
) -> dict:
    """Store private output for the signed-in browser only. Never a staged input."""
    if isinstance(source, bytes):
        budget = len(source)
        chunks = (source,)
    else:
        budget = MAX_FILE_BYTES
        if hasattr(source, "seekable") and source.seekable():
            start = source.tell()
            budget = source.seek(0, os.SEEK_END) - start
            source.seek(start)
        chunks = (
            iter(lambda: source.read(1024**2), b"")
            if hasattr(source, "read")
            else source
        )
    record = _reserve(who, name, budget, None, download=True, sensitive=sensitive)
    file = record["file"]
    try:
        with _claim(who, file, download=True, write=True) as (record, stream):
            size = 0
            digest = hashlib.sha256()
            for chunk in chunks:
                _check(isinstance(chunk, bytes), "Invalid download data.")
                size += len(chunk)
                _check(size <= budget, "Download size limit exceeded.", 413)
                stream.write(chunk)
                digest.update(chunk)
            _check(size, "Empty download.")
            stream.flush()
            record.update(bytes=size, sha256=digest.hexdigest())
            with _catalog():
                _save(record)
            return _entry(record)
    except BaseException:
        with _catalog():
            _remove(file)
        raise


@contextmanager
def open_download(who: Owner, file: str):
    """Only for a signed-in browser authenticated as this connection's owner."""
    with _claim(who, file, download=True) as (record, stream):
        _check(
            record["sha256"] and record["sha256"] == _hash(stream, record["bytes"]),
            "Download is unavailable.",
            409,
        )
        yield _entry(record), stream


class BeginUpload(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    name: str = Field(min_length=1, max_length=200)
    size: int = Field(gt=0, le=MAX_FILE_BYTES, description="Exact size in bytes.")
    sha256: str | None = Field(None, pattern=SHA_PATTERN)


class UploadHandle(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", hide_input_in_errors=True)
    file: str = Field(pattern=UPLOAD_PATTERN)


class UploadChunk(UploadHandle):
    offset: int = Field(ge=0, lt=MAX_FILE_BYTES)
    data_base64: str = Field(
        min_length=4, max_length=MCP_CHUNK_BYTES // 3 * 4, repr=False
    )


class FinishUpload(UploadHandle):
    sha256: str | None = Field(None, pattern=SHA_PATTERN)


async def _execute(ctx: ToolContext, p: BaseModel) -> dict:
    await require_upload_access(ctx)
    who = owner(ctx)
    if isinstance(p, BeginUpload):
        entry = await anyio.to_thread.run_sync(
            begin_upload, who, p.name, p.size, p.sha256
        )
        return {**entry, "chunk_bytes": MCP_CHUNK_BYTES}
    if isinstance(p, UploadChunk):
        try:
            data = base64.b64decode(p.data_base64, validate=True)
        except ValueError, binascii.Error:
            raise HTTPException(
                400, "Use standard base64 without whitespace."
            ) from None
        return await anyio.to_thread.run_sync(upload_chunk, who, p.file, p.offset, data)
    if isinstance(p, FinishUpload):
        return await anyio.to_thread.run_sync(finish_upload, who, p.file, p.sha256)
    if isinstance(p, UploadHandle):
        return await anyio.to_thread.run_sync(discard_upload, who, p.file)
    raise HTTPException(400, "Unknown transfer operation.")


SPECS = [
    ToolSpec(
        name=name,
        description=description,
        params_model=model,
        tier=ActionTier.CREATE if model is BeginUpload else ActionTier.EDIT,
        rights_bucket=None,
        access_action=action,
        execute=_execute,
        toolset="files",
        audit_arguments=False,
    )
    for name, model, action, description in (
        (
            "begin_upload",
            BeginUpload,
            AccessAction.CREATE,
            "Reserve a private upload for one hour (up to 500 MiB). Give a basename, size "
            "and preferably the SHA-256. Use upload_chunk then finish_upload.",
        ),
        (
            "upload_chunk",
            UploadChunk,
            AccessAction.UPDATE,
            "Append up to 192 KiB of bytes as standard base64 to a private upload. "
            "Start at offset 0, then use each returned byte offset.",
        ),
        (
            "finish_upload",
            FinishUpload,
            AccessAction.UPDATE,
            "Verify size and SHA-256 and return the private file and digest for a separate "
            "upload operation. This does not publish or attach the file.",
        ),
        (
            "discard_upload",
            UploadHandle,
            AccessAction.DELETE,
            "Remove only this connection's temporary staged copy, including incomplete uploads.",
        ),
    )
]
