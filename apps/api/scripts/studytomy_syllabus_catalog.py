"""Read-only reconciliation of an offline syllabus corpus and its pgvector catalog."""

from collections import Counter
from hashlib import file_digest, sha256
import json
from math import isfinite
from pathlib import Path

from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import ArgumentError

from src.services.ai.llm.embeddings import DEFAULT_EMBEDDING_DIMENSIONS, embedding_provenance
from src.services.studytomy.syllabus_library import _indexable_chunks
from src.services.studytomy.syllabus_packages import ORIGINAL


def page_digest(pages: list[dict]) -> str:
    return sha256(json.dumps(pages, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def local_catalog_url(value: str) -> URL:
    try:
        url = make_url(value)
        if (url.drivername in {"postgresql", "postgresql+psycopg2"}
                and url.host in {"127.0.0.1", "::1"} and url.port and url.database and not url.query):
            return url
    except (ArgumentError, ValueError):
        pass
    raise ValueError("Set LEARNHOUSE_SQL_CONNECTION_STRING to an explicit loopback PostgreSQL database and port.")


def _audit_private_files(root: Path, org_uuid: str, reference: str, receipt: dict) -> int:
    original = Path(reference)
    org_directory = root / "content" / "orgs" / org_uuid
    pdf = root / original
    if original.is_absolute() or ".." in original.parts or pdf.suffix != ".pdf" or not pdf.is_relative_to(org_directory):
        raise ValueError(f"Invalid private PDF reference for {receipt['package']}.")

    files = receipt["private_files"]
    for member, expected_size, expected_hash in files:
        candidate = pdf if member == ORIGINAL else pdf.with_suffix("") / member
        label = f"{member} in {receipt['package']}"
        try:
            path = candidate.resolve()
            if not path.is_relative_to(org_directory) or path != candidate:
                raise ValueError(f"Private file resolves outside its stored path for {label}.")
            if not path.is_file():
                raise ValueError(f"Private file is unavailable for {label}.")
            with path.open("rb") as handle:
                if path.stat().st_size != expected_size or file_digest(handle, "sha256").hexdigest() != expected_hash:
                    raise ValueError(f"Private file differs from the sealed package for {label}.")
        except (OSError, RuntimeError) as error:
            raise ValueError(f"Private file is unavailable for {label}.") from error
    return len(files)


def audit_catalog(
    target: URL, org_uuid: str, receipts: list[dict], expected_digest: str | None = None, *,
    content_root: Path | None = None,
) -> dict:
    expected = {row["fingerprint"]: row for row in receipts}
    if not expected or len(expected) != len(receipts):
        raise ValueError("The corpus must contain distinct, verified package fingerprints.")
    if content_root is not None:
        content_root = content_root.resolve(strict=True)
        if not content_root.is_dir():
            raise ValueError("The private storage root must be a directory.")
    space, _ = embedding_provenance()
    vectors = sha256()
    counts = Counter()
    review = Counter()
    rights = Counter()
    verified_private_files = 0
    engine = create_engine(target, hide_parameters=True)
    try:
        with engine.begin() as connection:
            connection.execute(text("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY"))
            params = {"org_uuid": org_uuid, "fingerprints": list(expected)}
            extension = connection.execute(text("SELECT extversion FROM pg_extension WHERE extname = 'vector'")).scalar()
            if not extension:
                raise ValueError("The local database has no pgvector extension.")
            versions = connection.execute(text("""
                SELECT v.package_fingerprint, v.content_sha256, v.page_count, v.extracted_pages,
                       v.ingestion_status, v.review_status, v.rights_status, v.storage_reference
                FROM st_syllabus_source_version v JOIN organization o ON o.id = v.org_id
                WHERE o.org_uuid = :org_uuid AND v.package_fingerprint = ANY(:fingerprints)
            """), params).mappings()
            remaining_chunks = {}
            for version in versions:
                fingerprint = version["package_fingerprint"]
                receipt = expected[fingerprint]
                if (fingerprint in remaining_chunks or version["ingestion_status"] != "ready"
                        or version["content_sha256"] != receipt["source_sha256"]
                        or version["page_count"] != receipt["pages"]
                        or page_digest(version["extracted_pages"]) != receipt["extracted_pages_sha256"]):
                    raise ValueError(f"Stored source differs from the verified package {receipt['package']}.")
                if content_root is not None:
                    verified_private_files += _audit_private_files(
                        content_root, org_uuid, version["storage_reference"], receipt,
                    )
                remaining_chunks[fingerprint] = {
                    (page, index): sha256(content.encode()).hexdigest()
                    for page, index, content in _indexable_chunks(version["extracted_pages"])
                }
                if not remaining_chunks[fingerprint]:
                    raise ValueError(f"No indexable chunks in the verified package {receipt['package']}.")
                review[version["review_status"]] += 1
                rights[version["rights_status"]] += 1
            if missing := expected.keys() - remaining_chunks.keys():
                raise ValueError(f"{len(missing)} verified package(s) are missing from the selected organisation.")
            with connection.execution_options(yield_per=256).execute(text("""
                SELECT v.package_fingerprint, c.page_number, c.chunk_index, c.chunk_text, c.text_sha256,
                       c.embedding_space, vector_dims(c.embedding), vector_norm(c.embedding), vector_send(c.embedding)
                FROM st_syllabus_chunk c JOIN st_syllabus_source_version v
                    ON v.id = c.source_version_id AND v.org_id = c.org_id
                JOIN organization o ON o.id = v.org_id
                WHERE o.org_uuid = :org_uuid AND v.package_fingerprint = ANY(:fingerprints)
                ORDER BY v.package_fingerprint, c.page_number, c.chunk_index
            """), params) as chunks:
                for fingerprint, page, index, content, digest, stored_space, dims, norm, binary in chunks:
                    receipt = expected[fingerprint]
                    if (page in receipt["excluded_pages"] or remaining_chunks[fingerprint].pop((page, index), None) != digest
                            or sha256(content.encode()).hexdigest() != digest or stored_space != space
                            or dims != DEFAULT_EMBEDDING_DIMENSIONS or not isfinite(norm) or norm <= 0):
                        raise ValueError(f"Invalid chunk or embedding in {receipt['package']} at physical page {page}.")
                    counts[fingerprint] += 1
                    vectors.update(f"{fingerprint}|{page}|{index}|{digest}|{stored_space}|".encode())
                    vectors.update(binary)
    finally:
        engine.dispose()
    for fingerprint, chunks in remaining_chunks.items():
        if chunks:
            raise ValueError(f"Missing stored chunks in {expected[fingerprint]['package']}: {len(chunks)}.")
    actual_digest = vectors.hexdigest()
    if expected_digest is not None and actual_digest != expected_digest:
        raise ValueError("The stored vector digest differs from the checkpoint.")
    return {
        "documents": len(remaining_chunks), "physical_pages": sum(row["pages"] for row in receipts),
        "ocr_pages": sum(row["ocr_pages"] for row in receipts),
        "pages_for_review": sum(row["pages_for_review"] for row in receipts),
        "chunks": counts.total(), "vector_dimensions": DEFAULT_EMBEDDING_DIMENSIONS, "embedding_space": space,
        "vector_bytes_sha256": actual_digest, "pgvector": extension,
        "review_status": dict(review), "rights_status": dict(rights),
        **({"verified_private_files": verified_private_files} if content_root is not None else {}),
    }
