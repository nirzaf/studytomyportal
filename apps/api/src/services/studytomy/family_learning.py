"""Guardian-facing learning summaries gated by explicit relationship authority."""

from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy import exists, select
from sqlalchemy.orm import aliased
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.organizations import Organization
from src.db.studytomy.adaptive import StudyCurriculumRevision
from src.db.studytomy.adaptive_reports import StudyProgressReport, StudyReportRecipient
from src.db.studytomy.family import (
    StudyGuardianStudyPath,
    StudyGuardianStudyPathPage,
    StudyGuardianStudyPathStep,
    StudyLearnerControlMode,
    StudyLearnerProfile,
    StudyLearnerProfileStatus,
    StudyRelationship,
    StudyRelationshipStatus,
)
from src.db.studytomy.operations import (
    StudyOutboxPurpose,
    StudyOutboxRecord,
    StudyOutboxTemplate,
)
from src.db.users import PublicUser, User
from src.services.demo.flags import is_demo_email
from src.services.studytomy.adaptive_reports import (
    _guardian_study_step_projection,
    _published_report_context,
)
from src.services.studytomy.authority import (
    GUARDIAN_STUDY_PATH_SCOPE,
    has_active_guardian_scope,
)
from src.services.studytomy.report_notifications import _approved_email

_REPORT_PROJECTION = "adaptive_report_summary"
_REPORT_EMAIL_SCOPE = "adaptive_report_email"
_PAGE_SIZE_MAX = 20
_OFFSET_MAX = 10_000


def _email_status(record: StudyOutboxRecord | None, *, available: bool) -> str:
    if not available:
        return "not_available"
    if record is None:
        return "not_requested"
    if record.status in {"queued", "leased", "retry"}:
        return "queued"
    if record.status == "sent":
        # The provider accepted the message; this does not prove delivery.
        return "provider_accepted"
    if record.status in {"reconciliation_required", "dead_letter"}:
        return "needs_review"
    return "not_available"


async def list_my_guardian_study_paths(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    *,
    offset: int = 0,
    limit: int = 20,
) -> StudyGuardianStudyPathPage:
    if offset < 0 or offset > _OFFSET_MAX or limit < 1 or limit > _PAGE_SIZE_MAX:
        raise HTTPException(status_code=422, detail="The requested page is outside the allowed range.")

    now = datetime.now(UTC)
    recipient = StudyReportRecipient
    report = StudyProgressReport
    profile = StudyLearnerProfile
    relationship = StudyRelationship
    curriculum = StudyCurriculumRevision
    successor = aliased(StudyProgressReport)
    candidates = (
        await db.execute(
            select(recipient, report, profile, relationship, curriculum)
            .join(report, report.id == recipient.report_id)
            .join(profile, profile.id == report.learner_profile_id)
            .join(relationship, relationship.id == recipient.relationship_id)
            .join(curriculum, curriculum.id == report.curriculum_revision_id)
            .where(
                recipient.org_id == org.id,
                recipient.recipient_user_id == actor.id,
                recipient.recipient_capacity == "guardian_authority",
                recipient.projection == _REPORT_PROJECTION,
                recipient.available_at <= now,
                report.org_id == org.id,
                report.status == "published",
                report.next_steps.is_not(None),
                profile.org_id == org.id,
                profile.status == StudyLearnerProfileStatus.ACTIVE.value,
                profile.control_mode == StudyLearnerControlMode.DEPENDENT.value,
                relationship.org_id == org.id,
                relationship.learner_profile_id == profile.id,
                relationship.adult_user_id == actor.id,
                relationship.relationship_type == "guardian",
                relationship.status == StudyRelationshipStatus.ACCEPTED.value,
                relationship.valid_from <= now,
                relationship.valid_to > now,
                curriculum.org_id == org.id,
                ~exists().where(
                    successor.org_id == report.org_id,
                    successor.uuid == report.uuid,
                    successor.version > report.version,
                ),
            )
            .order_by(report.period_to.desc(), report.created_at.desc(), report.uuid)
            .offset(offset)
            .limit(limit + 1)
        )
    ).all()

    page_candidates = candidates[:limit]
    next_offset = offset + limit if len(candidates) > limit else None
    guardian = await db.get(User, int(actor.id))
    email_identity_available = bool(
        guardian is not None
        and guardian.email_verified
        and guardian.email
        and not is_demo_email(guardian.email)
    )
    try:
        email_policy_available = await _approved_email(db, org, now)
    except HTTPException:
        email_policy_available = False

    items: list[StudyGuardianStudyPath] = []
    for recipient_row, report_row, profile_row, relationship_row, curriculum_row in page_candidates:
        binding = (relationship_row.relationship_uuid, int(recipient_row.grant_version))
        authorized = await _published_report_context(
            db, org, actor, report_row, curriculum_row.uuid, now
        )
        if authorized is None:
            continue
        if not await has_active_guardian_scope(
            db,
            org,
            profile_row,
            int(actor.id),
            GUARDIAN_STUDY_PATH_SCOPE,
            now=now,
            relationship_binding=binding,
        ):
            continue
        _, _, course = authorized
        learner = await db.get(User, int(profile_row.user_id))
        if learner is None:
            continue

        # Deliberately omit the learner-only lesson target and any evidence.
        steps = [
            StudyGuardianStudyPathStep(concept_title=title, action=action)
            for title, action in _guardian_study_step_projection(
                report_row.summary, report_row.next_steps
            )
        ]
        if not steps:
            continue

        email_available = False
        if email_identity_available and email_policy_available:
            email_available = await has_active_guardian_scope(
                db,
                org,
                profile_row,
                int(actor.id),
                _REPORT_EMAIL_SCOPE,
                now=now,
                relationship_binding=binding,
            )
        delivery = None
        if email_available:
            delivery = (
                await db.execute(
                    select(StudyOutboxRecord).where(
                        StudyOutboxRecord.org_id == org.id,
                        StudyOutboxRecord.recipient_user_id == actor.id,
                        StudyOutboxRecord.purpose == StudyOutboxPurpose.PROGRESS_REPORT.value,
                        StudyOutboxRecord.template_key == StudyOutboxTemplate.GUARDIAN_WELCOME.value,
                        StudyOutboxRecord.resource_kind == "progress_report",
                        StudyOutboxRecord.resource_uuid == report_row.uuid,
                        StudyOutboxRecord.resource_version == report_row.version,
                    )
                )
            ).scalar_one_or_none()
        email_status = _email_status(delivery, available=email_available)
        items.append(
            StudyGuardianStudyPath(
                report_uuid=report_row.uuid,
                report_version=report_row.version,
                learner_first_name=learner.first_name,
                course_title=course.name,
                period_from=report_row.period_from,
                period_to=report_row.period_to,
                steps=steps,
                email_status=email_status,
                can_request_email=email_available and delivery is None,
            )
        )

    return StudyGuardianStudyPathPage(items=items, next_offset=next_offset)
