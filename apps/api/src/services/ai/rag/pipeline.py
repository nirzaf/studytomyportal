"""The indexing pipeline: the one code path that writes embeddings.

    ref -> extract segments -> chunk -> hash -> embed -> replace rows
                     \\-> pending media -> transcribe -> run again

Unchanged content (same hash) is not re-embedded; only the copied names are
refreshed. Media without a transcript is indexed by name first; when the run
may transcribe, it is transcribed afterwards and the ref is indexed again with
the transcript. Orgs that do not use AI search are not indexed at all.
"""

from __future__ import annotations

import hashlib
import json
import logging
from datetime import datetime
from math import isfinite

from sqlmodel import select

from src.db.course_embeddings import CourseEmbedding
from src.db.courses.activities import Activity
from src.db.courses.courses import Course
from src.services.ai.llm.embeddings import DEFAULT_EMBEDDING_DIMENSIONS, embedding_provenance
from src.services.ai.rag import media as media_stage
from src.services.ai.rag import store
from src.services.ai.rag.embedding_service import chunk_text, generate_embeddings
from src.services.ai.rag.gating import orgs_using_ai
from src.services.ai.rag.sources import Extraction, extract
from src.services.ai.rag.types import ContentRef, SourceType

logger = logging.getLogger(__name__)
_EXTRACTION_AND_CHUNKING_REVISION = "rag-v1"


def _session():
    from src.core.events.database import _async_session_factory

    return _async_session_factory()


async def _org_of(ref: ContentRef, db, *, lock_course: bool = False) -> int | None:
    statement = select(Course.org_id).where(Course.studytomy_managed.is_(False))
    if ref.kind == "activity":
        statement = statement.join(Activity, Activity.course_id == Course.id).where(
            Activity.id == ref.id,
            Activity.org_id == Course.org_id,
        )
    else:
        statement = statement.where(Course.id == ref.id)
    if lock_course:
        # Course-level and child activity writers share this lock. Re-read the
        # source after taking it so an older job cannot replace a newer index.
        statement = statement.with_for_update(of=Course)
    return (await db.execute(statement)).scalar_one_or_none()


async def run(ref: ContentRef, *, transcribe: bool = True) -> int:
    """Index one ref. Returns the number of chunks it now has."""
    async with _session() as db:
        org_id = await _org_of(ref, db)
        if org_id is None:
            return 0
        if not await orgs_using_ai([org_id], db):
            logger.debug("RAG: skipped %s, org %s does not use AI search", ref.key, org_id)
            return 0
        extraction = await extract(
            ref,
            db,
            release_database_before_media=True,
            fail_on_media_error=True,
        )
        if extraction is None or extraction.org_id != org_id:
            return 0
        chunks = _chunks(extraction)
        content_hash = _content_hash(chunks)
        embedding_space, provenance = embedding_provenance()
        provenance["extraction_chunking_revision"] = _EXTRACTION_AND_CHUNKING_REVISION
        unchanged = bool(chunks) and await store.current_hash(ref, db, embedding_space=embedding_space) == content_hash
        if unchanged:
            await store.rename(
                ref, db, course_id=extraction.course_id, course_name=extraction.course_name,
                activity_name=extraction.activity_name, chapter_name=extraction.chapter_name,
            )
        else:
            texts = list(dict.fromkeys(text for text, _, _ in chunks))
            vectors = await store.reusable_embeddings(
                ref, db, org_id=org_id, course_id=extraction.course_id, texts=texts,
                embedding_space=embedding_space, provenance=provenance,
            ) if texts else {}

    if unchanged:
        count = len(chunks)
    else:
        count = await _store(extraction, chunks, content_hash, embedding_space, provenance, vectors)
        if count is None:
            return 0

    if transcribe and extraction.pending_media:
        transcribed = False
        for media in extraction.pending_media:
            transcribed = await media_stage.transcribe(media) or transcribed
        if transcribed:
            return await run(ref, transcribe=False)
    return count


async def run_course(course_id: int, *, transcribe: bool = True) -> int:
    """Index a course's own text and every one of its activities."""
    async with _session() as db:
        activity_ids = (await db.execute(
            select(Activity.id).where(Activity.course_id == course_id)
        )).scalars().all()
    total = await run(ContentRef.course(course_id), transcribe=transcribe)
    for activity_id in activity_ids:
        total += await run(ContentRef.activity(activity_id), transcribe=transcribe)
    return total


