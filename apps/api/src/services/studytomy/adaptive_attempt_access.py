"""Resolve current learner and source authority for diagnostic attempts."""

from __future__ import annotations

from copy import deepcopy
from dataclasses import dataclass, replace
from datetime import datetime

from fastapi import HTTPException, Request
from pydantic import ValidationError
from sqlalchemy import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.activities import Activity
from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.studytomy.adaptive import (
    StudyConcept,
    StudyConceptActivity,
    StudyCurriculumRevision,
)
from src.db.studytomy.adaptive_diagnostics import StudyDiagnosticRevision
from src.db.studytomy.education import StudyCourseRelease
from src.db.studytomy.family import StudyLearnerProfile
from src.db.studytomy.governance import StudyPolicyKey
from src.db.studytomy.privacy import StudyConsentPurpose
from src.db.users import PublicUser
from src.security.rbac import AccessAction
from src.services.ai.rag.access import can_read_activity
from src.services.courses.activities.assignments import authorize_assignment_access
from src.services.studytomy.access_policy import (
    ManagedReleaseAuthorization,
    _assessed_pass_delivery,
    _project_media_activity,
    _project_text_lesson,
    _unavailable,
    resolve_managed_release_authority,
)
from src.services.studytomy.adaptive_access import (
    _LEARNING_POLICIES,
    _is_learning_eligible,
    adaptive_enabled,
)
from src.services.studytomy.adaptive_curriculum import (
    curriculum_activity_digest,
    curriculum_activity_snapshot_digest,
)
from src.services.studytomy.adaptive_curriculum_review import CurriculumPublish
from src.services.studytomy.adaptive_diagnostic_selection import (
    SELECTOR_VERSION,
    DiagnosticManifest,
)
from src.services.studytomy.adaptive_diagnostics import (
    _POLICIES,
    _manifest,
    _policy_body,
    _require_exact_approval,
)
from src.services.studytomy.adaptive_mastery import (
    MasteryPolicy,
    resolve_mastery_policy,
)
from src.services.studytomy.consents import has_current_consent_scope
from src.services.studytomy.entitlements import resolve_active_course_grants
from src.services.studytomy.errors import (
    POLICY_NOT_APPROVED,
    STALE_VERSION,
    studytomy_http_error,
)
from src.services.studytomy.idempotency import canonical_request_hash
from src.services.studytomy.learners import _current_policies
from src.services.studytomy.policies import lock_organization

DIAGNOSTIC_SCOPE = "adaptive_diagnostics"
PRACTICE_SCOPE = "adaptive_practice"
_ATTEMPT_POLICIES = tuple(
    dict.fromkeys(
        (
            *_LEARNING_POLICIES,
            *_POLICIES,
            StudyPolicyKey.D_03,
            StudyPolicyKey.D_05,
            StudyPolicyKey.D_18,
        )
    )
)


@dataclass(frozen=True, slots=True)
class DiagnosticAccess:
    profile: StudyLearnerProfile
    definition: StudyDiagnosticRevision
    curriculum: StudyCurriculumRevision
    manifest: DiagnosticManifest
    policy: MasteryPolicy
    policy_ids: list[int]
    activity_uuid: str
    release_source: ResolvedManagedReleaseSource | None = None

    @property
    def available(self) -> bool:
        if self.definition.status != "published":
            return False
        if self.curriculum.status == "published":
            return True
        if self.release_source is not None and self.curriculum.status == "retired":
            binding = self.release_source.authorization.release.snapshot.get(
                "curriculum_binding"
            )
            return (
                isinstance(binding, dict)
                and binding.get("curriculum_revision_id") == self.curriculum.id
                and binding.get("curriculum_revision_uuid") == self.curriculum.uuid
                and binding.get("content_digest") == self.curriculum.content_digest
            )
        return False


@dataclass(frozen=True, slots=True)
class ResolvedManagedReleaseSource:
    """Exact released activity plus the authority used to resolve it."""

    authorization: ManagedReleaseAuthorization
    curriculum: StudyCurriculumRevision
    activity_uuid: str
    activity_version: int
    activity_digest: str
    activity_snapshot: dict[str, object]
    mapping_uuids: tuple[str, ...]
    concept_uuids: tuple[str, ...]
    source_binding_digest: str


