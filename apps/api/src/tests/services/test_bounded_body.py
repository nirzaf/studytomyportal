"""Compressed answers from outside addresses are unpacked in small steps.

Adapted from LearnHouse a184a7c9 (AGPL-3.0). httpx unpacks each compressed
chunk whole, so before this change a few kilobytes of gzip from a link
preview, a webhook endpoint or an AI-fetched asset could expand to gigabytes
in memory before the readers' byte caps applied.
"""

import gzip
import zlib

import httpx
import pytest

from src.services.utils import bounded_body
from src.services.utils.bounded_body import STEP, body_chunks

MB = 1024 * 1024
TEXT = b"<p>Tides rise and fall twice a day.</p>" * 5000


class Wire(httpx.AsyncByteStream):
    def __init__(self, data: bytes, size: int = 1000):
        self.pieces = [data[i:i + size] for i in range(0, len(data), size)]

    async def __aiter__(self):
        for piece in self.pieces:
            yield piece


def answer(data: bytes, encoding: str | None = None, size: int = 1000) -> httpx.Response:
    headers = {"content-type": "text/html", **({"content-encoding": encoding} if encoding else {})}
    return httpx.Response(200, headers=headers, stream=Wire(data, size))


async def read(response) -> bytes:
    out = b""
    async for chunk in body_chunks(response):
        assert len(chunk) <= STEP
        out += chunk
    return out


def bare_deflate(data: bytes) -> bytes:
    packer = zlib.compressobj(wbits=-zlib.MAX_WBITS)
    return packer.compress(data) + packer.flush()


@pytest.mark.parametrize("data,encoding", [
    (TEXT, None), (TEXT, "identity"), (TEXT, "aws-chunked"), (gzip.compress(TEXT), "gzip"),
    (gzip.compress(TEXT) + b"junk" * 1000, "GZIP, identity"), (zlib.compress(TEXT), "deflate"),
    (bare_deflate(TEXT), "deflate"),
])
@pytest.mark.parametrize("size", [1, 1000])
async def test_ordinary_answers_are_read_whole(data, encoding, size):
    assert await read(answer(data, encoding, size)) == TEXT


@pytest.mark.parametrize("data,encoding", [
    (gzip.compress(gzip.compress(TEXT)), "gzip, gzip"), (TEXT, "br"), (TEXT, "zstd"), (TEXT, "gzip"),
])
async def test_other_compressions_are_refused(data, encoding):
    with pytest.raises(httpx.DecodingError):
        await read(answer(data, encoding))


async def test_a_reader_that_stops_at_its_cap_unpacks_little(monkeypatch):
    unpacked = []
    real = bounded_body._Unpacker.feed

    def feed(self, data):
        for piece in real(self, data):
            unpacked.append(len(piece))
            yield piece

    monkeypatch.setattr(bounded_body._Unpacker, "feed", feed)
    total = 0
    async for chunk in body_chunks(answer(gzip.compress(b"\x00" * (60 * MB)), "gzip", STEP)):
        total += len(chunk)
        if total >= MB:
            break
    assert max(unpacked) <= STEP and sum(unpacked) <= MB + STEP


async def test_webhook_response_with_a_bad_compression_still_counts_as_answered():
    from src.services.webhooks.dispatch import _read_capped_body

    assert await _read_capped_body(answer(TEXT, "br")) == ""
    assert (await _read_capped_body(answer(gzip.compress(TEXT), "gzip"))).startswith("<p>Tides")
