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
    """Score identity-first page retrieval and expected-empty behavior."""
    if not cases:
        raise ValueError("BENCHMARK_INPUT_MISSING: no independently labeled cases were supplied.")
    result: dict[str, Any] = {"schema_version": 1, "cases": len(cases), "arms": {}}
    for arm, by_case in sorted(rankings.items()):
        rows = []
        for case in cases:
            labels = case.get("relevant", [])
            relevant = [_relevant_id(item) for item in labels]
            grades = {_relevant_id(item)[:2]: int(item.get("relevance_grade", 1)) for item in labels}
            retrieved = by_case.get(case["id"], [])
            retrieved_ids = []
            uses_version_labels = any(item.get("version_uuid") for item in labels)
            for row in retrieved:
                source = ((row.get("version_uuid") or row.get("source_version_id") or row.get("source_version_uuid"))
                          if uses_version_labels else None)
                source = source or row.get("fingerprint") or row.get("source_id") or row.get("version_uuid")
                retrieved_ids.append((str(source), int(row["physical_page"]), set(row.get("figure_ids", []))))
            if not relevant:
                unauthorized = sum(
                    int(row.get("authorized") is False or bool(case.get("authorization_adversary")))
                    for row in retrieved
                )
                rows.append({"id": case["id"], "expected_empty": True,
                             "returned_pages": len(retrieved_ids), "correct_abstention": not retrieved_ids,
                             "unauthorized_results": unauthorized,
                             "citation_accuracy": 1.0 if not retrieved_ids else 0.0,
                             "recall": None, "precision": None, "mrr": None, "ndcg": None, "average_precision": None})
                continue
            hits: list[float] = []
            graded_hits: list[int] = []
            exact_source_page = 0
            figure_matches = 0
            citation_matches = 0
            allowed_identities = set(case.get("allowed_source_version_uuids", []))
            allowed_identities.update(case.get("allowed_fingerprints", []))
            allowed_identities.update(identity for identity in (
                case.get("source_version_uuid"), case.get("fingerprint")) if identity)
            allowed_identities.update(item[0] for item in relevant)
            source_identity_matches = 0
            unauthorized_results = 0
            for row, (source, page, figures) in zip(retrieved, retrieved_ids, strict=True):
                matches = [item for item in relevant if item[0] == source and item[1] == page]
                hit = 1.0 if matches else 0.0
                graded_hits.append(grades.get((source, page), 0))
                actual_version = (row.get("version_uuid") or row.get("source_version_id")
                                  or row.get("source_version_uuid"))
                actual_fingerprint = row.get("fingerprint")
                expected_version = case.get("source_version_uuid")
                if expected_version:
                    identity_matches = actual_version == expected_version
                elif actual_version and case.get("allowed_source_version_uuids"):
                    identity_matches = actual_version in case["allowed_source_version_uuids"]
                else:
                    identity_matches = (actual_fingerprint or source) in allowed_identities
                source_identity_matches += identity_matches
                unauthorized_results += int(row.get("authorized") is False or not identity_matches
                                            or bool(case.get("authorization_adversary")))
                if matches:
                    exact_source_page += 1
                    figure_ok = [wanted for wanted in matches if wanted[2] is None or wanted[2] in figures]
                    figure_matches += bool(figure_ok)
                    citation_matches += bool(figure_ok)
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
                "id": case["id"], "expected_empty": False, "returned_pages": len(retrieved_ids),
                "exact_source_page_matches": exact_source_page, "figure_matches": figure_matches,
                "source_version_identity_matches": source_identity_matches,
                "unauthorized_results": unauthorized_results,
                "citation_accuracy": citation_matches / max(len(retrieved_ids), 1),
                "recall": total_hits / len(relevant), "precision": total_hits / max(len(retrieved_ids), 1),
                "mrr": reciprocal_rank, "ndcg": dcg / idcg if idcg else 0.0,
                "average_precision": precision_sum / len(relevant), **case_scores,
            })
        answerable = [row for row in rows if not row["expected_empty"]]
        negatives = [row for row in rows if row["expected_empty"]]
        metrics = {}
        for key in ("recall_at_1", "recall_at_5", "recall_at_10", "precision_at_1", "precision_at_5",
                    "precision_at_10", "hit_at_5", "mrr", "ndcg", "average_precision", "citation_accuracy"):
            metrics[key] = sum(row[key] for row in answerable) / len(answerable) if answerable else None
        total_returned = sum(row["returned_pages"] for row in answerable)
        metrics.update(
            expected_empty_cases=len(negatives),
            correct_expected_empty=sum(row["correct_abstention"] for row in negatives),
            no_answer_precision=(sum(row["correct_abstention"] for row in negatives) / len(negatives)
                                 if negatives else None),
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
            leakage_count=sum(int(row.get("unauthorized_results", 0)) for row in rows),
        )
        result["arms"][arm] = {"metrics": metrics, "case_metrics": rows}
    return result


