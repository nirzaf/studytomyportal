"""Disposable PostgreSQL 19 / pgvector integration for benchmark-only ranking."""

import math

import pytest

from scripts.studytomy_rag_benchmark_retrieval import (
    create_temporary_relation,
    deduplicate_pages,
    _contains_hnsw_index,
    postgres_rank_case,
    validate_benchmark_database,
)
from scripts.studytomy_rag_benchmark import BenchmarkFailure, _resolve_benchmark_staff_scope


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
         "embedding_space": "space-1", "authorized_scope": True,
         "embedding": _vector(math.cos(0.20), math.sin(0.20))},
        {"chunk_id": "target-page-duplicate", "org_scope_sha256": expected_org, "source_version_id": "version-1",
         "physical_page": 1, "chunk_index": 1, "text": "gravity force and mass continuation",
         "embedding_space": "space-1", "authorized_scope": True,
         "embedding": _vector(math.cos(0.21), math.sin(0.21))},
        {"chunk_id": "second-page", "org_scope_sha256": expected_org, "source_version_id": "version-1",
         "physical_page": 2, "chunk_index": 0, "text": "gravity mass on another page",
         "embedding_space": "space-1", "authorized_scope": True,
         "embedding": _vector(math.cos(0.25), math.sin(0.25))},
    ]
    # Fill the nearest HNSW neighborhood with rows that must be filtered by
    # tenant, version or authorization predicates before ranking/output.
    for index in range(64):
        angle = 0.001 + index * 0.0005
        decoy = {"chunk_id": f"ineligible-{index:03d}",
                 "org_scope_sha256": other_org if index % 3 == 0 else expected_org,
                 "source_version_id": "version-2" if index % 3 == 1 else "version-1",
                 "physical_page": 10 + index, "chunk_index": 0,
                 "text": "gravity force and mass", "embedding_space": "space-1",
                 "authorized_scope": index % 3 != 2,
                 "embedding": _vector(math.cos(angle), math.sin(angle))}
        rows.append(decoy)
    async with engine.connect() as connection:
        transaction = await connection.begin()
        try:
            database = await connection.run_sync(validate_benchmark_database)
            assert database["pgvector"] == "0.8.7"
            assert database["postgresql_server_version_num"] // 10000 == 19
            assert database["iterative_scan_supported"] is True
            baseline_search_path = await connection.exec_driver_sql("SHOW search_path")
            baseline_search_path = baseline_search_path.scalar_one()
            await connection.run_sync(create_temporary_relation, rows, "space-1")
            outcomes = await connection.run_sync(
                lambda db: postgres_rank_case(
                    db, _vector(1.0), "gravity mass", embedding_space="space-1",
                    source_version_id="version-1", org_scope_sha256=expected_org,
                    top_k=10,
                )
            )
            assert [row["chunk_id"] for row in outcomes["B_exact_cosine"]["rows"]] == ["target", "second-page"]
            for arm in ("A_matched", "C_filtered_hnsw_off", "D_filtered_hnsw_strict",
                        "E_postgres_simple_fts", "F_rrf"):
                pages = deduplicate_pages(outcomes[arm]["rows"], 10)
                assert {row["physical_page"] for row in pages} <= {1, 2}
                assert not any(row["chunk_id"].startswith("ineligible-") for row in pages)
            assert {row["physical_page"] for row in outcomes["D_filtered_hnsw_strict"]["rows"]} == {1, 2}
            c_settings = outcomes["C_filtered_hnsw_off"]["settings"]
            d_settings = outcomes["D_filtered_hnsw_strict"]["settings"]
            assert c_settings["during"]["hnsw.iterative_scan"] == "off"
            assert d_settings["during"]["hnsw.iterative_scan"] == "strict_order"
            assert d_settings["during"]["hnsw.max_scan_tuples"] == "20000"
            assert c_settings["before"] == c_settings["after"]
            assert d_settings["before"] == d_settings["after"]
            assert _contains_hnsw_index(outcomes["C_filtered_hnsw_off"]["plan"])
            assert _contains_hnsw_index(outcomes["D_filtered_hnsw_strict"]["plan"])
            assert len(outcomes["A_matched"]["timing_samples_ms"]) == 5
            assert outcomes["A_matched"]["settings"]["dense"]["before"] == outcomes["A_matched"]["settings"]["dense"]["after"]
            after_search_path = await connection.exec_driver_sql("SHOW search_path")
            assert after_search_path.scalar_one() == baseline_search_path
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


