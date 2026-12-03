"""Index tutor content awaiting its recorded expiry."""

import sqlalchemy as sa
from alembic import op

revision = "b71f09c4e236"
down_revision = "e58c91b74daa"
branch_labels = None
depends_on = None

_INDEX = "ix_st_tutor_turn_content_expiry"
_TABLE = "st_tutor_turn"


def upgrade() -> None:
    op.create_index(
        _INDEX,
        _TABLE,
        ["result_expires_at", "id"],
        postgresql_where=sa.text("result IS NOT NULL OR feedback_note IS NOT NULL"),
    )


def downgrade() -> None:
    op.drop_index(_INDEX, table_name=_TABLE)
