from datetime import UTC, datetime
from io import BytesIO
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException, UploadFile
from pydantic import ValidationError
from pypdf import PdfWriter

from src.db.studytomy.syllabus import StudySyllabusConceptMapping
from src.services.studytomy.syllabus_library import (
    ExploreTopicRequest,
    SyllabusSourceUpload,
    SyllabusSourceReview,
    _GeneratedAnswer,
    _activity_syllabus_page_image,
    _classify_source_coverage,
    _claim_is_supported,
    _claim_answers_question,
    _concept_evidence_is_relevant,
    _extract_pdf,
    _indexable_chunks,
    _literal_like_pattern,
    _lexical_match_is_sufficient,
    _lexical_match_score,
    _mapping_supports_cited_topic,
    _official_mapping_compatible,
    _normalize_topic_query,
    _query_terms,
    _topic_alias_terms,
    _topic_alias_phrases,
    _query_identifiers,
    _query_matches_concept,
    _query_phrases,
    _semantic_distance_is_sufficient,
    _same_syllabus_index_snapshot,
    _topic_search_terms,
    _validate_generated_claims,
)
from src.tests.services.rag_helpers import make_pdf


def test_activity_syllabus_image_uses_original_from_the_page_with_the_quote():
    quote = "A triangle has three straight sides."
    revision = SimpleNamespace(uuid="curriculum_fixture")
    version = SimpleNamespace(
        package_fingerprint="fixture",
        extracted_pages=[
            {"page": 1, "text": "An introduction to polygons.", "status": "native_text", "figure_ids": ["page-1"]},
            {"page": 2, "text": quote, "status": "reviewed_text", "figure_ids": ["crop", "page-2"]},
        ],
        package_metadata={"figures": [
            {"id": "page-1", "kind": "page_evidence"},
            {"id": "crop", "kind": "diagram"},
            {"id": "page-2", "kind": "page_evidence"},
        ]},
    )
    image = _activity_syllabus_page_image(1, 2, quote, version, revision)
    assert image.model_dump() == {"page": 2, "figure_id": "page-2", "curriculum_uuid": revision.uuid}
    version.extracted_pages[1]["status"] = "restricted"
    assert _activity_syllabus_page_image(1, 2, quote, version, revision) is None


_PDF_COVER = "Synthetic Grade 12 Chemistry reference"
_ISOTOPES = "Isotopes have equal proton counts and different neutron counts."


def _blank_pdf(page_count: int = 2) -> bytes:
    writer = PdfWriter()
    for _ in range(page_count):
        writer.add_blank_page(width=72, height=72)
    content = BytesIO()
    writer.write(content)
    return content.getvalue()


def test_image_only_pdf_is_retained_as_failed_with_original_page_numbers():
    content, pages, error_code, message = _extract_pdf(
        UploadFile(filename="scanned-syllabus.pdf", file=BytesIO(_blank_pdf()))
    )

    assert content.startswith(b"%PDF-")
    assert [page["page"] for page in pages] == [1, 2]
    assert all(page["text"] == "" for page in pages)
    assert error_code == "ocr_required"
    assert "OCR" in message
    assert _indexable_chunks(pages) == []


def test_partially_extractable_pdf_is_held_instead_of_silently_indexing_missing_pages():
    original = make_pdf([_PDF_COVER, "", _ISOTOPES])
    content, pages, error_code, message = _extract_pdf(
        UploadFile(filename="partial-scan.pdf", file=BytesIO(original))
    )

    assert content == original
    assert [page["page"] for page in pages] == [1, 2, 3]
    assert pages[1]["text"] == ""
    assert _ISOTOPES in pages[2]["text"]
    assert error_code == "ocr_required"
    assert "page(s) 2" in message
    assert "partial indexing is not allowed" in message


def test_searchable_pdf_quote_keeps_physical_page_and_requires_original_page_provenance():
    original = make_pdf([_PDF_COVER, "Contents and source notes.", _ISOTOPES])
    content, pages, error_code, message = _extract_pdf(
        UploadFile(filename="synthetic-chemistry-reference.pdf", file=BytesIO(original))
    )

    assert content == original
    assert (error_code, message) == (None, None)
    assert [page["page"] for page in pages] == [1, 2, 3]
    [(page, _, excerpt)] = [chunk for chunk in _indexable_chunks(pages) if _ISOTOPES in chunk[2]]
    assert page == 3
    answer = _GeneratedAnswer.model_validate({
        "explanation": "Compare the proton and neutron counts.",
        "claims": [{"reference": 1, "text": _ISOTOPES, "quote": _ISOTOPES}],
    })
    version = SimpleNamespace(extracted_pages=pages)
    valid = {"chunk": SimpleNamespace(page_number=page, chunk_text=excerpt), "version": version}
    assert _validate_generated_claims(answer, [valid])[0].citations == [1]

    wrong_page = {"chunk": SimpleNamespace(page_number=2, chunk_text=excerpt), "version": version}
    with pytest.raises(ValueError, match="not supported"):
        _validate_generated_claims(answer, [wrong_page])


