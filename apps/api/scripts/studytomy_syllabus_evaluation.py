"""Score held-out page and figure labels against local syllabus search."""

from hashlib import sha256
from math import ceil
from statistics import fmean, median
from time import perf_counter
from typing import Annotated, Literal
from urllib.parse import quote

import httpx
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, TypeAdapter, ValidationError, model_validator

from src.services.studytomy.syllabus_package_import import PrivatePackageSearch
from src.services.studytomy.syllabus_library import ExploreAnswerBlock
from src.services.studytomy.syllabus_packages import Digest, Identifier, MAX_PAGES


MAX_BENCHMARK_BYTES = 2 * 1024 * 1024
MAX_REVIEW_BYTES = 32 * 1024 * 1024
PageNumber = Annotated[int, Field(strict=True, ge=1, le=MAX_PAGES)]
SourceVersionUuid = Annotated[str, StringConstraints(min_length=1, max_length=80)]
CurriculumUuid = Annotated[str, StringConstraints(min_length=1, max_length=64)]
Category = Literal["visual", "formula", "table_graph", "conceptual", "multi_section", "missing_or_wrong_scope"]


class EvidenceLabel(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    fingerprint: Digest | None = None
    version_uuid: SourceVersionUuid | None = None
    pdf_page: PageNumber
    figure_id: Identifier | None = None

    @model_validator(mode="after")
    def require_exact_identity(self):
        if (self.fingerprint is None) == (self.version_uuid is None):
            raise ValueError("Each evidence label needs exactly one package fingerprint or source version UUID.")
        return self


class BenchmarkCase(PrivatePackageSearch):
    id: Identifier
    category: Category
    relevant: Annotated[list[EvidenceLabel], Field(max_length=50)]
    selected_curriculum_uuid: CurriculumUuid | None = None
    answer_key: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)] | None = None
    limit: Literal[5] = 5

    @model_validator(mode="after")
    def validate_labels(self):
        if (self.category == "missing_or_wrong_scope") == bool(self.relevant):
            raise ValueError("Answerable cases need evidence labels. Expected-empty cases need an empty list.")
        if len(set(self.relevant)) != len(self.relevant):
            raise ValueError("Evidence labels must be unique within a case.")
        if self.category == "visual" and not any(item.figure_id for item in self.relevant):
            raise ValueError("Visual cases need at least one expected figure ID.")
        return self


