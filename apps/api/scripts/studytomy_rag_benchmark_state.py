"""Private, content-addressed state for offline Studytomy RAG experiments.

This module deliberately has no database, parser, or provider dependency.  It
owns only benchmark artifacts; it never changes application indexes or package
archives.
"""

from __future__ import annotations

from contextlib import AbstractContextManager
from datetime import UTC, datetime
import fcntl
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
import secrets
import tempfile
from typing import Any


SCHEMA_VERSION = 1
ADAPTER_SCHEMA_REVISION = 2
MAX_JSON_BYTES = 64 * 1024 * 1024
STAGES = ("inventory", "parse", "normalize", "chunk", "embed", "index", "validate", "complete")


class BenchmarkStateError(ValueError):
    """A benchmark artifact or its ownership state failed validation."""


def canonical_json_bytes(value: Any) -> bytes:
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n").encode("utf-8")


def digest_bytes(value: bytes) -> str:
    return sha256(value).hexdigest()


def digest_json(value: Any) -> str:
    return digest_bytes(canonical_json_bytes(value))


def digest_file(path: Path, *, max_bytes: int = MAX_JSON_BYTES) -> str:
    if path.is_symlink() or not path.is_file():
        raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: expected a regular non-symlink file.")
    digest = sha256()
    size = 0
    with path.open("rb") as stream:
        while chunk := stream.read(1024 * 1024):
            size += len(chunk)
            if size > max_bytes:
                raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: file exceeds its size bound.")
            digest.update(chunk)
    return digest.hexdigest()


def _inside(path: Path, root: Path) -> bool:
    try:
        path.relative_to(root)
    except ValueError:
        return False
    return True


def private_work_dir(value: str | Path, *, create: bool = True) -> Path:
    """Resolve an owner-only work directory outside this source checkout."""
    raw = Path(value).expanduser()
    if raw.is_symlink():
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: work directory cannot be a symlink.")
    path = raw.resolve(strict=False)
    repo_root = Path(__file__).resolve().parents[3]
    if _inside(path, repo_root):
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: benchmark artifacts must remain outside the Git checkout.")
    if create:
        path.mkdir(mode=0o700, parents=True, exist_ok=True)
    if not path.is_dir() or path.is_symlink():
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: invalid work directory.")
    os.chmod(path, 0o700)
    return path


def _ensure_private_directory(path: Path) -> None:
    absolute = path.absolute()
    cursor = Path(absolute.anchor)
    for part in absolute.parts[1:]:
        cursor = cursor / part
        if cursor.is_symlink():
            raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: artifact directory cannot traverse a symlink.")
    path.mkdir(mode=0o700, parents=True, exist_ok=True)
    if not path.is_dir() or path.is_symlink():
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: invalid artifact directory.")
    os.chmod(path, 0o700)


def _safe_child(root: Path, relative: str) -> Path:
    item = PurePosixPath(relative)
    if item.is_absolute() or not item.parts or any(part in {"", ".", ".."} for part in item.parts):
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: unsafe artifact path.")
    target = root.joinpath(*item.parts)
    if not _inside(target.resolve(strict=False), root.resolve()):
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: artifact path escaped its owner directory.")
    cursor = root
    for part in item.parts[:-1]:
        cursor = cursor / part
        if cursor.is_symlink():
            raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: artifact path traverses a symlink.")
    if target.is_symlink():
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: artifact file cannot be a symlink.")
    return target


def atomic_write(path: Path, payload: bytes, *, mode: int = 0o600) -> None:
    _ensure_private_directory(path.parent)
    if path.is_symlink():
        raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: refusing to replace a symlink.")
    fd, temp_name = tempfile.mkstemp(prefix=".bench-", dir=path.parent)
    temp = Path(temp_name)
    try:
        os.fchmod(fd, mode)
        with os.fdopen(fd, "wb", closefd=True) as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temp, path)
        os.chmod(path, mode)
        directory_fd = os.open(path.parent, os.O_RDONLY | getattr(os, "O_DIRECTORY", 0))
        try:
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
    finally:
        temp.unlink(missing_ok=True)


def read_json(path: Path, *, max_bytes: int = MAX_JSON_BYTES) -> Any:
    if path.is_symlink() or not path.is_file() or path.stat().st_size > max_bytes:
        raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: invalid or oversized JSON artifact.")
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError):
        raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: malformed JSON artifact.") from None