def test_indexing_keeps_every_supported_chunk_without_the_old_256_item_cutoff(monkeypatch):
    chunks = [f"complete source chunk {index}" for index in range(300)]
    monkeypatch.setattr("src.services.studytomy.syllabus_library.chunk_text", lambda _text: chunks)

    indexed = _indexable_chunks([{"page": 17, "text": "synthetic long source page"}])

    assert len(indexed) == 300
    assert indexed[0] == (17, 0, chunks[0])
    assert indexed[-1] == (17, 299, chunks[-1])


def test_unreadable_and_over_page_limit_pdfs_get_durable_failure_status():
    unreadable = _extract_pdf(
        UploadFile(filename="damaged.pdf", file=BytesIO(b"%PDF-not-readable"))
    )
    oversized_page_count = _extract_pdf(
        UploadFile(filename="too-many-pages.pdf", file=BytesIO(_blank_pdf(201)))
    )

    assert unreadable[2] == "pdf_unreadable"
    assert unreadable[3] == "The PDF could not be read. Check the file and upload it again."
    assert oversized_page_count[2] == "pdf_unreadable"
    assert "at most 200 pages" in oversized_page_count[3]
    assert unreadable[1] == oversized_page_count[1] == []


def test_pdf_upload_size_is_checked_before_pdf_parsing():
    oversized = UploadFile(
        filename="oversized.pdf",
        file=BytesIO(b"%PDF-" + b"x" * (4 * 1024 * 1024)),
    )

    with pytest.raises(HTTPException) as error:
        _extract_pdf(oversized)

    assert error.value.status_code == 413


def test_source_metadata_rejects_missing_rights_shape_and_extra_fields():
    with pytest.raises(ValidationError):
        SyllabusSourceUpload.model_validate({"title": "Only a title", "unexpected": True})


def test_explore_query_is_bounded_and_requires_a_question():
    with pytest.raises(ValidationError):
        ExploreTopicRequest(query=" ")
    assert ExploreTopicRequest(query="atomic number").query == "atomic number"
    assert ExploreTopicRequest(query="atomic number", search_scope="all_approved").search_scope == "all_approved"
    with pytest.raises(ValidationError):
        ExploreTopicRequest(query="atomic number", search_scope="tenant_wide")


@pytest.mark.asyncio
async def test_active_launch_subject_scope_intersects_approved_d02_with_launch_subjects(monkeypatch):
    from src.services.studytomy import syllabus_library as library

    body = {
        "decision_items": {
            "subjects": {
                "state": "specified",
                "value": [
                    "English",
                    " Mathematics ",
                    "Science",
                    "Physics",
                    "Biology",
                    "Chemistry",
                ],
                "rationale": "Synthetic policy fixture.",
                "evidence_reference": "TEST-D02-subjects",
            },
        },
    }
    monkeypatch.setattr(library, "_active_policy", AsyncMock(return_value=SimpleNamespace(body=body)))

    scope = await library._active_launch_subject_scope(SimpleNamespace(), SimpleNamespace(id=1))

    assert scope == frozenset({"english", "maths", "science"})


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("subject_decision", "expected_code"),
    [
        ({"state": "not_applicable", "rationale": "Pending scope.", "evidence_reference": "TEST"},
         "POLICY_SUBJECT_SCOPE_UNAVAILABLE"),
        ({"state": "specified", "value": ["Physics"], "rationale": "Outside launch scope.",
          "evidence_reference": "TEST"}, "POLICY_SUBJECT_SCOPE_UNAVAILABLE"),
        ({"state": "specified", "value": ["Maths", "Mathematics"], "rationale": "Duplicate alias.",
          "evidence_reference": "TEST"}, "POLICY_SUBJECT_SCOPE_INVALID"),
    ],
)
async def test_active_launch_subject_scope_fails_closed_on_missing_or_invalid_labels(
    monkeypatch, subject_decision, expected_code,
):
    from src.services.studytomy import syllabus_library as library

    monkeypatch.setattr(
        library,
        "_active_policy",
        AsyncMock(return_value=SimpleNamespace(body={"decision_items": {"subjects": subject_decision}})),
    )

    with pytest.raises(HTTPException) as error:
        await library._active_launch_subject_scope(SimpleNamespace(), SimpleNamespace(id=1))

    assert error.value.status_code == 409
    assert error.value.detail["code"] == expected_code


