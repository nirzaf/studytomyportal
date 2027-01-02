"""Pydantic v2 contract and persistence service for unified Practice Ground telemetry."""

from __future__ import annotations

import base64
import hmac
import json
import logging
import math
import re
from collections.abc import Iterable
from datetime import UTC, datetime, timedelta
from typing import Any, Literal, cast
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import CursorResult, func, select, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlmodel import col
from sqlmodel.ext.asyncio.session import AsyncSession

from config.config import get_learnhouse_config
from src.core.redis import get_redis_client
from src.db.studytomy.practice_telemetry import (
    PracticeAttempt,
    PracticeSession,
    StudentObjectiveMastery,
)

logger = logging.getLogger(__name__)

SCHEMA_VERSION: Literal[1] = 1
MAX_BATCH_SIZE = 100
MAX_DURATION_MS = 86_400_000
MAX_FUTURE_SKEW = timedelta(minutes=5)
GUEST_TOKEN_TTL = timedelta(days=30)
MAX_METADATA_KEYS = 32
MAX_METADATA_ARRAY_LENGTH = 64
MAX_METADATA_STRING_LENGTH = 512
SUMMARY_CACHE_TTL_SECONDS = 60

_UUID_RE = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$",
    re.IGNORECASE,
)

PracticeEventErrorCode = Literal[
    "INVALID_SCHEMA_VERSION",
    "INVALID_EVENT_ID",
    "INVALID_SESSION_ID",
    "INVALID_ACTOR",
    "INVALID_ANCHOR",
    "INVALID_SCORE",
    "INVALID_ACCURACY",
    "INVALID_DURATION",
    "INVALID_COUNTS",
    "INVALID_TIMESTAMP",
    "FUTURE_TIMESTAMP",
    "INVALID_METADATA",
    "UNAUTHORIZED_ACTOR",
]
PracticeEventIngestStatus = Literal["accepted", "duplicate", "rejected"]
MasteryLevel = Literal["novice", "developing", "proficient", "mastered"]


class _CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")


class PracticeBatchIngestRequest(_CamelModel):
    """Per-event validation happens inside the service so one bad item never rejects valid siblings."""

    schema_version: int = Field(alias="schemaVersion")
    events: list[dict[str, Any]]


class PracticeEventIngestResult(_CamelModel):
    event_id: str = Field(alias="eventId")
    status: PracticeEventIngestStatus
    error_code: PracticeEventErrorCode | None = Field(
        default=None, alias="errorCode"
    )
    message: str | None = None


class PracticeBatchIngestResponse(_CamelModel):
    schema_version: Literal[1] = Field(default=1, alias="schemaVersion")
    results: list[PracticeEventIngestResult]
    accepted_count: int = Field(alias="acceptedCount")
    duplicate_count: int = Field(alias="duplicateCount")
    rejected_count: int = Field(alias="rejectedCount")


class GuestSessionRequest(_CamelModel):
    schema_version: int = Field(default=1, alias="schemaVersion")
    guest_session_id: str | None = Field(default=None, alias="guestSessionId")


class GuestSessionResponse(_CamelModel):
    schema_version: Literal[1] = Field(default=1, alias="schemaVersion")
    guest_session_id: str = Field(alias="guestSessionId")
    guest_token: str = Field(alias="guestToken")
    expires_at: str = Field(alias="expiresAt")


class GuestClaimRequest(_CamelModel):
    schema_version: int = Field(alias="schemaVersion")
    guest_session_id: str = Field(alias="guestSessionId")
    guest_token: str = Field(alias="guestToken")


class GuestClaimResponse(_CamelModel):
    schema_version: Literal[1] = Field(default=1, alias="schemaVersion")
    guest_session_id: str = Field(alias="guestSessionId")
    claimed_sessions: int = Field(alias="claimedSessions")
    claimed_attempts: int = Field(alias="claimedAttempts")
    recomputed_objectives: int = Field(alias="recomputedObjectives")


