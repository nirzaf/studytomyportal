"""Course-scoped staff navigation for adaptive configuration."""

from typing import Literal

from fastapi import HTTPException, Request
from pydantic import BaseModel
from sqlalchemy import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.activities import Activity, ActivitySubTypeEnum
from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.studytomy.adaptive import StudyConcept, StudyCurriculumRevision
from src.db.studytomy.adaptive_diagnostics import StudyDiagnosticRevision
from src.db.studytomy.adaptive_items import StudyItemRevision
from src.db.users import PublicUser
from src.security.org_auth import verify_org_admin
from src.security.rbac import AccessAction, AccessContext, check_resource_access
from src.security.studytomy_access import (
    StudytomyCapabilityName,
    authorize_studytomy_staff_action,
    evaluate_studytomy_staff_access,
)
from src.services.studytomy.adaptive_access import adaptive_enabled, authorize_adaptive_course_editor


class DefinitionChoice(BaseModel):
    uuid: str
    label: str
    version: int
    status: Literal["draft", "published", "retired"]
    curriculum_uuid: str
    concept_uuid: str | None = None
    independent: bool = False
    content_digest: str | None = None


class ConceptChoice(BaseModel):
    uuid: str
    title: str
    curriculum_uuid: str


class ActivityChoice(BaseModel):
    uuid: str
    name: str
    version: int


class AdaptiveConfiguration(BaseModel):
    can_author: bool
    can_review: bool
    can_view_topic_timeline: bool
    can_view_staff_mastery: bool
    can_review_reports: bool
    curricula: list[DefinitionChoice]
    concepts: list[ConceptChoice]
    items: list[DefinitionChoice]
    diagnostics: list[DefinitionChoice]
    activities: list[ActivityChoice]


async def _has_course_workspace_scope(
    request: Request, db: AsyncSession, org: Organization, actor: PublicUser,
    course_uuid: str, capability: StudytomyCapabilityName,
) -> bool:
    scope = await evaluate_studytomy_staff_access(
        db, actor, org, capability,
        target_scope_kind="course", target_resource_uuid=course_uuid,
    )
    if not scope.allowed:
        return False
    access = await check_resource_access(
        request, db, actor, course_uuid, AccessAction.UPDATE,
        context=AccessContext.DASHBOARD, raise_on_deny=False,
    )
    return access.allowed


async def _has_topic_timeline_pdf(
    db: AsyncSession, org: Organization, actor: PublicUser, course: Course,
) -> bool:
    candidates = select(Activity.id).where(
        Activity.org_id == org.id,
        Activity.course_id == course.id,
        Activity.activity_sub_type == ActivitySubTypeEnum.SUBTYPE_DOCUMENT_PDF,
    )
    try:
        await verify_org_admin(actor.id, org.id, db)
    except HTTPException as error:
        if error.status_code not in (403, 404):
            raise
        candidates = candidates.where(
            Activity.extra_metadata["studytomy_pdf_creator_uuid"].as_string() == actor.user_uuid,
        )
    return (await db.execute(candidates.limit(1))).scalar_one_or_none() is not None