@pytest.mark.asyncio
async def test_release_curriculum_in_launch_scope_rechecks_frozen_revision_subject(monkeypatch):
    from src.services.studytomy import syllabus_library as library

    monkeypatch.setattr(
        library,
        "_active_launch_subject_scope",
        AsyncMock(return_value=frozenset({"maths", "science"})),
    )
    revision = SimpleNamespace(subject="Mathematics")
    execute = AsyncMock(return_value=SimpleNamespace(scalar_one_or_none=lambda: revision))
    db = SimpleNamespace(execute=execute)
    org = SimpleNamespace(id=7)
    snapshot = {
        "curriculum_binding": {
            "curriculum_revision_id": 3,
            "curriculum_revision_uuid": "revision-3",
            "content_digest": "a" * 64,
        },
    }

    assert await library.release_curriculum_in_launch_scope(db, org, "course-maths", snapshot)
    for subject in ("Physics", "Biology", "Chemistry"):
        revision.subject = subject
        assert not await library.release_curriculum_in_launch_scope(
            db, org, "course-maths", snapshot
        )


def test_launch_subject_release_filter_compiles_for_postgres_and_sqlite():
    from sqlalchemy.dialects import postgresql, sqlite
    from sqlmodel import select

    from src.db.studytomy.education import StudyCourseRelease
    from src.services.studytomy.syllabus_library import launch_subject_release_filter

    condition = launch_subject_release_filter(7, frozenset({"maths", "science"}))
    statement = select(StudyCourseRelease.uuid).where(condition)

    postgres_sql = str(statement.compile(dialect=postgresql.dialect()))
    sqlite_sql = str(statement.compile(dialect=sqlite.dialect()))
    assert "EXISTS" in postgres_sql.upper()
    assert "st_curriculum_revision" in postgres_sql
    assert "st_curriculum_revision" in sqlite_sql


def test_natural_language_lexical_search_keeps_topic_aliases_codes_and_phrases():
    plants = _topic_search_terms(_normalize_topic_query("How do plants make food?"))
    assert {"plants", "photosynthesis", "chlorophyll"} <= set(plants)
    assert "buoyancy" in _topic_search_terms(_normalize_topic_query("Why do objects float?"))
    assert "refraction" in _topic_search_terms(_normalize_topic_query("What happens when light passes through water?"))
    assert "chem" in _topic_search_terms("CHEM-ISO")
    assert "iso" in _topic_search_terms("CHEM-ISO")
    assert _query_identifiers("What is H2O?") == ["H2O"]
    assert "atomic number" in _query_phrases("What is atomic number?")


@pytest.mark.parametrize(("question", "expected"), [
    ("Why does a pencil seem broken in a glass of water?", {"refraction"}),
    ("Which quantity is conserved in an isolated collision?", {"momentum"}),
    ("How much water fits in a glass with a straw?", set()),
    ("Why was the road isolated after a collision?", set()),
])
def test_science_aliases_require_concept_specific_context(question, expected):
    assert _topic_alias_terms(question) == expected
    assert expected <= set(_topic_search_terms(_normalize_topic_query(question)))


@pytest.mark.parametrize(("query", "phrase", "correct", "unrelated"), [
    (
        "How can I add fractions with unlike denominators?",
        ("common", "denominator"),
        "Use a common denominator before adding fractions.",
        "The denominator is printed below the line.",
    ),
    (
        "How can I rewrite fractions and retain the same amount?",
        ("equivalent", "fraction"),
        "Equivalent fractions represent the same part of a whole.",
        "Fractions and equivalent decimals appear in the table.",
    ),
])
def test_fraction_aliases_accept_the_full_topic_phrase(query, phrase, correct, unrelated):
    aliases = _topic_alias_phrases(query)
    assert aliases == (phrase,)
    terms = _query_terms(_normalize_topic_query(query))
    frequencies = {term: 5 for term in terms}
    assert _lexical_match_score(terms, [], correct, frequencies, 5, alias_phrases=aliases) == 1.0
    assert _lexical_match_score(terms, [], unrelated, frequencies, 5, alias_phrases=aliases) is None