async def lock_attempt_learner(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    now: datetime,
    scope: str,
) -> StudyLearnerProfile:
    if not await adaptive_enabled(db, org):
        raise studytomy_http_error(
            403, "ADAPTIVE_DISABLED", "Adaptive learning is unavailable."
        )
    profile = (
        await db.execute(
            select(StudyLearnerProfile)
            .where(
                StudyLearnerProfile.org_id == org.id,
                StudyLearnerProfile.user_id == actor.id,
                StudyLearnerProfile.status == "active",
                StudyLearnerProfile.control_mode.in_(("independent", "dependent")),
            )
            .with_for_update()
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if profile is None:
        raise HTTPException(404, "Learning record not found.")
    if not await _is_learning_eligible(
        db, org, profile, now
    ) or not await has_current_consent_scope(
        db,
        org,
        profile,
        StudyConsentPurpose.LEARNING_TERMS,
        scope,
        now,
    ):
        raise studytomy_http_error(
            403,
            POLICY_NOT_APPROVED,
            "Current learner approval and consent for this activity are required.",
        )
    return profile


async def require_mapped_release_source(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    profile: StudyLearnerProfile,
    curriculum: StudyCurriculumRevision,
    concept_uuids: tuple[str, ...],
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    now: datetime,
    *,
    for_practice: bool = False,
    claim_first_use: bool = False,
) -> ResolvedManagedReleaseSource:
    """Resolve an adaptive source from its authorized immutable course release.

    Native non-managed sources continue through ``require_mapped_source``.
    Managed-course authoring rows are never returned by this branch.
    """
    if (
        profile.org_id != org.id
        or profile.user_id != actor.id
        or profile.status != "active"
        or profile.control_mode not in ("independent", "dependent")
        or curriculum.org_id != org.id
        or curriculum.status not in {"published", "retired"}
        or curriculum.owner_course_uuid != course_uuid
        or not curriculum.content_digest
        or not concept_uuids
    ):
        raise _unavailable()

    # Serialize this authorization/read operation with grant and policy changes;
    # no external storage I/O is performed while this lock is held.
    await lock_organization(db, org.id)
    authorization = await resolve_managed_release_authority(
        db,
        org,
        actor,
        course_uuid,
        release_uuid,
        now=now,
        include_unstarted=claim_first_use,
    )
    if authorization.profile.id != profile.id:
        raise _unavailable()

    snapshot = authorization.release.snapshot
    if snapshot.get("schema") != "course_content_evidence_v4":
        raise _unavailable()
    bound_curriculum = await resolve_release_curriculum_binding(
        db, org, course_uuid, authorization.release
    )
    if bound_curriculum is not None and bound_curriculum[0].id != curriculum.id:
        raise _unavailable()
    activity_rows = snapshot.get("activities")
    activities = (
        [
            row
            for row in activity_rows
            if isinstance(row, dict) and row.get("activity_uuid") == activity_uuid
        ]
        if isinstance(activity_rows, list)
        else []
    )
    if len(activities) != 1:
        raise _unavailable()
    activity = activities[0]
    activity_id = activity.get("id")
    activity_version = activity.get("current_version")
    if (
        type(activity_id) is not int
        or activity_id < 1
        or type(activity_version) is not int
        or activity_version < 1
        or activity.get("published") is not True
    ):
        raise _unavailable()
    try:
        activity_digest = curriculum_activity_snapshot_digest(activity)
    except (TypeError, ValueError):
        raise _unavailable() from None

    mapping_query = (
        select(
            StudyConceptActivity.uuid,
            StudyConcept.uuid,
            StudyConceptActivity.usage,
            StudyConceptActivity.activity_version,
            StudyConceptActivity.activity_digest,
        )
        .join(StudyConcept, StudyConcept.id == StudyConceptActivity.concept_id)
        .where(
            StudyConceptActivity.org_id == org.id,
            StudyConceptActivity.curriculum_revision_id == curriculum.id,
            StudyConceptActivity.course_id == authorization.course_id,
            StudyConceptActivity.course_uuid == course_uuid,
            StudyConceptActivity.activity_id == activity_id,
            StudyConceptActivity.activity_uuid == activity_uuid,
            StudyConceptActivity.activity_version == activity_version,
            StudyConceptActivity.activity_digest == activity_digest,
            StudyConceptActivity.archived.is_(False),
            StudyConcept.uuid.in_(concept_uuids),
            StudyConcept.archived.is_(False),
        )
    )
    if for_practice:
        mapping_query = mapping_query.where(StudyConceptActivity.usage == "practice")
    mapping_rows = (await db.execute(mapping_query.order_by(StudyConceptActivity.uuid))).all()
    if not mapping_rows:
        raise _unavailable()

    # The current release projector is the authority for what this learner can
    # actually open. Unsupported/native-only formats stay unavailable here.
    try:
        subtype = activity.get("activity_sub_type")
        assessed_pass_verified, _ = await _assessed_pass_delivery(
            db, authorization.release, authorization.progression_policy, actor.id,
            activity_uuid, lock_result=True,
        )
        if subtype == "SUBTYPE_DYNAMIC_PAGE":
            _project_text_lesson(
                authorization.release,
                authorization.progression_policy,
                activity_uuid,
                assessed_pass_verified=assessed_pass_verified,
            )
        elif subtype in {"SUBTYPE_DOCUMENT_PDF", "SUBTYPE_VIDEO_HOSTED"}:
            _project_media_activity(
                authorization.release,
                authorization.progression_policy,
                activity_uuid,
                assessed_pass_verified=assessed_pass_verified,
            )
        elif subtype == "SUBTYPE_DYNAMIC_EMBED":
            from src.services.studytomy.access_policy import _project_virtual_lab_activity

            _project_virtual_lab_activity(
                authorization.release,
                authorization.progression_policy,
                activity_uuid,
                assessed_pass_verified=assessed_pass_verified,
            )
        else:
            raise _unavailable()
    except HTTPException as error:
        if error.status_code == 404:
            raise _unavailable() from error
        raise

    mapping_bindings = tuple(
        sorted(
            (
                str(row[0]),
                str(row[1]),
                str(row[2]),
                int(row[3]),
                str(row[4]),
            )
            for row in mapping_rows
        )
    )
    selected_concepts = tuple(sorted({binding[1] for binding in mapping_bindings}))
    source_binding_digest = canonical_request_hash(
        {
            "schema": "adaptive_managed_release_binding_v1",
            "org_id": org.id,
            "course_uuid": course_uuid,
            "release_uuid": authorization.release.uuid,
            "release_sha256": authorization.release.snapshot_sha256,
            "curriculum_uuid": curriculum.uuid,
            "curriculum_digest": curriculum.content_digest,
            "activity_uuid": activity_uuid,
            "activity_version": activity_version,
            "activity_digest": activity_digest,
            "concept_uuids": selected_concepts,
            "mapping_bindings": mapping_bindings,
            "policy_version_ids": tuple(
                sorted(authorization.current_policy_version_ids)
            ),
        }
    )

    if claim_first_use:
        grants = tuple(
            await resolve_active_course_grants(
                db,
                org_id=org.id,
                learner_profile_id=profile.id,
                course_uuid=course_uuid,
                release_id=authorization.release.id,
                now=now,
                claim_first_use=True,
            )
        )
        if not grants:
            raise _unavailable()
        authorization = replace(authorization, grants=grants)

    return ResolvedManagedReleaseSource(
        authorization=authorization,
        curriculum=curriculum,
        activity_uuid=activity_uuid,
        activity_version=activity_version,
        activity_digest=activity_digest,
        activity_snapshot=deepcopy(activity),
        mapping_uuids=tuple(binding[0] for binding in mapping_bindings),
        concept_uuids=selected_concepts,
        source_binding_digest=source_binding_digest,
    )


async def resolve_release_curriculum_binding(
    db: AsyncSession,
    org: Organization,
    course_uuid: str,
    release,
) -> tuple[StudyCurriculumRevision, dict[str, dict]] | None:
    """Resolve and verify an explicit immutable curriculum binding frozen in a release."""
    binding = (release.snapshot or {}).get("curriculum_binding")
    if binding is None:
        return None
    if not isinstance(binding, dict):
        raise _unavailable()
    rev_id = binding.get("curriculum_revision_id")
    rev_uuid = binding.get("curriculum_revision_uuid")
    digest = binding.get("content_digest")
    activity_concepts = binding.get("activity_concepts")
    if (
        type(rev_id) is not int
        or not isinstance(rev_uuid, str)
        or not isinstance(digest, str)
        or not isinstance(activity_concepts, dict)
    ):
        raise _unavailable()

    curriculum = (
        await db.execute(
            select(StudyCurriculumRevision).where(
                StudyCurriculumRevision.id == rev_id,
                StudyCurriculumRevision.uuid == rev_uuid,
                StudyCurriculumRevision.org_id == org.id,
                StudyCurriculumRevision.owner_course_uuid == course_uuid,
                StudyCurriculumRevision.content_digest == digest,
                StudyCurriculumRevision.status.in_(("published", "retired")),
            )
        )
    ).scalar_one_or_none()
    if curriculum is None:
        raise _unavailable()
    return curriculum, activity_concepts


async def read_release_learning_goals(
    db: AsyncSession, org: Organization, course_uuid: str, release: StudyCourseRelease,
    available_activity_uuids: set[str],
) -> list[str]:
    if not available_activity_uuids:
        return []
    try:
        bound = await resolve_release_curriculum_binding(db, org, course_uuid, release)
    except HTTPException as error:
        if error.status_code != 404:
            raise
        return []
    if bound is None:
        return []
    curriculum, activity_concepts = bound
    concepts = set()
    for activity_uuid in available_activity_uuids:
        entry = activity_concepts.get(activity_uuid)
        raw = entry.get("concept_uuids") if isinstance(entry, dict) else None
        if isinstance(raw, list):
            concepts.update(value for value in raw if isinstance(value, str) and value)
    if not concepts:
        return []
    rows = await db.execute(
        select(StudyConcept.objective)
        .where(
            StudyConcept.org_id == org.id,
            StudyConcept.curriculum_revision_id == curriculum.id,
            StudyConcept.uuid.in_(concepts),
            StudyConcept.archived.is_(False),
        )
        .order_by(StudyConcept.sequence, StudyConcept.id)
        .limit(8)
    )
    return list(dict.fromkeys(objective.strip() for objective in rows.scalars() if objective.strip()))


async def resolve_managed_release_lesson_source(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    now: datetime,
) -> ResolvedManagedReleaseSource:
    """Resolve the curriculum binding for a release lesson (explicit binding preferred,
    falling back to unambiguous legacy resolution when absent)."""
    await lock_organization(db, org.id)
    authorization = await resolve_managed_release_authority(
        db, org, actor, course_uuid, release_uuid, now=now
    )
    if authorization.release.snapshot.get("schema") != "course_content_evidence_v4":
        raise _unavailable()
    activity_rows = authorization.release.snapshot.get("activities")
    matches = (
        [
            row
            for row in activity_rows
            if isinstance(row, dict) and row.get("activity_uuid") == activity_uuid
        ]
        if isinstance(activity_rows, list)
        else []
    )
    if len(matches) != 1:
        raise _unavailable()
    activity = matches[0]
    activity_id = activity.get("id")
    activity_version = activity.get("current_version")
    if (
        type(activity_id) is not int
        or type(activity_version) is not int
        or activity.get("published") is not True
    ):
        raise _unavailable()
    try:
        digest = curriculum_activity_snapshot_digest(activity)
    except (TypeError, ValueError):
        raise _unavailable() from None

    bound = await resolve_release_curriculum_binding(
        db, org, course_uuid, authorization.release
    )
    if bound is not None:
        curriculum, activity_concepts = bound
        entry = activity_concepts.get(activity_uuid)
        if not isinstance(entry, dict):
            raise _unavailable()
        if (
            entry.get("activity_id") != activity_id
            or entry.get("activity_version") != activity_version
            or entry.get("activity_digest") != digest
        ):
            raise _unavailable()
        raw_concepts = entry.get("concept_uuids")
        if (
            not isinstance(raw_concepts, list)
            or not raw_concepts
            or not all(isinstance(c, str) and c for c in raw_concepts)
        ):
            raise _unavailable()
        valid_concepts = set(
            (
                await db.execute(
                    select(StudyConcept.uuid).where(
                        StudyConcept.org_id == org.id,
                        StudyConcept.curriculum_revision_id == curriculum.id,
                        StudyConcept.uuid.in_(raw_concepts),
                        StudyConcept.archived.is_(False),
                    )
                )
            ).scalars().all()
        )
        if valid_concepts != set(raw_concepts):
            raise _unavailable()
        return await require_mapped_release_source(
            db,
            org,
            actor,
            authorization.profile,
            curriculum,
            tuple(sorted(valid_concepts)),
            course_uuid,
            release_uuid,
            activity_uuid,
            now,
        )

    rows = (
        await db.execute(
            select(StudyCurriculumRevision, StudyConcept.uuid)
            .join(
                StudyConceptActivity,
                StudyConceptActivity.curriculum_revision_id
                == StudyCurriculumRevision.id,
            )
            .join(StudyConcept, StudyConcept.id == StudyConceptActivity.concept_id)
            .where(
                StudyCurriculumRevision.org_id == org.id,
                StudyCurriculumRevision.owner_course_uuid == course_uuid,
                StudyCurriculumRevision.status.in_(("published", "retired")),
                StudyConceptActivity.org_id == org.id,
                StudyConceptActivity.course_id == authorization.course_id,
                StudyConceptActivity.course_uuid == course_uuid,
                StudyConceptActivity.activity_id == activity_id,
                StudyConceptActivity.activity_uuid == activity_uuid,
                StudyConceptActivity.activity_version == activity_version,
                StudyConceptActivity.activity_digest == digest,
                StudyConceptActivity.archived.is_(False),
                StudyConcept.archived.is_(False),
            )
        )
    ).all()
    revision_ids = {row[0].id for row in rows}
    if len(revision_ids) != 1:
        raise _unavailable()
    curriculum = rows[0][0]
    concept_uuids = tuple(sorted({row[1] for row in rows}))
    return await require_mapped_release_source(
        db,
        org,
        actor,
        authorization.profile,
        curriculum,
        concept_uuids,
        course_uuid,
        release_uuid,
        activity_uuid,
        now,
    )


async def require_mapped_source(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    curriculum: StudyCurriculumRevision,
    concept_uuids: tuple[str, ...],
    activity_uuid: str,
    *,
    for_practice: bool = False,
) -> Activity:
    pairs = (
        await db.execute(
            select(Activity, Course)
            .join(Course, Course.id == Activity.course_id)
            .where(
                Activity.activity_uuid == activity_uuid,
                Activity.org_id == org.id,
                Course.org_id == org.id,
                Course.course_uuid == curriculum.owner_course_uuid,
                Course.published.is_(True),
                Activity.published.is_(True),
            )
            .limit(2)
            .with_for_update(read=True)
            .execution_options(populate_existing=True)
        )
    ).all()
    if len(pairs) != 1:
        raise HTTPException(404, "Learning source not found.")
    activity, course = pairs[0]
    mappings = (
        await db.execute(
            select(StudyConceptActivity)
            .join(
                StudyConcept,
                StudyConcept.id == StudyConceptActivity.concept_id,
            )
            .where(
                StudyConceptActivity.org_id == org.id,
                StudyConceptActivity.curriculum_revision_id == curriculum.id,
                StudyConceptActivity.course_id == course.id,
                StudyConceptActivity.course_uuid == course.course_uuid,
                StudyConceptActivity.activity_id == activity.id,
                StudyConceptActivity.activity_uuid == activity_uuid,
                StudyConceptActivity.activity_version == activity.current_version,
                StudyConceptActivity.archived.is_(False),
                StudyConcept.uuid.in_(concept_uuids),
                StudyConcept.archived.is_(False),
                *((StudyConceptActivity.usage == "practice",) if for_practice else ()),
            )
        )
    ).scalars()
    digest = curriculum_activity_digest(activity)
    if not any(mapping.activity_digest == digest for mapping in mappings):
        raise HTTPException(404, "Learning source not found.")
    if for_practice:
        await authorize_assignment_access(
            request,
            db,
            actor,
            course.course_uuid,
            AccessAction.READ,
            activity_id=activity.id,
        )
    elif not await can_read_activity(request, actor, course, activity.id, db):
        raise HTTPException(404, "Learning source not found.")
    return activity


async def require_diagnostic_access(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    profile: StudyLearnerProfile,
    definition_uuid: str,
    activity_uuid: str,
    now: datetime,
    *,
    validate_pool: bool,
    course_release_uuid: str | None = None,
) -> DiagnosticAccess:
    pair = (
        await db.execute(
            select(StudyDiagnosticRevision, StudyCurriculumRevision)
            .join(
                StudyCurriculumRevision,
                StudyCurriculumRevision.id
                == StudyDiagnosticRevision.curriculum_revision_id,
            )
            .where(
                StudyDiagnosticRevision.org_id == org.id,
                StudyDiagnosticRevision.uuid == definition_uuid,
                StudyDiagnosticRevision.status.in_(("published", "retired")),
            )
            .with_for_update(read=True)
            .execution_options(populate_existing=True)
        )
    ).one_or_none()
    if pair is None:
        raise HTTPException(404, "Diagnostic not found.")
    definition, curriculum = pair
    manifest = DiagnosticManifest.model_validate(definition.manifest)
    release_source = None
    if course_release_uuid is None:
        await require_mapped_source(
            request,
            db,
            org,
            actor,
            curriculum,
            manifest.required_concepts,
            activity_uuid,
        )
    else:
        release_source = await require_mapped_release_source(
            db,
            org,
            actor,
            profile,
            curriculum,
            manifest.required_concepts,
            curriculum.owner_course_uuid,
            course_release_uuid,
            activity_uuid,
            now,
        )
    policies = await _current_policies(db, org, _ATTEMPT_POLICIES, now)
    d16 = _policy_body(policies, StudyPolicyKey.D_16).specified_value(
        "review_approvals"
    )
    entries = d16.get("adaptive_diagnostic_reviews") if isinstance(d16, dict) else None
    reference = (
        next(
            (
                entry.get("evidence_reference")
                for entry in entries
                if isinstance(entry, dict)
                and entry.get("revision_uuid") == definition.uuid
                and entry.get("digest") == definition.content_digest
            ),
            None,
        )
        if isinstance(entries, list)
        else None
    )
    try:
        exact = CurriculumPublish(
            expected_version=definition.version,
            expected_digest=definition.content_digest,
            review_evidence=reference,
        )
    except ValidationError as error:
        raise studytomy_http_error(
            409, POLICY_NOT_APPROVED, "Current diagnostic approval is required."
        ) from error
    _require_exact_approval(policies, definition, exact)
    policy = resolve_mastery_policy(
        _policy_body(policies, StudyPolicyKey.D_09), definition.mastery_policy_uuid
    )
    if (
        definition.selector_version != SELECTOR_VERSION
        or policy.digest != manifest.mastery_policy_digest
    ):
        raise studytomy_http_error(
            409, STALE_VERSION, "The diagnostic policy has changed."
        )
    access = DiagnosticAccess(
        profile,
        definition,
        curriculum,
        manifest,
        policy,
        [int(p.id) for p in policies],
        activity_uuid,
        release_source,
    )
    if validate_pool and access.available:
        current = await _manifest(
            db,
            curriculum,
            policies,
            manifest.required_concepts,
            tuple(item.uuid for item in manifest.pool),
            manifest.limits,
            manifest.rules,
            definition.mastery_policy_uuid,
        )
        if current != manifest:
            raise studytomy_http_error(
                409, STALE_VERSION, "The reviewed diagnostic item pool has changed."
            )
    return access
