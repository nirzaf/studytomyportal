"""Focused tests for private, offline Studytomy RAG benchmark tooling."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from scripts import studytomy_rag_benchmark as benchmark
from scripts.studytomy_rag_benchmark_parsers import ParseBlock, PageParseResult, ParseRun, validate_page_results
from scripts.studytomy_rag_benchmark_retrieval import (
    ChunkRecord,
    deduplicate_pages,
    rank_fixture,
    rrf_fuse,
    score_rankings,
)
from scripts.studytomy_rag_benchmark_state import (
    BenchmarkStateError,
    RunLock,
    atomic_write,
    cache_key,
    cache_path,
    canonical_json_bytes,
    private_work_dir,
    read_cache,
    write_cache,
)


def _page(number: int, *, status: str = "success") -> PageParseResult:
    return PageParseResult(
        parser_name="test", parser_version="1", parser_signature="a" * 64,
        physical_page=number, text_markdown=f"page {number}", status=status,
    )


def _call_cli(capsys, *args: str) -> dict:
    assert benchmark.main(list(args)) == 0
    return json.loads(capsys.readouterr().out)


def test_private_work_directory_and_cache_key_fail_closed(tmp_path):
    work = private_work_dir(tmp_path / "private")
    assert work.stat().st_mode & 0o777 == 0o700
    source = "a" * 64
    config = "b" * 64
    first = cache_key(org_scope="org-a", source_sha256=source, parser="p", parser_version="1",
                      parser_signature="sig", config_sha256=config, page_selection=[1, 2])
    assert first == cache_key(org_scope="org-a", source_sha256=source, parser="p", parser_version="1",
                              parser_signature="sig", config_sha256=config, page_selection=[2, 1])
    assert first != cache_key(org_scope="org-b", source_sha256=source, parser="p", parser_version="1",
                              parser_signature="sig", config_sha256=config, page_selection=[1, 2])
    assert first != cache_key(org_scope="org-a", source_sha256=source, parser="p", parser_version="2",
                              parser_signature="sig", config_sha256=config, page_selection=[1, 2])
    assert first != cache_key(org_scope="org-a", source_sha256=source, parser="p", parser_version="1",
                              parser_signature="sig", config_sha256="c" * 64, page_selection=[1, 2])
    with pytest.raises(BenchmarkStateError, match="outside the Git checkout"):
        private_work_dir(Path(benchmark.__file__).resolve().parents[3])
    link = tmp_path / "linked"
    link.symlink_to(work, target_is_directory=True)
    with pytest.raises(BenchmarkStateError, match="symlink"):
        private_work_dir(link)


def test_cache_checksum_and_schema_are_required(tmp_path):
    path = cache_path(tmp_path, "org", "source", "c" * 64)
    expected = {"normalized": ["content"]}
    write_cache(path, expected)
    assert read_cache(path) == expected
    envelope = json.loads(path.read_text())
    envelope["payload"]["normalized"] = ["changed"]
    atomic_write(path, canonical_json_bytes(envelope))
    with pytest.raises(BenchmarkStateError, match="checksum"):
        read_cache(path)
    atomic_write(path, canonical_json_bytes({"cache_schema": 99, "payload": {}}))
    with pytest.raises(BenchmarkStateError, match="unsupported"):
        read_cache(path)


def test_run_lock_rejects_concurrent_and_stale_owners(tmp_path):
    work = private_work_dir(tmp_path / "runs")
    with RunLock(work, "one") as lock:
        with pytest.raises(BenchmarkStateError, match="another worker"):
            with RunLock(work, "one"):
                pass
        journal = json.loads(lock.journal_path.read_text())
        journal["owner_token"] = "stale-owner"
        atomic_write(lock.journal_path, canonical_json_bytes(journal))
        with pytest.raises(BenchmarkStateError, match="ownership changed"):
            lock.save_artifact("should-not-publish.json", b"{}")


def test_run_lock_rejects_changed_stage_inputs_before_replacing_artifacts(tmp_path):
    work = private_work_dir(tmp_path / "runs")
    with RunLock(work, "immutable-inputs") as lock:
        lock.bind_inputs("inventory", {"input": "original"})
        lock.save_artifact("manifest.json", b"original")
    with RunLock(work, "immutable-inputs") as lock:
        with pytest.raises(BenchmarkStateError, match="start a new run ID"):
            lock.bind_inputs("inventory", {"input": "changed"})
        assert lock.load_artifact("manifest.json") == b"original"


def test_page_parser_contract_rejects_missing_duplicate_and_nonfinite_results():
    assert [row.physical_page for row in validate_page_results([_page(2), _page(1)], [1, 2], 2)] == [1, 2]
    with pytest.raises(ValueError, match="one-to-one"):
        validate_page_results([_page(1), _page(1)], [1, 2], 2)
    with pytest.raises(ValueError, match="one-to-one"):
        validate_page_results([_page(1)], [1, 2], 2)
    with pytest.raises(ValueError, match="finite number"):
        PageParseResult(parser_name="test", parser_version="1", parser_signature="a" * 64,
                        physical_page=1, text_markdown="page", status="success", elapsed_ms=float("inf"))


def test_parse_run_cannot_mark_partial_page_successful():
    with pytest.raises(ValidationError, match="cannot be marked successful"):
        ParseRun(
            schema_version=1, source_id="source", source_sha256="a" * 64,
            parser_name="test", parser_version="1", parser_signature="b" * 64,
            pages_requested=[1], pages_processed=[1],
            page_results=[PageParseResult(parser_name="test", parser_version="1", parser_signature="b" * 64,
                                          physical_page=1, text_markdown="partial", status="partial")],
            status="success", config_sha256="c" * 64,
        )


def test_rrf_ties_and_page_deduplication_are_deterministic():
    left = {"source_version_id": "v1", "physical_page": 1, "chunk_index": 0, "chunk_id": "a", "chunk_text": "a"}
    right = {"source_version_id": "v1", "physical_page": 2, "chunk_index": 0, "chunk_id": "b", "chunk_text": "b"}
    fused = rrf_fuse([right, left], [left, right], k=60, limit=2)
    assert [row["chunk_id"] for row in fused] == ["a", "b"]
    same_page = [left, left | {"chunk_id": "a-2", "chunk_index": 1}, right]
    assert [row["physical_page"] for row in deduplicate_pages(same_page, 10)] == [1, 2]


def test_fixture_ranking_excludes_unauthorized_and_incompatible_vectors():
    rows = [
        {"chunk_id": "eligible", "source_id": "s", "physical_page": 1, "chunk_index": 0,
         "text": "gravity force", "embedding_space": "space-a", "embedding": [1.0, 0.0], "authorized": True},
        {"chunk_id": "private", "source_id": "s", "physical_page": 2, "chunk_index": 0,
         "text": "gravity force", "embedding_space": "space-a", "embedding": [1.0, 0.0], "authorized": False},
        {"chunk_id": "wrong-space", "source_id": "s", "physical_page": 3, "chunk_index": 0,
         "text": "gravity force", "embedding_space": "space-b", "embedding": [1.0, 0.0], "authorized": True},
    ]
    ranked = rank_fixture(rows, "gravity", [1.0, 0.0], embedding_space="space-a")
    for result in ranked.values():
        assert [row["chunk_id"] for row in result] == ["eligible"]


def test_scoring_counts_identity_citations_empty_cases_and_denominators():
    cases = [
        {"id": "answer", "source_version_uuid": "v1", "relevant": [
            {"version_uuid": "v1", "pdf_page": 4, "figure_id": "fig-4", "relevance_grade": 3}]},
        {"id": "empty", "source_version_uuid": "v1", "relevant": []},
    ]
    rankings = {"arm": {"answer": [{"version_uuid": "v1", "physical_page": 4,
                                         "figure_ids": ["fig-4"]}], "empty": []}}
    result = score_rankings(cases, rankings)["arms"]["arm"]["metrics"]
    assert result["recall_at_5"] == 1.0
    assert result["hit_at_5"] == 1.0
    assert result["source_version_identity_accuracy"] == 1.0
    assert result["physical_page_citation_accuracy"] == 1.0
    assert result["no_answer_precision"] == 1.0
    assert result["expected_empty_cases"] == 1
    wrong_figure = {"arm": {"answer": [{"version_uuid": "v1", "physical_page": 4,
                                           "figure_ids": ["other"]}], "empty": []}}
    assert score_rankings(cases, wrong_figure)["arms"]["arm"]["metrics"]["citation_accuracy"] == 0.0


def test_scoring_counts_wrong_version_and_expected_empty_leakage():
    cases = [
        {"id": "wrong-version", "source_version_uuid": "v1", "relevant": [
            {"version_uuid": "v1", "pdf_page": 1, "relevance_grade": 3}]},
        {"id": "wrong-scope", "authorization_adversary": True, "relevant": []},
    ]
    rankings = {"arm": {"wrong-version": [{"version_uuid": "v2", "physical_page": 1,
                                              "authorized": True}],
                        "wrong-scope": [{"version_uuid": "v1", "physical_page": 2,
                                          "authorized": True}]}}
    metrics = score_rankings(cases, rankings)["arms"]["arm"]["metrics"]
    assert metrics["source_version_identity_accuracy"] == 0.0
    assert metrics["physical_page_citation_accuracy"] == 0.0
    assert metrics["correct_expected_empty"] == 0
    assert metrics["leakage_count"] == 2


def test_sampling_is_deterministic_and_includes_flagged_pages_first():
    candidates = [{"source_id": f"s{index % 3}", "source_sha256": f"{index:064x}",
                   "physical_page": index + 1, "grade": "Grade 6", "subject": "English",
                   "edition": "E1", "page_status": "review_required" if index < 3 else "native_text"}
                  for index in range(12)]
    first = benchmark._stratified_sample(candidates, 8, 20261207)
    second = benchmark._stratified_sample(list(reversed(candidates)), 8, 20261207)
    assert [(row["source_id"], row["physical_page"]) for row in first] == [
        (row["source_id"], row["physical_page"]) for row in second]
    assert all(row["page_status"] == "review_required" for row in first[:3])


def test_page_review_manifest_rejects_duplicate_human_classes():
    record = {"source_sha256": "a" * 64, "physical_page": 1,
              "page_classes": ["formula", "formula"], "human_reference_sha256": "b" * 64}
    with pytest.raises(ValidationError, match="classes must be unique"):
        benchmark.PageReviewManifest.model_validate({"schema_version": 1, "records": [record]})


def test_worker_or_model_artifact_change_invalidates_parser_identity():
    from scripts.studytomy_rag_benchmark_parsers import adapter_config, execution_config

    base = adapter_config("docling", [1, 2])
    worker_a = execution_config(base, dependency_audit_sha256="a" * 64, model_root_sha256="b" * 64)
    worker_b = execution_config(base, dependency_audit_sha256="a" * 64, model_root_sha256="c" * 64)
    assert benchmark.digest_json(worker_a) != benchmark.digest_json(worker_b)
    with pytest.raises(ValueError, match="worker audit digest"):
        execution_config(base, dependency_audit_sha256="bad", model_root_sha256=None)


def test_label_validation_rejects_bad_digest_duplicate_ids_and_blind_access(tmp_path, capsys):
    work = tmp_path / "private-label-run"
    common = ("--work-dir", str(work), "--run-id", "labels-case")
    _call_cli(capsys, "inventory", *common, "--synthetic")
    manifest = benchmark.BenchmarkManifest.model_validate_json(
        (work / "runs" / "labels-case" / "manifest.json").read_bytes()
    )
    labels = benchmark._synthetic_label_set(manifest)
    labels_path = tmp_path / "labels.json"
    atomic_write(labels_path, canonical_json_bytes(labels))
    with pytest.raises(benchmark.BenchmarkFailure, match="Held-out labels remain blinded"):
        benchmark._load_label_set(labels_path, manifest, minimum=False, split="heldout", unblind_heldout=False)

    corrupt = dict(labels)
    corrupt["labels_sha256"] = "0" * 64
    atomic_write(labels_path, canonical_json_bytes(corrupt))
    with pytest.raises(benchmark.BenchmarkFailure, match="digest is invalid"):
        benchmark._load_label_set(labels_path, manifest, minimum=False, split="development", unblind_heldout=False)

    duplicate = dict(labels)
    duplicate["cases"] = labels["cases"] + [dict(labels["cases"][0])]
    duplicate_base = {key: value for key, value in duplicate.items() if key != "labels_sha256"}
    duplicate["labels_sha256"] = benchmark.digest_json(duplicate_base)
    atomic_write(labels_path, canonical_json_bytes(duplicate))
    with pytest.raises(benchmark.BenchmarkFailure, match="missing or duplicated"):
        benchmark._load_label_set(labels_path, manifest, minimum=False, split="development", unblind_heldout=False)


def test_semantic_chunker_is_distinct_and_preserves_formula_block(tmp_path, capsys):
    work = tmp_path / "chunker-run"
    _call_cli(capsys, "inventory", "--work-dir", str(work), "--run-id", "chunker-case", "--synthetic")
    manifest = benchmark.BenchmarkManifest.model_validate_json(
        (work / "runs" / "chunker-case" / "manifest.json").read_bytes()
    )
    source = manifest.sources[0]
    paragraphs = "motion force mass " * 450
    blocks = [
        ParseBlock(order=0, kind="heading", text="Motion", heading_level=1),
        ParseBlock(order=1, kind="paragraph", text=paragraphs),
        ParseBlock(order=2, kind="formula", text="F = m a", formula_tokens=["F", "=", "m", "a"]),
        ParseBlock(order=3, kind="paragraph", text="energy work " * 450),
    ]
    run = ParseRun(
        schema_version=1, source_id=source.source_id, source_sha256=source.source_sha256,
        parser_name="fixture", parser_version="1", parser_signature="d" * 64,
        pages_requested=[1], pages_processed=[1],
        page_results=[PageParseResult(parser_name="fixture", parser_version="1", parser_signature="d" * 64,
                                      physical_page=1, text_markdown="# Motion\n\n" + paragraphs,
                                      blocks=blocks, status="success")],
        status="success", config_sha256="e" * 64,
    )
    heading = benchmark._chunk_parse_run(run, manifest, "heading_aware")
    semantic = benchmark._chunk_parse_run(run, manifest, "semantic_section")
    formula = next(row for row in semantic if row["text"] == "F = m a")
    assert formula["section"] == "Motion"
    assert formula["oversize_atomic_block"] is False
    assert all(row["section"] == "Motion" for row in heading)
    assert [row["text"] for row in heading] != [row["text"] for row in semantic]


def test_cli_synthetic_workflow_resumes_and_keeps_runtime_gate_closed(tmp_path, capsys):
    work = tmp_path / "private-run"
    common = ("--work-dir", str(work), "--run-id", "synthetic-case-1")
    inventory = _call_cli(capsys, "inventory", *common, "--synthetic")
    manifest_sha = inventory["result"]["manifest_sha256"]
    manifest_path = work / "runs" / "synthetic-case-1" / "manifest.json"
    manifest_bytes = manifest_path.read_bytes()
    repeated_inventory = _call_cli(capsys, "inventory", *common, "--synthetic")
    assert repeated_inventory["result"]["manifest_sha256"] == manifest_sha
    assert manifest_path.read_bytes() == manifest_bytes
    assert inventory["result"]["selected_pages"] == 4

    parse_args = ("parse", *common, "--synthetic")
    first_parse = _call_cli(capsys, *parse_args)
    parse_path = work / "runs" / "synthetic-case-1" / "parse" / "synthetic_fixture" / "synthetic-source-01.json"
    parse_bytes = parse_path.read_bytes()
    second_parse = _call_cli(capsys, *parse_args)
    assert first_parse["result"]["cache_hits"] == 0
    assert second_parse["result"]["cache_hits"] == 1
    assert parse_path.read_bytes() == parse_bytes

    _call_cli(capsys, "chunk", *common, "--parser", "synthetic_fixture", "--chunker", "baseline")
    retrieval = _call_cli(capsys, "retrieve", *common, "--synthetic", "--parser", "synthetic_fixture",
                          "--chunker", "baseline")
    assert retrieval["result"]["runtime_activation"] == "disabled"
    compared = _call_cli(capsys, "compare", *common, "--parser", "synthetic_fixture",
                         "--chunker", "baseline", "--split", "development")
    assert compared["result"]["decision"]["decision"] == "BLOCKED"
    heldout = _call_cli(capsys, "compare", *common, "--parser", "synthetic_fixture",
                        "--chunker", "baseline", "--split", "heldout", "--unblind-heldout")
    assert heldout["result"]["decision"]["activation"] == "disabled"
    resume = _call_cli(capsys, "resume", *common)
    assert resume["result"]["status"] == "complete"
    assert resume["result"]["next_action"] == "complete"
    assert resume["result"]["manifest_sha256"] == manifest_sha


def test_worker_and_database_boundaries_are_fail_closed(tmp_path):
    output = tmp_path / "output"
    output.mkdir()
    with pytest.raises(benchmark.BenchmarkFailure, match="network-isolated"):
        benchmark._run_worker(["python", "-c", "pass"], output)
    assert benchmark._validated_test_database_url("postgresql://tester@127.0.0.1/study_test").database == "study_test"
    with pytest.raises(benchmark.BenchmarkFailure, match="loopback"):
        benchmark._validated_test_database_url("postgresql://tester@example.com/study_test")
    with pytest.raises(benchmark.BenchmarkFailure, match="_test"):
        benchmark._validated_test_database_url("postgresql://tester@127.0.0.1/study")


def test_chunk_contract_rejects_invalid_locator_and_vector_dimension():
    row = {"chunk_id": "chunk-1", "source_id": "source-1", "physical_page": 1,
           "chunk_index": 0, "text": "one sentence", "embedding_space": "space", "embedding": [1.0]}
    validated = ChunkRecord.model_validate(row)
    assert validated.physical_page == 1
    with pytest.raises(ValidationError):
        ChunkRecord.model_validate(row | {"physical_page": 0})
    from scripts.studytomy_rag_benchmark_retrieval import _vector_literal

    with pytest.raises(ValueError, match="768-dimensional"):
        _vector_literal([1.0, 0.0])