async def get_adaptive_configuration(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    course_uuid: str,
) -> AdaptiveConfiguration:
    course = (
        await db.execute(
            select(Course).where(
                Course.course_uuid == course_uuid,
                Course.org_id == org.id,
            )
        )
    ).scalar_one_or_none()
    if course is None:
        raise HTTPException(404, "Course not found.")
    enabled = await adaptive_enabled(db, org)
    can_view_staff_mastery = enabled and await _has_course_workspace_scope(
        request, db, org, actor, course_uuid, StudytomyCapabilityName.ASSESSMENT_MODERATION,
    )
    can_view_topic_timeline = (
        can_view_staff_mastery and course.studytomy_managed and await _has_topic_timeline_pdf(db, org, actor, course)
    )
    can_review_reports = enabled and await _has_course_workspace_scope(
        request, db, org, actor, course_uuid, StudytomyCapabilityName.PROGRESS_REPORT_REVIEW,
    )
    can_author = can_review = False
    try:
        await authorize_adaptive_course_editor(request, db, org, actor, course_uuid)
        can_author = True
    except HTTPException as error:
        if error.status_code not in (403, 404):
            raise
    try:
        await authorize_studytomy_staff_action(
            db,
            actor,
            org,
            StudytomyCapabilityName.CONTENT_RELEASE_REVIEW,
            target_scope_kind="course",
            target_resource_uuid=course_uuid,
            hide_existence_on_denial=True,
        )
        can_review = True
    except HTTPException as error:
        missing_review_policy = (
            error.status_code == 409
            and isinstance(error.detail, dict)
            and error.detail.get("code") == "POLICY_NOT_APPROVED"
        )
        if error.status_code not in (403, 404) and not (
            (can_author or can_view_staff_mastery or can_review_reports) and missing_review_policy
        ):
            raise
    can_configure = can_author or can_review
    if not (can_configure or can_view_staff_mastery or can_review_reports):
        raise HTTPException(404, "Course not found.")

    definitions = []
    if can_configure or can_view_staff_mastery or can_review_reports:
        revisions = select(StudyCurriculumRevision).where(
            StudyCurriculumRevision.org_id == org.id,
            StudyCurriculumRevision.owner_course_uuid == course_uuid,
        )
        if not can_configure:
            revisions = revisions.where(StudyCurriculumRevision.status.in_(("published", "retired")))
        definitions = (await db.execute(revisions.order_by(StudyCurriculumRevision.id.desc()))).scalars().all()
    curricula = [
        DefinitionChoice(
            uuid=row.uuid,
            label=f"{row.subject} · {row.level} · v{row.revision}",
            version=row.version,
            status=row.status,
            curriculum_uuid=row.uuid,
            content_digest=row.content_digest if can_configure else None,
        )
        for row in definitions
    ]
    if not can_configure:
        return AdaptiveConfiguration(
            can_author=False, can_review=False, can_view_topic_timeline=can_view_topic_timeline,
            can_view_staff_mastery=can_view_staff_mastery,
            can_review_reports=can_review_reports, curricula=curricula,
            concepts=[], items=[], diagnostics=[], activities=[],
        )

    by_id = {revision.id: revision.uuid for revision in definitions}
    concepts = (
        (
            await db.execute(
                select(StudyConcept)
                .where(
                    StudyConcept.org_id == org.id,
                    StudyConcept.curriculum_revision_id.in_(by_id),
                    StudyConcept.archived.is_(False),
                )
                .order_by(StudyConcept.sequence, StudyConcept.id)
            )
        )
        .scalars()
        .all()
    )
    items = (
        await db.execute(
            select(StudyItemRevision, StudyConcept.uuid)
            .join(
                StudyConcept,
                StudyConcept.id == StudyItemRevision.concept_id,
            )
            .where(
                StudyItemRevision.org_id == org.id,
                StudyItemRevision.curriculum_revision_id.in_(by_id),
                StudyItemRevision.course_uuid == course_uuid,
            )
            .order_by(StudyItemRevision.id.desc())
        )
    ).all()
    diagnostics = (
        (
            await db.execute(
                select(StudyDiagnosticRevision)
                .where(
                    StudyDiagnosticRevision.org_id == org.id,
                    StudyDiagnosticRevision.curriculum_revision_id.in_(by_id),
                )
                .order_by(StudyDiagnosticRevision.id.desc())
            )
        )
        .scalars()
        .all()
    )
    activities = []
    if can_author:
        activities = (
            (
                await db.execute(
                    select(Activity)
                    .where(
                        Activity.org_id == org.id,
                        Activity.course_id == course.id,
                    )
                    .order_by(Activity.name, Activity.id)
                )
            )
            .scalars()
            .all()
        )
    return AdaptiveConfiguration(
        can_author=can_author,
        can_review=can_review,
        can_view_topic_timeline=can_view_topic_timeline,
        can_view_staff_mastery=can_view_staff_mastery,
        can_review_reports=can_review_reports,
        curricula=curricula,
        concepts=[
            ConceptChoice(
                uuid=row.uuid,
                title=row.title,
                curriculum_uuid=by_id[row.curriculum_revision_id],
            )
            for row in concepts
        ],
        items=[
            DefinitionChoice(
                uuid=row.uuid,
                label=row.public_question["prompt"],
                version=row.version,
                status=row.status,
                curriculum_uuid=by_id[row.curriculum_revision_id],
                concept_uuid=concept_uuid,
                independent=row.source_exposure == "private_original",
                content_digest=row.content_digest,
            )
            for row, concept_uuid in items
        ],
        diagnostics=[
            DefinitionChoice(
                uuid=row.uuid,
                label=row.name,
                version=row.version,
                status=row.status,
                curriculum_uuid=by_id[row.curriculum_revision_id],
                content_digest=row.content_digest,
            )
            for row in diagnostics
        ],
        activities=[
            ActivityChoice(
                uuid=row.activity_uuid, name=row.name, version=row.current_version
            )
            for row in activities
        ],
    )