def _chunks(extraction: Extraction) -> list[tuple[str, int, object]]:
    return [
        (chunk, index, segment)
        for segment in extraction.segments
        # Postgres text cannot hold NUL bytes, and PDF extraction can produce them.
        for index, chunk in enumerate(chunk_text(segment.text.replace("\x00", ""), native_boundaries=True))
    ]


def _hash(chunks) -> str:
    payload = [
        [text, segment.source_type.value, segment.block_uuid, segment.locator, segment.chapter_name]
        + ([segment.media_revision] if segment.media_revision else [])
        for text, _, segment in chunks
    ]
    return hashlib.sha256(json.dumps(payload, sort_keys=True, default=str).encode()).hexdigest()


def _content_hash(chunks) -> str:
    return hashlib.sha256(f"{_EXTRACTION_AND_CHUNKING_REVISION}:{_hash(chunks)}".encode()).hexdigest()


_EXTERNAL_MEDIA_TYPES = {
    SourceType.DOCUMENT,
    SourceType.PDF_BLOCK,
    SourceType.VIDEO,
    SourceType.AUDIO_BLOCK,
    SourceType.VIDEO_BLOCK,
}


def _is_external_media_segment(segment) -> bool:
    return (
        segment.source_type in _EXTERNAL_MEDIA_TYPES
        or (segment.source_type == SourceType.ASSIGNMENT and "page" in (segment.locator or {}))
    )


def _non_media_hash(chunks) -> str:
    return _content_hash([chunk for chunk in chunks if not _is_external_media_segment(chunk[2])])


def _media_source_signature(extraction: Extraction) -> tuple:
    return tuple(sorted(extraction.media_sources, key=lambda source: (source[0], source[1] or "")))


async def _store(
    extraction: Extraction, chunks: list, content_hash: str,
    embedding_space: str, provenance: dict, vectors: dict[str, list[float]],
) -> int | None:
    ref = extraction.ref
    # No session is held during generation. Failure leaves previous rows searchable.
    if chunks and provenance["dimensions"] != DEFAULT_EMBEDDING_DIMENSIONS:
        raise ValueError("The embedding dimensions do not match the course vector index.")
    texts = dict.fromkeys(text for text, _, _ in chunks)
    missing = [text for text in texts if text not in vectors]
    generated = await generate_embeddings(missing) if missing else []
    if len(generated) != len(missing) or any(
        len(vector) != DEFAULT_EMBEDDING_DIMENSIONS or not all(isfinite(value) for value in vector)
        for vector in generated
    ):
        raise ValueError("The embedding provider returned an incompatible batch.")
    vectors.update(zip(missing, generated, strict=True))
    async with _session() as db:
        if (await _org_of(ref, db, lock_course=True) != extraction.org_id
                or not await orgs_using_ai([extraction.org_id], db)
                or embedding_provenance()[0] != embedding_space):
            return None
        current = await extract(ref, db, read_external_media=False, lock_source_rows=True)
        if (current is None or current.org_id != extraction.org_id
                or current.course_id != extraction.course_id or current.activity_uuid != extraction.activity_uuid):
            return None
        current_chunks = _chunks(current)
        if (
            _media_source_signature(current) != _media_source_signature(extraction)
            or _non_media_hash(current_chunks) != _non_media_hash(chunks)
        ):
            return None
        now = str(datetime.now())
        rows = [
            CourseEmbedding(
                org_id=current.org_id,
                course_id=current.course_id,
                activity_id=current.activity_id,
                activity_uuid=current.activity_uuid,
                block_uuid=segment.block_uuid,
                source_type=segment.source_type.value,
                chunk_text=text,
                chunk_index=index,
                locator=segment.locator,
                content_hash=content_hash,
                embedding_space=embedding_space,
                provenance={**provenance, "media_revision": segment.media_revision}
                if segment.media_revision else provenance,
                activity_name=current.activity_name,
                chapter_name=segment.chapter_name or current.chapter_name,
                course_name=current.course_name,
                embedding=vectors[text],
                creation_date=now,
                update_date=now,
            )
            for text, index, segment in chunks
        ]
        await store.replace(ref, rows, db)
    logger.info("RAG: indexed %s chunks for %s", len(rows), ref.key)
    return len(rows)