def test_keyword_retrieval_rejects_passages_that_match_only_one_part_of_a_question():
    query_terms = {"water", "black", "holes", "evaporate"}
    assert not _lexical_match_is_sufficient(query_terms, [], "Objects float when density differs from water.")
    assert _lexical_match_is_sufficient(query_terms, [], "Water in black holes can evaporate.")
    assert _lexical_match_is_sufficient({"chem", "iso"}, ["CHEM-ISO"], "CHEM-ISO defines atomic number.")


def test_keyword_retrieval_uses_scoped_term_rarity_for_distinctive_single_concepts():
    terms = {"plant", "food", "photosynthesis", "chlorophyll"}
    frequencies = {"plant": 1, "food": 2, "photosynthesis": 2, "chlorophyll": 1}
    assert _lexical_match_score(
        terms, [], "Photosynthesis converts sunlight into glucose.", frequencies, 7,
    ) is not None
    common_frequencies = {term: 7 for term in terms}
    assert _lexical_match_score(
        terms, [], "Objects and plants appear in common science examples.", common_frequencies, 7,
    ) is None
    assert _lexical_match_score(
        {"chem", "iso"}, ["CHEM-ISO"], "CHEM-ISO defines atomic number.", {}, 0,
    ) == 1.0


def test_keyword_retrieval_accepts_curated_single_concepts_in_small_corpora():
    question = "How do plants make food?"
    query_terms = _query_terms(_normalize_topic_query(question))
    aliases = _topic_alias_terms(question)
    assert "photosynthesis" in aliases
    assert _lexical_match_score(
        query_terms, [], "Photosynthesis converts sunlight into glucose.",
        {term: 1 for term in query_terms}, 1, distinctive_alias_terms=aliases,
    ) == 1.0
    assert _lexical_match_score(
        query_terms, [], "Plants and food are common science examples.",
        {term: 1 for term in query_terms}, 1, distinctive_alias_terms=aliases,
    ) is None


def test_keyword_retrieval_keeps_literal_topics_in_narrow_scopes_without_rescuing_partial_matches():
    assert _lexical_match_score(
        {"electrolysis"}, [], "Electrolysis drives chemical changes.", {"electrolysis": 1}, 2,
        literal_topic=("electrolysis",),
    ) == 1.0
    terms = {"isotope", "evidence"}
    frequencies = {"isotope": 2, "evidence": 2}
    assert _lexical_match_score(
        terms, [], "Approved isotope evidence.", frequencies, 2,
        literal_topic=("isotope", "evidence"),
    ) == 1.0
    assert _lexical_match_score(
        terms, [], "Evidence collected about an isotope.", frequencies, 2,
        literal_topic=("isotope", "evidence"),
    ) is None


def test_official_mapping_requires_full_curriculum_metadata_compatibility():
    version = SimpleNamespace(
        source_type="syllabus", jurisdiction="Sri Lanka", grade="Grade 12", subject="Chemistry",
        language="en", syllabus_edition="2017", effective_cohort="2026",
    )
    revision = SimpleNamespace(
        jurisdiction="Sri Lanka", level="12", subject="Chemistry", language="en",
        programme_metadata={"syllabus_edition": "2017", "effective_cohort": "2026"},
    )
    assert _official_mapping_compatible(version, revision)
    assert not _official_mapping_compatible(version, SimpleNamespace(**{
        **revision.__dict__, "subject": "Physics",
    }))
    assert not _official_mapping_compatible(version, SimpleNamespace(**{
        **revision.__dict__, "programme_metadata": {"syllabus_edition": "2019", "effective_cohort": "2026"},
    }))
    assert not _official_mapping_compatible(SimpleNamespace(**{**version.__dict__, "source_type": "resource_book"}), revision)
    assert _concept_evidence_is_relevant(
        SimpleNamespace(code="CHEM-ISO", title="Boron isotopes", objective="Compare boron isotopes."),
        "Boron isotopes have the same proton number.",
    )


def test_independent_source_approval_requires_its_own_rights_evidence():
    with pytest.raises(ValidationError, match="permission reference"):
        SyllabusSourceReview(decision="approve", evidence="Checked the source.")

    approval = SyllabusSourceReview(
        decision="approve",
        evidence="Independent source and content review.",
        rights_reference="Publisher license record 2026-04",
    )
    assert approval.rights_reference == "Publisher license record 2026-04"
    assert SyllabusSourceReview(decision="reject", evidence="Permission is not established.").rights_reference is None