class ObjectiveMasteryItem(_CamelModel):
    objective_id: str = Field(alias="objectiveId")
    curriculum_id: str | None = Field(default=None, alias="curriculumId")
    syllabus_code: str | None = Field(default=None, alias="syllabusCode")
    chapter_id: str | None = Field(default=None, alias="chapterId")
    attempts_count: int = Field(alias="attemptsCount")
    best_score: float = Field(alias="bestScore")
    best_max_score: float = Field(alias="bestMaxScore")
    rolling_accuracy: float = Field(alias="rollingAccuracy")
    streak: int
    mastery_level: MasteryLevel = Field(alias="masteryLevel")
    last_practiced_at: str = Field(alias="lastPracticedAt")


class StudentMasterySummary(_CamelModel):
    schema_version: Literal[1] = Field(default=1, alias="schemaVersion")
    user_id: int = Field(alias="userId")
    total_attempts: int = Field(alias="totalAttempts")
    completed_attempts: int = Field(alias="completedAttempts")
    total_duration_ms: int = Field(alias="totalDurationMs")
    average_accuracy: float = Field(alias="averageAccuracy")
    objectives: list[ObjectiveMasteryItem]
    updated_at: str | None = Field(default=None, alias="updatedAt")


class PracticeHistoryItem(_CamelModel):
    event_id: str = Field(alias="eventId")
    session_id: str = Field(alias="sessionId")
    game_id: str = Field(alias="gameId")
    objective_id: str = Field(alias="objectiveId")
    curriculum_id: str | None = Field(default=None, alias="curriculumId")
    syllabus_code: str | None = Field(default=None, alias="syllabusCode")
    chapter_id: str | None = Field(default=None, alias="chapterId")
    score: float
    max_score: float = Field(alias="maxScore")
    accuracy: float
    duration_ms: int = Field(alias="durationMs")
    hints_used: int = Field(alias="hintsUsed")
    attempts_count: int = Field(alias="attemptsCount")
    completed: bool
    client_occurred_at: str = Field(alias="clientOccurredAt")
    received_at: str = Field(alias="receivedAt")
    metadata: dict[str, Any] = Field(default_factory=dict)


class PracticeHistoryResponse(_CamelModel):
    schema_version: Literal[1] = Field(default=1, alias="schemaVersion")
    items: list[PracticeHistoryItem]
    total: int
    limit: int
    offset: int


def _utcnow() -> datetime:
    return datetime.now(UTC)


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _guest_signing_key() -> bytes:
    secret = get_learnhouse_config().security_config.auth_jwt_secret_key
    return hmac.digest(
        secret.encode("utf-8"), b"studytomy:practice-guest:v1", "sha256"
    )


def issue_guest_session_token(
    guest_session_id: str | None = None,
    *,
    now: datetime | None = None,
) -> GuestSessionResponse:
    """Issue a signed, time-limited guest session token for anonymous practice sync."""
    current = _as_utc(now or _utcnow())
    if guest_session_id is not None:
        if not isinstance(guest_session_id, str) or not _UUID_RE.fullmatch(
            guest_session_id
        ):
            raise ValueError("guestSessionId must be a valid UUID")
        gid = guest_session_id.lower()
    else:
        gid = str(uuid4())
    expires_at = current + GUEST_TOKEN_TTL
    exp_ts = int(expires_at.timestamp())
    payload = f"{gid}.{exp_ts}"
    sig = base64.urlsafe_b64encode(
        hmac.digest(_guest_signing_key(), payload.encode("ascii"), "sha256")
    ).decode("ascii").rstrip("=")
    return GuestSessionResponse(
        schemaVersion=1,
        guestSessionId=gid,
        guestToken=f"{payload}.{sig}",
        expiresAt=expires_at.isoformat().replace("+00:00", "Z"),
    )


