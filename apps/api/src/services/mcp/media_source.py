"""Verify a hosted MCP upload from staging or a direct public HTTPS URL."""

import hashlib
from contextlib import ExitStack, asynccontextmanager
from typing import Annotated, Self
from urllib.parse import urlsplit

import anyio
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from src.services.ai.tools import content_assets
from src.services.ai.tools.base import ToolContext
from src.services.mcp import transfer_store as store

StagedFile = Annotated[
    str,
    Field(
        pattern=store.UPLOAD_PATTERN,
        description="Staged file ID from this connection's uploads. Omit url.",
    ),
]
SHA256 = Annotated[
    str,
    Field(
        pattern=store.SHA_PATTERN,
        description="Lowercase SHA-256 of the original bytes.",
    ),
]


class MediaSource(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    sha256: SHA256
    file: StagedFile | None = None
    url: str | None = Field(
        default=None,
        min_length=9,
        max_length=2048,
        description="Direct public HTTPS URL without credentials, query or fragment. Omit file.",
    )

    @field_validator("url")
    @classmethod
    def public_https(cls, value: str | None) -> str | None:
        if value is not None:
            content_assets.check_public_https(value)
        return value

    @model_validator(mode="after")
    def one_source(self) -> Self:
        if (self.file is None) == (self.url is None):
            raise ValueError("Supply exactly one staged file ID or public HTTPS URL.")
        return self

    def source_label(self) -> str:
        if self.url is not None:
            return f"from {urlsplit(self.url).hostname}"
        return f"from staging (SHA-256 {self.sha256[:12]}…)"


def _staged_media(entry, stream, kind: str) -> content_assets.Fetched:
    # open_upload owns the file lock and checks the full digest before yielding.
    # Apply the same media-specific byte limits and signatures as HTTPS downloads.
    cap = content_assets.KINDS[kind].cap
    size = entry["bytes"]
    if not (12 if kind == "video" else 1) <= size <= cap:
        raise HTTPException(400, f"Invalid {kind} size. Limit {cap // 1024**2} MiB.")
    found = content_assets.sniff(stream.read(64))
    stream.seek(0)
    ext = entry["file"].rsplit(".", 1)[-1]
    if not found or found[0] != kind or found[2] != ("jpg" if ext == "jpeg" else ext):
        raise HTTPException(400, "Staged file signature, type or extension mismatch.")
    return content_assets.Fetched(stream, size, found[1], found[2], "")


@asynccontextmanager
async def verified_media(ctx: ToolContext, source: MediaSource, kind: str):
    with ExitStack() as stack:
        if source.file is not None:
            staged = store.open_upload(store.owner(ctx), source.file, source.sha256)
            entry, stream = await anyio.to_thread.run_sync(stack.enter_context, staged)
            fetched = await anyio.to_thread.run_sync(_staged_media, entry, stream, kind)
        else:
            assert source.url is not None
            fetched = await content_assets.fetch(source.url, kind, public_https=True)
            stack.callback(fetched.file.close)
            digest = await anyio.to_thread.run_sync(
                hashlib.file_digest, fetched.file, "sha256"
            )
            if digest.hexdigest() != source.sha256:
                raise HTTPException(400, "File SHA-256 mismatch. Nothing was uploaded.")
            fetched.file.seek(0)
        yield fetched
