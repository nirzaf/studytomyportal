"""Retain educator next steps with their exact report version."""

import sqlalchemy as sa
from alembic import op

revision = "d4c8a7f1926b"
down_revision = "b71f09c4e236"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "st_progress_report", sa.Column("next_steps", sa.JSON(none_as_null=True), nullable=True),
    )


def downgrade() -> None:
    if op.get_bind().execute(sa.text(
        "SELECT EXISTS (SELECT 1 FROM st_progress_report WHERE next_steps IS NOT NULL)"
    )).scalar_one():
        raise RuntimeError("Retained educator next steps require this schema.")
    op.drop_column("st_progress_report", "next_steps")