def cache_key(
    *, org_scope: str, source_sha256: str, parser: str, parser_version: str,
    parser_signature: str, config_sha256: str, page_selection: list[int],
) -> str:
    """Hash parse inputs only; embedding changes must not invalidate parsing."""
    for value in (source_sha256, config_sha256):
        if len(value) != 64 or any(char not in "0123456789abcdef" for char in value):
            raise BenchmarkStateError("BENCHMARK_MANIFEST_MISMATCH: invalid SHA-256 digest.")
    identity = {
        "adapter_schema_revision": ADAPTER_SCHEMA_REVISION,
        "config_sha256": config_sha256,
        "org_scope_sha256": digest_bytes(org_scope.encode("utf-8")),
        "page_selection": sorted(set(page_selection)),
        "parser": parser,
        "parser_signature": parser_signature,
        "parser_version": parser_version,
        "source_sha256": source_sha256,
    }
    return digest_json(identity)


class RunLock(AbstractContextManager["RunLock"]):
    """Exclusive run ownership; checkpoints may publish only for this owner."""

    def __init__(self, work_dir: Path, run_id: str, *, blocking: bool = False):
        if not run_id or len(run_id) > 64 or any(c not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_" for c in run_id):
            raise BenchmarkStateError("BENCHMARK_MANIFEST_MISMATCH: invalid run ID.")
        self.work_dir = work_dir
        self.run_id = run_id
        self.run_dir = work_dir / "runs" / run_id
        self.blocking = blocking
        self.owner = secrets.token_hex(16)
        self._lock_fd: int | None = None
        self.journal_path = self.run_dir / "journal.json"

    def __enter__(self) -> RunLock:
        _ensure_private_directory(self.run_dir)
        flags = os.O_CREAT | os.O_RDWR | getattr(os, "O_NOFOLLOW", 0)
        self._lock_fd = os.open(self.run_dir / ".lock", flags, 0o600)
        os.fchmod(self._lock_fd, 0o600)
        operation = fcntl.LOCK_EX | (0 if self.blocking else fcntl.LOCK_NB)
        try:
            fcntl.flock(self._lock_fd, operation)
        except BlockingIOError:
            os.close(self._lock_fd)
            self._lock_fd = None
            raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: another worker owns this run.") from None
        try:
            previous = read_json(self.journal_path) if self.journal_path.exists() or self.journal_path.is_symlink() else None
            if previous is not None and previous.get("run_id") != self.run_id:
                raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: journal run identity differs.")
            now = datetime.now(UTC).isoformat()
            journal = previous or {
                "schema_version": SCHEMA_VERSION,
                "run_id": self.run_id,
                "created_at": now,
                "phase": "inventory",
                "status": "not_run",
                "stages": {},
                "artifacts": {},
                "outcomes": [],
            }
            journal.update(owner_token=self.owner, owner_pid=os.getpid(), heartbeat_at=now, updated_at=now)
            atomic_write(self.journal_path, canonical_json_bytes(journal))
            return self
        except BaseException:
            fcntl.flock(self._lock_fd, fcntl.LOCK_UN)
            os.close(self._lock_fd)
            self._lock_fd = None
            raise

    def __exit__(self, exc_type, exc, tb) -> None:
        if self._lock_fd is not None:
            if exc is not None:
                try:
                    status = getattr(exc, "status", "failed")
                    key = getattr(exc, "key", "BENCHMARK_CHECKPOINT_INVALID")
                    self.update(status=status, failure={"key": key, "detail": redacted_error(exc)})
                except Exception:
                    pass
            fcntl.flock(self._lock_fd, fcntl.LOCK_UN)
            os.close(self._lock_fd)
            self._lock_fd = None

    def journal(self) -> dict:
        if self._lock_fd is None:
            raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: run ownership has already been released.")
        value = read_json(self.journal_path)
        if value.get("owner_token") != self.owner:
            raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: worker ownership changed before publish.")
        return value

    def update(self, *, phase: str | None = None, status: str | None = None, **updates: Any) -> dict:
        value = self.journal()
        if phase is not None:
            if phase not in STAGES:
                raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: unknown pipeline phase.")
            value["phase"] = phase
        if status is not None:
            if status not in {"not_run", "running", "blocked", "failed", "passed", "complete"}:
                raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: unknown run status.")
            value["status"] = status
        value.update(updates)
        value["heartbeat_at"] = datetime.now(UTC).isoformat()
        value["updated_at"] = value["heartbeat_at"]
        if phase is not None:
            value.setdefault("stages", {})[phase] = {
                "status": value.get("status", "not_run"),
                "updated_at": value["updated_at"],
            }
        atomic_write(self.journal_path, canonical_json_bytes(value))
        return value

    def bind_inputs(self, stage: str, inputs: Any, *, variant: str | None = None) -> str:
        """Bind a resumable stage to one canonical input identity."""
        if stage not in STAGES:
            raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: unknown stage input identity.")
        stage_key = f"{stage}:{variant}" if variant else stage
        if variant and (len(variant) > 80 or any(char not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_" for char in variant)):
            raise BenchmarkStateError("BENCHMARK_MANIFEST_MISMATCH: stage variant is invalid.")
        digest = digest_json(inputs)
        value = self.journal()
        previous = value.setdefault("stage_inputs", {}).get(stage_key)
        if previous is not None and previous != digest:
            raise BenchmarkStateError("BENCHMARK_MANIFEST_MISMATCH: stage inputs changed; start a new run ID.")
        value["stage_inputs"][stage_key] = digest
        value["heartbeat_at"] = datetime.now(UTC).isoformat()
        value["updated_at"] = value["heartbeat_at"]
        atomic_write(self.journal_path, canonical_json_bytes(value))
        return digest

    def save_artifact(self, relative: str, payload: bytes) -> str:
        value = self.journal()  # Revalidate ownership immediately before the write.
        path = _safe_child(self.run_dir, relative)
        digest = digest_bytes(payload)
        previous = value.get("artifacts", {}).get(relative)
        if previous is not None and (
            previous.get("sha256") != digest or previous.get("size_bytes") != len(payload)
        ):
            raise BenchmarkStateError(
                "BENCHMARK_MANIFEST_MISMATCH: a completed artifact cannot be replaced; start a new run ID."
            )
        atomic_write(path, payload)
        value = self.journal()
        value.setdefault("artifacts", {})[relative] = {
            "sha256": digest,
            "size_bytes": len(payload),
        }
        value["heartbeat_at"] = datetime.now(UTC).isoformat()
        value["updated_at"] = value["heartbeat_at"]
        atomic_write(self.journal_path, canonical_json_bytes(value))
        return digest

    def load_artifact(self, relative: str) -> bytes | None:
        value = self.journal()
        record = value.get("artifacts", {}).get(relative)
        if not record:
            return None
        path = _safe_child(self.run_dir, relative)
        if digest_file(path) != record.get("sha256") or path.stat().st_size != record.get("size_bytes"):
            raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: artifact checksum mismatch.")
        return path.read_bytes()


def cache_path(work_dir: Path, org_scope: str, source_id: str, key: str) -> Path:
    namespace = digest_bytes(org_scope.encode("utf-8"))
    source_namespace = digest_bytes(source_id.encode("utf-8"))
    if len(key) != 64 or any(char not in "0123456789abcdef" for char in key):
        raise BenchmarkStateError("BENCHMARK_MANIFEST_MISMATCH: invalid cache key.")
    return work_dir / "cache" / namespace / source_namespace / f"{key}.json"


def read_cache(path: Path) -> Any | None:
    cursor = Path(path.absolute().anchor)
    for part in path.absolute().parts[1:]:
        cursor = cursor / part
        if cursor.is_symlink():
            raise BenchmarkStateError("BENCHMARK_SCOPE_VIOLATION: cache paths cannot traverse symlinks.")
    if not path.exists():
        return None
    value = read_json(path)
    if not isinstance(value, dict) or value.get("cache_schema") != SCHEMA_VERSION:
        raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: cache schema is unsupported or malformed.")
    payload = value.get("payload")
    if not isinstance(payload, dict) or digest_json(payload) != value.get("payload_sha256"):
        raise BenchmarkStateError("BENCHMARK_CHECKPOINT_INVALID: cache checksum mismatch.")
    return payload


def write_cache(path: Path, payload: dict) -> str:
    digest = digest_json(payload)
    envelope = {"cache_schema": SCHEMA_VERSION, "payload_sha256": digest, "payload": payload}
    atomic_write(path, canonical_json_bytes(envelope))
    return digest


def redacted_error(error: BaseException) -> str:
    """Return a bounded diagnostic without untrusted source/provider text."""
    kind = type(error).__name__[:80]
    return f"{kind}: details withheld"
