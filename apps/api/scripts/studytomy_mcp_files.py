"""Local multipart inputs for the Studytomy Portal stdio bridge.

The operator supplies a dedicated, resolved source. Tool arguments can only
select entries from its catalog. The receiving route validates file content.
"""

import hashlib
import ntpath
import os
import re
import stat
from contextlib import ExitStack, contextmanager
from pathlib import Path
from tempfile import TemporaryFile

from scripts.studytomy_course_import import ImportProblem, open_source, require
from src.security.file_validation import EXT_TO_CANONICAL_MIME

MAX_UPLOAD_BYTES = 5 * 1024**3
MAX_FILES = 32
CHUNK_SIZE = 1024**2
MIME_TYPES = {
    **EXT_TO_CANONICAL_MIME,
    ".csv": "text/csv",
    ".json": "application/json",
    ".md": "text/markdown",
    ".srt": "application/x-subrip",
    ".txt": "text/plain",
    ".vtt": "text/vtt",
}
SENSITIVE = re.compile(
    r"(?:^|[^\w]|_)(?:credentials?|passwords?|passwd|secrets?|tokens?|api[ _-]?keys?|"
    r"private[ _-]?keys?|access[ _-]?keys?|service[ _-]?accounts?|id_(?:rsa|dsa|ecdsa|ed25519)|"
    r"cookies?|auth|oauth|keychain|env|pem|pfx|p12|ppk|keystore|jks|kdbx)(?:$|[^\w]|_)|\.key$",
    re.IGNORECASE,
)


def _safe_name(name: str) -> bool:
    return (
        name.isprintable()
        and name == name.strip()
        and not name.startswith((".", "~$"))
        and not ntpath.isreserved(name)
        and "/" not in name
        and "\\" not in name
        and not SENSITIVE.search(name)
    )


def _eligible(path: Path, directory: bool) -> bool:
    if not _safe_name(path.name):
        return False
    info = path.lstat()
    if os.name == "nt" and info.st_file_attributes & (
        stat.FILE_ATTRIBUTE_REPARSE_POINT
        | stat.FILE_ATTRIBUTE_HIDDEN
        | stat.FILE_ATTRIBUTE_SYSTEM
    ):
        return False
    if directory:
        return stat.S_ISDIR(info.st_mode)
    return (
        stat.S_ISREG(info.st_mode)
        and info.st_nlink == 1
        and 0 < info.st_size <= MAX_UPLOAD_BYTES
    )


def _catalog(source: Path):
    require(
        isinstance(source, Path)
        and not any(part.startswith(".") for part in source.parts)
        and source.resolve(strict=True) == source,
        "Use the approved canonical source.",
    )
    if source.is_file():
        require(_eligible(source, False), "The approved file is not available.")
        yield source.name, source
        return
    require(_eligible(source, True), "Use a dedicated upload directory.")
    for folder, dirs, files in source.walk():
        dirs[:] = sorted(name for name in dirs if _eligible(folder / name, True))
        for name in sorted(files):
            path = folder / name
            if _eligible(path, False):
                yield path.relative_to(source).as_posix(), path


def _inspect(path: Path, budget: int, snapshot=None):
    digest = hashlib.sha256()
    with open_source(path) as f:
        info = os.fstat(f.fileno())
        remaining = info.st_size
        require(0 < remaining <= budget, "Empty file or multipart size limit exceeded.")
        while remaining:
            chunk = f.read(min(remaining, CHUNK_SIZE))
            require(chunk, "File changed during inspection.")
            digest.update(chunk)
            if snapshot is not None:
                snapshot.write(chunk)
            remaining -= len(chunk)
        require(
            not f.read(1) and os.fstat(f.fileno()).st_mtime_ns == info.st_mtime_ns,
            "File changed during inspection.",
        )
    return {
        "sha256": digest.hexdigest(),
        "bytes": info.st_size,
        "mime_type": MIME_TYPES.get(path.suffix.lower(), "application/octet-stream"),
    }


@contextmanager
def _safe_errors():
    try:
        yield
    except OSError, ValueError:
        raise ImportProblem(
            "Check the approved file source and available disk space."
        ) from None


def list_files(source: Path, offset: int = 0, limit: int = 25) -> dict:
    """Hash just the requested page. Names are relative to the approved source."""
    require(
        type(offset) is int and offset >= 0 and type(limit) is int and 1 <= limit <= 50,
        "Use a nonnegative offset and a limit from 1 to 50.",
    )
    items = []
    with _safe_errors():
        for index, (name, path) in enumerate(_catalog(source)):
            if index < offset:
                continue
            if len(items) == limit:
                return dict(items=items, next_offset=index)
            items.append(dict(file=name, **_inspect(path, MAX_UPLOAD_BYTES)))
    return dict(items=items, next_offset=None)


def _references(files):
    require(isinstance(files, dict), "Expected multipart fields.")
    refs = []
    for field, value in files.items():
        require(
            isinstance(field, str)
            and re.fullmatch(r"[A-Za-z_][A-Za-z0-9_.-]{0,127}(?:\[\])?", field),
            "Invalid multipart field name.",
        )
        entries = value if isinstance(value, list) else [value]
        require(entries and len(refs) + len(entries) <= MAX_FILES, "Use 1 to 32 files.")
        for entry in entries:
            require(
                isinstance(entry, dict)
                and entry.keys() == {"file", "sha256"}
                and isinstance(entry["file"], str)
                and isinstance(entry["sha256"], str)
                and re.fullmatch("[0-9a-f]{64}", entry["sha256"]),
                "Choose a file and SHA-256 from the catalog.",
            )
            refs.append((field, entry["file"], entry["sha256"]))
    return refs


@contextmanager
def upload_files(source: Path, files: dict):
    """Yield httpx multipart fields made from the verified snapshots only."""
    refs = _references(files)
    wanted = {name for _, name, _ in refs}
    parts = []
    with ExitStack() as stack:
        with _safe_errors():
            paths = {}
            if wanted:
                for name, path in _catalog(source):
                    if name in wanted:
                        paths[name] = path
                        if len(paths) == len(wanted):
                            break
            require(
                paths.keys() == wanted, "Select only files from the approved catalog."
            )
            budget = MAX_UPLOAD_BYTES
            for field, name, sha256 in refs:
                path = paths[name]
                snapshot = stack.enter_context(TemporaryFile())
                item = _inspect(path, budget, snapshot)
                require(item["sha256"] == sha256, "File changed. Refresh the catalog.")
                budget -= item["bytes"]
                snapshot.seek(0)
                parts.append((field, (path.name, snapshot, item["mime_type"])))
        yield parts
