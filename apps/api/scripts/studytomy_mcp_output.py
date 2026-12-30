"""Bounded response projections and private local exports for stdio MCP."""

import hashlib
import json
import math
import os
import re
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory

import httpx

from scripts.studytomy_course_import import ImportProblem, require
from src.security.file_validation import MIME_TO_SAFE_EXT

MAX_JSON = 6 * 1024**2  # Up to 5 MiB of editor content plus its envelope.
MAX_TEXT = 128 * 1024
MAX_EVENTS = 100
MAX_DOWNLOAD = 5 * 1024**3
_EXTENSIONS = {
    **MIME_TO_SAFE_EXT,
    "text/csv": "csv",
    "text/vtt": "vtt",
    "application/json": "json",
}

# Normalize field names so variants such as accessToken and Set-Cookie are
# omitted together. Also check unlabelled text, array elements and object keys.
_PRIVATE_FIELD = re.compile(
    r"password|passwd|passphrase|token|secret|credential|cookie|authorization|headers|"
    r"apikey|accesskey|privatekey|signingkey|signature|signedurl|sessionid|sessionkey|"
    r"recoverycode|backupcode|invitecode|codeverifier|onetimecode|csrf|otpseed|totp|mnemonic|"
    r"^key$|^otp$|^pin$|^auth$|^jwt$|^session$|^salt$|^mfa(code|seed)$"
)
_PRIVATE_TEXT = re.compile(
    r"[?&](?:sig|signature|token|x-amz-[\w-]+)=|"
    r"\bbearer\s+\S+|\bbasic\s+[a-z0-9/+]{12,}={0,2}|"
    r"\blh_[\w-]{16,}|\beyJ[\w-]+\.[\w-]+\.[\w-]+|"
    r"-----BEGIN [A-Z ]*PRIVATE KEY-----|"
    r"(?:password|passwd|secret|token|api[_ -]?key|authorization|cookie)['\"]?\s*[:=]",
    re.IGNORECASE,
)


def _private_text(value):
    return (
        ("://" in value or value.startswith("/"))
        and any(marker in value for marker in ("?", "@", "#"))
    ) or _PRIVATE_TEXT.search(value)


def _project(value, depth=0):
    require(depth <= 48, "Portal response is too deeply nested.")
    if isinstance(value, dict):
        return {
            key: _project(item, depth + 1)
            for key, item in value.items()
            if not _PRIVATE_FIELD.search(re.sub("[^a-z0-9]", "", key.casefold()))
            and not _private_text(key)
        }
    if isinstance(value, list):
        return [_project(item, depth + 1) for item in value]
    if isinstance(value, str) and _private_text(value):
        return None
    if isinstance(value, float):
        require(math.isfinite(value), "Invalid Portal number.")
    return value


def _body(response, limit):
    data = bytearray()
    for chunk in response.iter_bytes():
        require(
            len(data) + len(chunk) <= limit,
            "Portal response too large. Narrow the request.",
        )
        data.extend(chunk)
    return data.decode("utf-8-sig")


def _events(response):
    """Return complete SSE data records only. Bound even a single unterminated line."""
    events = []
    fragments = []

    def flush():
        if fragments:
            events.append(_project({"type": "chunk", "content": "".join(fragments)}))
            fragments.clear()

    def finish(truncated):
        flush()
        return events, truncated

    lines = []
    line = bytearray()
    remaining = MAX_TEXT
    for chunk in response.iter_bytes():
        for byte in chunk:
            if not remaining:
                return finish(True)
            remaining -= 1
            if byte != 10:
                line.append(byte)
                continue
            current = line.rstrip(b"\r")
            line.clear()
            if current.startswith(b"data:"):
                lines.append(current[5:].lstrip(b" "))
            elif not current and lines:
                payload = b"\n".join(lines).decode("utf-8")
                lines.clear()
                if payload == "[DONE]":
                    return finish(False)
                try:
                    event = json.loads(payload)
                except json.JSONDecodeError:
                    event = payload
                # Course planning sends individual tokens and returns its
                # session UUID only in the last event. Redact the joined text.
                if (
                    isinstance(event, dict)
                    and event.keys() == {"type", "content"}
                    and event["type"] == "chunk"
                    and isinstance(event["content"], str)
                ):
                    fragments.append(event["content"])
                    continue
                flush()
                if len(events) >= MAX_EVENTS:
                    return finish(True)
                events.append(_project(event))
                if len(events) >= MAX_EVENTS:
                    return finish(True)
        if not remaining:
            return finish(True)
    return finish(bool(lines or line))


