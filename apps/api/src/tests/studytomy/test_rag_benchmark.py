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
    apply_gates,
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


def test_worker_and_cache_identities_match_the_hash_lock():
    root = Path(benchmark.__file__).parent
    lock = benchmark._parse_hash_locked_requirements(root / "requirements-rag-benchmark.lock.txt")
    assert set(benchmark.PARSER_PINS) == {"text_only", "markitdown", "liteparse", "docling"}
    for package, version in benchmark.PARSER_PINS.values():
        assert lock[package][0] == version


def _page(number: int, *, status: str = "success") -> PageParseResult:
    return PageParseResult(
        parser_name="test", parser_version="1", parser_signature="a" * 64,
        physical_page=number, text_markdown=f"page {number}", status=status,
    )


def _call_cli(capsys, *args: str) -> dict:
    assert benchmark.main(list(args)) == 0
    return json.loads(capsys.readouterr().out)


def test_parser_pins_match_direct_requirements():
    requirement_path = Path(benchmark.__file__).with_name("requirements-rag-benchmark.txt")
    pins = {}
    for raw in requirement_path.read_text().splitlines():
        line = raw.split("#", 1)[0].strip()
        if not line:
            continue
        requirement, version = line.split("==", 1)
        distribution = requirement.split("[", 1)[0].replace("_", "-").lower()
        pins[distribution] = version

    for distribution, version in benchmark.PARSER_PINS.values():
        assert pins[distribution] == version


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


def test_run_lock_refuses_to_replace_a_published_artifact(tmp_path):
    work = private_work_dir(tmp_path / "runs")
    with RunLock(work, "artifact-immutable") as lock:
        lock.save_artifact("candidate/result.json", b"first")
        with pytest.raises(BenchmarkStateError, match="completed artifact cannot be replaced"):
            lock.save_artifact("candidate/result.json", b"changed")
        assert lock.load_artifact("candidate/result.json") == b"first"


def test_human_fidelity_checks_reference_bytes_and_keeps_unsupported_metrics_null(tmp_path):
    from scripts.studytomy_rag_benchmark_fidelity import (
        aggregate_page_scores, load_reference_manifest, score_page,
    )

    root = tmp_path / "human-references"
    root.mkdir(mode=0o700)
    human = {
        "schema_version": 1, "source_sha256": "a" * 64, "package_fingerprint": "b" * 64,
        "physical_page": 1, "educator_provenance": "independent reviewer record 01",
        "page_classes": ["native_text"], "text_transcription": "A human reviewed equation.",
        "headings": None, "ordered_blocks": None, "tables": None, "formulas": None, "figures": None,
    }
    human_bytes = canonical_json_bytes(human)
    (root / "reference.json").write_bytes(human_bytes)
    (root / "reference.json").chmod(0o600)
    records = [{"source_sha256": "a" * 64, "package_fingerprint": "b" * 64,
                "physical_page": 1, "reference_sha256": benchmark.digest_bytes(human_bytes),
                "reference_file": "reference.json", "page_classes": ["native_text"],
                "educator_provenance": human["educator_provenance"]}]
    base = {"schema_version": 1, "reference_origin": "independent_educator", "records": records}
    manifest_path = tmp_path / "references.json"
    manifest_path.write_bytes(canonical_json_bytes(base | {"manifest_sha256": benchmark.digest_json(base)}))
    manifest_path.chmod(0o600)
    _, loaded = load_reference_manifest(manifest_path, root)
    parsed = PageParseResult(parser_name="test", parser_version="1", parser_signature="c" * 64,
                             physical_page=1, text_markdown="A human reviewed equation.",
                             headings=None, tables=None, formulas=None, figures=None, status="success")
    score = score_page(loaded[("a" * 64, "b" * 64, 1)], parsed)
    assert score["metrics"]["cer"] == 0
    assert score["metrics"]["native_text_fidelity"] == 1
    assert score["metrics"]["table_cell_accuracy"] is None
    assert aggregate_page_scores([score])["metrics_by_stratum"]["native_text"]["native_text_fidelity"]["denominator"] == 1

    (root / "reference.json").write_bytes(canonical_json_bytes(human | {"text_transcription": "tampered"}))
    (root / "reference.json").chmod(0o600)
    with pytest.raises(ValueError, match="reference bytes"):
        load_reference_manifest(manifest_path, root)


def test_page_parser_contract_rejects_missing_duplicate_and_nonfinite_results():
    assert [row.physical_page for row in validate_page_results([_page(2), _page(1)], [1, 2], 2)] == [1, 2]
    with pytest.raises(ValueError, match="one-to-one"):
        validate_page_results([_page(1), _page(1)], [1, 2], 2)
    with pytest.raises(ValueError, match="one-to-one"):
        validate_page_results([_page(1)], [1, 2], 2)
    with pytest.raises(ValueError, match="finite number"):
        PageParseResult(parser_name="test", parser_version="1", parser_signature="a" * 64,
                        physical_page=1, text_markdown="page", status="success", elapsed_ms=float("inf"))


