"""Optional progress-report delivery through the shared durable outbox."""

import asyncio
from datetime import UTC, datetime
from html import escape
import re
from typing import Literal
from urllib.parse import urlencode, urlsplit

from fastapi import HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from sqlalchemy import and_, or_, select
from sqlmodel.ext.asyncio.session import AsyncSession
from starlette.concurrency import run_in_threadpool

from src.db.organizations import Organization
from src.db.studytomy.adaptive_reports import StudyProgressReport, StudyReportRecipient
from src.db.studytomy.family import (
    StudyGuardianWelcomeEmailRead,
    StudyLearnerControlMode,
    StudyLearnerProfile,
    StudyRelationship,
    StudySharingGrant,
)
from src.db.studytomy.governance import StudyPolicyKey
from src.db.studytomy.operations import (
    StudyOutboxPurpose,
    StudyOutboxRecord,
    StudyOutboxTemplate,
)
from src.db.users import PublicUser, User
from src.services.demo.flags import is_demo_email
from src.services.email.utils import get_org_signup_base_url, send_email
from src.services.studytomy.adaptive_diagnostics import _policy_body
from src.services.studytomy.adaptive_reports import (
    _guardian_study_step_projection,
    _latest_report,
    _published_report_context,
    _report_authority,
)
from src.services.studytomy.authority import GUARDIAN_STUDY_PATH_SCOPE, has_active_guardian_scope
from src.services.studytomy.errors import POLICY_NOT_APPROVED, studytomy_http_error
from src.services.studytomy.learners import _current_policies
from src.services.studytomy.outbox import enqueue_delivery
from src.services.studytomy.policies import lock_organization
from src.services.studytomy.sharing import current_independent_sharing_grant
from src.services.studytomy.worker import (
    DeliveryAuthorization,
    ProviderOutcomeUnknown,
    ProviderReceipt,
    run_delivery_batch,
)
from src.security.studytomy_access import (
    StudytomyCapabilityName,
    authorize_studytomy_staff_action,
)
from src.services.studytomy.business_events import append_business_event
from src.services.studytomy.errors import STALE_VERSION
from src.services.studytomy.idempotency import claim_idempotency, complete_idempotency

_EMAIL_SCOPE = "adaptive_report_email"
_SUMMARY_SCOPE = "adaptive_report_summary"
_PURPOSE = StudyOutboxPurpose.PROGRESS_REPORT
_SAFE_EVIDENCE_REFERENCE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$")
_SAFE_PROVIDER_REFERENCE = re.compile(r"^[A-Za-z0-9._:-]{1,160}$")
_REPORT_SEND_TIMEOUT_SECONDS = 30.0
_RECONCILIATION_SCAN_BATCH_SIZE = 50
_RECONCILIATION_MAX_BATCHES = 10


class ReportDeliveryStatus(BaseModel):
    status: str
    recipient_count: int


class ReportNotificationRead(BaseModel):
    uuid: str
    version: int
    available_count: int
    deliveries: list[ReportDeliveryStatus]