def test_generated_citations_are_checked_against_the_exact_original_page():
    quote = "Carbon-14 has six protons and eight neutrons."
    candidate = {
        "chunk": SimpleNamespace(page_number=11, chunk_text=f"Isotopes: {quote}"),
        "version": SimpleNamespace(extracted_pages=[{"page": 11, "text": f"Text. {quote} End."}]),
    }
    accepted = _GeneratedAnswer.model_validate({
        "explanation": "The isotopes have different neutron counts.",
        "claims": [{"reference": 1, "text": quote, "quote": quote}],
    })
    blocks = _validate_generated_claims(accepted, [candidate])
    assert blocks[0].citations == [1]

    fabricated = _GeneratedAnswer.model_validate({
        "explanation": "Fabricated citation.",
        "claims": [{"reference": 1, "text": "Unsupported.", "quote": "Carbon-14 has twelve protons."}],
    })
    with pytest.raises(ValueError, match="not supported"):
        _validate_generated_claims(fabricated, [candidate])

    unsupported_paraphrase = _GeneratedAnswer.model_validate({
        "explanation": "The claim adds an unsupported detail.",
        "claims": [{
            "reference": 1,
            "text": "Carbon-14 has eight neutrons and twelve protons.",
            "quote": quote,
        }],
    })
    with pytest.raises(ValueError, match="not supported"):
        _validate_generated_claims(unsupported_paraphrase, [candidate])

    teaching = _GeneratedAnswer.model_validate({
        "claims": [{
            "reference": 1,
            "kind": "teaching",
            "text": "Atomic number is the number of protons in an atom.",
            "quote": "The atomic number is the number of protons in an atom.",
        }],
    })
    teaching_candidate = {
        "chunk": SimpleNamespace(page_number=2, chunk_text="The atomic number is the number of protons in an atom."),
        "version": SimpleNamespace(extracted_pages=[{"page": 2, "text": "The atomic number is the number of protons in an atom."}]),
    }
    block = _validate_generated_claims(teaching, [teaching_candidate])[0]
    assert block.text.startswith("Atomic number is")
    assert block.evidence_quote == "The atomic number is the number of protons in an atom."


def test_supported_claim_must_answer_the_question_as_well_as_quote_the_source():
    assert _claim_answers_question(
        "Plants use photosynthesis to make their food.",
        "How do plants make food?",
    )
    assert not _claim_answers_question(
        "Carbon-14 has eight neutrons.",
        "Why do metals conduct electricity?",
    )
    quote = "Carbon-14 has eight neutrons and six protons."
    candidate = {
        "chunk": SimpleNamespace(page_number=4, chunk_text=quote),
        "version": SimpleNamespace(extracted_pages=[{"page": 4, "text": quote}]),
    }
    proposal = _GeneratedAnswer.model_validate({
        "claims": [{"reference": 1, "text": "Carbon-14 has eight neutrons.", "quote": quote}],
    })
    with pytest.raises(ValueError, match="question and cited PDF passage"):
        _validate_generated_claims(proposal, [candidate], "Why do metals conduct electricity?")


def test_triangle_area_answer_requires_geometry_specific_evidence():
    question = "How can I calculate the area of a triangle?"
    assert _claim_answers_question(
        "The area of a triangle equals half its base times its perpendicular height.", question,
    )
    assert not _claim_answers_question(
        "Measure the altitude at right angles to the base of the parallelogram.", question,
    )


def test_zero_claims_and_conservative_semantic_evidence_threshold():
    proposal = _GeneratedAnswer.model_validate({"explanation": "Evidence is insufficient.", "claims": []})
    assert proposal.claims == []
    assert _semantic_distance_is_sufficient(0.25)
    assert _semantic_distance_is_sufficient(0.35)
    assert not _semantic_distance_is_sufficient(0.35001)
    assert not _semantic_distance_is_sufficient(float("nan"))
    assert not _semantic_distance_is_sufficient(float("inf"))
    assert _claim_is_supported(
        "Carbon-14 has six protons and eight neutrons.",
        "Carbon-14 has six protons and eight neutrons.",
    )
    assert not _claim_is_supported("Carbon-14 has twelve neutrons.", "Carbon-14 has six protons and eight neutrons.")


@pytest.mark.parametrize(("statement", "quote"), [
    (
        "Plants require sunlight to make food.",
        "Plants need sunlight to make food.",
    ),
    (
        "Atomic number is the number of protons in an atom.",
        "The atomic number is the number of protons in an atom.",
    ),
    (
        "Carbon-14 has six protons and eight neutrons.",
        "Carbon-14 has six protons and eight neutrons.",
    ),
])
def test_grounded_claims_accept_exact_text_and_narrow_safe_paraphrases(statement, quote):
    assert _claim_is_supported(statement, quote)


