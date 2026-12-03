"""Learner-independent coverage for scoped curriculum authors and reviewers."""

from collections import Counter, defaultdict
from datetime import UTC, datetime

from fastapi import HTTPException, Request
from pydantic import BaseModel
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.studytomy.adaptive import StudyConcept
from src.db.studytomy.adaptive_items import StudyItemRevision
from src.db.studytomy.governance import StudyPolicyBody, StudyPolicyKey
from src.db.users import PublicUser
from src.services.studytomy.adaptive_curriculum_review import (
    _authorize_preview, _locked_revision, _mappings, _stale_mapping_uuids,
)
from src.services.studytomy.exam_paper_contract import exam_bank_approvals
from src.services.studytomy.exam_papers import reviewed_exam_questions
from src.services.studytomy.learners import _current_policies


class ConceptCoverage(BaseModel):
    concept_uuid: str
    title: str
    teaching_lessons: int
    practice_lessons: int
    review_lessons: int
    changed_mappings: int
    published_question_families: int
    reviewed_exam_questions: int | None


class CurriculumCoverageRead(BaseModel):
    curriculum_uuid: str
    concepts: list[ConceptCoverage]


async def read_curriculum_coverage(
    request: Request, db: AsyncSession, org: Organization, actor: PublicUser, revision_uuid: str,
) -> CurriculumCoverageRead:
    revision = await _locked_revision(db, org, revision_uuid)
    await _authorize_preview(request, db, org, actor, revision.owner_course_uuid)
    mappings = [mapping for mapping in await _mappings(db, revision) if not mapping.archived]
    for course_uuid in sorted({mapping.course_uuid for mapping in mappings} - {revision.owner_course_uuid}):
        await _authorize_preview(request, db, org, actor, course_uuid)
    stale = await _stale_mapping_uuids(db, org, mappings)
    concepts = (await db.exec(select(StudyConcept).where(
        StudyConcept.org_id == org.id, StudyConcept.curriculum_revision_id == revision.id,
        StudyConcept.archived.is_(False),
    ).order_by(StudyConcept.sequence, StudyConcept.code))).all()
    if not concepts:
        return CurriculumCoverageRead(curriculum_uuid=revision.uuid, concepts=[])

    current_lessons = defaultdict(set)
    changed = Counter()
    for mapping in mappings:
        if mapping.uuid in stale:
            changed[mapping.concept_id] += 1
        else:
            current_lessons[(mapping.concept_id, mapping.usage)].add(mapping.activity_id)

    item = StudyItemRevision
    families = defaultdict(set)
    for concept_id, family in (await db.exec(select(item.concept_id, item.item_family_uuid).where(
        item.org_id == org.id, item.curriculum_revision_id == revision.id,
        item.course_uuid == revision.owner_course_uuid, item.status == "published",
    ))).all():
        families[concept_id].add(family)

    course = await db.scalar(select(Course).where(
        Course.org_id == org.id, Course.course_uuid == revision.owner_course_uuid,
        Course.studytomy_managed.is_(True), Course.public.is_(False), Course.published.is_(False),
        Course.open_to_contributors.is_(False),
    ))
    exam_counts = await _exam_coverage(db, org, course, revision.uuid)
    return CurriculumCoverageRead(curriculum_uuid=revision.uuid, concepts=[
        ConceptCoverage(
            concept_uuid=concept.uuid, title=concept.title,
            teaching_lessons=len(current_lessons[(concept.id, "teach")]),
            practice_lessons=len(current_lessons[(concept.id, "practice")]),
            review_lessons=len(current_lessons[(concept.id, "review")]),
            changed_mappings=changed[concept.id],
            published_question_families=len(families[concept.id]),
            reviewed_exam_questions=exam_counts[concept.uuid] if exam_counts is not None else None,
        ) for concept in concepts
    ])


async def _exam_coverage(
    db: AsyncSession, org: Organization, course: Course | None, curriculum_uuid: str,
) -> Counter | None:
    if course is None:
        return None
    try:
        (rights,) = await _current_policies(db, org, (StudyPolicyKey.D_16,), datetime.now(UTC))
        bank = exam_bank_approvals(StudyPolicyBody.model_validate(rights.body), course.course_uuid)
    except HTTPException as error:
        if error.status_code != 409:
            raise
        return None
    except ValueError:
        return None
    return Counter([
        approval.concept_uuid
        async for _, _, approval in reviewed_exam_questions(db, course, curriculum_uuid, bank)
    ])