def verify_guest_session_token(
    token: str | None, *, now: datetime | None = None
) -> str | None:
    """Verify signature and expiry of a guest practice token; returns guest_session_id."""
    if not token or not isinstance(token, str) or len(token) > 512:
        return None
    parts = token.split(".")
    if len(parts) != 3:
        return None
    gid, exp_raw, provided_sig = parts
    if not _UUID_RE.fullmatch(gid) or not exp_raw.isdigit():
        return None
    current_ts = int(_as_utc(now or _utcnow()).timestamp())
    if int(exp_raw) <= current_ts:
        return None
    payload = f"{gid}.{exp_raw}"
    expected_sig = base64.urlsafe_b64encode(
        hmac.digest(_guest_signing_key(), payload.encode("ascii"), "sha256")
    ).decode("ascii").rstrip("=")
    if not hmac.compare_digest(provided_sig, expected_sig):
        return None
    return gid.lower()


def _non_empty_bounded(value: Any, max_len: int) -> bool:
    return (
        isinstance(value, str)
        and 0 < len(value.strip())
        and len(value) <= max_len
        and "\x00" not in value
    )


def _optional_anchor(value: Any, max_len: int) -> bool:
    return value is None or _non_empty_bounded(value, max_len)


def _is_valid_scalar(value: Any) -> bool:
    if value is None or isinstance(value, bool):
        return True
    if isinstance(value, (int, float)):
        return math.isfinite(float(value))
    if isinstance(value, str):
        return len(value) <= MAX_METADATA_STRING_LENGTH and "\x00" not in value
    return False


def _validate_metadata(
    raw: Any,
) -> tuple[dict[str, Any] | None, str | None]:
    if raw is None:
        return {}, None
    if not isinstance(raw, dict):
        return None, "Metadata must be a plain object."
    if len(raw) > MAX_METADATA_KEYS:
        return None, f"Metadata must have at most {MAX_METADATA_KEYS} keys."
    out: dict[str, Any] = {}
    for key, value in raw.items():
        if value is None:
            continue
        if not _non_empty_bounded(key, 64):
            return None, "Metadata key must be a non-empty string <= 64 chars."
        if key == "outcome" and value not in (
            "correct",
            "incorrect",
            "invalid",
        ):
            return (
                None,
                "Metadata outcome must be correct, incorrect, or invalid.",
            )
        if isinstance(value, list):
            if len(value) > MAX_METADATA_ARRAY_LENGTH or not all(
                _is_valid_scalar(item) for item in value
            ):
                return (
                    None,
                    f"Metadata array '{key}' contains invalid entries.",
                )
            out[key] = list(value)
        elif _is_valid_scalar(value):
            out[key] = value
        else:
            return None, f"Metadata field '{key}' must be a scalar or array."
    return out, None