def test_chunk_figure_association_requires_the_source_figure_identifier():
    no_association = ParseBlock(order=0, kind="paragraph", text="A diagram follows.")
    source_figure = ParseBlock(order=1, kind="figure", text="Triangle diagram", figure_id="figure-1")
    parser_generated_id = ParseBlock(order=2, kind="figure", text="Other diagram", figure_id="parser-figure-2")
    assert benchmark._chunk_figure_ids(no_association, ["figure-1"]) == []
    assert benchmark._chunk_figure_ids(source_figure, ["figure-1"]) == ["figure-1"]
    assert benchmark._chunk_figure_ids(parser_generated_id, ["figure-1"]) == []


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
    snapshot = "d" * 64
    cases = [
        {"id": "answer", "source_version_uuid": "v1", "relevant": [
            {"version_uuid": "v1", "pdf_page": 4, "figure_id": "fig-4", "relevance_grade": 3}],
         "allowed_identity_snapshot_sha256": [snapshot]},
        {"id": "empty", "source_version_uuid": "v1", "relevant": []},
    ]
    valid_row = {"version_uuid": "v1", "fingerprint": "c" * 64, "physical_page": 4,
                 "chunk_index": 0, "chunk_id": "chunk-1", "figure_ids": ["fig-4"],
                 "page_figure_ids": ["fig-4"], "figure_association_verified": True,
                 "figure_page_provenance_verified": True,
                 "authorized": True, "authorization_verified": True, "identity_verified": True,
                 "text_sha256": "a" * 64, "identity_snapshot_sha256": snapshot}
    cases[0]["allowed_fingerprints"] = ["c" * 64]
    rankings = {"arm": {"answer": [valid_row], "empty": []}}
    result = score_rankings(cases, rankings)["arms"]["arm"]["metrics"]
    assert result["recall_at_5"] == 1.0
    assert result["hit_at_5"] == 1.0
    assert result["source_version_identity_accuracy"] == 1.0
    assert result["physical_page_citation_accuracy"] == 1.0
    assert result["no_answer_precision"] == 1.0
    assert result["expected_empty_cases"] == 1
    wrong_figure = {"arm": {"answer": [valid_row | {"figure_ids": ["other"]}], "empty": []}}
    wrong_figure_metrics = score_rankings(cases, wrong_figure)["arms"]["arm"]["metrics"]
    assert wrong_figure_metrics["citation_accuracy"] == 1.0
    assert wrong_figure_metrics["figure_accuracy"] == 0.0
    assert wrong_figure_metrics["unverified_result_count"] == 1


def test_page_figure_presence_does_not_claim_chunk_figure_association():
    snapshot = "d" * 64
    case = {"id": "figure-query", "source_version_uuid": "v1",
            "allowed_fingerprints": ["c" * 64],
            "allowed_identity_snapshot_sha256": [snapshot],
            "relevant": [{"version_uuid": "v1", "pdf_page": 4,
                          "figure_id": "fig-4", "relevance_grade": 2}]}
    row = {"version_uuid": "v1", "fingerprint": "c" * 64, "physical_page": 4,
           "chunk_index": 0, "chunk_id": "chunk-1", "figure_ids": [],
           "page_figure_ids": ["fig-4"], "figure_association_verified": False,
           "figure_page_provenance_verified": True,
           "authorized": True, "authorization_verified": True, "identity_verified": True,
           "text_sha256": "a" * 64, "identity_snapshot_sha256": snapshot}
    metrics = score_rankings([case], {"arm": {"figure-query": [row]}})["arms"]["arm"]["metrics"]
    assert metrics["physical_page_citation_accuracy"] == 1.0
    assert metrics["figure_accuracy"] is None
    assert metrics["figure_association_unverified_labels"] == 1
    assert metrics["unverified_result_count"] == 0


def test_label_origin_claim_does_not_satisfy_independent_review_gate():
    missing_receipts = {
        "heldout_labels": {"status": "not_run"},
        "critical_strata": {"status": "not_run"},
    }
    decision = apply_gates(
        {"measured_cases": 1, "unmeasured_cases": 0}, evidence=missing_receipts,
        baseline_metrics=None,
    )
    assert decision["decision"] == "BLOCKED"
    assert "heldout_labels_evidence_unavailable" in decision["blockers"]
    assert "critical_strata_evidence_unavailable" in decision["blockers"]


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


