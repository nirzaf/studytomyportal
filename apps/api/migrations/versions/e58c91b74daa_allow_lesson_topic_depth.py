"""Allow policy-gated topic-depth turns in the durable lesson tutor."""

import sqlalchemy as sa
from alembic import op

revision = "e58c91b74daa"
down_revision = "a62df18c93e4"
branch_labels = None
depends_on = None

_TABLE = "st_tutor_turn"
_CONSTRAINT = "ck_st_tutor_turn_state"


def _replace_state_constraint(actions: str) -> None:
    op.drop_constraint(_CONSTRAINT, _TABLE, type_="check")
    op.create_check_constraint(
        _CONSTRAINT,
        _TABLE,
        "state IN ('running', 'completed', 'failed', 'reconciliation_required', 'cancelled') "
        f"AND action IN ({actions}) "
        "AND requested_version >= 1 AND length(request_digest) = 64 "
        "AND (credit_used IS NULL OR credit_used >= 0) "
        "AND (state = 'completed' OR result IS NULL)",
    )


def upgrade() -> None:
    _replace_state_constraint("'explain', 'hint', 'check_understanding', 'deepen_topic'")


def downgrade() -> None:
    if op.get_bind().execute(sa.text(
        "SELECT EXISTS (SELECT 1 FROM st_tutor_turn WHERE action = 'deepen_topic')"
    )).scalar_one():
        raise RuntimeError("Retained topic-depth turns require this schema.")
    _replace_state_constraint("'explain', 'hint', 'check_understanding'")
