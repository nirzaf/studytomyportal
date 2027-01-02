"""Add unified Practice Ground telemetry tables."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "f4c8e2a19d7b"
down_revision = "e91a6f4c2b7d"
branch_labels = None
depends_on = None


def upgrade() -> None:
    metadata_type = sa.JSON().with_variant(postgresql.JSONB(), "postgresql")

    op.create_table(
        "practice_sessions",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("session_id", sa.String(length=128), nullable=False),
        sa.Column(
            "user_id",
            sa.Integer(),
            sa.ForeignKey("user.id", ondelete="CASCADE"),
            nullable=True,
        ),
        sa.Column("guest_session_id", sa.String(length=64), nullable=True),
        sa.Column("game_id", sa.String(length=128), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "(user_id IS NOT NULL) OR (guest_session_id IS NOT NULL)",
            name="ck_practice_sessions_actor_present",
        ),
        sa.UniqueConstraint("session_id", name="uq_practice_sessions_session_id"),
    )
    op.create_index(
        "ix_practice_sessions_user_game",
        "practice_sessions",
        ["user_id", "game_id"],
    )
    op.create_index(
        "ix_practice_sessions_guest_unclaimed",
        "practice_sessions",
        ["guest_session_id"],
        postgresql_where=sa.text("user_id IS NULL"),
        sqlite_where=sa.text("user_id IS NULL"),
    )

    op.create_table(
        "practice_attempts",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("idempotency_key", sa.String(length=64), nullable=False),
        sa.Column(
            "session_id",
            sa.String(length=128),
            sa.ForeignKey("practice_sessions.session_id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "user_id",
            sa.Integer(),
            sa.ForeignKey("user.id", ondelete="CASCADE"),
            nullable=True,
        ),
        sa.Column("guest_session_id", sa.String(length=64), nullable=True),
        sa.Column("curriculum_id", sa.String(length=128), nullable=True),
        sa.Column("syllabus_code", sa.String(length=64), nullable=True),
        sa.Column("chapter_id", sa.String(length=128), nullable=True),
        sa.Column("objective_id", sa.String(length=128), nullable=False),
        sa.Column("game_id", sa.String(length=128), nullable=False),
        sa.Column("score", sa.Float(), nullable=False),
        sa.Column("max_score", sa.Float(), nullable=False),
        sa.Column("accuracy", sa.Float(), nullable=False),
        sa.Column("duration_ms", sa.Integer(), nullable=False),
        sa.Column(
            "hints_used", sa.Integer(), nullable=False, server_default="0"
        ),
        sa.Column(
            "attempts_count", sa.Integer(), nullable=False, server_default="1"
        ),
        sa.Column(
            "completed",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
        sa.Column(
            "client_occurred_at", sa.DateTime(timezone=True), nullable=False
        ),
        sa.Column("received_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("metadata", metadata_type, nullable=False),
        sa.CheckConstraint(
            "(user_id IS NOT NULL) OR (guest_session_id IS NOT NULL)",
            name="ck_practice_attempts_actor_present",
        ),
        sa.CheckConstraint(
            "max_score > 0 AND score >= 0 AND score <= max_score",
            name="ck_practice_attempts_score_range",
        ),
        sa.CheckConstraint(
            "accuracy >= 0 AND accuracy <= 1",
            name="ck_practice_attempts_accuracy_range",
        ),
        sa.CheckConstraint(
            "duration_ms >= 0 AND duration_ms <= 86400000",
            name="ck_practice_attempts_duration_range",
        ),
        sa.CheckConstraint(
            "hints_used >= 0 AND attempts_count >= 1",
            name="ck_practice_attempts_counts_positive",
        ),
        sa.UniqueConstraint(
            "idempotency_key", name="uq_practice_attempts_idempotency_key"
        ),
    )
    op.create_index(
        "ix_practice_attempts_user_obj_occurred",
        "practice_attempts",
        ["user_id", "objective_id", sa.text("client_occurred_at DESC")],
    )
    op.create_index(
        "ix_practice_attempts_user_game",
        "practice_attempts",
        ["user_id", "game_id"],
    )
    op.create_index(
        "ix_practice_attempts_guest_unclaimed",
        "practice_attempts",
        ["guest_session_id"],
        postgresql_where=sa.text("user_id IS NULL"),
        sqlite_where=sa.text("user_id IS NULL"),
    )

    op.create_table(
        "student_objective_mastery",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column(
            "user_id",
            sa.Integer(),
            sa.ForeignKey("user.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("objective_id", sa.String(length=128), nullable=False),
        sa.Column("curriculum_id", sa.String(length=128), nullable=True),
        sa.Column("syllabus_code", sa.String(length=64), nullable=True),
        sa.Column("chapter_id", sa.String(length=128), nullable=True),
        sa.Column(
            "attempts_count", sa.Integer(), nullable=False, server_default="0"
        ),
        sa.Column(
            "best_score", sa.Float(), nullable=False, server_default="0"
        ),
        sa.Column(
            "best_max_score", sa.Float(), nullable=False, server_default="0"
        ),
        sa.Column(
            "rolling_accuracy", sa.Float(), nullable=False, server_default="0"
        ),
        sa.Column("streak", sa.Integer(), nullable=False, server_default="0"),
        sa.Column(
            "mastery_level",
            sa.String(length=24),
            nullable=False,
            server_default="novice",
        ),
        sa.Column(
            "last_practiced_at", sa.DateTime(timezone=True), nullable=False
        ),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "mastery_level IN ('novice', 'developing', 'proficient', 'mastered')",
            name="ck_student_objective_mastery_level",
        ),
        sa.CheckConstraint(
            "rolling_accuracy >= 0 AND rolling_accuracy <= 1",
            name="ck_student_objective_mastery_accuracy_range",
        ),
        sa.UniqueConstraint(
            "user_id",
            "objective_id",
            name="uq_student_objective_mastery_user_objective",
        ),
    )


def downgrade() -> None:
    op.drop_table("student_objective_mastery")
    op.drop_index(
        "ix_practice_attempts_guest_unclaimed", table_name="practice_attempts"
    )
    op.drop_index(
        "ix_practice_attempts_user_game", table_name="practice_attempts"
    )
    op.drop_index(
        "ix_practice_attempts_user_obj_occurred",
        table_name="practice_attempts",
    )
    op.drop_table("practice_attempts")
    op.drop_index(
        "ix_practice_sessions_guest_unclaimed", table_name="practice_sessions"
    )
    op.drop_index(
        "ix_practice_sessions_user_game", table_name="practice_sessions"
    )
    op.drop_table("practice_sessions")