def test_scoring_checks_every_raw_row_and_does_not_score_missing_cases_as_empty():
    snapshot = "e" * 64
    cases = [{"id": "case", "source_version_uuid": "v1", "allowed_fingerprints": ["f" * 64],
              "allowed_identity_snapshot_sha256": [snapshot],
              "relevant": [{"version_uuid": "v1", "pdf_page": 1, "relevance_grade": 3}]}]
    valid = {"version_uuid": "v1", "fingerprint": "f" * 64, "physical_page": 1,
             "chunk_index": 0, "chunk_id": "valid", "figure_ids": [],
             "authorized": True, "authorization_verified": True, "identity_verified": True,
             "text_sha256": "a" * 64, "identity_snapshot_sha256": snapshot}
    forged_duplicate = valid | {"chunk_id": "forged", "authorized": False}
    metrics = score_rankings(cases, {"arm": {"case": [valid, forged_duplicate]}})["arms"]["arm"]["metrics"]
    assert metrics["recall_at_5"] == 1.0
    assert metrics["leakage_count"] == 1
    assert metrics["recall_at_5"] <= 1.0
    unverified_row = valid | {"chunk_id": "unverified", "authorization_verified": None,
                             "identity_snapshot_sha256": None}
    unverified = score_rankings(cases, {"arm": {"case": [unverified_row]}})["arms"]["arm"]["metrics"]
    assert unverified["leakage_count"] == 0
    assert unverified["unverified_result_count"] == 1
    missing = score_rankings(cases, {"arm": {}})["arms"]["arm"]["metrics"]
    assert missing["unmeasured_cases"] == 1
    assert missing["recall_at_5"] is None


def test_candidate_gates_require_measured_receipts_and_respect_boundaries():
    receipts = {name: {"status": "passed", "evidence_sha256": f"{index:064x}",
                       "denominator": 100, "synthetic": False}
                for index, name in enumerate(("target_environment", "heldout_labels", "rights",
                                               "ranker_isolation", "output_validation", "critical_strata",
                                               "learner_scope", "answer_grounding"), 1)}
    receipts["target_environment"].update(vcpus=8, memory_gib=32, verified=True)
    receipts["heldout_labels"].update(split="heldout", independent_educator_review=True)
    receipts["rights"].update(permitted_uses=["local_processing", "retrieval"])
    receipts["ranker_isolation"].update(
        ranker_executed_cases=100, negative_controls_executed=12,
        ineligible_rows_injected=12, unauthorized_ranked_rows=0, unverified_ranked_rows=0,
        boundary_leakage_counts={"candidate": 0, "reranker": 0, "context": 0, "output": 0},
        boundary_unverified_counts={"candidate": 0, "reranker": 0, "context": 0, "output": 0},
    )
    receipts["output_validation"].update(
        boundary="prepublication", validated_rows=500, unauthorized_rows=0, unverified_rows=0,
    )
    receipts["critical_strata"].update(
        selection_recorded_before_unblinding=True, strata=["formula"],
    )
    receipts["learner_scope"].update(
        route="POST /api/v1/studytomy/orgs/{org_uuid}/explore/topics",
        sources_only=True, authenticated_multi_role=True,
    )
    receipts["answer_grounding"].update(
        human_reviewed=True, answer_keys_sha256="a" * 64,
    )
    metrics = {"measured_cases": 100, "unmeasured_cases": 0, "leakage_count": 0,
               "unverified_result_count": 0,
               "source_version_identity_accuracy": 1.0, "physical_page_citation_accuracy": 0.98,
               "recall_at_5": 0.55, "ranking_p95_ms": 249.999,
               "unsupported_answer_rate": 0.01, "fabricated_citation_count": 0,
               "expected_empty_recall": 1.0, "no_answer_precision": 1.0,
               "answer_reviewed_cases": 100,
               "recall_at_5_by_stratum": {"formula": {"mean": 0.55, "denominator": 10}}}
    baseline = {"recall_at_5": 0.50, "ranking_p95_ms": 500.0,
                "recall_at_5_by_stratum": {"formula": {"mean": 0.50, "denominator": 10}}}
    assert apply_gates(metrics, evidence=receipts, baseline_metrics=baseline)["decision"] == "ADAPT FOR FUTURE GATED RUNTIME"
    assert apply_gates(metrics | {"physical_page_citation_accuracy": 0.979999},
                       evidence=receipts, baseline_metrics=baseline)["decision"] == "REJECT"
    assert apply_gates(metrics | {"ranking_p95_ms": float("nan")},
                       evidence=receipts, baseline_metrics=baseline)["decision"] == "BLOCKED"
    assert apply_gates(metrics, evidence={"target_environment": {"status": "not_run"}},
                       baseline_metrics=baseline)["decision"] == "BLOCKED"