def _vector_literal(vector: list[float]) -> str:
    if len(vector) != 768 or any(not isfinite(value) for value in vector) or not any(vector):
        raise ValueError("BENCHMARK_PARSER_FAILED: expected a finite, nonzero 768-dimensional vector.")
    return "[" + ",".join(format(value, ".9g") for value in vector) + "]"


def validate_benchmark_database(connection) -> dict:
    """Fail closed unless the operator supplied the pinned disposable target."""
    server = connection.exec_driver_sql("SHOW server_version_num").scalar_one()
    extension = connection.exec_driver_sql(
        "SELECT extversion FROM pg_extension WHERE extname = 'vector'"
    ).scalar_one_or_none()
    if int(server) // 10000 != 19 or extension != "0.8.7":
        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: benchmark requires PostgreSQL 19 and pgvector 0.8.7.")
    try:
        with connection.begin_nested():
            connection.execute(__import__("sqlalchemy").text(
                "SELECT set_config(:name, :value, true)"),
                {"name": "hnsw.iterative_scan", "value": "strict_order"},
            )
            connection.execute(__import__("sqlalchemy").text(
                "SELECT set_config(:name, :value, true)"),
                {"name": "hnsw.max_scan_tuples", "value": "20000"},
            )
            ef_search = connection.exec_driver_sql("SELECT current_setting('hnsw.ef_search')").scalar_one()
    except Exception:
        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: required transaction-local pgvector scan settings are unsupported.") from None
    return {"postgresql_server_version_num": int(server), "pgvector": extension,
            "hnsw_ef_search": str(ef_search), "iterative_scan_supported": True,
            "max_scan_tuples_supported": True}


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
        f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text "
        f"FROM st_rag_benchmark_chunks WHERE {base} "
        f"ORDER BY embedding <=> CAST(:vector AS vector), source_version_id, physical_page, chunk_index, chunk_id "
        f"LIMIT :candidate_limit"
    )
    execution = {}
    for arm, mode, settings in (
        ("B_exact_cosine", "exact", {"enable_seqscan": "on", "enable_indexscan": "off",
                                       "enable_bitmapscan": "off"}),
        ("C_filtered_hnsw_off", "hnsw", {"hnsw.iterative_scan": "off",
                                           "enable_seqscan": "off", "enable_indexscan": "on",
                                           "enable_bitmapscan": "on"}),
        ("D_filtered_hnsw_strict", "hnsw", {"hnsw.iterative_scan": "strict_order",
                                             "hnsw.max_scan_tuples": "20000",
                                             "enable_seqscan": "off", "enable_indexscan": "on",
                                             "enable_bitmapscan": "on"}),
    ):
        durations = []
        final_rows = []
        plan = None
        ef_search = connection.exec_driver_sql("SELECT current_setting('hnsw.ef_search')").scalar_one()
        for iteration in range(warmups + repetitions):
            with connection.begin_nested():
                for key, setting in settings.items():
                    connection.execute(
                        __import__("sqlalchemy").text("SELECT set_config(:name, :value, true)"),
                        {"name": key, "value": setting},
                    )
                params = {"org_scope_sha256": org_scope_sha256, "space": embedding_space,
                          "source_version_id": source_version_id, "vector": vector}
                sql = exact_vector_sql if mode == "exact" else approximate_vector_sql
                params["top_k" if mode == "exact" else "candidate_limit"] = top_k if mode == "exact" else 32
                started = perf_counter()
                final_rows = _rows(connection, sql, params)
                elapsed_ms = (perf_counter() - started) * 1000
                if iteration >= warmups:
                    durations.append(elapsed_ms)
                if iteration == warmups:
                    plan = _plan(connection, sql, params)
                    if mode == "hnsw" and not _contains_hnsw_index(plan):
                        raise ValueError("BENCHMARK_ENV_UNAVAILABLE: PostgreSQL did not use the temporary HNSW index.")
        execution[arm] = {
            "rows": final_rows, "latency_ms": {"p50": median(durations),
                                                 "p95": sorted(durations)[4], "p99": sorted(durations)[4]},
            "plan": plan, "settings": {"hnsw.ef_search": str(ef_search), **settings},
        }

    from src.services.studytomy.syllabus_library import _query_identifiers, _topic_search_terms

    terms = _topic_search_terms(query_text)
    identifiers = _query_identifiers(query_text)
    if terms or identifiers:
        # Terms are generated by the application's safe topic-token helper;
        # they are still passed as a bound value, never SQL source text.
        # A non-empty, harmless token keeps to_tsquery valid for identifier-only
        # queries; exact identifiers remain separately parameterized below.
        tsquery = " | ".join(terms) if terms else "studytomybenchmarknomatch"
        identifier_predicates = []
        params = {"tsquery": tsquery}
        for index, identifier in enumerate(identifiers[:32]):
            param = f"identifier_{index}"
            identifier_predicates.append(
                f"chunk_text ~* :{param}"
            )
            params[param] = r"(^|[^[:alnum:]_.])" + re.escape(identifier) + r"([^[:alnum:]_.]|$)"
        lexical_condition = ("to_tsvector('simple', chunk_text) @@ to_tsquery('simple', :tsquery)"
                             if terms else "false")
        if identifier_predicates:
            lexical_condition += " OR " + " OR ".join(identifier_predicates)
        lexical_sql = f"SELECT chunk_id, source_version_id, physical_page, chunk_index, chunk_text, ts_rank_cd(to_tsvector('simple', chunk_text), to_tsquery('simple', :tsquery)) AS lexical_score FROM st_rag_benchmark_chunks WHERE {base} AND ({lexical_condition}) ORDER BY lexical_score DESC, source_version_id, physical_page, chunk_index, chunk_id LIMIT 32"
        params.update(org_scope_sha256=org_scope_sha256, space=embedding_space,
                      source_version_id=source_version_id)
        lexical_rows = []
    else:
        lexical_sql = None
        params = {}
        lexical_rows = []
    lexical_durations = []
    lexical_plan = None
    lexical_settings = {"enable_seqscan": "on", "enable_indexscan": "on", "enable_bitmapscan": "on"}
    for iteration in range(warmups + repetitions):
        with connection.begin_nested():
            for key, setting in lexical_settings.items():
                connection.execute(
                    __import__("sqlalchemy").text("SELECT set_config(:name, :value, true)"),
                    {"name": key, "value": setting},
                )
            started = perf_counter()
            if lexical_sql is None:
                current_lexical = []
            else:
                current_lexical = _rows(connection, lexical_sql, params)
            elapsed = (perf_counter() - started) * 1000
            if iteration >= warmups:
                lexical_durations.append(elapsed)
            if iteration == warmups and lexical_sql is not None:
                lexical_plan = _plan(connection, lexical_sql, params)
        lexical_rows = current_lexical
    execution["E_postgres_simple_fts"] = {
        "rows": lexical_rows, "plan": lexical_plan,
        "latency_ms": {"p50": median(lexical_durations), "p95": sorted(lexical_durations)[4],
                       "p99": sorted(lexical_durations)[4]},
    }
    dense32_sql = approximate_vector_sql
    dense32_params = {"org_scope_sha256": org_scope_sha256, "space": embedding_space,
                      "source_version_id": source_version_id, "vector": vector}
    dense32_rows = []
    rrf_durations = []
    dense_plan = None
    rrf_lexical_plan = None
    for iteration in range(warmups + repetitions):
        with connection.begin_nested():
            started = perf_counter()
            with connection.begin_nested():
                for key, setting in {"enable_seqscan": "on", "enable_indexscan": "off",
                                     "enable_bitmapscan": "off"}.items():
                    connection.execute(
                        __import__("sqlalchemy").text("SELECT set_config(:name, :value, true)"),
                        {"name": key, "value": setting},
                    )
                current_dense = _rows(connection, dense32_sql, dense32_params)
                if iteration == warmups:
                    dense_plan = _plan(connection, dense32_sql, dense32_params)
            with connection.begin_nested():
                for key, setting in lexical_settings.items():
                    connection.execute(
                        __import__("sqlalchemy").text("SELECT set_config(:name, :value, true)"),
                        {"name": key, "value": setting},
                    )
                if lexical_sql is None:
                    current_lexical = []
                else:
                    current_lexical = _rows(connection, lexical_sql, params)
                    if iteration == warmups:
                        rrf_lexical_plan = _plan(connection, lexical_sql, params)
            rrf_fuse(current_dense, current_lexical, limit=64)
            elapsed = (perf_counter() - started) * 1000
            if iteration >= warmups:
                rrf_durations.append(elapsed)
        dense32_rows = current_dense
        lexical_rows = current_lexical
    execution["F_rrf"] = {
        "rows": rrf_fuse(dense32_rows, lexical_rows, limit=64),
        "latency_ms": {"p50": median(rrf_durations), "p95": sorted(rrf_durations)[4],
                       "p99": sorted(rrf_durations)[4]},
        "plan": {"dense": dense_plan, "lexical": rrf_lexical_plan},
        "settings": {"dense_candidates": 32, "lexical_candidates": 32,
                                          "rrf_k": RRF_K},
    }
    return execution