class OutboxReconciliationDecision(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(strict=True, ge=1)
    disposition: Literal["accepted", "known_unsent", "suppressed", "unknown"]
    evidence_reference: str = Field(min_length=1, max_length=120)
    provider_message_reference: str | None = Field(default=None, min_length=1, max_length=160)

    @field_validator("evidence_reference")
    @classmethod
    def evidence_reference_is_opaque(cls, value: str) -> str:
        normalized = value.strip()
        if not _SAFE_EVIDENCE_REFERENCE.fullmatch(normalized):
            raise ValueError("Use a bounded opaque evidence reference, not free text or a URL.")
        return normalized

    @field_validator("provider_message_reference")
    @classmethod
    def provider_reference_is_safe(cls, value: str | None) -> str | None:
        if value is not None and not _SAFE_PROVIDER_REFERENCE.fullmatch(value):
            raise ValueError("Provider reference must be bounded visible identifier text.")
        return value

    @model_validator(mode="after")
    def provider_reference_only_for_acceptance(self):
        if self.provider_message_reference is not None and self.disposition != "accepted":
            raise ValueError("A provider message reference is only valid for accepted outcomes.")
        return self


class OutboxReconciliationItem(BaseModel):
    uuid: str
    resource_uuid: str
    resource_version: int | None
    version: int
    status: str
    attempt_count: int
    last_error_code: str | None


class OutboxReconciliationPage(BaseModel):
    deliveries: list[OutboxReconciliationItem]
    next_cursor: str | None = None


class OutboxReconciliationResult(BaseModel):
    uuid: str
    version: int
    status: str
    attempt_count: int
    last_error_code: str | None


async def _outbox_report_scope(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    record: StudyOutboxRecord,
) -> tuple[StudyProgressReport, str]:
    if (
        record.org_id != org.id
        or record.purpose != _PURPOSE.value
        or record.resource_kind != "progress_report"
        or record.resource_version is None
    ):
        raise HTTPException(404, "Delivery reconciliation not found.")
    found = (
        await db.execute(
            select(StudyProgressReport, StudyLearnerProfile.learner_uuid, StudyLearnerProfile.user_id)
            .join(
                StudyLearnerProfile,
                StudyLearnerProfile.id == StudyProgressReport.learner_profile_id,
            )
            .where(
                StudyProgressReport.org_id == org.id,
                StudyProgressReport.uuid == record.resource_uuid,
                StudyProgressReport.version == record.resource_version,
                StudyLearnerProfile.org_id == org.id,
            )
        )
    ).one_or_none()
    if found is None:
        raise HTTPException(404, "Delivery reconciliation not found.")
    report, learner_uuid, learner_user_id = found
    for scope_kind, resource_uuid in (
        ("learner", learner_uuid),
        ("course", report.owner_course_uuid),
    ):
        await authorize_studytomy_staff_action(
            db,
            actor,
            org,
            StudytomyCapabilityName.PROGRESS_REPORT_REVIEW,
            target_scope_kind=scope_kind,
            target_resource_uuid=resource_uuid,
            subject_user_id=learner_user_id,
            hide_existence_on_denial=True,
        )
    return report, learner_uuid


async def list_outbox_reconciliation(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    *,
    limit: int = 25,
    after: str | None = None,
) -> OutboxReconciliationPage:
    if not 1 <= limit <= 50:
        raise HTTPException(422, "limit must be between 1 and 50")
    await lock_organization(db, org.id)
    cursor_updated_at: datetime | None = None
    cursor_id: int | None = None
    if after is not None:
        anchor = (
            await db.execute(
                select(StudyOutboxRecord).where(
                    StudyOutboxRecord.org_id == org.id,
                    StudyOutboxRecord.purpose == _PURPOSE.value,
                    StudyOutboxRecord.record_uuid == after,
                )
            )
        ).scalar_one_or_none()
        if anchor is None:
            raise HTTPException(422, "Invalid reconciliation cursor.")
        cursor_updated_at = anchor.updated_at
        cursor_id = anchor.id

    deliveries: list[OutboxReconciliationItem] = []
    last_scanned_uuid: str | None = None
    exhausted = False
    for _ in range(_RECONCILIATION_MAX_BATCHES):
        query = select(StudyOutboxRecord).where(
            StudyOutboxRecord.org_id == org.id,
            StudyOutboxRecord.purpose == _PURPOSE.value,
            StudyOutboxRecord.status == "reconciliation_required",
        )
        if cursor_updated_at is not None and cursor_id is not None:
            query = query.where(
                or_(
                    StudyOutboxRecord.updated_at > cursor_updated_at,
                    and_(
                        StudyOutboxRecord.updated_at == cursor_updated_at,
                        StudyOutboxRecord.id > cursor_id,
                    ),
                )
            )
        rows = (
            await db.execute(
                query.order_by(StudyOutboxRecord.updated_at, StudyOutboxRecord.id).limit(
                    _RECONCILIATION_SCAN_BATCH_SIZE
                )
            )
        ).scalars().all()
        if not rows:
            exhausted = True
            break
        for record in rows:
            cursor_updated_at = record.updated_at
            cursor_id = record.id
            last_scanned_uuid = record.record_uuid
            try:
                await _outbox_report_scope(db, org, actor, record)
            except HTTPException as error:
                if error.status_code in (403, 404):
                    continue
                raise
            deliveries.append(
                OutboxReconciliationItem(
                    uuid=record.record_uuid,
                    resource_uuid=record.resource_uuid,
                    resource_version=record.resource_version,
                    version=record.version,
                    status=record.status,
                    attempt_count=record.attempt_count,
                    last_error_code=record.last_error_code,
                )
            )
            if len(deliveries) >= limit:
                break
        if len(deliveries) >= limit:
            break
        if len(rows) < _RECONCILIATION_SCAN_BATCH_SIZE:
            exhausted = True
            break

    next_cursor = None
    if not exhausted and last_scanned_uuid is not None and cursor_updated_at is not None and cursor_id is not None:
        has_more = (
            await db.execute(
                select(StudyOutboxRecord.id)
                .where(
                    StudyOutboxRecord.org_id == org.id,
                    StudyOutboxRecord.purpose == _PURPOSE.value,
                    StudyOutboxRecord.status == "reconciliation_required",
                    or_(
                        StudyOutboxRecord.updated_at > cursor_updated_at,
                        and_(
                            StudyOutboxRecord.updated_at == cursor_updated_at,
                            StudyOutboxRecord.id > cursor_id,
                        ),
                    ),
                )
                .limit(1)
            )
        ).scalar_one_or_none()
        if has_more is not None:
            next_cursor = last_scanned_uuid
    return OutboxReconciliationPage(deliveries=deliveries, next_cursor=next_cursor)


async def reconcile_outbox_delivery(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    record_uuid: str,
    decision: OutboxReconciliationDecision,
    idempotency_key: str,
) -> OutboxReconciliationResult:
    await lock_organization(db, org.id)
    record = (
        await db.execute(
            select(StudyOutboxRecord)
            .where(
                StudyOutboxRecord.org_id == org.id,
                StudyOutboxRecord.record_uuid == record_uuid,
            )
            .with_for_update()
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if record is None:
        raise HTTPException(404, "Delivery reconciliation not found.")
    report, learner_uuid = await _outbox_report_scope(db, org, actor, record)
    operation = "studytomy.outbox.reconciled"
    request_payload = {
        "record_uuid": record_uuid,
        **decision.model_dump(mode="json"),
    }
    replay = await claim_idempotency(
        db,
        org_id=org.id,
        actor_user_id=actor.id,
        operation=operation,
        idempotency_key=idempotency_key,
        request_payload=request_payload,
    )
    if replay is not None:
        if replay.response_projection is None:
            raise HTTPException(409, "The original reconciliation response is unavailable.")
        return OutboxReconciliationResult.model_validate(replay.response_projection)
    if record.status != "reconciliation_required" or record.version != decision.expected_version:
        raise studytomy_http_error(
            409,
            STALE_VERSION,
            "The delivery changed after the reconciliation preview.",
        )

    now = datetime.now(UTC)
    if decision.disposition == "known_unsent":
        authorization = await revalidate_report_delivery(db, record)
        if not authorization.allowed:
            raise studytomy_http_error(
                409,
                "RECIPIENT_AUTHORITY_CHANGED",
                "The recipient or report is no longer authorized for retry.",
            )
        status = "retry"
        error_code = "PROVIDER_CONFIRMED_UNSENT"
    elif decision.disposition == "accepted":
        status = "sent"
        error_code = None
    elif decision.disposition == "suppressed":
        status = "suppressed"
        error_code = "RECONCILED_SUPPRESSED"
    else:
        status = "reconciliation_required"
        error_code = "PROVIDER_OUTCOME_UNKNOWN"

    before_state = {"status": record.status, "version": record.version}
    record.status = status
    record.version += 1
    record.lease_owner = None
    record.lease_expires_at = None
    record.last_error_code = error_code
    record.provider_message_reference = decision.provider_message_reference
    record.next_attempt_at = now if status == "retry" else record.next_attempt_at
    record.completed_at = now if status in {"sent", "suppressed"} else None
    record.updated_at = now
    await db.flush()
    await append_business_event(
        db,
        org_id=org.id,
        actor_user_id=actor.id,
        subject_uuid=learner_uuid,
        resource_kind="outbox_delivery",
        resource_uuid=record.record_uuid,
        action=operation,
        reason_code="OUTBOX_RECONCILIATION",
        before_state=before_state,
        after_state={
            "status": status,
            "version": record.version,
            "decision_code": decision.disposition,
            "evidence_reference": decision.evidence_reference,
        },
        policy_refs=list(record.policy_refs),
    )
    result = OutboxReconciliationResult(
        uuid=record.record_uuid,
        version=record.version,
        status=record.status,
        attempt_count=record.attempt_count,
        last_error_code=record.last_error_code,
    )
    await complete_idempotency(
        db,
        org_id=org.id,
        actor_user_id=actor.id,
        operation=operation,
        idempotency_key=idempotency_key,
        resource_kind="outbox_delivery",
        resource_uuid=record.record_uuid,
        response_status=200,
        response_projection=result.model_dump(mode="json"),
    )
    await db.commit()
    return result


def _delivery_status_for_report(status: str) -> str:
    """A provider acknowledgment is not proof the message was delivered."""
    return "provider_accepted" if status == "sent" else status


async def _approved_email(db: AsyncSession, org: Organization, now: datetime) -> bool:
    policies = await _current_policies(
        db, org, (StudyPolicyKey.D_12, StudyPolicyKey.D_13, StudyPolicyKey.D_18), now
    )
    uses = _policy_body(policies, StudyPolicyKey.D_12).specified_value(
        "information_uses"
    )
    records = _policy_body(policies, StudyPolicyKey.D_13).specified_value(
        "record_access"
    )
    terms = _policy_body(policies, StudyPolicyKey.D_18).specified_value(
        "customer_terms"
    )
    key = "progress_report_notifications"
    return (
        isinstance(uses, dict)
        and uses.get(key) == ["email"]
        and isinstance(records, dict)
        and records.get(key) == "authenticated_link_only"
        and isinstance(terms, dict)
        and terms.get(key) is True
    )


async def _eligible_recipient(
    db: AsyncSession,
    org: Organization,
    row: StudyProgressReport,
    recipient: StudyReportRecipient,
    revision_uuid: str,
    now: datetime,
    *,
    require_guardian_study_path: bool = False,
) -> tuple[User, StudySharingGrant] | None:
    user = (
        await db.execute(
            select(User)
            .where(User.id == recipient.recipient_user_id)
            .with_for_update()
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if (
        user is None
        or not user.email_verified
        or not user.email
        or is_demo_email(user.email)
    ):
        return None
    profile = await db.get(StudyLearnerProfile, row.learner_profile_id)
    if profile is None:
        return None
    if recipient.recipient_capacity == "guardian_authority":
        if (
            profile.control_mode != StudyLearnerControlMode.DEPENDENT.value
            or recipient.relationship_id is None
            or (
                require_guardian_study_path
                and recipient.projection != _SUMMARY_SCOPE
            )
        ):
            return None
        relationship = await db.get(StudyRelationship, recipient.relationship_id)
        if relationship is None or not await has_active_guardian_scope(
            db,
            org,
            profile,
            int(user.id),
            _EMAIL_SCOPE,
            now=now,
            relationship_binding=(
                relationship.relationship_uuid,
                int(recipient.grant_version),
            ),
        ):
            return None
        if require_guardian_study_path and (
            not _guardian_study_step_projection(row.summary, row.next_steps)
            or not await has_active_guardian_scope(
                db,
                org,
                profile,
                int(user.id),
                GUARDIAN_STUDY_PATH_SCOPE,
                now=now,
                relationship_binding=(
                    relationship.relationship_uuid,
                    int(recipient.grant_version),
                ),
            )
        ):
            return None
        actor = PublicUser.model_validate(user, from_attributes=True)
        context = await _published_report_context(db, org, actor, row, revision_uuid, now)
        return (user, relationship) if context is not None else None

    if require_guardian_study_path:
        return None

    grant = await current_independent_sharing_grant(
        db, org, profile, user.id, _EMAIL_SCOPE, now=now
    )
    if grant is None or (grant.id, grant.authority_version) != (
        recipient.sharing_grant_id,
        recipient.grant_version,
    ):
        return None
    actor = PublicUser.model_validate(user, from_attributes=True)
    context = await _published_report_context(db, org, actor, row, revision_uuid, now)
    return (user, grant) if context is not None else None


async def request_report_notification(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    report_uuid: str,
    expected_version: int | None = None,
) -> ReportNotificationRead:
    await lock_organization(db, org.id)
    now = datetime.now(UTC)
    row, learner_uuid, revision_uuid = await _latest_report(db, org, report_uuid)
    _, _, _, policy_ids = await _report_authority(
        request, db, org, actor, learner_uuid, revision_uuid, now
    )
    if expected_version is not None and row.version != expected_version:
        raise studytomy_http_error(
            409, "STALE_VERSION", "Reload the current published report."
        )
    if (
        row.status != "published"
        or row.policy_version_ids != policy_ids
        or not await _approved_email(db, org, now)
    ):
        raise studytomy_http_error(
            409,
            POLICY_NOT_APPROVED,
            "Report email requires an approved electronic notification policy and a current published report.",
        )
    recipients = (
        (
            await db.execute(
                select(StudyReportRecipient)
                .where(
                    StudyReportRecipient.org_id == org.id,
                    StudyReportRecipient.report_id == row.id,
                    StudyReportRecipient.available_at <= now,
                )
                .order_by(StudyReportRecipient.recipient_user_id)
            )
        )
        .scalars()
        .all()
    )
    status_counts: dict[str, int] = {}
    for recipient in recipients:
        current = await _eligible_recipient(db, org, row, recipient, revision_uuid, now)
        if current is None:
            status = "suppressed"
        else:
            user, authority = current
            authority_uuid = getattr(authority, "grant_uuid", None) or authority.relationship_uuid
            delivery, _ = await enqueue_delivery(
                db,
                org_id=org.id,
                recipient_user_id=user.id,
                purpose=_PURPOSE,
                resource_kind="progress_report",
                resource_uuid=row.uuid,
                resource_version=row.version,
                authority_reference_uuid=authority_uuid,
                policy_refs=policy_ids,
                created_by_user_id=actor.id,
                dedupe_key=f"{row.uuid}:{row.version}:{recipient.id}:report-email",
            )
            status = _delivery_status_for_report(delivery.status)
        status_counts[status] = status_counts.get(status, 0) + 1
    receipt = ReportNotificationRead(
        uuid=row.uuid,
        version=row.version,
        available_count=len(recipients),
        deliveries=[
            ReportDeliveryStatus(status=status, recipient_count=count)
            for status, count in sorted(status_counts.items())
        ],
    )
    await db.commit()
    return receipt


async def request_guardian_study_path_email(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    report_uuid: str,
    expected_version: int,
) -> StudyGuardianWelcomeEmailRead:
    """Queue one generic sign-in email after rechecking current guardian authority."""
    await lock_organization(db, org.id)
    now = datetime.now(UTC)
    row, _, revision_uuid = await _latest_report(db, org, report_uuid)
    context = await _published_report_context(db, org, actor, row, revision_uuid, now)
    if context is None:
        raise HTTPException(404, "Learning record not found.")
    profile, _, _ = context
    if (
        profile.control_mode != StudyLearnerControlMode.DEPENDENT.value
        or not _guardian_study_step_projection(row.summary, row.next_steps)
    ):
        raise HTTPException(404, "Learning record not found.")
    if row.version != expected_version:
        raise studytomy_http_error(
            409, STALE_VERSION, "Reload the current educator-reviewed study path."
        )

    recipient = (
        await db.execute(
            select(StudyReportRecipient)
            .where(
                StudyReportRecipient.org_id == org.id,
                StudyReportRecipient.report_id == row.id,
                StudyReportRecipient.recipient_user_id == actor.id,
                StudyReportRecipient.recipient_capacity == "guardian_authority",
                StudyReportRecipient.projection == _SUMMARY_SCOPE,
                StudyReportRecipient.available_at <= now,
            )
            .with_for_update()
        )
    ).scalar_one_or_none()
    if recipient is None or recipient.relationship_id is None:
        raise HTTPException(404, "Learning record not found.")
    relationship = await db.get(StudyRelationship, recipient.relationship_id)
    if relationship is None:
        raise HTTPException(404, "Learning record not found.")
    binding = (relationship.relationship_uuid, int(recipient.grant_version))
    for scope in (_SUMMARY_SCOPE, GUARDIAN_STUDY_PATH_SCOPE, _EMAIL_SCOPE):
        if not await has_active_guardian_scope(
            db,
            org,
            profile,
            int(actor.id),
            scope,
            now=now,
            relationship_binding=binding,
        ):
            raise HTTPException(404, "Learning record not found.")

    if not await _approved_email(db, org, now):
        raise studytomy_http_error(
            409,
            POLICY_NOT_APPROVED,
            "A current approved secure email notification policy is required.",
        )
    user = await db.get(User, int(actor.id))
    if user is None or not user.email_verified or not user.email or is_demo_email(user.email):
        raise studytomy_http_error(
            409,
            POLICY_NOT_APPROVED,
            "A verified email address is required for this notification.",
        )

    _, replay = await enqueue_delivery(
        db,
        org_id=org.id,
        recipient_user_id=int(actor.id),
        purpose=_PURPOSE,
        template=StudyOutboxTemplate.GUARDIAN_WELCOME,
        resource_kind="progress_report",
        resource_uuid=row.uuid,
        resource_version=row.version,
        authority_reference_uuid=relationship.relationship_uuid,
        policy_refs=row.policy_version_ids,
        created_by_user_id=int(actor.id),
        dedupe_key=f"{row.uuid}:{row.version}:{recipient.id}:guardian-welcome-email",
    )
    await db.commit()
    return StudyGuardianWelcomeEmailRead(
        report_uuid=row.uuid,
        report_version=row.version,
        status="already_requested" if replay else "queued",
    )


async def _dispatch_context(db: AsyncSession, record: StudyOutboxRecord):
    await lock_organization(db, record.org_id)
    org = await db.get(Organization, record.org_id)
    if (
        org is None
        or record.purpose != _PURPOSE.value
        or record.resource_kind != "progress_report"
        or record.template_key not in {
            StudyOutboxTemplate.PROGRESS_REPORT.value,
            StudyOutboxTemplate.GUARDIAN_WELCOME.value,
        }
    ):
        return None
    now = datetime.now(UTC)
    try:
        row, _, revision_uuid = await _latest_report(db, org, record.resource_uuid)
        approved = await _approved_email(db, org, now)
    except HTTPException as error:
        if error.status_code not in (403, 404, 409):
            raise
        return None
    if (
        not approved
        or row.status != "published"
        or row.version != record.resource_version
        or row.policy_version_ids != record.policy_refs
    ):
        return None
    recipient = (
        await db.execute(
            select(StudyReportRecipient).where(
                StudyReportRecipient.org_id == org.id,
                StudyReportRecipient.report_id == row.id,
                StudyReportRecipient.recipient_user_id == record.recipient_user_id,
                StudyReportRecipient.available_at <= now,
            )
        )
    ).scalar_one_or_none()
    if recipient is None:
        return None
    eligible = await _eligible_recipient(
        db,
        org,
        row,
        recipient,
        revision_uuid,
        now,
        require_guardian_study_path=(
            record.template_key == StudyOutboxTemplate.GUARDIAN_WELCOME.value
        ),
    )
    if eligible is None:
        return None
    authority_uuid = getattr(eligible[1], "grant_uuid", None) or eligible[1].relationship_uuid
    if authority_uuid != record.authority_reference_uuid:
        return None
    return org, row, eligible[0]


async def revalidate_report_delivery(
    db: AsyncSession, record: StudyOutboxRecord
) -> DeliveryAuthorization:
    context = await _dispatch_context(db, record)
    allowed = context is not None
    return DeliveryAuthorization(
        purpose_allowed=allowed,
        consent_current=allowed,
        relationship_current=allowed,
        resource_complete=allowed,
        resource_version=record.resource_version if allowed else None,
        denial_code=None if allowed else "REPORT_RECIPIENT_NOT_AUTHORIZED",
    )


async def send_report_delivery(
    db: AsyncSession,
    record: StudyOutboxRecord,
    authorization: DeliveryAuthorization,
    provider_idempotency_key: str,
) -> ProviderReceipt:
    if not authorization.allowed:
        raise ProviderOutcomeUnknown
    org, row, user = await _dispatch_context(db, record) or (None, None, None)
    if org is None or row is None or user is None:
        raise ProviderOutcomeUnknown
    origin = await get_org_signup_base_url(org.slug, db_session=db, org_id=org.id)
    if urlsplit(origin).scheme != "https":
        raise ProviderOutcomeUnknown
    if record.template_key == StudyOutboxTemplate.GUARDIAN_WELCOME.value:
        href = f"{origin.rstrip('/')}/account/family"
        subject = "A family study path is ready"
        html_body = (
            "<p>An educator-reviewed family study path is available in Studytomy Portal.</p>"
            f'<p><a href="{escape(href, quote=True)}">Sign in to view the study steps</a>.</p>'
        )
    else:
        href = f"{origin.rstrip('/')}/account/reports?{urlencode({'report': row.uuid})}"
        subject = "A progress report is available"
        html_body = f'<p><a href="{escape(href, quote=True)}">Sign in to view the progress report</a>.</p>'
    try:
        result = await asyncio.wait_for(
            run_in_threadpool(
                send_email,
                user.email,
                subject,
                html_body,
                single_attempt=True,
                provider_idempotency_key=provider_idempotency_key,
            ),
            timeout=_REPORT_SEND_TIMEOUT_SECONDS,
        )
    except TimeoutError as error:
        # A timed-out synchronous email call may still complete at the provider.
        # Treat it as unknown so operator reconciliation runs before any retry.
        raise ProviderOutcomeUnknown from error
    if isinstance(result, dict):
        reference = result.get("id")
        if isinstance(reference, str) and reference:
            return ProviderReceipt(accepted=True, message_reference=reference)
        # The SMTP adapter confirms acceptance for this recipient without a
        # provider message ID. A missing ID in any other shape is ambiguous.
        if "id" in result and reference is None and result.get("to") == user.email.strip():
            return ProviderReceipt(accepted=True)
    return ProviderReceipt(accepted=False)


async def run_report_delivery_batch(
    db: AsyncSession, *, worker_id: str, limit: int = 25
):
    return await run_delivery_batch(
        db,
        worker_id=worker_id,
        limit=limit,
        purpose=_PURPOSE,
        revalidate=revalidate_report_delivery,
        send=send_report_delivery,
    )