def test_candidate_gates_reject_synthetic_receipts_and_invalid_units():
    receipts = {name: {"status": "passed", "evidence_sha256": f"{index:064x}",
                       "denominator": 1, "synthetic": False}
                for index, name in enumerate(("target_environment", "heldout_labels", "rights",
                                               "ranker_isolation", "output_validation", "critical_strata",
                                               "learner_scope", "answer_grounding"), 1)}
    metrics = {"measured_cases": 1, "unmeasured_cases": 0, "leakage_count": 0,
               "source_version_identity_accuracy": 1.0, "physical_page_citation_accuracy": 0.98,
               "recall_at_5": 0.5, "ranking_p95_ms": 100.0,
               "unsupported_answer_rate": 0.0, "fabricated_citation_count": 0,
               "expected_empty_recall": 1.0, "no_answer_precision": 1.0,
               "answer_reviewed_cases": 1}
    baseline = {"recall_at_5": 0.45, "ranking_p95_ms": 500.0}
    receipts["rights"]["synthetic"] = True
    assert apply_gates(metrics, evidence=receipts, baseline_metrics=baseline)["decision"] == "BLOCKED"

    receipts["rights"]["synthetic"] = False
    assert apply_gates(metrics | {"physical_page_citation_accuracy": 1.01},
                       evidence=receipts, baseline_metrics=baseline)["decision"] == "BLOCKED"
    assert apply_gates(metrics | {"leakage_count": True},
                       evidence=receipts, baseline_metrics=baseline)["decision"] == "BLOCKED"
    assert apply_gates(metrics | {"ranking_p95_ms": -1.0},
                       evidence=receipts, baseline_metrics=baseline)["decision"] == "BLOCKED"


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

    # The synthetic fixture references are authored from the fixed test fixture,
    # not copied from parser output. They exercise the artifact contract only.
    reference_root = tmp_path / "human-reference-fixture"
    reference_root.mkdir(mode=0o700)
    source_pages = json.loads((work / "runs" / "synthetic-case-1" / "synthetic" / "pages.json").read_bytes())["pages"]
    manifest = benchmark.BenchmarkManifest.model_validate_json(manifest_path.read_bytes())
    records = []
    for sample in manifest.selected_pages:
        source = manifest.sources[0]
        fixture_page = next(item for item in source_pages if item["physical_page"] == sample.physical_page)
        page_classes = sorted(set(sample.page_classes) | {sample.page_status})
        page_reference = {
            "schema_version": 1, "source_sha256": source.source_sha256,
            "package_fingerprint": source.package_fingerprint, "physical_page": sample.physical_page,
            "educator_provenance": "synthetic fixture authored in test source",
            "page_classes": page_classes, "text_transcription": fixture_page["text"],
        }
        reference_bytes = canonical_json_bytes(page_reference)
        reference_name = f"page-{sample.physical_page}.json"
        (reference_root / reference_name).write_bytes(reference_bytes)
        (reference_root / reference_name).chmod(0o600)
        records.append({"source_sha256": source.source_sha256, "package_fingerprint": source.package_fingerprint,
                        "physical_page": sample.physical_page, "reference_sha256": benchmark.digest_bytes(reference_bytes),
                        "reference_file": reference_name, "page_classes": page_classes,
                        "educator_provenance": page_reference["educator_provenance"]})
    reference_base = {"schema_version": 1, "reference_origin": "synthetic_fixture", "records": records}
    reference_manifest = reference_base | {"manifest_sha256": benchmark.digest_json(reference_base)}
    reference_manifest_path = tmp_path / "reference-manifest.json"
    reference_manifest_path.write_bytes(canonical_json_bytes(reference_manifest))
    reference_manifest_path.chmod(0o600)
    fidelity = _call_cli(capsys, "fidelity", *common, "--parser", "synthetic_fixture",
                         "--reference-manifest", str(reference_manifest_path),
                         "--reference-root", str(reference_root))
    assert fidelity["result"]["candidate_decision"] == "BLOCKED"
    assert fidelity["result"]["activation"] == "disabled"
    assert fidelity["result"]["pages"] == 4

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


def test_worker_hash_lock_parser_requires_exact_pins_and_hashes(tmp_path):
    lock = tmp_path / "requirements.lock"
    lock.write_text("alpha_pkg==1.2.3\n    --hash=sha256:" + "a" * 64 + "\n", encoding="utf-8")
    parsed = benchmark._parse_hash_locked_requirements(lock)
    assert parsed == {"alpha-pkg": ("1.2.3", {"a" * 64})}
    lock.write_text("alpha_pkg==1.2.3\n    --hash=sha256:bad\n", encoding="utf-8")
    with pytest.raises(benchmark.BenchmarkFailure, match="unsupported hash line"):
        benchmark._parse_hash_locked_requirements(lock)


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
