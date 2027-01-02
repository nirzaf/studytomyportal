"""Unified Practice Ground telemetry tables shared with Studytomy Portal."""

from datetime import datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
    desc,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel

from src.db.studytomy.governance import _utcnow

_METADATA_TYPE = JSON().with_variant(JSONB(), "postgresql")


class PracticeSession(SQLModel, table=True):
    """Tracks a Practice Ground session for either an authenticated user or guest."""

    __tablename__ = "practice_sessions"  # type: ignore[assignment]
    __table_args__ = (
        CheckConstraint(
            "(user_id IS NOT NULL) OR (guest_session_id IS NOT NULL)",
            name="ck_practice_sessions_actor_present",
        ),
        Index("ix_practice_sessions_user_game", "user_id", "game_id"),
        Index(
            "ix_practice_sessions_guest_unclaimed",
            "guest_session_id",
            postgresql_where=text("user_id IS NULL"),
            sqlite_where=text("user_id IS NULL"),
        ),
    )

    id: int | None = Field(default=None, primary_key=True)
    session_id: str = Field(
        sa_column=Column(String(128), unique=True, nullable=False)
    )
    user_id: int | None = Field(
        default=None,
        sa_column=Column(
            Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=True
        ),
    )
    guest_session_id: str | None = Field(
        default=None, sa_column=Column(String(64), nullable=True)
    )
    game_id: str = Field(sa_column=Column(String(128), nullable=False))
    started_at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), nullable=False)
    )
    ended_at: datetime | None = Field(
        default=None, sa_column=Column(DateTime(timezone=True), nullable=True)
    )
    created_at: datetime = Field(
        default_factory=_utcnow,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )
    updated_at: datetime = Field(
        default_factory=_utcnow,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )


class PracticeAttempt(SQLModel, table=True):
    """Append-only practice attempt events keyed by client idempotency key."""

    __tablename__ = "practice_attempts"  # type: ignore[assignment]
    __table_args__ = (
        CheckConstraint(
            "(user_id IS NOT NULL) OR (guest_session_id IS NOT NULL)",
            name="ck_practice_attempts_actor_present",
        ),
        CheckConstraint(
            "max_score > 0 AND score >= 0 AND score <= max_score",
            name="ck_practice_attempts_score_range",
        ),
        CheckConstraint(
            "accuracy >= 0 AND accuracy <= 1",
            name="ck_practice_attempts_accuracy_range",
        ),
        CheckConstraint(
            "duration_ms >= 0 AND duration_ms <= 86400000",
            name="ck_practice_attempts_duration_range",
        ),
        CheckConstraint(
            "hints_used >= 0 AND attempts_count >= 1",
            name="ck_practice_attempts_counts_positive",
        ),
        Index(
            "ix_practice_attempts_user_obj_occurred",
            "user_id",
            "objective_id",
            desc("client_occurred_at"),
        ),
        Index("ix_practice_attempts_user_game", "user_id", "game_id"),
        Index(
            "ix_practice_attempts_guest_unclaimed",
            "guest_session_id",
            postgresql_where=text("user_id IS NULL"),
            sqlite_where=text("user_id IS NULL"),
        ),
    )

    id: int | None = Field(default=None, primary_key=True)
    idempotency_key: str = Field(
        sa_column=Column(String(64), unique=True, nullable=False)
    )
    session_id: str = Field(
        sa_column=Column(
            String(128),
            ForeignKey("practice_sessions.session_id", ondelete="CASCADE"),
            nullable=False,
        )
    )
    user_id: int | None = Field(
        default=None,
        sa_column=Column(
            Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=True
        ),
    )
    guest_session_id: str | None = Field(
        default=None, sa_column=Column(String(64), nullable=True)
    )
    curriculum_id: str | None = Field(
        default=None, sa_column=Column(String(128), nullable=True)
    )
    syllabus_code: str | None = Field(
        default=None, sa_column=Column(String(64), nullable=True)
    )
    chapter_id: str | None = Field(
        default=None, sa_column=Column(String(128), nullable=True)
    )
    objective_id: str = Field(sa_column=Column(String(128), nullable=False))
    game_id: str = Field(sa_column=Column(String(128), nullable=False))
    score: float = Field(sa_column=Column(Float, nullable=False))
    max_score: float = Field(sa_column=Column(Float, nullable=False))
    accuracy: float = Field(sa_column=Column(Float, nullable=False))
    duration_ms: int = Field(sa_column=Column(Integer, nullable=False))
    hints_used: int = Field(
        default=0, sa_column=Column(Integer, nullable=False, server_default="0")
    )
    attempts_count: int = Field(
        default=1, sa_column=Column(Integer, nullable=False, server_default="1")
    )
    completed: bool = Field(
        default=False,
        sa_column=Column(Boolean, nullable=False, server_default=text("false")),
    )
    client_occurred_at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), nullable=False)
    )
    received_at: datetime = Field(
        default_factory=_utcnow,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )
    attempt_metadata: dict[str, Any] = Field(
        default_factory=dict,
        sa_column=Column("metadata", _METADATA_TYPE, nullable=False),
    )


class StudentObjectiveMastery(SQLModel, table=True):
    """Rolled-up objective mastery per authenticated learner for fast Portal reads."""

    __tablename__ = "student_objective_mastery"  # type: ignore[assignment]
    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "objective_id",
            name="uq_student_objective_mastery_user_objective",
        ),
        CheckConstraint(
            "mastery_level IN ('novice', 'developing', 'proficient', 'mastered')",
            name="ck_student_objective_mastery_level",
        ),
        CheckConstraint(
            "rolling_accuracy >= 0 AND rolling_accuracy <= 1",
            name="ck_student_objective_mastery_accuracy_range",
        ),
    )

    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(
        sa_column=Column(
            Integer, ForeignKey("user.id", ondelete="CASCADE"), nullable=False
        )
    )
    objective_id: str = Field(sa_column=Column(String(128), nullable=False))
    curriculum_id: str | None = Field(
        default=None, sa_column=Column(String(128), nullable=True)
    )
    syllabus_code: str | None = Field(
        default=None, sa_column=Column(String(64), nullable=True)
    )
    chapter_id: str | None = Field(
        default=None, sa_column=Column(String(128), nullable=True)
    )
    attempts_count: int = Field(
        default=0, sa_column=Column(Integer, nullable=False, server_default="0")
    )
    best_score: float = Field(
        default=0.0, sa_column=Column(Float, nullable=False, server_default="0")
    )
    best_max_score: float = Field(
        default=0.0, sa_column=Column(Float, nullable=False, server_default="0")
    )
    rolling_accuracy: float = Field(
        default=0.0, sa_column=Column(Float, nullable=False, server_default="0")
    )
    streak: int = Field(
        default=0, sa_column=Column(Integer, nullable=False, server_default="0")
    )
    mastery_level: str = Field(
        default="novice",
        sa_column=Column(String(24), nullable=False, server_default="novice"),
    )
    last_practiced_at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), nullable=False)
    )
    updated_at: datetime = Field(
        default_factory=_utcnow,
        sa_column=Column(DateTime(timezone=True), nullable=False),
    )