@pytest.mark.parametrize(("statement", "quote"), [
    # Negation and polarity reversals.
    ("Plants do not need sunlight to make food.", "Plants need sunlight to make food."),
    # Reversed comparison.
    (
        "Carbon-14 has fewer neutrons than Carbon-12.",
        "Carbon-12 has fewer neutrons than Carbon-14.",
    ),
    # Reversed causality.
    (
        "Food helps plants make sunlight.",
        "Sunlight helps plants make food.",
    ),
    # Incorrect number and unit.
    ("The solution is heated to 90 degrees Celsius.", "The solution is heated to 80 degrees Celsius."),
    # Unsupported fact and example.
    (
        "Plants release oxygen during photosynthesis.",
        "Photosynthesis converts sunlight into glucose.",
    ),
    (
        "For example, copper wires conduct electricity.",
        "Metals conduct electricity because electrons move through the material.",
    ),
    # Correct terminology with an unsupported relationship.
    (
        "Atomic number is the number of neutrons in an atom.",
        "Atomic number is the number of protons in an atom.",
    ),
])
def test_grounded_claims_reject_contradictions_and_unsupported_facts(statement, quote):
    assert not _claim_is_supported(statement, quote)


def test_grounded_answer_with_wrong_explanation_is_rejected_even_when_quote_is_valid():
    quote = "Plants need sunlight to make food."
    candidate = {
        "chunk": SimpleNamespace(page_number=2, chunk_text=quote),
        "version": SimpleNamespace(extracted_pages=[{"page": 2, "text": quote}]),
    }
    proposal = _GeneratedAnswer.model_validate({
        "claims": [{
            "reference": 1,
            "text": "Plants do not need sunlight to make food.",
            "quote": quote,
        }],
    })
    with pytest.raises(ValueError, match="not supported"):
        _validate_generated_claims(proposal, [candidate], "How do plants make food?")


def test_generated_claims_keep_individual_citations_and_no_claim_is_safe():
    first = "Plants need sunlight to make food."
    second = "Photosynthesis converts sunlight into glucose."
    candidates = [
        {
            "chunk": SimpleNamespace(page_number=1, chunk_text=first),
            "version": SimpleNamespace(extracted_pages=[{"page": 1, "text": first}]),
        },
        {
            "chunk": SimpleNamespace(page_number=4, chunk_text=second),
            "version": SimpleNamespace(extracted_pages=[{"page": 4, "text": second}]),
        },
    ]
    proposal = _GeneratedAnswer.model_validate({
        "claims": [
            {"reference": 1, "text": "Plants require sunlight to make food.", "quote": first},
            {"reference": 2, "text": second, "quote": second},
        ],
    })
    blocks = _validate_generated_claims(proposal, candidates, "How do plants make food?")
    assert [block.citations for block in blocks] == [[1], [2]]
    assert _validate_generated_claims(_GeneratedAnswer.model_validate({"claims": []}), candidates) == []


def test_reindex_snapshot_fence_rejects_concurrent_source_changes():
    initial = datetime(2026, 11, 22, tzinfo=UTC)
    snapshot = (12, initial, "ready", 3, "a" * 64, "approved")
    current = SimpleNamespace(
        id=12,
        updated_at=initial,
        ingestion_status="ready",
        ingestion_attempts=3,
        content_sha256="a" * 64,
        review_status="approved",
    )
    assert _same_syllabus_index_snapshot(current, snapshot)
    current.review_status = "revoked"
    assert not _same_syllabus_index_snapshot(current, snapshot)


def test_mapping_coverage_requires_query_concept_match_and_cited_mapping_quote():
    quote = "Atomic number is the number of protons in an atom."
    assert _mapping_supports_cited_topic("What is atomic number?", "Atomic Number", quote, f"Example: {quote}")
    assert not _mapping_supports_cited_topic("photosynthesis", "Atomic Number", quote, f"Example: {quote}")
    assert not _mapping_supports_cited_topic("atomic number", "Atomic Number", quote, "A different passage on that page.")
    assert not _query_matches_concept("carbon isotopes", "Chemistry / Isotopes")
    assert not _query_matches_concept("carbon isotopes", "Cell division")
    assert _literal_like_pattern("%_\\") == "%\\%\\_\\\\%"


def test_generated_citations_cannot_reference_a_different_excerpt():
    answer = _GeneratedAnswer.model_validate({
        "explanation": "Unsupported reference.",
        "claims": [{"reference": 2, "text": "Unsupported.", "quote": "A sufficiently long quote."}],
    })
    with pytest.raises(ValueError, match="unknown excerpt"):
        _validate_generated_claims(answer, [{"chunk": SimpleNamespace(page_number=1, chunk_text="x"), "version": SimpleNamespace(extracted_pages=[])}])