def _download(response, output, mime, length):
    require(
        isinstance(output, Path)
        and output.resolve(strict=True) == output
        and output.is_dir(),
        "A download requires an approved, existing output directory.",
    )
    require(length is None or length <= MAX_DOWNLOAD, "Download exceeds 5 GiB.")
    digest = hashlib.sha256()
    size = 0
    # Private 0700 staging also supplies a restricted inherited ACL on Windows
    # (Python 3.14). Only link the verified, closed file into the destination.
    # Linking is exclusive. Neither the caller nor the server chooses a path.
    suffix = "." + _EXTENSIONS.get(mime, "bin")
    with TemporaryDirectory(prefix=".studytomy-", dir=output) as staging:
        require(
            Path(staging).resolve(strict=True) == Path(staging), "Output path changed."
        )
        with NamedTemporaryFile(
            dir=staging, prefix="studytomy-", suffix=suffix, delete=False
        ) as stream:
            for chunk in response.iter_bytes(chunk_size=1024**2):
                size += len(chunk)
                require(size <= MAX_DOWNLOAD, "Download exceeds 5 GiB.")
                digest.update(chunk)
                stream.write(chunk)
            require(length is None or length == size, "Incomplete Portal download.")
            stream.flush()
            os.fsync(stream.fileno())
            name = Path(stream.name).name
        require(
            Path(staging).resolve(strict=True) == Path(staging), "Output path changed."
        )
        os.link(stream.name, output / name)
    return {"file": name, "bytes": size, "sha256": digest.hexdigest()}


def result(
    response: httpx.Response,
    output: Path | None,
    *,
    download=False,
    editor_variables=False,
) -> dict:
    """Read a successful, open sync response sent with Accept-Encoding: identity.

    The caller owns the stream lifetime and enforces transport timeouts.
    """
    status = response.status_code
    require(response.is_success, "Expected a successful Portal response.")
    try:
        head = response.request.method == "HEAD"
    except RuntimeError:
        head = False  # In-memory responses can lack an attached request.
    if head or status in (204, 205):
        return {"status": status, "data": None}
    try:
        require(
            response.headers.get("content-encoding", "identity").strip().lower()
            == "identity",
            "Request an uncompressed Portal response.",
        )
        mime = response.headers.get("content-type", "").split(";", 1)[0].lower().strip()
        disposition = response.headers.get("content-disposition", "").split(";", 1)[0]
        raw_length = response.headers.get("content-length")
        length = int(raw_length) if raw_length is not None else None
        require(length is None or length >= 0, "Invalid response size.")
        if length == 0 and not mime:
            return {"status": status, "data": None}
        if download or (mime in {"text/vtt", "text/csv"} and output is not None):
            return {
                "status": status,
                "download": _download(response, output, mime, length),
            }
        if mime == "application/json" or mime.endswith("+json"):
            raw = json.loads(_body(response, MAX_JSON))
            data = _project(raw)
            if editor_variables:
                # Only an editor variable's public placeholder identifier.
                for original, row in zip(
                    raw if isinstance(raw, list) else [raw],
                    data if isinstance(data, list) else [data],
                ):
                    if (
                        isinstance(original, dict)
                        and isinstance(original.get("key"), str)
                        and re.fullmatch(r"[a-z][a-z_]{0,39}", original["key"])
                    ):
                        row["key"] = original["key"]
        elif mime == "text/event-stream":
            data, truncated = _events(response)
            return {"status": status, "data": data, "truncated": truncated}
        elif mime.startswith("text/") and disposition.strip().lower() != "attachment":
            data = _project(_body(response, MAX_TEXT))
        else:
            return {
                "status": status,
                "download": _download(response, output, mime, length),
            }
        return {"status": status, "data": data}
    except (
        OSError,
        ValueError,
        RecursionError,
        OverflowError,
        httpx.HTTPError,
        httpx.StreamError,
    ):
        raise ImportProblem(
            "Could not safely read or save the Portal response."
        ) from None
