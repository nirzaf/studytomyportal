"""Add private multimodal knowledge packages to the syllabus library."""

from alembic import op
import sqlalchemy as sa

revision = "a62df18c93e4"
down_revision = "2d6a1b7c9e40"
branch_labels = None
depends_on = None

_TABLE = "st_syllabus_source_version"


def upgrade():
    op.add_column(_TABLE, sa.Column("package_fingerprint", sa.String(64), nullable=True))
    op.add_column(_TABLE, sa.Column("package_metadata", sa.JSON(none_as_null=True), nullable=True))
    op.drop_constraint("uq_st_syllabus_org_digest", _TABLE, type_="unique")
    op.create_index(
        "uq_st_syllabus_legacy_pdf_digest", _TABLE, ["org_id", "content_sha256"],
        unique=True, postgresql_where=sa.text("package_fingerprint IS NULL"),
    )
    op.create_unique_constraint("uq_st_syllabus_package_fingerprint", _TABLE, ["org_id", "package_fingerprint"])
    op.create_check_constraint(
        "ck_st_syllabus_package_identity", _TABLE,
        "(package_fingerprint IS NULL AND package_metadata IS NULL) OR "
        "(package_fingerprint IS NOT NULL AND length(package_fingerprint) = 64 AND package_metadata IS NOT NULL)",
    )
    op.drop_constraint("ck_st_syllabus_size", _TABLE, type_="check")
    op.create_check_constraint(
        "ck_st_syllabus_size", _TABLE,
        "size_bytes > 0 AND size_bytes <= CASE WHEN package_fingerprint IS NULL THEN 4194304 ELSE 100663296 END",
    )
    op.drop_constraint("ck_st_syllabus_pages", _TABLE, type_="check")
    op.create_check_constraint(
        "ck_st_syllabus_pages", _TABLE,
        "page_count BETWEEN 0 AND CASE WHEN package_fingerprint IS NULL THEN 200 ELSE 1200 END "
        "AND (page_count > 0 OR ingestion_status = 'failed')",
    )
    op.execute("""
        CREATE FUNCTION protect_st_syllabus_package_identity() RETURNS trigger AS $$
        BEGIN
            IF NEW.package_fingerprint IS DISTINCT FROM OLD.package_fingerprint
                OR NEW.package_metadata::text IS DISTINCT FROM OLD.package_metadata::text THEN
                RAISE EXCEPTION 'syllabus package provenance is immutable';
            END IF;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql
    """)
    op.execute("""
        CREATE TRIGGER st_syllabus_package_identity_immutable
        BEFORE UPDATE ON st_syllabus_source_version FOR EACH ROW
        EXECUTE FUNCTION protect_st_syllabus_package_identity()
    """)


def downgrade():
    count = op.get_bind().execute(sa.text(
        "SELECT count(*) FROM st_syllabus_source_version WHERE package_fingerprint IS NOT NULL"
    )).scalar_one()
    if count:
        raise RuntimeError("Retained syllabus packages require this schema. Restore into a separate target.")
    op.execute("DROP TRIGGER st_syllabus_package_identity_immutable ON st_syllabus_source_version")
    op.execute("DROP FUNCTION protect_st_syllabus_package_identity()")
    op.drop_constraint("ck_st_syllabus_package_identity", _TABLE, type_="check")
    op.drop_constraint("ck_st_syllabus_pages", _TABLE, type_="check")
    op.create_check_constraint(
        "ck_st_syllabus_pages", _TABLE,
        "page_count BETWEEN 0 AND 200 AND (page_count > 0 OR ingestion_status = 'failed')",
    )
    op.drop_constraint("ck_st_syllabus_size", _TABLE, type_="check")
    op.create_check_constraint("ck_st_syllabus_size", _TABLE, "size_bytes > 0 AND size_bytes <= 4194304")
    op.drop_constraint("uq_st_syllabus_package_fingerprint", _TABLE, type_="unique")
    op.drop_index("uq_st_syllabus_legacy_pdf_digest", table_name=_TABLE)
    op.create_unique_constraint("uq_st_syllabus_org_digest", _TABLE, ["org_id", "content_sha256"])
    op.drop_column(_TABLE, "package_metadata")
    op.drop_column(_TABLE, "package_fingerprint")