def _parse_event(
    raw: dict[str, Any],
    *,
    authenticated_user_id: int | None,
    verified_guest_id: str | None,
    now: datetime,
) -> tuple[dict[str, Any] | None, PracticeEventErrorCode | None, str | None]:
    if raw.get("schemaVersion") != SCHEMA_VERSION:
        return (
            None,
            "INVALID_SCHEMA_VERSION",
            f"schemaVersion must be {SCHEMA_VERSION}.",
        )
    event_id = raw.get("eventId")
    if not isinstance(event_id, str) or not _UUID_RE.fullmatch(event_id):
        return None, "INVALID_EVENT_ID", "eventId must be a valid UUID."
    event_id = event_id.lower()

    session_id = raw.get("sessionId")
    if not _non_empty_bounded(session_id, 128):
        return None, "INVALID_SESSION_ID", "sessionId must be a non-empty string <= 128 chars."

    actor = raw.get("actor")
    if not isinstance(actor, dict):
        return None, "INVALID_ACTOR", "actor must be an object."
    kind = actor.get("kind")
    row_user_id: int | None = None
    row_guest_id: str | None = None
    if kind == "user":
        if authenticated_user_id is None:
            return (
                None,
                "UNAUTHORIZED_ACTOR",
                "Authenticated user session required for user actor events.",
            )
        supplied_uid = actor.get("userId")
        if supplied_uid is not None and str(supplied_uid) != str(
            authenticated_user_id
        ):
            return (
                None,
                "UNAUTHORIZED_ACTOR",
                "actor.userId does not match authenticated user.",
            )
        row_user_id = authenticated_user_id
    elif kind == "guest":
        gid = actor.get("guestSessionId")
        if not isinstance(gid, str) or not _UUID_RE.fullmatch(gid):
            return (
                None,
                "INVALID_ACTOR",
                "actor.guestSessionId must be a valid UUID.",
            )
        gid = gid.lower()
        if authenticated_user_id is not None:
            # An authenticated learner submitting a guest-tagged event without a
            # matching token cannot forge another guest's session; require token
            # if present or attribute safely to authenticated user when verified.
            if verified_guest_id is not None and verified_guest_id != gid:
                return (
                    None,
                    "UNAUTHORIZED_ACTOR",
                    "Guest token does not match actor.guestSessionId.",
                )
            if verified_guest_id == gid:
                row_user_id = authenticated_user_id
                row_guest_id = gid
            else:
                return (
                    None,
                    "UNAUTHORIZED_ACTOR",
                    "Valid guest token required for guest actor events.",
                )
        else:
            if verified_guest_id is None or verified_guest_id != gid:
                return (
                    None,
                    "UNAUTHORIZED_ACTOR",
                    "Valid X-Practice-Guest-Token header required for guest actor events.",
                )
            row_guest_id = gid
    else:
        return None, "INVALID_ACTOR", 'actor.kind must be "user" or "guest".'

    objective_id = raw.get("objectiveId")
    game_id = raw.get("gameId")
    curriculum_id = raw.get("curriculumId")
    syllabus_code = raw.get("syllabusCode")
    chapter_id = raw.get("chapterId")
    if (
        not _non_empty_bounded(objective_id, 128)
        or not _non_empty_bounded(game_id, 128)
        or not _optional_anchor(curriculum_id, 128)
        or not _optional_anchor(syllabus_code, 64)
        or not _optional_anchor(chapter_id, 128)
    ):
        return (
            None,
            "INVALID_ANCHOR",
            "Curriculum anchor identifiers are missing or exceed allowed length.",
        )

    score = raw.get("score")
    max_score = raw.get("maxScore")
    if (
        isinstance(score, bool)
        or isinstance(max_score, bool)
        or not isinstance(score, (int, float))
        or not isinstance(max_score, (int, float))
        or not math.isfinite(float(score))
        or not math.isfinite(float(max_score))
        or float(max_score) <= 0
        or float(score) < 0
        or float(score) > float(max_score)
    ):
        return (
            None,
            "INVALID_SCORE",
            "score and maxScore must satisfy 0 <= score <= maxScore and maxScore > 0.",
        )

    accuracy = raw.get("accuracy")
    if (
        isinstance(accuracy, bool)
        or not isinstance(accuracy, (int, float))
        or not math.isfinite(float(accuracy))
        or float(accuracy) < 0
        or float(accuracy) > 1
    ):
        return (
            None,
            "INVALID_ACCURACY",
            "accuracy must be a finite number between 0 and 1.",
        )

    duration_ms = raw.get("durationMs")
    if (
        isinstance(duration_ms, bool)
        or not isinstance(duration_ms, int)
        or duration_ms < 0
        or duration_ms > MAX_DURATION_MS
    ):
        return (
            None,
            "INVALID_DURATION",
            f"durationMs must be an integer between 0 and {MAX_DURATION_MS}.",
        )

    hints_used = raw.get("hintsUsed")
    attempts_count = raw.get("attemptsCount")
    completed = raw.get("completed")
    if (
        isinstance(hints_used, bool)
        or not isinstance(hints_used, int)
        or hints_used < 0
        or isinstance(attempts_count, bool)
        or not isinstance(attempts_count, int)
        or attempts_count < 1
        or not isinstance(completed, bool)
    ):
        return (
            None,
            "INVALID_COUNTS",
            "hintsUsed >= 0, attemptsCount >= 1, and boolean completed are required.",
        )

    ts_raw = raw.get("clientOccurredAt")
    if not isinstance(ts_raw, str):
        return None, "INVALID_TIMESTAMP", "clientOccurredAt must be ISO-8601."
    try:
        parsed_ts = datetime.fromisoformat(ts_raw.replace("Z", "+00:00"))
    except ValueError:
        return None, "INVALID_TIMESTAMP", "clientOccurredAt must be ISO-8601."
    if parsed_ts.tzinfo is None:
        return (
            None,
            "INVALID_TIMESTAMP",
            "clientOccurredAt must include a timezone offset.",
        )
    occurred_at = parsed_ts.astimezone(UTC)
    if occurred_at > now + MAX_FUTURE_SKEW:
        return (
            None,
            "FUTURE_TIMESTAMP",
            "clientOccurredAt exceeds the allowed future clock skew.",
        )

    metadata, meta_err = _validate_metadata(raw.get("metadata"))
    if meta_err is not None or metadata is None:
        return None, "INVALID_METADATA", meta_err or "Invalid metadata."

    return (
        {
            "idempotency_key": event_id,
            "session_id": session_id,
            "user_id": row_user_id,
            "guest_session_id": row_guest_id,
            "curriculum_id": curriculum_id,
            "syllabus_code": syllabus_code,
            "chapter_id": chapter_id,
            "objective_id": objective_id,
            "game_id": game_id,
            "score": float(score),
            "max_score": float(max_score),
            "accuracy": float(accuracy),
            "duration_ms": duration_ms,
            "hints_used": hints_used,
            "attempts_count": attempts_count,
            "completed": completed,
            "client_occurred_at": occurred_at,
            "received_at": now,
            "attempt_metadata": metadata,
        },
        None,
        None,
    )


