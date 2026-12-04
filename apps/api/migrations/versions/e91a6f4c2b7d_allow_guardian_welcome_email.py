"""Allow the generic guardian study-path email template."""

from alembic import op
import sqlalchemy as sa


revision = "e91a6f4c2b7d"
down_revision = "d4c8a7f1926b"
branch_labels = None
depends_on = None

_TEMPLATES = (
    "'required_notice_v1', 'receipt_v1', 'progress_report_v1', "
    "'guardian_welcome_v1', 'optional_reminder_v1', 'marketing_v1'"
)
_PREVIOUS_TEMPLATES = (
    "'required_notice_v1', 'receipt_v1', 'progress_report_v1', "
    "'optional_reminder_v1', 'marketing_v1'"
)


def upgrade() -> None:
    existing_checks = {
        constraint["name"]
        for constraint in sa.inspect(op.get_bind()).get_check_constraints("st_outbox_record")
    }
    with op.batch_alter_table("st_outbox_record") as batch:
        if "ck_st_outbox_template" in existing_checks:
            batch.drop_constraint("ck_st_outbox_template", type_="check")
        batch.create_check_constraint(
            "ck_st_outbox_template", f"template_key IN ({_TEMPLATES})"
        )


def downgrade() -> None:
    connection = op.get_bind()
    has_guardian_welcome = connection.execute(
        sa.text(
            "SELECT 1 FROM st_outbox_record "
            "WHERE template_key = 'guardian_welcome_v1' LIMIT 1"
        )
    ).first()
    if has_guardian_welcome is not None:
        raise RuntimeError(
            "Cannot remove guardian_welcome_v1 while outbox records use it."
        )

    with op.batch_alter_table("st_outbox_record") as batch:
        batch.drop_constraint("ck_st_outbox_template", type_="check")
        batch.create_check_constraint(
            "ck_st_outbox_template", f"template_key IN ({_PREVIOUS_TEMPLATES})"
        )
