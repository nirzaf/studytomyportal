"""Persistence of embedded rows, scoped by ContentRef.

An activity ref owns the rows with its activity_id; a course ref owns the
course's rows that have no activity (course and chapter text).
"""

from __future__ import annotations

from datetime import datetime
from itertools import batched
from math import isfinite
from typing import Optional

from sqlalchemy import delete, update
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.course_embeddings import CourseEmbedding
from src.services.ai.rag.types import ContentRef


def _owned_by(ref: ContentRef):
    if ref.kind == "activity":
        return (CourseEmbedding.activity_id == ref.id,)
    return (CourseEmbedding.course_id == ref.id, CourseEmbedding.activity_id.is_(None))  # type: ignore[union-attr]


async def current_hash(ref: ContentRef, db: AsyncSession, *, embedding_space: str | None = None) -> Optional[str]:
    """The content hash of a ref's rows, if they share the required provenance."""
    rows = (await db.execute(
        select(CourseEmbedding.content_hash, CourseEmbedding.embedding_space).where(*_owned_by(ref)).distinct()
    )).all()
    if len(rows) != 1:
        return None
    content_hash, stored_space = rows[0]
    return content_hash if embedding_space is None or stored_space == embedding_space else None


async def reusable_embeddings(
    ref: ContentRef,
    db: AsyncSession,
    *,
    org_id: int,
    course_id: int,
    texts: list[str],
    embedding_space: str,
    provenance: dict,
) -> dict[str, list[float]]:
    """Read compatible vectors belonging to the exact source being replaced."""
    row = CourseEmbedding
    reusable: dict[str, list[float]] = {}
    scoped = select(row.chunk_text, row.embedding, row.provenance).where(
        *_owned_by(ref),
        row.org_id == org_id,
        row.course_id == course_id,
        row.embedding_space == embedding_space,
    ).order_by(row.id)
    # Keep each lookup within a bounded number of bind parameters.
    for batch in batched(texts, 500):
        result = await db.execute(scoped.where(row.chunk_text.in_(batch)))
        for chunk, vector, recorded in result:
            if not isinstance(recorded, dict):
                continue
            embedding_metadata = {key: value for key, value in recorded.items() if key != "media_revision"}
            if (chunk not in reusable and embedding_metadata == provenance and vector is not None
                    and len(vector) == provenance["dimensions"] and all(isfinite(value) for value in vector)):
                reusable[chunk] = [float(value) for value in vector]
    return reusable


async def replace(ref: ContentRef, rows: list[CourseEmbedding], db: AsyncSession) -> None:
    """Swap a ref's rows for new ones in one transaction."""
    await db.execute(delete(CourseEmbedding).where(*_owned_by(ref)))
    db.add_all(rows)
    await db.commit()


async def rename(
    ref: ContentRef,
    db: AsyncSession,
    *,
    course_id: int,
    course_name: str,
    activity_name: str = "",
    chapter_name: str = "",
) -> None:
    """Refresh the names copied onto rows without re-embedding them, and mark
    the ref's rows as checked now so the periodic backfill sees them current."""
    now = str(datetime.now())
    if ref.kind == "activity":
        await db.execute(
            update(CourseEmbedding)
            .where(*_owned_by(ref))
            .values(activity_name=activity_name, chapter_name=chapter_name, course_name=course_name, update_date=now)
        )
    else:
        await db.execute(
            update(CourseEmbedding).where(CourseEmbedding.course_id == course_id).values(course_name=course_name)
        )
        await db.execute(update(CourseEmbedding).where(*_owned_by(ref)).values(update_date=now))
    await db.commit()
