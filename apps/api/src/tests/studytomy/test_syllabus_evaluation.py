import json

import httpx
import pytest

from scripts.studytomy_syllabus_evaluation import evaluate_package_retrieval, score_answer_review


FINGERPRINT = "c" * 64


def _benchmark(*cases):
    return json.dumps({"schema_version": 1, "cases": cases}).encode()


def _case(identifier, category, relevant):
    return {"id": identifier, "category": category, "query": "What does the figure show?",
            "subject": "Mathematics", "grade": "Grade 8", "relevant": relevant}


def test_private_benchmark_scores_exact_pages_figures_and_negative_cases():
    page = {"fingerprint": FINGERPRINT, "pdf_page": 4}
    labeled = _benchmark(
        _case("text", "conceptual", [page]),
        _case("diagram", "visual", [page | {"figure_id": "triangle"}, page | {"pdf_page": 6, "figure_id": "axis"}]),
        _case("wrong-grade", "missing_or_wrong_scope", []) | {"grade": "Grade 12"},
    )
    calls = []

    def search(request):
        payload = json.loads(request.content)
        calls.append(payload)
        assert request.url.path == "/api/v1/studytomy/orgs/org_synthetic/syllabus-packages/search"
        assert request.headers["Authorization"] == "Bearer synthetic-session"
        return httpx.Response(200, json=[] if payload["grade"] == "Grade 12" else [
            page | {"figure_ids": ["triangle"], "cosine_distance": 0.12, "text": "Do not copy source text."},
            page | {"fingerprint": "d" * 64, "pdf_page": 6, "figure_ids": ["axis"], "cosine_distance": None},
        ])

    with httpx.Client(base_url="http://127.0.0.1:1234", headers={"Authorization": "Bearer synthetic-session"},
                      transport=httpx.MockTransport(search)) as client:
        report = evaluate_package_retrieval(client, "org_synthetic", labeled)
    assert len(calls) == 3 and all(call["limit"] == 5 for call in calls)
    assert report["metrics"]["recall_at_5"] == 0.75
    assert report["metrics"]["single_evidence_hit_rate_at_5"] == 1.0
    assert report["by_category"]["visual"]["recall_at_5"] == 0.5
    assert report["metrics"]["expected_empty_cases_returning_pages"] == 0
    assert report["metrics"]["cases_with_semantic_hits"] == 2
    assert "Do not copy source text" not in json.dumps(report)
    assert "What does the figure show?" not in json.dumps(report)


def test_private_benchmark_distinguishes_failed_requests_from_retrieval_misses():
    fixture = _benchmark(_case("failed-case", "conceptual", [{"fingerprint": FINGERPRINT, "pdf_page": 4}]))
    with httpx.Client(base_url="http://127.0.0.1:1234", transport=httpx.MockTransport(
        lambda _: httpx.Response(403, text="Sensitive detail"),
    )) as client:
        with pytest.raises(ValueError, match="failed-case returned HTTP 403") as rejected:
            evaluate_package_retrieval(client, "org_synthetic", fixture)
    assert "Sensitive detail" not in str(rejected.value)


def test_private_benchmark_requires_figure_labels_for_visual_cases():
    page = {"fingerprint": FINGERPRINT, "pdf_page": 4}
    fixture = _benchmark(_case("visual-without-figure", "visual", [page]))

    def unexpected_search(_):
        pytest.fail("Invalid labels should fail before issuing searches.")

    with httpx.Client(base_url="http://127.0.0.1:1234", transport=httpx.MockTransport(unexpected_search)) as client:
        with pytest.raises(ValueError, match="Visual cases need at least one expected figure ID"):
            evaluate_package_retrieval(client, "org_synthetic", fixture)


def test_learner_benchmark_uses_first_five_authorized_citations_without_generation():
    version = "syllabus_version_11111111-1111-1111-1111-111111111111"
    case = _case("diagram", "visual", [
        {"version_uuid": version, "pdf_page": 4, "figure_id": "triangle"},
        {"version_uuid": version, "pdf_page": 6},
    ]) | {"selected_curriculum_uuid": "curriculum_synthetic", "source_version_uuid": version}

    def search(request):
        assert request.url.path == "/api/v1/studytomy/orgs/org_synthetic/explore/topics"
        assert json.loads(request.content) == {
            "query": case["query"], "subject": case["subject"], "grade": case["grade"],
            "selected_curriculum_uuid": "curriculum_synthetic", "source_version_uuids": [version],
            "search_scope": "selected_syllabus", "sources_only": True,
        }
        return httpx.Response(200, json={
            "status": "sources_found", "selected_curriculum_uuid": "curriculum_synthetic", "answer_blocks": [],
            "sources": [
                {"version_uuid": version, "page": number,
                 "figures": [{"id": "triangle"}] if number == 4 else []}
                for number in range(1, 7)
            ],
        })

    with httpx.Client(base_url="http://127.0.0.1:1234", transport=httpx.MockTransport(search)) as client:
        report = evaluate_package_retrieval(client, "org_synthetic", _benchmark(case), as_learner=True)
    assert report["scope"] == "local_learner_syllabus_sources"
    assert report["metrics"]["recall_at_5"] == 0.5
    assert report["metrics"]["cases_with_semantic_hits"] is None
    assert report["cases"][0]["returned_pages"] == 5


