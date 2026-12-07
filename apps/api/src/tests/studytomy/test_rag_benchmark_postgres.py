"""Disposable PostgreSQL 19 / pgvector integration for benchmark-only ranking."""

import pytest

from scripts.studytomy_rag_benchmark_retrieval import (
    create_temporary_relation,
    deduplicate_pages,
    postgres_rank_case,
    validate_benchmark_database,
)


def _vector(first: float, second: float = 0.0) -> list[float]:
    return [first, second, *([0.0] * 766)]


@pytest.mark.studytomy_postgres
async def test_benchmark_candidate_scope_hnsw_and_rollback(postgres_session_factory):
    engine = postgres_session_factory.kw["bind"]
    expected_org = "a" * 64
    other_org = "b" * 64
    rows = [
        {"chunk_id": "target", "org_scope_sha256": expected_org, "source_version_id": "version-1",
         "physical_page": 1, "chunk_index": 0, "text": "gravity force and mass",
         "embedding_space": "space-1", "authorized_scope": True, "embedding": _vector(1.0)},
        {"chunk_id": "target-page-duplicate", "org_scope_sha256": expected_org, "source_version_id": "version-1",
         "physical_page": 1, "chunk_index": 1, "text": "gravity force and mass continuation",
         "embedding_space": "space-1", "authorized_scope": True, "embedding": _vector(0.999, 0.001)},
        {"chunk_id": "second-page", "org_scope_sha256": expected_org, "source_version_id": "version-1",
         "physical_page": 2, "chunk_index": 0, "text": "gravity mass on another page",
         "embedding_space": "space-1", "authorized_scope": True, "embedding": _vector(0.995, 0.005)},
        {"chunk_id": "other-org", "org_scope_sha256": other_org, "source_version_id": "version-1",
         "physical_page": 2, "chunk_index": 0, "text": "gravity force and mass",
         "embedding_space": "space-1", "authorized_scope": True, "embedding": _vector(0.99, 0.01)},
        {"chunk_id": "other-version", "org_scope_sha256": expected_org, "source_version_id": "version-2",
         "physical_page": 3, "chunk_index": 0, "text": "gravity force and mass",
         "embedding_space": "space-1", "authorized_scope": True, "embedding": _vector(0.98, 0.02)},
        {"chunk_id": "unapproved", "org_scope_sha256": expected_org, "source_version_id": "version-1",
         "physical_page": 4, "chunk_index": 0, "text": "gravity force and mass",
         "embedding_space": "space-1", "authorized_scope": False, "embedding": _vector(0.97, 0.03)},
    ]
    async with engine.connect() as connection:
        transaction = await connection.begin()
        try:
            database = await connection.run_sync(validate_benchmark_database)
            assert database["pgvector"] == "0.8.7"
            assert database["postgresql_server_version_num"] // 10000 == 19
            assert database["iterative_scan_supported"] is True
            await connection.run_sync(create_temporary_relation, rows, "space-1")
            outcomes = await connection.run_sync(
                lambda db: postgres_rank_case(
                    db, _vector(1.0), "gravity mass", embedding_space="space-1",
                    source_version_id="version-1", org_scope_sha256=expected_org,
                    top_k=10,
                )
            )
            assert [row["chunk_id"] for row in outcomes["B_exact_cosine"]["rows"]] == ["target", "second-page"]
            for arm in ("C_filtered_hnsw_off", "D_filtered_hnsw_strict",
                        "E_postgres_simple_fts", "F_rrf"):
                pages = deduplicate_pages(outcomes[arm]["rows"], 10)
                assert {row["physical_page"] for row in pages} == {1, 2}
                assert len(pages) == 2
            assert outcomes["C_filtered_hnsw_off"]["settings"]["hnsw.iterative_scan"] == "off"
            assert outcomes["D_filtered_hnsw_strict"]["settings"]["hnsw.iterative_scan"] == "strict_order"
            assert outcomes["D_filtered_hnsw_strict"]["settings"]["hnsw.max_scan_tuples"] == "20000"
            assert outcomes["C_filtered_hnsw_off"]["plan"] is not None
            assert outcomes["D_filtered_hnsw_strict"]["plan"] is not None
        finally:
            await transaction.rollback()

    async with engine.connect() as connection:
        relation = await connection.exec_driver_sql(
            "SELECT to_regclass('pg_temp.st_rag_benchmark_chunks')"
        )
        assert relation.scalar_one_or_none() is None


@pytest.mark.studytomy_postgres
async def test_benchmark_temp_relation_rejects_mixed_embedding_space(postgres_session_factory):
    engine = postgres_session_factory.kw["bind"]
    rows = [
        {"chunk_id": "one", "org_scope_sha256": "a" * 64, "source_version_id": "v1",
         "physical_page": 1, "chunk_index": 0, "text": "one", "embedding_space": "other-space",
         "authorized_scope": True, "embedding": _vector(1.0)},
    ]
    async with engine.connect() as connection:
        transaction = await connection.begin()
        try:
            with pytest.raises(ValueError, match="embedding-space"):
                await connection.run_sync(create_temporary_relation, rows, "expected-space")
        finally:
            await transaction.rollback()