class Benchmark(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schema_version: Literal[1]
    cases: Annotated[list[BenchmarkCase], Field(min_length=1, max_length=1000)]

    @model_validator(mode="after")
    def unique_case_ids(self):
        if len({case.id for case in self.cases}) != len(self.cases):
            raise ValueError("Case IDs must be unique.")
        return self


class ReturnedPage(BaseModel):
    fingerprint: Digest
    pdf_page: PageNumber
    figure_ids: list[Identifier]
    cosine_distance: Annotated[float, Field(allow_inf_nan=False)] | None


class LearnerFigure(BaseModel):
    id: Identifier


class LearnerCitation(BaseModel):
    version_uuid: SourceVersionUuid
    page: PageNumber
    figures: list[LearnerFigure] = Field(default_factory=list)


class LearnerSearchResult(BaseModel):
    status: Literal["sources_found", "insufficient_evidence"]
    selected_curriculum_uuid: CurriculumUuid
    answer_blocks: Annotated[list, Field(max_length=0)]
    sources: list[LearnerCitation]


class AnswerCitation(LearnerCitation):
    reference: Annotated[int, Field(strict=True, ge=1)]
    excerpt: str


class LearnerAnswerResult(BaseModel):
    status: Literal["grounded_answer", "sources_found", "insufficient_evidence", "ai_unavailable"]
    selected_curriculum_uuid: CurriculumUuid
    ai_unavailable_reason: str | None = None
    answer_blocks: list[ExploreAnswerBlock]
    sources: list[AnswerCitation]


class ReviewedClaim(BaseModel):
    educator_support: Literal["supported", "unsupported"] | None


class ReviewedCase(BaseModel):
    id: Identifier
    category: Category
    outcome: Literal["grounded_answer", "sources_found", "insufficient_evidence", "ai_unavailable"]
    claims: list[ReviewedClaim]
    educator_verdict: Literal["correct", "partial", "incorrect"] | None


class AnswerReview(BaseModel):
    schema_version: Literal[1]
    benchmark_sha256: Digest
    cases: Annotated[list[ReviewedCase], Field(min_length=1, max_length=1000)]


_RESULTS = TypeAdapter(Annotated[list[ReturnedPage], Field(max_length=5)])


def score_answer_review(payload: bytes) -> dict:
    if len(payload) > MAX_REVIEW_BYTES:
        raise ValueError("The review file exceeds 32 MiB.")
    try:
        review = AnswerReview.model_validate_json(payload)
    except ValidationError:
        raise ValueError("Invalid answer review file or educator judgment.") from None
    if len({case.id for case in review.cases}) != len(review.cases):
        raise ValueError("Review case IDs must be unique.")
    for case in review.cases:
        if case.outcome == "grounded_answer":
            if not case.educator_verdict or not case.claims or any(item.educator_support is None for item in case.claims):
                raise ValueError(f"Review case {case.id} needs a verdict and a support judgment for each claim.")
        elif case.claims or case.educator_verdict:
            raise ValueError(f"Review case {case.id} needs a generated answer before an educator verdict can be recorded.")
    by_category: dict[Category, list[ReviewedCase]] = {}
    for case in review.cases:
        by_category.setdefault(case.category, []).append(case)
    return {
        "schema_version": 1,
        "scope": "educator_answer_review",
        "benchmark_sha256": review.benchmark_sha256,
        "review_sha256": sha256(payload).hexdigest(),
        **_educator_judgment_metrics(review.cases),
        "by_category": {
            category: _educator_judgment_metrics(cases)
            for category, cases in sorted(by_category.items())
        },
    }


def _educator_judgment_metrics(cases: list[ReviewedCase]) -> dict:
    answerable = [case for case in cases if case.category != "missing_or_wrong_scope"]
    expected_empty = [case for case in cases if case.category == "missing_or_wrong_scope"]
    claims = [claim for case in cases for claim in case.claims]
    supported = sum(claim.educator_support == "supported" for claim in claims)
    correct = sum(case.educator_verdict == "correct" and all(claim.educator_support == "supported" for claim in case.claims)
                  for case in answerable)
    return {
        "cases": len(cases),
        "answerable_cases": len(answerable), "correct_and_supported_answers": correct,
        "correct_and_supported_rate": correct / len(answerable) if answerable else None,
        "partial_answers": sum(case.educator_verdict == "partial" for case in answerable),
        "incorrect_answers": sum(case.educator_verdict == "incorrect" for case in answerable),
        "unavailable_cases": sum(case.outcome == "ai_unavailable" for case in cases),
        "answerable_cases_sources_only": sum(case.outcome == "sources_found" for case in answerable),
        "answerable_cases_abstained": sum(case.outcome == "insufficient_evidence" for case in answerable),
        "expected_empty_cases": len(expected_empty),
        "expected_empty_cases_abstained": sum(case.outcome == "insufficient_evidence" for case in expected_empty),
        "expected_empty_cases_with_answer": sum(case.outcome == "grounded_answer" for case in expected_empty),
        "claims": len(claims), "supported_claims": supported,
        "claim_support_rate": supported / len(claims) if claims else None,
    }


def _answer_review(case: BenchmarkCase, result: LearnerAnswerResult) -> tuple[dict, dict]:
    by_reference = {item.reference: item for item in result.sources}
    if len(by_reference) != len(result.sources):
        raise ValueError(f"Benchmark case {case.id} returned duplicate source references.")
    if (result.status == "grounded_answer") != bool(result.answer_blocks):
        raise ValueError(f"Benchmark case {case.id} returned an inconsistent answer status.")
    labeled_claims = 0
    claims = []
    for block in result.answer_blocks:
        if not block.citations or any(ref not in by_reference for ref in block.citations):
            raise ValueError(f"Benchmark case {case.id} returned an unresolved claim citation.")
        labeled = any(
            label.version_uuid == by_reference[ref].version_uuid and label.pdf_page == by_reference[ref].page
            and (label.figure_id is None or any(figure.id == label.figure_id for figure in by_reference[ref].figures))
            for label in case.relevant for ref in block.citations
        )
        labeled_claims += labeled
        claims.append(block.model_dump() | {"cites_labeled_evidence": labeled, "educator_support": None})
    outcome = "ai_unavailable" if not claims and result.ai_unavailable_reason else result.status
    return {
        "answer_outcome": outcome, "claims": len(claims), "claims_citing_labeled_evidence": labeled_claims,
    }, {
        "id": case.id, "category": case.category, "query": case.query, "answer_key": case.answer_key,
        "relevant": [label.model_dump(exclude_none=True) for label in case.relevant],
        "outcome": outcome, "claims": claims,
        "citations": [item.model_dump() for item in result.sources],
        "educator_verdict": None,
    }


def _metrics(rows: list[dict]) -> dict:
    answerable = [row for row in rows if row["relevant_items"]]
    single = [row for row in answerable if row["relevant_items"] == 1]
    expected_empty = [row for row in rows if not row["relevant_items"]]
    latencies = sorted(row["elapsed_ms"] for row in rows)
    metrics = {
        "cases": len(rows),
        "answerable_cases": len(answerable),
        "recall_at_5": round(fmean(row["recalled_items"] / row["relevant_items"] for row in answerable), 6) if answerable else None,
        "single_evidence_cases": len(single),
        "single_evidence_hit_rate_at_5": round(fmean(row["recalled_items"] for row in single), 6) if single else None,
        "expected_empty_cases": len(expected_empty),
        "expected_empty_cases_returning_pages": sum(row["returned_pages"] > 0 for row in expected_empty),
        "cases_with_semantic_hits": None if rows[0]["had_semantic_hit"] is None else sum(
            row["had_semantic_hit"] for row in rows
        ),
        "latency_p50_ms": round(median(latencies), 3),
        "latency_p95_ms": round(latencies[ceil(0.95 * len(latencies)) - 1], 3),
    }
    if "answer_outcome" in rows[0]:
        metrics["citation_recall_at_5"] = metrics.pop("recall_at_5")
        metrics["single_evidence_citation_hit_rate_at_5"] = metrics.pop("single_evidence_hit_rate_at_5")
        metrics.update(
            grounded_answers=sum(row["answer_outcome"] == "grounded_answer" for row in rows),
            unavailable_cases=sum(row["answer_outcome"] == "ai_unavailable" for row in rows),
            expected_empty_cases_with_answer=sum(row["answer_outcome"] == "grounded_answer" for row in expected_empty),
            expected_empty_cases_abstained=sum(row["answer_outcome"] == "insufficient_evidence" for row in expected_empty),
            claims=sum(row["claims"] for row in rows),
            claims_citing_labeled_evidence=sum(row["claims_citing_labeled_evidence"] for row in rows),
        )
    return metrics


def evaluate_package_retrieval(
    client: httpx.Client, org_uuid: str, payload: bytes, *, as_learner: bool = False, collect_answers: bool = False,
) -> dict:
    if collect_answers and not as_learner:
        raise ValueError("Answer collection requires a learner session.")
    if len(payload) > MAX_BENCHMARK_BYTES:
        raise ValueError("The benchmark exceeds 2 MiB.")
    try:
        benchmark = Benchmark.model_validate_json(payload)
    except ValidationError as error:
        first = error.errors(include_url=False, include_context=False, include_input=False)[0]
        raise ValueError(f"Invalid benchmark. {first['msg']}") from None

    for case in benchmark.cases:
        if as_learner:
            if not case.selected_curriculum_uuid or any(label.version_uuid is None for label in case.relevant):
                raise ValueError(f"Learner case {case.id} requires a published curriculum and source version labels.")
            if case.source_version_uuid is not None and any(
                label.version_uuid != case.source_version_uuid for label in case.relevant
            ):
                raise ValueError(f"Learner case {case.id} labels evidence outside its requested source version.")
        elif case.selected_curriculum_uuid or any(label.fingerprint is None for label in case.relevant):
            raise ValueError(f"Staff case {case.id} requires package fingerprint labels without a curriculum field.")
        if collect_answers and (not case.source_version_uuid or (case.relevant and not case.answer_key)):
            raise ValueError(f"Answer case {case.id} requires an exact source version and an answer key for answerable cases.")

    path = "explore/topics" if as_learner else "syllabus-packages/search"
    endpoint = f"/api/v1/studytomy/orgs/{quote(org_uuid, safe='')}/{path}"
    rows = []
    review_cases = []
    for case in benchmark.cases:
        request = case.model_dump(exclude={"id", "category", "relevant", "answer_key"}, exclude_none=True)
        if as_learner:
            request.pop("limit")
            source = request.pop("source_version_uuid", None)
            if source is not None:
                request["source_version_uuids"] = [source]
            request.update(search_scope="selected_syllabus", sources_only=not collect_answers)
            if collect_answers:
                request["include_visuals"] = case.category in {"visual", "table_graph"}
        started = perf_counter()
        try:
            response = client.post(endpoint, json=request)
        except httpx.TransportError:
            raise ValueError(f"Benchmark case {case.id} could not reach the local search API.") from None
        if response.status_code != 200:
            raise ValueError(f"Benchmark case {case.id} returned HTTP {response.status_code}.")
        answer_metrics = {}
        try:
            if as_learner:
                if collect_answers:
                    result = LearnerAnswerResult.model_validate_json(response.content)
                    answer_metrics, review_case = _answer_review(case, result)
                    review_cases.append(review_case)
                else:
                    result = LearnerSearchResult.model_validate_json(response.content)
                    if (result.status == "sources_found") != bool(result.sources):
                        raise ValueError(f"Benchmark case {case.id} returned an inconsistent retrieval status.")
                if case.source_version_uuid is not None and any(
                    item.version_uuid != case.source_version_uuid for item in result.sources
                ):
                    raise ValueError(f"Benchmark case {case.id} returned an out-of-scope source version.")
                if result.selected_curriculum_uuid != case.selected_curriculum_uuid:
                    raise ValueError(f"Benchmark case {case.id} returned a different curriculum.")
                citations = result.sources[:5]
                returned = {(item.version_uuid, item.page): {figure.id for figure in item.figures} for item in citations}
                returned_count = len(citations)
                semantic_hit = None
            else:
                pages = _RESULTS.validate_json(response.content)
                returned = {(page.fingerprint, page.pdf_page): set(page.figure_ids) for page in pages}
                returned_count = len(pages)
                semantic_hit = any(page.cosine_distance is not None for page in pages)
        except ValidationError:
            raise ValueError(f"Benchmark case {case.id} returned an invalid search response.") from None
        elapsed_ms = (perf_counter() - started) * 1000
        recalled = 0
        for label in case.relevant:
            source_key = label.version_uuid if as_learner else label.fingerprint
            figures = returned.get((source_key, label.pdf_page))
            recalled += figures is not None and (label.figure_id is None or label.figure_id in figures)
        rows.append({
            "id": case.id, "category": case.category,
            "relevant_items": len(case.relevant), "recalled_items": recalled, "returned_pages": returned_count,
            "had_semantic_hit": semantic_hit,
            "elapsed_ms": round(elapsed_ms, 3),
        } | answer_metrics)
    digest = sha256(payload).hexdigest()
    report = {
        "schema_version": 1,
        "scope": "local_learner_syllabus_sources" if as_learner else "local_staff_package_preview",
        "benchmark_sha256": digest,
        "metrics": _metrics(rows),
        "by_category": {category: _metrics([row for row in rows if row["category"] == category])
                        for category in sorted({row["category"] for row in rows})},
        "cases": rows,
    }
    if collect_answers:
        report["scope"] = "local_learner_generated_answers"
        report["answer_review"] = {"schema_version": 1, "benchmark_sha256": digest, "cases": review_cases}
    return report