def _dialect_insert(db: AsyncSession, model: Any):
    bind = db.get_bind()
    dialect_name = bind.dialect.name if bind is not None else ""
    if dialect_name == "postgresql":
        return pg_insert(model)
    return sqlite_insert(model)


def _summary_cache_key(user_id: int) -> str:
    return f"studytomy:practice:summary:{user_id}"


def invalidate_practice_cache(user_ids: Iterable[int]) -> None:
    """Best-effort Redis cache invalidation for affected learners."""
    redis = get_redis_client()
    if redis is None:
        return
    try:
        for uid in set(user_ids):
            redis.delete(_summary_cache_key(uid))
            pattern = f"studytomy:practice:history:{uid}:*"
            for key in redis.scan_iter(match=pattern, count=100):
                redis.delete(key)
    except Exception:
        logger.debug("Practice telemetry cache invalidation skipped", exc_info=True)


def _compute_mastery_level(
    attempts_count: int, rolling_accuracy: float, streak: int
) -> MasteryLevel:
    if attempts_count >= 3 and rolling_accuracy >= 0.85 and streak >= 2:
        return "mastered"
    if attempts_count >= 2 and rolling_accuracy >= 0.70:
        return "proficient"
    if attempts_count >= 1 and rolling_accuracy >= 0.40:
        return "developing"
    return "novice"


async def recompute_objective_mastery(
    db: AsyncSession,
    user_id: int,
    objective_ids: Iterable[str],
    *,
    now: datetime | None = None,
) -> int:
    """Deterministically rebuild student_objective_mastery rows from practice_attempts."""
    targets = sorted(set(objective_ids))
    if not targets:
        return 0
    ts = _as_utc(now or _utcnow())
    for objective_id in targets:
        rows = (
            await db.execute(
                select(PracticeAttempt)
                .where(
                    col(PracticeAttempt.user_id) == user_id,
                    col(PracticeAttempt.objective_id) == objective_id,
                )
                .order_by(
                    col(PracticeAttempt.client_occurred_at).asc(),
                    col(PracticeAttempt.id).asc(),
                )
            )
        ).scalars().all()
        if not rows:
            continue
        attempts_count = len(rows)
        best = max(rows, key=lambda r: (r.score / r.max_score, r.score))
        recent = rows[-5:]
        rolling_accuracy = round(
            sum(r.accuracy for r in recent) / len(recent), 4
        )
        streak = 0
        for row in reversed(rows):
            if row.completed and row.accuracy >= 0.7:
                streak += 1
            else:
                break
        latest = rows[-1]
        level = _compute_mastery_level(attempts_count, rolling_accuracy, streak)
        values = {
            "user_id": user_id,
            "objective_id": objective_id,
            "curriculum_id": latest.curriculum_id,
            "syllabus_code": latest.syllabus_code,
            "chapter_id": latest.chapter_id,
            "attempts_count": attempts_count,
            "best_score": float(best.score),
            "best_max_score": float(best.max_score),
            "rolling_accuracy": rolling_accuracy,
            "streak": streak,
            "mastery_level": level,
            "last_practiced_at": _as_utc(latest.client_occurred_at),
            "updated_at": ts,
        }
        stmt = _dialect_insert(db, StudentObjectiveMastery).values(**values)
        stmt = stmt.on_conflict_do_update(
            index_elements=["user_id", "objective_id"],
            set_={
                "curriculum_id": stmt.excluded.curriculum_id,
                "syllabus_code": stmt.excluded.syllabus_code,
                "chapter_id": stmt.excluded.chapter_id,
                "attempts_count": stmt.excluded.attempts_count,
                "best_score": stmt.excluded.best_score,
                "best_max_score": stmt.excluded.best_max_score,
                "rolling_accuracy": stmt.excluded.rolling_accuracy,
                "streak": stmt.excluded.streak,
                "mastery_level": stmt.excluded.mastery_level,
                "last_practiced_at": stmt.excluded.last_practiced_at,
                "updated_at": stmt.excluded.updated_at,
            },
        )
        await db.execute(stmt)
    return len(targets)


