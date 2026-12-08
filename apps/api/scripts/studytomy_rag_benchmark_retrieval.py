"""Deterministic benchmark-only chunking, ranking, and retrieval metrics.

The PostgreSQL helpers use only temporary relations.  They never write to
application tables or change database-wide HNSW settings.
"""

from __future__ import annotations

from collections import defaultdict
from math import isfinite, log2, sqrt
import re
from statistics import median
from time import perf_counter
from typing import Any, Iterable

from pydantic import BaseModel, ConfigDict, Field


MAX_TOKEN_WINDOW = 350
BASELINE_OVERLAP = 45
RRF_K = 60
DENSE_CANDIDATES = 32
LEXICAL_CANDIDATES = 32
RERANK_CANDIDATES = 30
MAX_BENCHMARK_CHUNKS = 100_000


class ChunkRecord(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    chunk_id: str = Field(min_length=1, max_length=200)
    source_id: str = Field(min_length=1, max_length=120)
    version_uuid: str | None = Field(default=None, max_length=80)
    fingerprint: str | None = Field(default=None, pattern=r"^[a-f0-9]{64}$")
    physical_page: int = Field(strict=True, ge=1, le=1200)
    chunk_index: int = Field(strict=True, ge=0, le=100_000)
    text: str = Field(min_length=1, max_length=60_000)
    section: str | None = Field(default=None, max_length=500)
    figure_ids: list[str] = Field(default_factory=list, max_length=80)
    embedding_space: str | None = Field(default=None, max_length=64)
    embedding: list[float] | None = None
    authorized: bool = True
    relevance_grade: int = Field(default=0, strict=True, ge=0, le=3)
    oversize_atomic_block: bool = False


def _identity(row: dict | ChunkRecord) -> tuple[str, int, int, str]:
    item = row if isinstance(row, dict) else row.model_dump()
    source = (item.get("version_uuid") or item.get("source_version_id")
              or item.get("fingerprint") or item.get("source_id"))
    page = item.get("physical_page", item.get("pdf_page"))
    chunk_id = item.get("chunk_id", item.get("id", ""))
    if source is None or page is None:
        raise ValueError("BENCHMARK_MANIFEST_MISMATCH: a ranked row lacks immutable source/page identity.")
    return str(source), int(page), int(item.get("chunk_index", item.get("chunk", 0))), str(chunk_id)


def rrf_fuse(
    dense: Iterable[dict | ChunkRecord], lexical: Iterable[dict | ChunkRecord], *,
    k: int = RRF_K, limit: int = 100,
) -> list[dict | ChunkRecord]:
    """Fuse one-based ranked lists; a missing branch contributes zero."""
    if k <= 0 or limit <= 0:
        raise ValueError("BENCHMARK_MANIFEST_MISMATCH: RRF parameters must be positive.")
    scores: dict[tuple[str, int, int, str], float] = defaultdict(float)
    rows: dict[tuple[str, int, int, str], dict | ChunkRecord] = {}
    for ranked in (dense, lexical):
        seen: set[tuple[str, int, int, str]] = set()
        for rank, row in enumerate(ranked, 1):
            key = _identity(row)
            if key in seen:
                continue
            seen.add(key)
            scores[key] += 1.0 / (k + rank)
            rows.setdefault(key, row)
    ordered = sorted(rows, key=lambda key: (-scores[key], key))
    return [rows[key] for key in ordered[:limit]]


def deduplicate_pages(rows: Iterable[dict | ChunkRecord], limit: int) -> list[dict | ChunkRecord]:
    seen: set[tuple[str, int]] = set()
    result = []
    for row in rows:
        identity = _identity(row)
        page = (identity[0], identity[1])
        if page in seen:
            continue
        seen.add(page)
        result.append(row)
        if len(result) >= limit:
            break
    return result


def cosine_distance(left: list[float], right: list[float]) -> float:
    if not left or len(left) != len(right) or any(not isfinite(x) for x in left + right):
        raise ValueError("BENCHMARK_PARSER_FAILED: embedding dimension or value is invalid.")
    dot = sum(a * b for a, b in zip(left, right, strict=True))
    norm_l = sqrt(sum(value * value for value in left))
    norm_r = sqrt(sum(value * value for value in right))
    if norm_l == 0 or norm_r == 0:
        raise ValueError("BENCHMARK_PARSER_FAILED: zero vector is not searchable.")
    return 1 - dot / (norm_l * norm_r)


def exact_dense(rows: list[dict | ChunkRecord], query_vector: list[float], *, limit: int = 32,
                embedding_space: str | None = None) -> list[dict | ChunkRecord]:
    eligible = []
    for row in rows:
        item = row if isinstance(row, dict) else row.model_dump()
        if not item.get("authorized", True):
            continue
        vector = item.get("embedding")
        if vector is None or item.get("embedding_space") is None:
            continue
        if embedding_space is not None and item.get("embedding_space") != embedding_space:
            continue
        eligible.append((cosine_distance(query_vector, vector), _identity(row), row))
    return [row for _distance, _identity_key, row in sorted(eligible, key=lambda pair: (pair[0], pair[1]))[:limit]]


def lexical_rank(rows: list[dict | ChunkRecord], query: str, *, limit: int = 32,
                 embedding_space: str | None = None) -> list[dict | ChunkRecord]:
    """Simple-config-like fixture control with dotted identifiers preserved."""
    terms = re.findall(r"[^\W_]+(?:[.-][^\W_]+)*", query.casefold(), flags=re.UNICODE)
    terms = [term for term in terms if term]
    if not terms:
        return []
    ranked = []
    for row in rows:
        item = row if isinstance(row, dict) else row.model_dump()
        if not item.get("authorized", True):
            continue
        if embedding_space is not None and item.get("embedding_space") != embedding_space:
            continue
        text = str(item.get("text", "")).casefold()
        hits = sum(text.count(term) for term in terms)
        if hits:
            ranked.append((-hits, _identity(row), row))
    return [row for _score, _key, row in sorted(ranked, key=lambda value: (value[0], value[1]))[:limit]]


def rank_fixture(rows: list[dict], query: str, query_vector: list[float], *, top_k: int = 10,
                 embedding_space: str | None = None) -> dict[str, list[dict]]:
    spaces = {row.get("embedding_space") for row in rows if row.get("embedding_space") is not None}
    if embedding_space is None and len(spaces) != 1:
        raise ValueError("BENCHMARK_SCOPE_VIOLATION: fixture vectors must use one compatible embedding space.")
    selected_space = embedding_space or next(iter(spaces))
    if selected_space not in spaces:
        raise ValueError("BENCHMARK_SCOPE_VIOLATION: requested fixture embedding space is absent.")
    dense = exact_dense(rows, query_vector, limit=DENSE_CANDIDATES, embedding_space=selected_space)
    lexical = lexical_rank(rows, query, limit=LEXICAL_CANDIDATES, embedding_space=selected_space)
    return {
        "B_exact_cosine": deduplicate_pages(dense, top_k),
        "E_simple_lexical": deduplicate_pages(lexical, top_k),
        "F_rrf": deduplicate_pages(rrf_fuse(dense, lexical, limit=DENSE_CANDIDATES + LEXICAL_CANDIDATES), top_k),
    }


def _relevant_id(label: dict) -> tuple[str, int, str | None]:
    return (str(label.get("version_uuid") or label.get("fingerprint")),
            int(label["pdf_page"]), label.get("figure_id"))


def score_rankings(cases: list[dict], rankings: dict[str, dict[str, list[dict]]], *, k_values=(1, 5, 10)) -> dict:
    """Score measured page retrieval separately from authorization and provenance."""
    if not cases:
        raise ValueError("BENCHMARK_INPUT_MISSING: no independently labeled cases were supplied.")
    if len({case.get("id") for case in cases}) != len(cases):
        raise ValueError("BENCHMARK_MANIFEST_MISMATCH: evaluation case IDs must be unique.")
    result: dict[str, Any] = {"schema_version": 2, "cases": len(cases), "arms": {}}
    for arm, by_case in sorted(rankings.items()):
        rows = []
        for case in cases:
            case_id = case["id"]
            measured = case_id in by_case
            labels = case.get("relevant", [])
            relevant = sorted(set(_relevant_id(item)[:2] for item in labels))
            uses_version_labels = any(item.get("version_uuid") for item in labels)
            grades = {}
            for item in labels:
                identity = _relevant_id(item)[:2]
                grades[identity] = max(grades.get(identity, 0), int(item.get("relevance_grade", 1)))
            observed = by_case.get(case_id, [])
            if not measured or not isinstance(observed, list):
                rows.append({"id": case_id, "measured": False, "status": "not_run",
                             "expected_empty": not relevant, "observed_rows": 0,
                             "unauthorized_results": 0, "unverified_results": 0})
                continue
            if case.get("authorization_adversary") and case.get("policy_denial_receipt") is None:
                # An empty result manufactured by benchmark-side scope handling
                # is not evidence that runtime authorization rejected the case.
                rows.append({"id": case_id, "measured": False, "status": "policy_denial_unverified",
                             "expected_empty": True, "observed_rows": len(observed),
                             "unauthorized_results": len(observed), "unverified_results": 0})
                continue
            snapshots = set(case.get("allowed_identity_snapshot_sha256", []))
            allowed_versions = set(case.get("allowed_source_version_uuids", []))
            expected_version = case.get("source_version_uuid")
            if expected_version:
                allowed_versions.add(expected_version)
            allowed_fingerprints = set(case.get("allowed_fingerprints", []))
            if case.get("fingerprint"):
                allowed_fingerprints.add(case["fingerprint"])
            allowed_versions.update(
                str(item.get("version_uuid")) for item in labels if item.get("version_uuid")
            )
            allowed_fingerprints.update(
                str(item.get("fingerprint")) for item in labels if item.get("fingerprint")
            )
            unauthorized = 0
            unverified = 0
            for raw in observed:
                if not isinstance(raw, dict):
                    unverified += 1
                    continue
                version = (raw.get("version_uuid") or raw.get("source_version_id")
                           or raw.get("source_version_uuid"))
                fingerprint = raw.get("fingerprint")
                identity_checks = []
                if allowed_versions:
                    identity_checks.append(bool(version and str(version) in allowed_versions))
                if allowed_fingerprints:
                    identity_checks.append(bool(fingerprint and str(fingerprint) in allowed_fingerprints))
                identity_available = (
                    bool(allowed_versions or allowed_fingerprints)
                    and (not allowed_versions or bool(version))
                    and (not allowed_fingerprints or bool(fingerprint))
                )
                identity_ok = identity_available and bool(identity_checks) and all(identity_checks)
                provenance_ok = (
                    raw.get("authorized") is True
                    and raw.get("authorization_verified") is True
                    and raw.get("identity_verified") is True
                    and _sha256_digest(raw.get("text_sha256"))
                    and _sha256_digest(raw.get("identity_snapshot_sha256"))
                    and raw.get("identity_snapshot_sha256") in snapshots
                    and raw.get("figure_page_provenance_verified") is True
                    and isinstance(raw.get("page_figure_ids"), list)
                    and all(isinstance(item, str) for item in raw.get("page_figure_ids", []))
                    and isinstance(raw.get("figure_ids"), list)
                    and all(isinstance(item, str) for item in raw.get("figure_ids", []))
                    and set(raw.get("figure_ids", [])) <= set(raw.get("page_figure_ids", []))
                    and raw.get("figure_association_verified") is bool(raw.get("figure_ids"))
                )
                snapshot = raw.get("identity_snapshot_sha256")
                snapshot_mismatch = (
                    _sha256_digest(snapshot) and bool(snapshots) and snapshot not in snapshots
                )
                explicitly_denied = (
                    raw.get("authorized") is False
                    or raw.get("authorization_verified") is False
                    or bool(case.get("authorization_adversary"))
                )
                if explicitly_denied or snapshot_mismatch or (identity_available and not identity_ok):
                    unauthorized += 1
                elif not identity_ok or not provenance_ok:
                    unverified += 1
            # Rank scores are page-level. Inspect every raw row for leakage
            # before deduplicating duplicate chunks from the same page.
            retrieved = deduplicate_pages(observed, max(len(observed), 1)) if observed else []
            retrieved_ids = []
            for row in retrieved:
                if not isinstance(row, dict):
                    raise ValueError("BENCHMARK_SCOPE_VIOLATION: ranked output row is not an object.")
                try:
                    page = int(row["physical_page"])
                except (KeyError, TypeError, ValueError):
                    raise ValueError("BENCHMARK_SCOPE_VIOLATION: ranked output lacks a physical page.") from None
                version = (row.get("version_uuid") or row.get("source_version_id")
                           or row.get("source_version_uuid"))
                identity = version if uses_version_labels else row.get("fingerprint")
                source = str(identity or "")
                retrieved_ids.append((source, page, set(row.get("figure_ids", [])),
                                      row.get("figure_association_verified") is True
                                      and row.get("figure_page_provenance_verified") is True))
            returned_pages = len(retrieved_ids)
            if not relevant:
                rows.append({"id": case_id, "measured": True, "status": "measured",
                             "expected_empty": True, "returned_pages": returned_pages,
                             "observed_rows": len(observed), "correct_abstention": returned_pages == 0,
                             "unauthorized_results": unauthorized,
                             "unverified_results": unverified,
                             "citation_accuracy": 1.0 if returned_pages == 0 else 0.0,
                             "recall": None, "precision": None, "mrr": None, "ndcg": None,
                             "average_precision": None})
                continue
            hits = []
            graded_hits = []
            exact_source_page = 0
            figure_matches = 0
            figure_label_count = 0
            citation_matches = 0
            source_identity_matches = 0
            figure_association_unverified = 0
            for row, (source, page, figures, figure_association_verified) in zip(retrieved, retrieved_ids, strict=True):
                matches = [item for item in relevant if item[0] == source and item[1] == page]
                hit = 1.0 if matches else 0.0
                graded_hits.append(grades.get((source, page), 0))
                actual_version = (row.get("version_uuid") or row.get("source_version_id")
                                  or row.get("source_version_uuid"))
                actual_fingerprint = row.get("fingerprint")
                identity_checks = []
                if allowed_versions:
                    identity_checks.append(bool(actual_version and str(actual_version) in allowed_versions))
                if allowed_fingerprints:
                    identity_checks.append(bool(actual_fingerprint and str(actual_fingerprint) in allowed_fingerprints))
                identity_matches = bool(identity_checks) and all(identity_checks)
                source_identity_matches += int(identity_matches)
                if matches:
                    exact_source_page += 1
                    page_labels = [item for item in labels
                                   if _relevant_id(item)[:2] == (source, page)]
                    wanted_figures = {item.get("figure_id") for item in page_labels
                                      if item.get("figure_id") is not None}
                    citation_matches += 1
                    if wanted_figures and figure_association_verified:
                        figure_label_count += len(wanted_figures)
                        figure_matches += len(wanted_figures.intersection(figures))
                    elif wanted_figures:
                        figure_association_unverified += len(wanted_figures)
                hits.append(hit)
            case_scores = {}
            for k in k_values:
                top = hits[:k]
                case_scores[f"recall_at_{k}"] = sum(top) / len(relevant)
                case_scores[f"precision_at_{k}"] = sum(top) / k
            case_scores["hit_at_5"] = float(any(hits[:5]))
            reciprocal_rank = next((1.0 / rank for rank, hit in enumerate(hits[:10], 1) if hit), 0.0)
            dcg = sum((2**grade - 1) / log2(rank + 1) for rank, grade in enumerate(graded_hits[:10], 1))
            ideal_grades = sorted(grades.values(), reverse=True)[:10]
            idcg = sum((2**grade - 1) / log2(rank + 1) for rank, grade in enumerate(ideal_grades, 1))
            total_hits = sum(hits)
            precision_sum = 0.0
            found = 0
            for rank, hit in enumerate(hits, 1):
                if hit:
                    found += 1
                    precision_sum += found / rank
            rows.append({
                "id": case_id, "measured": True, "status": "measured", "expected_empty": False,
                "returned_pages": returned_pages, "observed_rows": len(observed),
                "exact_source_page_matches": exact_source_page, "figure_matches": figure_matches,
                "figure_labels": figure_label_count,
                "figure_association_unverified_labels": figure_association_unverified,
                "source_version_identity_matches": source_identity_matches,
                "unauthorized_results": unauthorized,
                "unverified_results": unverified,
                "citation_accuracy": citation_matches / max(returned_pages, 1),
                "recall": total_hits / len(relevant),
                "precision": total_hits / max(returned_pages, 1),
                "mrr": reciprocal_rank, "ndcg": dcg / idcg if idcg else 0.0,
                "average_precision": precision_sum / len(relevant), **case_scores,
            })
        for case, row in zip(cases, rows, strict=True):
            row["category"] = case.get("category")
            declared = case.get("critical_strata", [])
            row["critical_strata"] = [item for item in declared if isinstance(item, str)]
        measured_rows = [row for row in rows if row.get("measured") is True]
        answerable = [row for row in measured_rows if not row["expected_empty"]]
        negatives = [row for row in measured_rows if row["expected_empty"]]
        predicted_abstentions = [row for row in measured_rows if row.get("returned_pages", 0) == 0]
        correct_empty = sum(bool(row.get("expected_empty")) for row in predicted_abstentions)
        metrics = {}
        for key in ("recall_at_1", "recall_at_5", "recall_at_10", "precision_at_1", "precision_at_5",
                    "precision_at_10", "hit_at_5", "mrr", "ndcg", "average_precision", "citation_accuracy"):
            metrics[key] = sum(row[key] for row in answerable) / len(answerable) if answerable else None
        total_returned = sum(row["returned_pages"] for row in answerable)
        metrics.update(
            measured_cases=len(measured_rows),
            unmeasured_cases=len(cases) - len(measured_rows),
            answerable_cases=len(answerable),
            expected_empty_cases=len(negatives),
            predicted_abstentions=len(predicted_abstentions),
            correct_expected_empty=sum(row["correct_abstention"] for row in negatives),
            expected_empty_recall=(sum(row["correct_abstention"] for row in negatives) / len(negatives)
                                   if negatives else None),
            no_answer_precision=(correct_empty / len(predicted_abstentions) if predicted_abstentions else None),
            underfilled_at_5=sum(row["returned_pages"] < 5 for row in answerable),
            wrong_source_page_citations=sum(row["returned_pages"] - row["exact_source_page_matches"] for row in answerable),
            source_version_identity_accuracy=(
                sum(row["source_version_identity_matches"] for row in answerable) / total_returned
                if total_returned else None
            ),
            physical_page_citation_accuracy=(
                sum(row["exact_source_page_matches"] for row in answerable) / total_returned
                if total_returned else None
            ),
            figure_match_count=sum(row.get("figure_matches", 0) for row in answerable),
            figure_label_count=sum(row.get("figure_labels", 0) for row in answerable),
            figure_association_unverified_labels=sum(
                row.get("figure_association_unverified_labels", 0) for row in answerable
            ),
            figure_accuracy=(sum(row.get("figure_matches", 0) for row in answerable)
                             / sum(row.get("figure_labels", 0) for row in answerable)
                             if sum(row.get("figure_labels", 0) for row in answerable) else None),
            leakage_count=sum(int(row.get("unauthorized_results", 0)) for row in rows),
            unverified_result_count=sum(int(row.get("unverified_results", 0)) for row in rows),
            observed_result_rows=sum(int(row.get("observed_rows", 0)) for row in rows),
        )
        declared_strata = sorted({stratum for case in cases for stratum in case.get("critical_strata", [])})
        metrics["recall_at_5_by_stratum"] = {
            stratum: {
                "mean": (sum(row["recall_at_5"] for row in answerable
                             if stratum in row.get("critical_strata", [])) /
                         sum(stratum in row.get("critical_strata", []) for row in answerable))
                        if any(stratum in row.get("critical_strata", []) for row in answerable) else None,
                "denominator": sum(stratum in row.get("critical_strata", []) for row in answerable),
            } for stratum in declared_strata
        }
        result["arms"][arm] = {"metrics": metrics, "case_metrics": rows}
    return result

def _sha256_digest(value: Any) -> bool:
    return isinstance(value, str) and len(value) == 64 and all(
        character in "0123456789abcdef" for character in value
    )


def _vector_literal(vector: list[float]) -> str:
    if len(vector) != 768 or any(not isfinite(value) for value in vector) or not any(vector):
        raise ValueError("BENCHMARK_PARSER_FAILED: expected a finite, nonzero 768-dimensional vector.")
    return "[" + ",".join(format(value, ".9g") for value in vector) + "]"


def _sqlstate(error: Exception) -> str:
    current: Any = error
    for _ in range(4):
        for candidate in (current, getattr(current, "orig", None), getattr(current, "__cause__", None)):
            value = getattr(candidate, "sqlstate", None) or getattr(candidate, "pgcode", None)
            if isinstance(value, str) and re.fullmatch(r"[0-9A-Z]{5}", value):
                return value
        current = getattr(current, "__cause__", None)
        if current is None:
            break
    return "unavailable"


def _current_settings(connection, names: Iterable[str]) -> dict[str, str | None]:
    from sqlalchemy import text

    return {
        name: connection.execute(text("SELECT current_setting(:name, true)"), {"name": name}).scalar_one_or_none()
        for name in names
    }


def _register_pgvector_gucs(connection) -> None:
    """Load pgvector's C library through its installed SQL function on this backend."""
    from sqlalchemy import text

    schema = connection.execute(text(
        """
        SELECT namespace.nspname
        FROM pg_extension AS extension
        JOIN pg_namespace AS namespace ON namespace.oid = extension.extnamespace
        WHERE extension.extname = 'vector'
        """
    )).scalar_one_or_none()
    if not isinstance(schema, str) or not schema:
        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: pgvector extension schema is unavailable.")

    quoted_schema = connection.dialect.identifier_preparer.quote(schema)
    try:
        dimensions = connection.exec_driver_sql(
            f"SELECT {quoted_schema}.vector_dims('[0]'::{quoted_schema}.vector)"
        ).scalar_one()
    except Exception as error:
        raise ValueError(
            "BENCHMARK_ENV_UNAVAILABLE: pgvector library could not register backend settings "
            f"(SQLSTATE={_sqlstate(error)})."
        ) from None
    if dimensions != 1:
        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: pgvector backend initialization failed.")


def _run_with_local_settings(connection, settings: dict[str, str], operation: str, work):
    """Run one arm in a savepoint and prove transaction-local GUC restoration."""
    from sqlalchemy import text

    if any(name.startswith("hnsw.") for name in settings):
        # pgvector registers HNSW GUCs in its backend library initializer. Calling
        # an installed C function loads that library without requiring superuser
        # privileges, and repeats safely for each pooled PostgreSQL connection.
        _register_pgvector_gucs(connection)

    names = tuple(settings)
    before = _current_settings(connection, names)
    savepoint = connection.begin_nested()
    active_setting = "setup"
    during = {}
    try:
        for active_setting, value in settings.items():
            connection.execute(text("SELECT set_config(:name, :value, true)"),
                               {"name": active_setting, "value": value})
        during = _current_settings(connection, names)
        if during != settings:
            raise ValueError("requested transaction-local setting was not applied")
        result = work()
    except Exception as error:
        if savepoint.is_active:
            savepoint.rollback()
        try:
            after = _current_settings(connection, names)
            restored = after == before
        except Exception:
            restored = False
        raise ValueError(
            f"BENCHMARK_ENV_UNAVAILABLE: {operation} failed at {active_setting} "
            f"(SQLSTATE={_sqlstate(error)}; settings_restored={str(restored).lower()})."
        ) from None
    else:
        savepoint.rollback()
        after = _current_settings(connection, names)
        if after != before:
            raise ValueError(
                f"BENCHMARK_ENV_UNAVAILABLE: {operation} did not restore transaction-local settings."
            )
        return result, {"before": before, "during": during, "after": after}


def validate_benchmark_database(connection) -> dict:
    """Fail closed unless the operator supplied the pinned disposable target."""
    from src.core.migrations import current_revisions, head_revisions

    server = connection.exec_driver_sql("SHOW server_version_num").scalar_one()
    extension = connection.exec_driver_sql(
        "SELECT extversion FROM pg_extension WHERE extname = 'vector'"
    ).scalar_one_or_none()
    if int(server) // 10000 != 19 or extension != "0.8.7":
        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: benchmark requires PostgreSQL 19 and pgvector 0.8.7.")
    current_heads = current_revisions(connection)
    expected_heads = head_revisions()
    if current_heads != expected_heads:
        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: disposable database schema is not at the current migration heads.")
    try:
        def read_ef_search():
            return connection.exec_driver_sql("SELECT current_setting('hnsw.ef_search')").scalar_one()

        ef_search, settings_probe = _run_with_local_settings(
            connection,
            {"hnsw.iterative_scan": "strict_order", "hnsw.max_scan_tuples": "20000"},
            "pgvector transaction-local capability probe",
            read_ef_search,
        )
    except Exception as error:
        if isinstance(error, ValueError) and str(error).startswith("BENCHMARK_ENV_UNAVAILABLE:"):
            raise
        raise ValueError(
            f"BENCHMARK_ENV_UNAVAILABLE: pgvector capability probe failed "
            f"(SQLSTATE={_sqlstate(error)})."
        ) from None
    return {"postgresql_server_version_num": int(server), "pgvector": extension,
            "alembic_current_heads": current_heads, "alembic_expected_heads": expected_heads,
            "hnsw_ef_search": str(ef_search), "iterative_scan_supported": True,
            "max_scan_tuples_supported": True, "settings_probe": settings_probe}


def create_temporary_relation(connection, rows: list[dict], embedding_space: str) -> None:
    if not rows or len(rows) > MAX_BENCHMARK_CHUNKS:
        raise ValueError("BENCHMARK_INPUT_MISSING: candidate chunk count is empty or exceeds its bound.")
    connection.exec_driver_sql("""
        CREATE TEMP TABLE st_rag_benchmark_chunks (
            chunk_id text PRIMARY KEY,
            org_scope_sha256 text NOT NULL,
            source_version_id text NOT NULL,
            physical_page integer NOT NULL CHECK (physical_page > 0),
            chunk_index integer NOT NULL CHECK (chunk_index >= 0),
            chunk_text text NOT NULL,
            embedding_space text NOT NULL,
            authorized_scope boolean NOT NULL,
            embedding vector(768) NOT NULL
        ) ON COMMIT PRESERVE ROWS
    """)
    connection.exec_driver_sql(
        "CREATE INDEX st_rag_benchmark_hnsw ON st_rag_benchmark_chunks USING hnsw (embedding vector_cosine_ops)"
    )
    connection.exec_driver_sql(
        "CREATE INDEX st_rag_benchmark_fts ON st_rag_benchmark_chunks USING gin (to_tsvector('simple', chunk_text))"
    )
    payload = []
    for row in rows:
        if row.get("embedding_space") != embedding_space:
            raise ValueError("BENCHMARK_SCOPE_VIOLATION: incompatible embedding-space row.")
        if not row.get("authorized_scope", False):
            # Negative controls may be present in an isolated test relation,
            # but real candidate exports are required to contain only eligible
            # rows. The SQL still filters the marker at every ranking boundary.
            pass
        payload.append({
            "chunk_id": row["chunk_id"], "org_scope_sha256": row["org_scope_sha256"],
            "source_version_id": row["source_version_id"], "physical_page": row["physical_page"],
            "chunk_index": row["chunk_index"], "chunk_text": row["text"],
            "embedding_space": row["embedding_space"], "authorized_scope": row.get("authorized_scope", False),
            "embedding": _vector_literal(row["embedding"]),
        })
    connection.execute(
        __import__("sqlalchemy").text("""
            INSERT INTO st_rag_benchmark_chunks
              (chunk_id, org_scope_sha256, source_version_id, physical_page, chunk_index, chunk_text,
               embedding_space, authorized_scope, embedding)
            VALUES (:chunk_id, :org_scope_sha256, :source_version_id, :physical_page, :chunk_index,
                    :chunk_text, :embedding_space, :authorized_scope, CAST(:embedding AS vector))
        """), payload,
    )
    connection.exec_driver_sql("ANALYZE st_rag_benchmark_chunks")


def temporary_relation_sizes(connection) -> dict[str, int]:
    """Return measured bytes for the isolated candidate table and its indexes."""
    row = connection.exec_driver_sql("""
        SELECT pg_relation_size('pg_temp.st_rag_benchmark_chunks'::regclass) AS table_bytes,
               pg_indexes_size('pg_temp.st_rag_benchmark_chunks'::regclass) AS index_bytes,
               pg_total_relation_size('pg_temp.st_rag_benchmark_chunks'::regclass) AS total_bytes
    """).one()
    return {"table_bytes": int(row.table_bytes), "index_bytes": int(row.index_bytes),
            "total_bytes": int(row.total_bytes)}


def _rows(connection, statement: str, params: dict) -> list[dict]:
    from sqlalchemy import text

    return [dict(row._mapping) for row in connection.execute(text(statement), params).all()]


def _plan(connection, sql: str, params: dict) -> dict | None:
    from sqlalchemy import text
    import json

    raw = connection.execute(text("EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + sql), params).scalar_one()
    if isinstance(raw, str):
        raw = json.loads(raw)
    return raw[0] if isinstance(raw, list) else raw


def postgres_rank_case(connection, query_vector: list[float], query_text: str, *, embedding_space: str,
                       source_version_id: str, org_scope_sha256: str, top_k: int = 10,
                       repetitions: int = 5, warmups: int = 5) -> dict:
    """Run exact cosine, filtered HNSW, PostgreSQL FTS and RRF on a temp table."""
    if top_k not in {1, 5, 10} or repetitions != 5 or warmups != 5:
        raise ValueError("BENCHMARK_MANIFEST_MISMATCH: retrieval runs require top-k 1/5/10 and five repetitions.")
    from src.services.studytomy.syllabus_library import (
        _lexical_match_score, _query_identifiers, _query_terms, _topic_search_terms,
    )

    vector = _vector_literal(query_vector)
    base = ("authorized_scope = true AND org_scope_sha256 = :org_scope_sha256 "
            "AND embedding_space = :space AND source_version_id = :source_version_id")
    exact_vector_sql = (
        f"WITH page_best AS ("
        f"SELECT DISTINCT ON (source_version_id, physical_page) chunk_id, source_version_id, "
        f"physical_page, chunk_index, chunk_text, embedding <=> CAST(:vector AS vector) AS distance "
        f"FROM st_rag_benchmark_chunks WHERE {base} "
        f"ORDER BY source_version_id, physical_page, embedding <=> CAST(:vector AS vector), chunk_index, chunk_id) "
        f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text "
        f"FROM page_best ORDER BY distance, source_version_id, physical_page, chunk_index, chunk_id LIMIT :top_k"
    )
    approximate_vector_sql = (
        f"WITH ann_candidates AS MATERIALIZED ("
        f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text, "
        f"embedding <=> CAST(:vector AS vector) AS distance "
        f"FROM st_rag_benchmark_chunks WHERE {base} "
        f"ORDER BY embedding <=> CAST(:vector AS vector) LIMIT :candidate_limit), "
        f"page_best AS (SELECT DISTINCT ON (source_version_id, physical_page) "
        f"chunk_id, source_version_id, physical_page, chunk_index, chunk_text, distance "
        f"FROM ann_candidates ORDER BY source_version_id, physical_page, distance, chunk_index, chunk_id) "
        f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text "
        f"FROM page_best ORDER BY distance, source_version_id, physical_page, chunk_index, chunk_id LIMIT :top_k"
    )
    dense32_sql = (
        f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text, "
        f"embedding <=> CAST(:vector AS vector) AS distance "
        f"FROM st_rag_benchmark_chunks WHERE {base} "
        f"ORDER BY distance, source_version_id, physical_page, chunk_index, chunk_id LIMIT :candidate_limit"
    )
    ef_search = str(connection.exec_driver_sql("SELECT current_setting('hnsw.ef_search')").scalar_one())
    execution = {}
    arms = (
        ("B_exact_cosine", "exact", {"enable_seqscan": "on", "enable_indexscan": "off",
                                        "enable_bitmapscan": "off"}),
        ("C_filtered_hnsw_off", "hnsw", {"hnsw.iterative_scan": "off",
                                            "enable_seqscan": "off", "enable_indexscan": "on",
                                            "enable_bitmapscan": "on"}),
        ("D_filtered_hnsw_strict", "hnsw", {"hnsw.iterative_scan": "strict_order",
                                              "hnsw.max_scan_tuples": "20000",
                                              "enable_seqscan": "off", "enable_indexscan": "on",
                                              "enable_bitmapscan": "on"}),
    )
    for arm, mode, requested_settings in arms:
        durations = []
        final_rows = []
        plan = None
        setting_state = None
        for iteration in range(warmups + repetitions):
            params = {"org_scope_sha256": org_scope_sha256, "space": embedding_space,
                      "source_version_id": source_version_id, "vector": vector}
            sql = exact_vector_sql if mode == "exact" else approximate_vector_sql
            if mode == "exact":
                params["top_k"] = top_k
            else:
                params.update(candidate_limit=DENSE_CANDIDATES, top_k=top_k)

            def execute_rank():
                rows_started = perf_counter()
                rows = _rows(connection, sql, params)
                elapsed_ms = (perf_counter() - rows_started) * 1000
                current_plan = _plan(connection, sql, params) if iteration == warmups else None
                if mode == "hnsw" and current_plan is not None and not _contains_hnsw_index(current_plan):
                    raise ValueError("BENCHMARK_ENV_UNAVAILABLE: PostgreSQL did not use the temporary HNSW index.")
                return rows, elapsed_ms, current_plan

            (final_rows, elapsed_ms, current_plan), setting_state = _run_with_local_settings(
                connection, requested_settings | {"hnsw.ef_search": ef_search},
                f"{arm} ranking and plan", execute_rank,
            )
            if iteration >= warmups:
                durations.append(elapsed_ms)
            if current_plan is not None:
                plan = current_plan
        ordered = sorted(durations)
        execution[arm] = {
            "rows": final_rows,
            "latency_ms": {"p50": median(durations), "p95": ordered[4], "p99": ordered[4]},
            "plan": plan,
            "settings": setting_state,
            "timing_samples_ms": durations,
        }

    terms = _topic_search_terms(query_text)
    identifiers = _query_identifiers(query_text)
    lexical_sql = None
    lexical_params = {}
    if terms or identifiers:
        # All terms and exact identifiers remain bound values.
        tsquery = " | ".join(terms) if terms else "studytomybenchmarknomatch"
        identifier_predicates = []
        lexical_params = {"tsquery": tsquery}
        for index, identifier in enumerate(identifiers[:32]):
            param = f"identifier_{index}"
            identifier_predicates.append(f"chunk_text ~* :{param}")
            lexical_params[param] = r"(^|[^[:alnum:]_.])" + re.escape(identifier) + r"([^[:alnum:]_.]|$)"
        lexical_condition = ("to_tsvector('simple', chunk_text) @@ to_tsquery('simple', :tsquery)"
                             if terms else "false")
        if identifier_predicates:
            lexical_condition += " OR " + " OR ".join(identifier_predicates)
        lexical_sql = (
            f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text, "
            f"ts_rank_cd(to_tsvector('simple', chunk_text), to_tsquery('simple', :tsquery)) AS lexical_score "
            f"FROM st_rag_benchmark_chunks WHERE {base} AND ({lexical_condition}) "
            f"ORDER BY lexical_score DESC, source_version_id, physical_page, chunk_index, chunk_id LIMIT :candidate_limit"
        )
        lexical_params.update(org_scope_sha256=org_scope_sha256, space=embedding_space,
                              source_version_id=source_version_id, candidate_limit=LEXICAL_CANDIDATES)
    lexical_settings = {"enable_seqscan": "on", "enable_indexscan": "on", "enable_bitmapscan": "on"}

    lexical_rows = []
    lexical_durations = []
    lexical_plan = None
    lexical_state = None
    for iteration in range(warmups + repetitions):
        def execute_lexical():
            started = perf_counter()
            rows = [] if lexical_sql is None else _rows(connection, lexical_sql, lexical_params)
            elapsed_ms = (perf_counter() - started) * 1000
            current_plan = (_plan(connection, lexical_sql, lexical_params)
                            if iteration == warmups and lexical_sql is not None else None)
            return rows, elapsed_ms, current_plan

        (lexical_rows, elapsed_ms, current_plan), lexical_state = _run_with_local_settings(
            connection, lexical_settings, "E_postgres_simple_fts ranking and plan", execute_lexical,
        )
        if iteration >= warmups:
            lexical_durations.append(elapsed_ms)
        if current_plan is not None:
            lexical_plan = current_plan
    lexical_ordered = sorted(lexical_durations)
    execution["E_postgres_simple_fts"] = {
        "rows": lexical_rows,
        "plan": lexical_plan,
        "latency_ms": {"p50": median(lexical_durations), "p95": lexical_ordered[4],
                       "p99": lexical_ordered[4]},
        "settings": lexical_state,
        "timing_samples_ms": lexical_durations,
    }

    dense_params = {"org_scope_sha256": org_scope_sha256, "space": embedding_space,
                   "source_version_id": source_version_id, "vector": vector,
                   "candidate_limit": DENSE_CANDIDATES}
    dense_settings = {"enable_seqscan": "on", "enable_indexscan": "off",
                      "enable_bitmapscan": "off", "hnsw.ef_search": ef_search}
    dense_rows = []
    dense_plan = None
    dense_state = None
    rrf_lexical_plan = None
    rrf_lexical_state = None
    rrf_durations = []
    for iteration in range(warmups + repetitions):
        def execute_dense():
            started = perf_counter()
            rows = _rows(connection, dense32_sql, dense_params)
            elapsed_ms = (perf_counter() - started) * 1000
            current_plan = _plan(connection, dense32_sql, dense_params) if iteration == warmups else None
            return rows, elapsed_ms, current_plan

        (dense_rows, dense_elapsed, current_plan), dense_state = _run_with_local_settings(
            connection, dense_settings, "F_rrf exact dense ranking and plan", execute_dense,
        )
        if current_plan is not None:
            dense_plan = current_plan

        def execute_rrf_lexical():
            started = perf_counter()
            rows = [] if lexical_sql is None else _rows(connection, lexical_sql, lexical_params)
            elapsed_ms = (perf_counter() - started) * 1000
            current_plan = (_plan(connection, lexical_sql, lexical_params)
                            if iteration == warmups and lexical_sql is not None else None)
            return rows, elapsed_ms, current_plan

        (lexical_rows, lexical_elapsed, current_plan), rrf_lexical_state = _run_with_local_settings(
            connection, lexical_settings, "F_rrf lexical ranking and plan", execute_rrf_lexical,
        )
        if current_plan is not None:
            rrf_lexical_plan = current_plan
        fusion_started = perf_counter()
        rrf_fuse(dense_rows, lexical_rows, limit=DENSE_CANDIDATES + LEXICAL_CANDIDATES)
        fusion_ms = (perf_counter() - fusion_started) * 1000
        # Keep ranking SQL and fusion, excluding EXPLAIN and model work.
        if iteration >= warmups:
            rrf_durations.append(dense_elapsed + lexical_elapsed + fusion_ms)

    rrf_ordered = sorted(rrf_durations)
    execution["F_rrf"] = {
        "rows": rrf_fuse(dense_rows, lexical_rows, limit=DENSE_CANDIDATES + LEXICAL_CANDIDATES),
        "latency_ms": {"p50": median(rrf_durations), "p95": rrf_ordered[4], "p99": rrf_ordered[4]},
        "plan": {"dense": dense_plan, "lexical": rrf_lexical_plan},
        "settings": {"dense_candidates": DENSE_CANDIDATES, "lexical_candidates": LEXICAL_CANDIDATES,
                     "rrf_k": RRF_K, "dense": dense_state, "lexical": rrf_lexical_state},
        "timing_samples_ms": rrf_durations,
    }

    # A_matched reproduces search_private_packages' exact top-32 dense and
    # simple-FTS lists, lexical relevance filter, RRF ranks, chunk-ID tie break
    # and page deduplication over the frozen temporary relation.
    service_dense_sql = (
        f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text, "
        f"embedding <=> CAST(:vector AS vector) AS distance "
        f"FROM st_rag_benchmark_chunks WHERE {base} "
        f"ORDER BY distance, chunk_id LIMIT :candidate_limit"
    )
    service_terms = _topic_search_terms(query_text)
    query_terms, identifiers = _query_terms(query_text), _query_identifiers(query_text)
    service_lexical_sql = None
    service_lexical_params = {"org_scope_sha256": org_scope_sha256, "space": embedding_space,
                              "source_version_id": source_version_id,
                              "candidate_limit": LEXICAL_CANDIDATES}
    if service_terms:
        service_lexical_sql = (
            f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text, "
            f"ts_rank_cd(to_tsvector('simple', chunk_text), to_tsquery('simple', :tsquery)) AS lexical_score "
            f"FROM st_rag_benchmark_chunks WHERE {base} "
            f"AND to_tsvector('simple', chunk_text) @@ to_tsquery('simple', :tsquery) "
            f"ORDER BY lexical_score DESC, chunk_id LIMIT :candidate_limit"
        )
        service_lexical_params["tsquery"] = " | ".join(service_terms)
    service_dense_settings = {"enable_seqscan": "on", "enable_indexscan": "off",
                             "enable_bitmapscan": "off", "hnsw.ef_search": ef_search}
    service_lexical_settings = {"enable_seqscan": "on", "enable_indexscan": "on",
                                "enable_bitmapscan": "on"}
    service_dense_params = {**dense_params, "candidate_limit": DENSE_CANDIDATES}
    matched_samples = []
    matched_rows = []
    matched_plans = {"dense": None, "lexical": None}
    matched_states = {"dense": None, "lexical": None}
    for iteration in range(warmups + repetitions):
        def execute_matched_dense():
            started = perf_counter()
            rows = _rows(connection, service_dense_sql, service_dense_params)
            elapsed = (perf_counter() - started) * 1000
            plan = _plan(connection, service_dense_sql, service_dense_params) if iteration == warmups else None
            return rows, elapsed, plan

        (service_dense, dense_ms, dense_plan), matched_states["dense"] = _run_with_local_settings(
            connection, service_dense_settings, "A_matched exact dense ranking and plan", execute_matched_dense,
        )
        if dense_plan is not None:
            matched_plans["dense"] = dense_plan

        def execute_matched_lexical():
            started = perf_counter()
            rows = [] if service_lexical_sql is None else _rows(connection, service_lexical_sql, service_lexical_params)
            elapsed = (perf_counter() - started) * 1000
            plan = (_plan(connection, service_lexical_sql, service_lexical_params)
                    if iteration == warmups and service_lexical_sql is not None else None)
            return rows, elapsed, plan

        (service_lexical, lexical_ms, lexical_plan), matched_states["lexical"] = _run_with_local_settings(
            connection, service_lexical_settings, "A_matched simple FTS ranking and plan", execute_matched_lexical,
        )
        if lexical_plan is not None:
            matched_plans["lexical"] = lexical_plan
        scores = {}
        candidates = {}
        for rank, row in enumerate(service_dense, 1):
            candidates[row["chunk_id"]] = row
            scores[row["chunk_id"]] = 1 / (RRF_K + rank)
        for rank, row in enumerate(service_lexical, 1):
            if _lexical_match_score(query_terms, identifiers, row["chunk_text"]) is None:
                continue
            candidates[row["chunk_id"]] = row
            scores[row["chunk_id"]] = scores.get(row["chunk_id"], 0.0) + 1 / (RRF_K + rank)
        fusion_started = perf_counter()
        fused = sorted(candidates.values(), key=lambda row: (-scores[row["chunk_id"]], row["chunk_id"]))
        fused = deduplicate_pages(fused, top_k)
        fusion_ms = (perf_counter() - fusion_started) * 1000
        matched_rows = fused
        if iteration >= warmups:
            matched_samples.append(dense_ms + lexical_ms + fusion_ms)
    matched_ordered = sorted(matched_samples)
    execution["A_matched"] = {
        "rows": matched_rows,
        "latency_ms": {"p50": median(matched_samples), "p95": matched_ordered[4],
                       "p99": matched_ordered[4]},
        "plan": matched_plans, "settings": matched_states,
        "timing_samples_ms": matched_samples,
        "method": "search_private_packages ranking semantics over sampled authorized rows; ranking-only",
    }
    return execution

def _contains_hnsw_index(plan: dict) -> bool:
    node = plan.get("Plan", plan)
    if not isinstance(node, dict):
        return False
    if node.get("Node Type") == "Index Scan" and node.get("Index Name") == "st_rag_benchmark_hnsw":
        return True
    return any(_contains_hnsw_index({"Plan": child}) for child in node.get("Plans", []))


def _gate_receipt_valid(receipt: Any) -> bool:
    if not isinstance(receipt, dict):
        return False
    digest = receipt.get("evidence_sha256")
    denominator = receipt.get("denominator")
    return (
        receipt.get("status") == "passed"
        and receipt.get("synthetic") is False
        and _sha256_digest(digest)
        and type(denominator) is int and denominator > 0
    )


def apply_gates(metrics: dict | None, *, evidence: dict | None,
                baseline_metrics: dict | None = None) -> dict:
    """Evaluate measured evidence; missing values never become zero or a pass."""
    blockers = []
    failed = []
    required_receipts = (
        "target_environment", "heldout_labels", "rights", "ranker_isolation",
        "output_validation", "critical_strata", "learner_scope", "answer_grounding",
    )
    evidence = evidence if isinstance(evidence, dict) else {}
    for name in required_receipts:
        receipt = evidence.get(name)
        if not _gate_receipt_valid(receipt):
            status = receipt.get("status") if isinstance(receipt, dict) else "not_run"
            if status == "failed":
                failed.append(f"{name}_gate_failed")
            else:
                blockers.append(f"{name}_evidence_unavailable")
        elif name == "target_environment" and (receipt.get("vcpus") != 8
                                                 or receipt.get("memory_gib") != 32
                                                 or receipt.get("verified") is not True):
            blockers.append("target_hardware_not_verified")
        elif name == "heldout_labels" and (receipt.get("split") != "heldout"
                                            or receipt.get("independent_educator_review") is not True):
            blockers.append("heldout_label_provenance_unverified")
        elif name == "rights":
            permitted_uses = receipt.get("permitted_uses")
            if (not isinstance(permitted_uses, list)
                    or any(not isinstance(item, str) for item in permitted_uses)
                    or not {"local_processing", "retrieval"} <= set(permitted_uses)):
                blockers.append("retrieval_rights_scope_unverified")
        elif name == "ranker_isolation" and (
                type(receipt.get("ranker_executed_cases")) is not int or receipt["ranker_executed_cases"] <= 0
                or type(receipt.get("negative_controls_executed")) is not int or receipt["negative_controls_executed"] <= 0
                or type(receipt.get("ineligible_rows_injected")) is not int or receipt["ineligible_rows_injected"] <= 0
                or type(receipt.get("unauthorized_ranked_rows")) is not int
                or receipt.get("unauthorized_ranked_rows") != 0
                or not isinstance(receipt.get("boundary_leakage_counts"), dict)
                or set(receipt["boundary_leakage_counts"]) != {"candidate", "reranker", "context", "output"}
                or any(type(value) is not int or value != 0
                       for value in receipt["boundary_leakage_counts"].values())
                or type(receipt.get("unverified_ranked_rows")) is not int
                or receipt.get("unverified_ranked_rows") != 0
                or not isinstance(receipt.get("boundary_unverified_counts"), dict)
                or set(receipt["boundary_unverified_counts"]) != {"candidate", "reranker", "context", "output"}
                or any(type(value) is not int or value != 0
                       for value in receipt["boundary_unverified_counts"].values())):
            blockers.append("ranker_isolation_negative_control_unverified")
        elif name == "output_validation" and (receipt.get("boundary") != "prepublication"
                                               or type(receipt.get("validated_rows")) is not int
                                               or receipt["validated_rows"] <= 0
                                               or receipt.get("unauthorized_rows") != 0
                                               or receipt.get("unverified_rows") != 0):
            blockers.append("prepublication_output_validation_unverified")
        elif name == "critical_strata" and (receipt.get("selection_recorded_before_unblinding") is not True
                                             or not isinstance(receipt.get("strata"), list)
                                             or not receipt.get("strata")
                                             or any(not isinstance(item, str) for item in receipt["strata"])):
            blockers.append("critical_strata_predeclaration_unverified")
        elif name == "learner_scope" and (receipt.get("route") != "POST /api/v1/studytomy/orgs/{org_uuid}/explore/topics"
                                           or receipt.get("sources_only") is not True
                                           or receipt.get("authenticated_multi_role") is not True):
            blockers.append("learner_scope_acceptance_unverified")
        elif name == "answer_grounding" and (receipt.get("human_reviewed") is not True
                                              or not _sha256_digest(receipt.get("answer_keys_sha256"))):
            blockers.append("answer_grounding_human_review_unverified")

    def numeric(name: str):
        value = metrics.get(name) if isinstance(metrics, dict) else None
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not isfinite(value):
            blockers.append(f"{name}_unmeasured")
            return None
        return float(value)

    def count(name: str):
        value = metrics.get(name) if isinstance(metrics, dict) else None
        if type(value) is not int or value < 0:
            blockers.append(f"{name}_unmeasured")
            return None
        return value

    def unit_interval(name: str):
        value = numeric(name)
        if value is not None and not 0.0 <= value <= 1.0:
            blockers.append(f"{name}_outside_unit_interval")
            return None
        return value

    measured_cases = metrics.get("measured_cases") if isinstance(metrics, dict) else None
    unmeasured_cases = metrics.get("unmeasured_cases") if isinstance(metrics, dict) else None
    if type(measured_cases) is not int or measured_cases <= 0:
        blockers.append("retrieval_case_denominator_unavailable")
    if type(unmeasured_cases) is not int or unmeasured_cases != 0:
        blockers.append("retrieval_cases_unmeasured")

    leakage = count("leakage_count")
    unverified = count("unverified_result_count")
    identity = unit_interval("source_version_identity_accuracy")
    citation = unit_interval("physical_page_citation_accuracy")
    recall = unit_interval("recall_at_5")
    p95 = numeric("ranking_p95_ms")
    if p95 is not None and p95 < 0:
        blockers.append("ranking_p95_ms_negative")
        p95 = None
    if leakage is not None and leakage != 0:
        failed.append("unauthorized_result_observed")
    if unverified is not None and unverified != 0:
        failed.append("unverified_result_observed")
    if identity is not None and identity != 1.0:
        failed.append("source_version_identity_gate_failed")
    if citation is not None and citation < 0.98:
        failed.append("physical_page_citation_gate_failed")
    if p95 is not None and p95 >= 250:
        failed.append("retrieval_p95_limit_failed")

    unsupported = unit_interval("unsupported_answer_rate")
    fabricated = count("fabricated_citation_count")
    empty_recall = unit_interval("expected_empty_recall")
    no_answer_precision = unit_interval("no_answer_precision")
    answerable = metrics.get("answer_reviewed_cases") if isinstance(metrics, dict) else None
    if type(answerable) is not int or answerable <= 0:
        blockers.append("answer_grounding_denominator_unavailable")
    if unsupported is not None and unsupported > 0.01:
        failed.append("unsupported_answer_rate_gate_failed")
    if fabricated is not None and fabricated != 0:
        failed.append("fabricated_citation_gate_failed")
    if empty_recall is not None and empty_recall != 1.0:
        failed.append("insufficient_evidence_abstention_gate_failed")
    if no_answer_precision is not None and no_answer_precision != 1.0:
        failed.append("no_answer_precision_gate_failed")

    critical_receipt = evidence.get("critical_strata")
    critical_names = critical_receipt.get("strata") if isinstance(critical_receipt, dict) else None
    if (not isinstance(critical_names, list) or not critical_names
            or any(not isinstance(item, str) for item in critical_names)):
        blockers.append("critical_strata_predeclaration_unavailable")
    elif critical_receipt.get("selection_recorded_before_unblinding") is not True:
        blockers.append("critical_strata_selection_timing_unverified")
    else:
        candidate_strata = metrics.get("recall_at_5_by_stratum", {}) if isinstance(metrics, dict) else {}
        baseline_strata = baseline_metrics.get("recall_at_5_by_stratum", {}) if isinstance(baseline_metrics, dict) else {}
        for stratum in critical_names:
            candidate_row = candidate_strata.get(stratum, {})
            baseline_row = baseline_strata.get(stratum, {})
            candidate_count, baseline_count = candidate_row.get("denominator"), baseline_row.get("denominator")
            candidate_value, baseline_value = candidate_row.get("mean"), baseline_row.get("mean")
            if (type(candidate_count) is not int or candidate_count < 10
                    or type(baseline_count) is not int or baseline_count < 10
                    or isinstance(candidate_value, bool) or not isinstance(candidate_value, (int, float))
                    or isinstance(baseline_value, bool) or not isinstance(baseline_value, (int, float))
                    or not isfinite(candidate_value) or not isfinite(baseline_value)):
                blockers.append(f"critical_stratum_{stratum}_undermeasured")
            elif candidate_value - baseline_value < -0.02:
                failed.append(f"critical_stratum_{stratum}_regression_gate_failed")

    baseline_recall = None
    baseline_p95 = None
    if not isinstance(baseline_metrics, dict):
        blockers.append("matched_baseline_measurements_missing")
    else:
        baseline_recall = baseline_metrics.get("recall_at_5")
        baseline_p95 = baseline_metrics.get("ranking_p95_ms")
        for key, value in (("baseline_recall_at_5", baseline_recall),
                           ("baseline_ranking_p95_ms", baseline_p95)):
            if isinstance(value, bool) or not isinstance(value, (int, float)) or not isfinite(value):
                blockers.append(f"{key}_unmeasured")
        if isinstance(baseline_recall, (int, float)) and not isinstance(baseline_recall, bool) \
                and not 0 <= baseline_recall <= 1:
            blockers.append("baseline_recall_at_5_outside_unit_interval")
        if isinstance(baseline_p95, (int, float)) and not isinstance(baseline_p95, bool) \
                and baseline_p95 < 0:
            blockers.append("baseline_ranking_p95_ms_negative")
        if (recall is not None and isinstance(baseline_recall, (int, float))
                and p95 is not None and isinstance(baseline_p95, (int, float))):
            gain = recall - float(baseline_recall)
            noninferior_and_faster = gain >= -0.01 and p95 <= float(baseline_p95) * 0.8
            if gain < 0.05 and not noninferior_and_faster:
                failed.append("heldout_retrieval_benefit_gate_failed")

    if failed:
        return {"decision": "REJECT", "activation": "disabled",
                "blockers": sorted(set(blockers + failed)), "failed_gates": sorted(set(failed))}
    if blockers:
        return {"decision": "BLOCKED", "activation": "disabled",
                "blockers": sorted(set(blockers))}
    return {"decision": "ADAPT FOR FUTURE GATED RUNTIME", "activation": "disabled",
            "blockers": ["separate activation authorization is required"]}