def test_grounded_explanation_is_limited_to_four_claim_blocks():
    claim = {"reference": 1, "text": "A concise supported claim.", "quote": "A sufficiently long source quote."}
    with pytest.raises(ValidationError):
        _GeneratedAnswer.model_validate({"explanation": "Concise explanation.", "claims": [claim] * 5})


def test_syllabus_coverage_requires_reviewed_mapping_and_distinguishes_other_syllabus():
    coverage = _classify_source_coverage(
        {(1, 10), (1, 11), (2, 11), (3, 10), (4, 10)},
        [
            (1, 10, 9, 10, "official", "syllabus"),
            (2, 11, 11, 11, "supplementary", "resource_book"),
            # A resource book cannot upgrade a mention to official coverage.
            (3, 10, 10, 10, "official", "resource_book"),
        ],
        selected_curriculum_id=None,
    )

    assert coverage == {
        (1, 10): "other_approved_syllabus",
        (1, 11): "unverified",
        (2, 11): "supplementary",
        (3, 10): "supplementary",
        (4, 10): "unverified",
    }
    assert _classify_source_coverage({(1, 10), (1, 11)}, [(1, 10, 9, 10, "official", "syllabus")], 10) == {
        (1, 10): "confirmed_selected_syllabus",
        (1, 11): "unverified",
    }


def test_mapping_uniqueness_applies_only_while_pending_or_approved():
    index = next(
        item for item in StudySyllabusConceptMapping.__table__.indexes
        if item.name == "uq_st_syllabus_mapping_active_evidence"
    )
    assert index.unique is True
    assert str(index.dialect_options["postgresql"]["where"]) == "status IN ('pending_review', 'approved')"


@pytest.mark.asyncio
async def test_sources_only_explore_search_keeps_membership_gate_and_skips_providers(monkeypatch):
    from src.services.studytomy import syllabus_library as library

    checks = []

    async def require_membership(actor_id, org_id, db):
        checks.append(("membership", actor_id, org_id))

    async def published_curriculum(db, org, revision):
        return None

    async def launch_subject_scope(db, org):
        return frozenset({"english", "maths", "science"})

    async def retrieve(db, org, command, *, semantic, selected, subject_scope):
        assert not semantic
        assert selected is None
        assert subject_scope == frozenset({"english", "maths", "science"})
        checks.append(("retrieve", org.id, command.query))
        return []

    async def unexpected_ai_call(*args, **kwargs):
        pytest.fail("Sources-only practice must not call AI services")

    monkeypatch.setattr(library, "require_org_membership", require_membership)
    monkeypatch.setattr(library, "_active_launch_subject_scope", launch_subject_scope)
    monkeypatch.setattr(library, "_published_curriculum", published_curriculum)
    monkeypatch.setattr(library, "_retrieve", retrieve)
    monkeypatch.setattr(library, "_current_ai_consent", unexpected_ai_call)
    monkeypatch.setattr(library, "_answer", unexpected_ai_call)
    response = await library.explore_topic(
        None, SimpleNamespace(id=7), SimpleNamespace(id=12),
        ExploreTopicRequest(query="photosynthesis", sources_only=True),
    )

    assert checks == [("membership", 12, 7), ("retrieve", 7, "photosynthesis")]
    assert response.status == "insufficient_evidence"
    assert response.sources == []


@pytest.mark.asyncio
async def test_explore_topic_rejects_selected_curriculum_outside_launch_scope(monkeypatch):
    from src.services.studytomy import syllabus_library as library

    monkeypatch.setattr(library, "require_org_membership", AsyncMock())
    monkeypatch.setattr(
        library,
        "_active_launch_subject_scope",
        AsyncMock(return_value=frozenset({"english", "maths", "science"})),
    )
    monkeypatch.setattr(
        library,
        "_published_curriculum",
        AsyncMock(return_value=SimpleNamespace(uuid="history", subject="History")),
    )
    retrieve = AsyncMock(side_effect=AssertionError("retrieval must be blocked"))
    monkeypatch.setattr(library, "_retrieve", retrieve)

    with pytest.raises(HTTPException) as error:
        await library.explore_topic(
            SimpleNamespace(),
            SimpleNamespace(id=7),
            SimpleNamespace(id=12),
            ExploreTopicRequest(
                query="History dates",
                search_scope="selected_syllabus",
                selected_curriculum_uuid="history",
            ),
        )

    assert error.value.status_code == 404
    retrieve.assert_not_awaited()