async def _upsert_practice_session(
    db: AsyncSession,
    *,
    session_id: str,
    user_id: int | None,
    guest_session_id: str | None,
    game_id: str,
    occurred_at: datetime,
    now: datetime,
) -> None:
    existing = (
        await db.execute(
            select(PracticeSession).where(
                col(PracticeSession.session_id) == session_id
            )
        )
    ).scalars().first()
    if existing is None:
        stmt = (
            _dialect_insert(db, PracticeSession)
            .values(
                session_id=session_id,
                user_id=user_id,
                guest_session_id=guest_session_id,
                game_id=game_id,
                started_at=occurred_at,
                ended_at=occurred_at,
                created_at=now,
                updated_at=now,
            )
            .on_conflict_do_nothing(index_elements=["session_id"])
        )
        await db.execute(stmt)
        return
    if existing.user_id is None and user_id is not None:
        existing.user_id = user_id
    if existing.guest_session_id is None and guest_session_id is not None:
        existing.guest_session_id = guest_session_id
    existing_start = _as_utc(existing.started_at)
    existing_end = _as_utc(existing.ended_at or existing.started_at)
    if occurred_at < existing_start:
        existing.started_at = occurred_at
    if occurred_at > existing_end:
        existing.ended_at = occurred_at
    existing.updated_at = now
    db.add(existing)


async def ingest_practice_batch(
    db: AsyncSession,
    payload: PracticeBatchIngestRequest,
    *,
    authenticated_user_id: int | None,
    verified_guest_id: str | None,
    now: datetime | None = None,
) -> PracticeBatchIngestResponse:
    """Process a batch of practice events with per-event validation and idempotency."""
    current = _as_utc(now or _utcnow())
    results: list[PracticeEventIngestResult] = []
    accepted = duplicate = rejected = 0
    dirty_mastery: dict[int, set[str]] = {}

    for raw in payload.events:
        raw_event_id = str(raw.get("eventId", "unknown"))[:64]
        parsed, err_code, err_msg = _parse_event(
            raw,
            authenticated_user_id=authenticated_user_id,
            verified_guest_id=verified_guest_id,
            now=current,
        )
        if err_code is not None or parsed is None:
            rejected += 1
            results.append(
                PracticeEventIngestResult(
                    eventId=raw_event_id,
                    status="rejected",
                    errorCode=err_code,
                    message=err_msg,
                )
            )
            continue

        await _upsert_practice_session(
            db,
            session_id=parsed["session_id"],
            user_id=parsed["user_id"],
            guest_session_id=parsed["guest_session_id"],
            game_id=parsed["game_id"],
            occurred_at=parsed["client_occurred_at"],
            now=current,
        )
        insert_values = dict(parsed)
        stmt = (
            _dialect_insert(db, PracticeAttempt)
            .values(**insert_values)
            .on_conflict_do_nothing(index_elements=["idempotency_key"])
        )
        cursor = cast(CursorResult[Any], await db.execute(stmt))
        if (cursor.rowcount or 0) == 0:
            duplicate += 1
            results.append(
                PracticeEventIngestResult(
                    eventId=parsed["idempotency_key"],
                    status="duplicate",
                )
            )
            continue

        accepted += 1
        results.append(
            PracticeEventIngestResult(
                eventId=parsed["idempotency_key"],
                status="accepted",
            )
        )
        if parsed["user_id"] is not None:
            dirty_mastery.setdefault(int(parsed["user_id"]), set()).add(
                parsed["objective_id"]
            )

    for uid, objective_ids in dirty_mastery.items():
        await recompute_objective_mastery(db, uid, objective_ids, now=current)

    await db.commit()
    if dirty_mastery:
        invalidate_practice_cache(dirty_mastery.keys())

    return PracticeBatchIngestResponse(
        schemaVersion=1,
        results=results,
        acceptedCount=accepted,
        duplicateCount=duplicate,
        rejectedCount=rejected,
    )