@pytest.mark.studytomy_postgres
async def test_benchmark_staff_scope_uses_mapped_user_and_rechecks_capability(
    postgres_session_factory, postgres_test_rows,
):
    from datetime import UTC, datetime, timedelta

    from fastapi import HTTPException
    from src.db.organizations import Organization
    from src.db.roles import Role, RoleTypeEnum
    from src.db.studytomy.governance import StudyOwnerAssignment, StudyOwnerFunction, StudyStaffScope
    from src.db.user_organizations import UserOrganization
    from src.db.users import User
    from src.security.studytomy_access import StudytomyCapabilityName
    from src.services.studytomy.syllabus_library import require_source_manager

    async with postgres_session_factory() as session:
        transaction = await session.begin()
        try:
            org = await session.get(Organization, postgres_test_rows.org_id)
            user = await session.get(User, postgres_test_rows.user_id)
            assert org is not None and user is not None
            now = datetime.now(UTC)
            role = Role(
                name="Synthetic benchmark staff",
                org_id=org.id,
                role_type=RoleTypeEnum.TYPE_ORGANIZATION,
                role_uuid=f"benchmark_{postgres_test_rows.token}",
                rights={"studytomy": {"adaptive_curriculum_author": True}},
            )
            session.add(role)
            await session.flush()
            session.add(UserOrganization(
                user_id=user.id, org_id=org.id, role_id=role.id,
                creation_date=now.isoformat(), update_date=now.isoformat(),
            ))
            owner = StudyOwnerAssignment(
                org_id=org.id, user_id=user.id,
                responsibility=StudyOwnerFunction.EDUCATION.value,
                scope_uuid=org.org_uuid, evidence_reference="TEST benchmark staff assignment",
                effective_from=now - timedelta(minutes=1), assigned_by_user_id=user.id,
            )
            session.add(owner)
            await session.flush()
            scope = StudyStaffScope(
                org_id=org.id, assignment_id=owner.id,
                capability=StudytomyCapabilityName.ADAPTIVE_CURRICULUM_AUTHOR.value,
                scope_kind="function", scope_uuid="syllabus_library",
                evidence_reference="TEST benchmark staff scope", created_by_user_id=user.id,
            )
            session.add(scope)
            await session.flush()

            resolved_org, actor = await _resolve_benchmark_staff_scope(
                session, org.org_uuid, user.user_uuid,
            )
            assert resolved_org.id == org.id
            assert actor.id == user.id and actor.user_uuid == user.user_uuid
            assert actor.is_superadmin is False
            await require_source_manager(session, resolved_org, actor, mode="view")

            with pytest.raises(BenchmarkFailure) as missing_org:
                await _resolve_benchmark_staff_scope(session, "missing-org", user.user_uuid)
            assert missing_org.value.key == "BENCHMARK_SCOPE_VIOLATION"
            with pytest.raises(BenchmarkFailure) as missing_user:
                await _resolve_benchmark_staff_scope(session, org.org_uuid, "missing-user")
            assert missing_user.value.key == "BENCHMARK_SCOPE_VIOLATION"

            duplicate = User(
                username=f"duplicate_{postgres_test_rows.token}", first_name="Synthetic", last_name="Duplicate",
                email=f"duplicate-{postgres_test_rows.token}@example.com",
                user_uuid=user.user_uuid, creation_date=now.isoformat(), update_date=now.isoformat(),
            )
            session.add(duplicate)
            await session.flush()
            with pytest.raises(BenchmarkFailure) as ambiguous_user:
                await _resolve_benchmark_staff_scope(session, org.org_uuid, user.user_uuid)
            assert ambiguous_user.value.key == "BENCHMARK_SCOPE_VIOLATION"
            await session.delete(duplicate)
            scope.status = "revoked"
            scope.revoked_by_user_id = user.id
            scope.revoked_at = now
            scope.revocation_evidence_reference = "TEST capability revoked"
            await session.flush()
            with pytest.raises(HTTPException) as denied:
                await require_source_manager(session, org, actor, mode="view")
            assert denied.value.status_code == 403
        finally:
            await transaction.rollback()