def test_learner_benchmark_rejects_out_of_scope_results_even_after_rank_five():
    version = "syllabus_version_11111111-1111-1111-1111-111111111111"
    other = "syllabus_version_22222222-2222-2222-2222-222222222222"
    case = _case("scope", "conceptual", [{"version_uuid": version, "pdf_page": 1}]) | {
        "selected_curriculum_uuid": "curriculum_synthetic", "source_version_uuid": version,
    }

    def search(_request):
        return httpx.Response(200, json={
            "status": "sources_found", "selected_curriculum_uuid": "curriculum_synthetic", "answer_blocks": [],
            "sources": [
                {"version_uuid": version, "page": number} for number in range(1, 6)
            ] + [{"version_uuid": other, "page": 1}],
        })

    with httpx.Client(base_url="http://127.0.0.1:1234", transport=httpx.MockTransport(search)) as client:
        with pytest.raises(ValueError, match="returned an out-of-scope source version"):
            evaluate_package_retrieval(client, "org_synthetic", _benchmark(case), as_learner=True)
        with pytest.raises(ValueError, match="labels evidence outside its requested source version"):
            evaluate_package_retrieval(
                client, "org_synthetic",
                _benchmark(case | {"relevant": [{"version_uuid": other, "pdf_page": 1}]}),
                as_learner=True,
            )


def test_generated_benchmark_collects_citation_evidence_and_counts_unavailability_separately():
    version = "syllabus_version_11111111-1111-1111-1111-111111111111"
    scope = {"selected_curriculum_uuid": "curriculum_synthetic", "source_version_uuid": version}
    evidence = {"version_uuid": version, "pdf_page": 4, "figure_id": "triangle"}
    case = _case("geometry", "visual", [evidence]) | scope | {"answer_key": "A triangle has three sides."}
    negative = _case("provider-unavailable", "missing_or_wrong_scope", []) | scope
    text = "A triangle has three sides."
    common = {"selected_curriculum_uuid": "curriculum_synthetic", "answer_blocks": [], "sources": []}
    responses = iter([
        common | {"status": "grounded_answer", "answer_blocks": [
            {"text": text, "citations": [2], "evidence_quote": text, "kind": "teaching"},
        ], "sources": [{"reference": 2, "version_uuid": version, "page": 4, "excerpt": text,
                         "figures": [{"id": "triangle"}]}]},
        common | {"status": "ai_unavailable"},
    ])

    def search(request):
        payload = json.loads(request.content)
        assert payload["sources_only"] is False
        assert payload["source_version_uuids"] == [version]
        assert "answer_key" not in payload
        assert payload["include_visuals"] is (payload["query"] == case["query"])
        return httpx.Response(200, json=next(responses))

    negative["query"] = "Is there evidence for a missing topic?"
    with httpx.Client(base_url="http://127.0.0.1:1234", transport=httpx.MockTransport(search)) as client:
        report = evaluate_package_retrieval(client, "org_synthetic", _benchmark(case, negative),
                                            as_learner=True, collect_answers=True)
    review = report.pop("answer_review")
    assert report["scope"] == "local_learner_generated_answers"
    assert report["metrics"]["grounded_answers"] == 1
    assert report["metrics"]["citation_recall_at_5"] == 1
    assert report["metrics"]["expected_empty_cases_abstained"] == 0
    assert report["metrics"]["unavailable_cases"] == 1
    assert report["metrics"]["claims_citing_labeled_evidence"] == 1
    assert review["cases"][0]["citations"][0]["excerpt"] == text
    assert review["cases"][0]["claims"][0]["educator_support"] is None
    assert review["cases"][0]["educator_verdict"] is None
    assert text not in json.dumps(report)
    with pytest.raises(ValueError, match="needs a verdict and a support judgment"):
        score_answer_review(json.dumps(review).encode())
    review["cases"][0]["educator_verdict"] = "correct"
    review["cases"][0]["claims"][0]["educator_support"] = "supported"
    score = score_answer_review(json.dumps(review).encode())
    assert score["correct_and_supported_rate"] == 1.0
    assert score["claim_support_rate"] == 1.0
    assert score["expected_empty_cases_abstained"] == 0
    assert score["expected_empty_cases_with_answer"] == 0
    assert score["answerable_cases_abstained"] == 0
    assert score["unavailable_cases"] == 1
    assert score["by_category"]["visual"]["correct_and_supported_rate"] == 1.0
    assert score["by_category"]["visual"]["claim_support_rate"] == 1.0
    negative_score = score["by_category"]["missing_or_wrong_scope"]
    assert negative_score["expected_empty_cases"] == 1
    assert negative_score["unavailable_cases"] == 1
    assert negative_score["claim_support_rate"] is None
    assert text not in json.dumps(score)
    previous_review_digest = score["review_sha256"]
    review["cases"][0]["claims"][0]["educator_support"] = "unsupported"
    reviewed_again = score_answer_review(json.dumps(review).encode())
    assert reviewed_again["correct_and_supported_rate"] == 0
    assert reviewed_again["by_category"]["visual"]["claim_support_rate"] == 0
    assert reviewed_again["benchmark_sha256"] == score["benchmark_sha256"]
    assert reviewed_again["review_sha256"] != previous_review_digest