async def claim_guest_practice(
    db: AsyncSession,
    *,
    user_id: int,
    guest_session_id: str,
    guest_token: str,
    now: datetime | None = None,
) -> GuestClaimResponse:
    """Idempotently reassign guest practice sessions and attempts to an authenticated user."""
    current = _as_utc(now or _utcnow())
    verified = verify_guest_session_token(guest_token, now=current)
    if verified is None or verified != guest_session_id.lower():
        raise PermissionError("Invalid or expired guest session token.")
    gid = verified

    session_res = cast(
        CursorResult[Any],
        await db.execute(
            update(PracticeSession)
            .where(
                col(PracticeSession.guest_session_id) == gid,
                col(PracticeSession.user_id).is_(None),
            )
            .values(user_id=user_id, updated_at=current)
        ),
    )
    claimed_sessions = int(session_res.rowcount or 0)

    objective_rows = (
        await db.execute(
            select(col(PracticeAttempt.objective_id))
            .where(
                col(PracticeAttempt.guest_session_id) == gid,
                col(PracticeAttempt.user_id).is_(None),
            )
            .distinct()
        )
    ).scalars().all()
    attempt_res = cast(
        CursorResult[Any],
        await db.execute(
            update(PracticeAttempt)
            .where(
                col(PracticeAttempt.guest_session_id) == gid,
                col(PracticeAttempt.user_id).is_(None),
            )
            .values(user_id=user_id)
        ),
    )
    claimed_attempts = int(attempt_res.rowcount or 0)

    recomputed = 0
    if objective_rows:
        recomputed = await recompute_objective_mastery(
            db, user_id, list(objective_rows), now=current
        )
    await db.commit()
    if claimed_attempts > 0 or recomputed > 0:
        invalidate_practice_cache([user_id])

    return GuestClaimResponse(
        schemaVersion=1,
        guestSessionId=gid,
        claimedSessions=claimed_sessions,
        claimedAttempts=claimed_attempts,
        recomputedObjectives=recomputed,
    )