def _contains_hnsw_index(plan: dict) -> bool:
    node = plan.get("Plan", plan)
    if not isinstance(node, dict):
        return False
    if node.get("Node Type") == "Index Scan" and node.get("Index Name") == "st_rag_benchmark_hnsw":
        return True
    return any(_contains_hnsw_index({"Plan": child}) for child in node.get("Plans", []))


def apply_gates(metrics: dict, *, target_environment: bool, real_labels: bool, rights_verified: bool) -> dict:
    """Return a recommendation only; this function has no activation side effect."""
    blockers = []
    if not target_environment:
        blockers.append("performance_environment_not_target")
    if not real_labels:
        blockers.append("independent_held_out_labels_unavailable")
    if not rights_verified:
        blockers.append("source_rights_or_release_scope_unverified")
    if metrics.get("unauthorized_results", 0) != 0:
        blockers.append("unauthorized_result_observed")
    if metrics.get("source_version_identity_accuracy") != 1.0:
        blockers.append("source_version_identity_gate_unmet")
    if metrics.get("physical_page_citation_accuracy", 0) < 0.98:
        blockers.append("physical_page_citation_gate_unmet")
    if blockers:
        return {"decision": "BLOCKED", "activation": "disabled", "blockers": blockers}
    return {"decision": "ADAPT FOR FUTURE GATED RUNTIME", "activation": "disabled",
            "blockers": ["separate activation authorization is required"]}