@pytest.mark.asyncio
@pytest.mark.parametrize("denial", [None, "supervised", "source", "assessment", "model", "exhausted"])
async def test_syllabus_ai_requires_exact_policy_and_available_allowance(monkeypatch, denial):
    from unittest.mock import AsyncMock, Mock

    from src.services.studytomy import syllabus_library as library

    fingerprint = "a" * 64
    rules = {
        "supervision": "supervised_only" if denial == "supervised" else "independent",
        "materials": {"curriculum_uuid": "revision-1", "source_version_uuids": ["source-1"]},
        "usage_limits": 3,
        "review": {"provider": "google", "model": "approved-model", "embedding_space": fingerprint},
    }
    policy = SimpleNamespace(specified_value=lambda area: {"syllabus_exploration": rules[area]})
    monkeypatch.setattr(library, "StudyPolicyBody", SimpleNamespace(model_validate=lambda _: policy))
    monkeypatch.setattr(library, "_active_policy", AsyncMock(return_value=SimpleNamespace(body={})))
    monkeypatch.setattr(library, "has_current_consent_scope", AsyncMock(return_value=True))
    monkeypatch.setattr(library, "is_protected_studytomy_learner", AsyncMock(return_value=True))
    monkeypatch.setattr(library, "ai_block_reason", lambda *_: None)
    monkeypatch.setattr(library, "get_learnhouse_config", lambda: SimpleNamespace(
        ai_config=SimpleNamespace(provider="google", base_url=None)
    ))
    monkeypatch.setattr(library, "embedding_provenance", lambda: (fingerprint, {}))
    monkeypatch.setattr(library, "resolve_model_for_org", AsyncMock(
        return_value="other-model" if denial == "model" else "approved-model"
    ))
    consume = Mock(return_value=denial != "exhausted")
    monkeypatch.setattr(library, "_consume_exploration_allowance", consume)
    db = SimpleNamespace(execute=AsyncMock(side_effect=[
        SimpleNamespace(scalar_one_or_none=lambda: SimpleNamespace(id=42)),
        SimpleNamespace(scalar_one_or_none=lambda: 17 if denial == "assessment" else None),
        SimpleNamespace(scalar_one_or_none=lambda: {}),
    ]))
    command = ExploreTopicRequest(
        query="Equivalent fractions",
        search_scope="selected_syllabus",
        selected_curriculum_uuid="revision-1",
        source_version_uuids=["outside-approval" if denial == "source" else "source-1"],
    )
    allowed, reason = await library._current_ai_consent(
        db, SimpleNamespace(id=7), SimpleNamespace(id=12), command, consume_allowance=True
    )
    assert allowed is (denial is None)
    assert (reason is None) is allowed
    if denial in (None, "exhausted"):
        consume.assert_called_once_with(7, 12, 3)
    else:
        consume.assert_not_called()


async def test_embedding_batch_reuses_current_space_and_deduplicates_new_text(monkeypatch):
    from unittest.mock import AsyncMock

    from src.services.studytomy import syllabus_library as library

    existing = [1.0] + [0.0] * 767
    new = [0.0, 1.0] + [0.0] * 766
    provider = AsyncMock(return_value=[new])
    monkeypatch.setattr(library, "generate_embeddings", provider)
    monkeypatch.setattr(library, "embedding_provenance", lambda: ("space", {"dimensions": 768}))
    chunks = [(1, 0, "unchanged"), (2, 0, "new"), (3, 0, "new")]
    space, result = await library._embedding_batch(chunks, reuse=("space", {"unchanged": existing}))
    provider.assert_awaited_once_with(["new"])
    assert space == "space" and result == [existing, new, new]


async def test_cancelled_pdf_write_settles_before_storage_cleanup(monkeypatch):
    import asyncio
    from threading import Event

    from src.services.studytomy import syllabus_library as library

    loop = asyncio.get_running_loop()
    started = asyncio.Event()
    finish = Event()
    written = Event()

    def write_file(_reference, _data):
        loop.call_soon_threadsafe(started.set)
        assert finish.wait(timeout=5)
        written.set()
        return True

    monkeypatch.setattr(library, "write_file_content", write_file)
    task = asyncio.create_task(library._write_syllabus_pdf("private-test.pdf", b"synthetic"))
    try:
        await asyncio.wait_for(started.wait(), timeout=5)
        task.cancel()
        await asyncio.sleep(0)
        assert not task.done()
    finally:
        finish.set()
        with pytest.raises(asyncio.CancelledError):
            await task
    assert written.is_set()