async def get_student_mastery_summary(
    db: AsyncSession, user_id: int
) -> StudentMasterySummary:
    """Return rolled-up mastery summary for a learner, using Redis when available."""
    redis = get_redis_client()
    cache_key = _summary_cache_key(user_id)
    if redis is not None:
        try:
            cached = redis.get(cache_key)
            if cached:
                return StudentMasterySummary.model_validate(json.loads(cached))
        except Exception:
            logger.debug("Practice summary cache read skipped", exc_info=True)

    agg = (
        await db.execute(
            select(
                func.count(col(PracticeAttempt.id)),
                func.coalesce(func.sum(col(PracticeAttempt.duration_ms)), 0),
                func.coalesce(func.avg(col(PracticeAttempt.accuracy)), 0.0),
            ).where(col(PracticeAttempt.user_id) == user_id)
        )
    ).one()
    completed_count = (
        await db.execute(
            select(func.count(col(PracticeAttempt.id))).where(
                col(PracticeAttempt.user_id) == user_id,
                col(PracticeAttempt.completed).is_(True),
            )
        )
    ).scalar_one()
    mastery_rows = (
        await db.execute(
            select(StudentObjectiveMastery)
            .where(col(StudentObjectiveMastery.user_id) == user_id)
            .order_by(col(StudentObjectiveMastery.last_practiced_at).desc())
        )
    ).scalars().all()

    items = [
        ObjectiveMasteryItem(
            objectiveId=row.objective_id,
            curriculumId=row.curriculum_id,
            syllabusCode=row.syllabus_code,
            chapterId=row.chapter_id,
            attemptsCount=row.attempts_count,
            bestScore=float(row.best_score),
            bestMaxScore=float(row.best_max_score),
            rollingAccuracy=float(row.rolling_accuracy),
            streak=row.streak,
            masteryLevel=row.mastery_level,  # type: ignore[arg-type]
            lastPracticedAt=_as_utc(row.last_practiced_at)
            .isoformat()
            .replace("+00:00", "Z"),
        )
        for row in mastery_rows
    ]
    latest_updated = (
        max(_as_utc(r.updated_at) for r in mastery_rows)
        .isoformat()
        .replace("+00:00", "Z")
        if mastery_rows
        else None
    )
    summary = StudentMasterySummary(
        schemaVersion=1,
        userId=user_id,
        totalAttempts=int(agg[0] or 0),
        completedAttempts=int(completed_count or 0),
        totalDurationMs=int(agg[1] or 0),
        averageAccuracy=round(float(agg[2] or 0.0), 4),
        objectives=items,
        updatedAt=latest_updated,
    )
    if redis is not None:
        try:
            redis.setex(
                cache_key,
                SUMMARY_CACHE_TTL_SECONDS,
                json.dumps(summary.model_dump(by_alias=True)),
            )
        except Exception:
            logger.debug("Practice summary cache write skipped", exc_info=True)
    return summary


async def get_student_practice_history(
    db: AsyncSession,
    user_id: int,
    *,
    game_id: str | None = None,
    objective_id: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> PracticeHistoryResponse:
    """Return paginated attempt history for a learner."""
    clamped_limit = max(1, min(limit, 200))
    clamped_offset = max(0, offset)
    filters = [col(PracticeAttempt.user_id) == user_id]
    if game_id:
        filters.append(col(PracticeAttempt.game_id) == game_id)
    if objective_id:
        filters.append(col(PracticeAttempt.objective_id) == objective_id)

    total = int(
        (
            await db.execute(
                select(func.count(col(PracticeAttempt.id))).where(*filters)
            )
        ).scalar_one()
        or 0
    )
    rows = (
        await db.execute(
            select(PracticeAttempt)
            .where(*filters)
            .order_by(
                col(PracticeAttempt.client_occurred_at).desc(),
                col(PracticeAttempt.id).desc(),
            )
            .limit(clamped_limit)
            .offset(clamped_offset)
        )
    ).scalars().all()

    items = [
        PracticeHistoryItem(
            eventId=row.idempotency_key,
            sessionId=row.session_id,
            gameId=row.game_id,
            objectiveId=row.objective_id,
            curriculumId=row.curriculum_id,
            syllabusCode=row.syllabus_code,
            chapterId=row.chapter_id,
            score=float(row.score),
            maxScore=float(row.max_score),
            accuracy=float(row.accuracy),
            durationMs=row.duration_ms,
            hintsUsed=row.hints_used,
            attemptsCount=row.attempts_count,
            completed=row.completed,
            clientOccurredAt=_as_utc(row.client_occurred_at)
            .isoformat()
            .replace("+00:00", "Z"),
            receivedAt=_as_utc(row.received_at)
            .isoformat()
            .replace("+00:00", "Z"),
            metadata=dict(row.attempt_metadata or {}),
        )
        for row in rows
    ]
    return PracticeHistoryResponse(
        schemaVersion=1,
        items=items,
        total=total,
        limit=clamped_limit,
        offset=clamped_offset,
    )
