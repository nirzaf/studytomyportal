"""Current study steps for a learner's reviewed course release."""

from collections import defaultdict
from datetime import UTC, datetime
from graphlib import CycleError, TopologicalSorter
from typing import Literal

from fastapi import HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.organizations import Organization
from src.db.studytomy.adaptive import StudyConcept, StudyConceptActivity, StudyConceptPrerequisite
from src.db.studytomy.adaptive_evidence import StudyLearningAttempt
from src.db.users import PublicUser
from src.services.studytomy.access_policy import (
    ManagedLessonSummary,
    list_managed_text_lessons,
    resolve_managed_release_authority,
)
from src.services.studytomy.adaptive_attempt_access import (
    DiagnosticAccess,
    lock_attempt_learner,
    resolve_managed_release_lesson_source,
    resolve_release_curriculum_binding,
)
from src.services.studytomy.adaptive_attempts import _own_attempt
from src.services.studytomy.adaptive_curriculum import curriculum_activity_snapshot_digest
from src.services.studytomy.adaptive_evidence import _bounded_mastery, _watermark
from src.services.studytomy.adaptive_mastery import MasteryResult, MasteryState
from src.services.studytomy.adaptive_progress import _read_policy
from src.services.studytomy.adaptive_reports import ReviewedStudyStep, read_reviewed_study_steps
from src.services.studytomy.policies import lock_organization

StudyReason = Literal[
    "prerequisite_gap", "practice_needed", "more_evidence_needed", "not_yet_assessed", "review_due",
]


class StudySequenceStep(BaseModel):
    lesson: ManagedLessonSummary
    concept_title: str
    reason: StudyReason


class ReleaseStudySequence(BaseModel):
    status: Literal["awaiting_diagnostic", "ready"]
    steps: list[StudySequenceStep] = Field(default_factory=list)
    reviewed_steps: list[ReviewedStudyStep] = Field(default_factory=list, exclude_if=lambda value: not value)


def _reason(mastery: MasteryResult, prerequisite: bool) -> StudyReason | None:
    if mastery.state == "mastered":
        return "review_due" if mastery.review_due else None
    if prerequisite:
        return "prerequisite_gap"
    reasons: dict[MasteryState, StudyReason] = {
        "not_assessed": "not_yet_assessed",
        "insufficient_evidence": "more_evidence_needed",
        "developing": "practice_needed",
    }
    return reasons[mastery.state]


_PREFERRED_MAPPING: dict[StudyReason, str] = {
    "prerequisite_gap": "teach",
    "not_yet_assessed": "teach",
    "more_evidence_needed": "practice",
    "practice_needed": "practice",
    "review_due": "review",
}


def _study_order(
    concepts: dict[int, StudyConcept],
    dependencies: dict[int, set[int]],
    targets: set[int],
) -> tuple[list[int], set[int]]:
    involved = set(targets)
    prerequisites = set()
    pending = list(targets)
    while pending:
        for parent in dependencies.get(pending.pop(), ()):
            prerequisites.add(parent)
            if parent not in involved:
                involved.add(parent)
                pending.append(parent)
    graph = TopologicalSorter({
        concept_id: sorted(dependencies.get(concept_id, ()))
        for concept_id in concepts if concept_id in involved
    })
    try:
        graph.prepare()
    except CycleError as error:
        raise HTTPException(409, "The reviewed learning sequence is unavailable.") from error
    ordered = []
    while graph.is_active():
        layer = sorted(graph.get_ready(), key=lambda cid: (
            cid not in prerequisites, concepts[cid].sequence, cid,
        ))
        ordered.extend(layer)
        graph.done(*layer)
    return ordered, prerequisites


async def read_release_study_sequence(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    course_uuid: str,
    release_uuid: str,
) -> ReleaseStudySequence:
    await lock_organization(db, org.id)
    now = datetime.now(UTC)
    profile = await lock_attempt_learner(db, org, actor, now, "adaptive_mastery")
    authority = await resolve_managed_release_authority(db, org, actor, course_uuid, release_uuid, now=now)
    scope = await resolve_release_curriculum_binding(db, org, course_uuid, authority.release)
    attempt_uuid = (
        await db.execute(
            select(StudyLearningAttempt.uuid)
            .where(
                StudyLearningAttempt.org_id == org.id,
                StudyLearningAttempt.learner_profile_id == profile.id,
                StudyLearningAttempt.actor_user_id == actor.id,
                StudyLearningAttempt.source_course_uuid == course_uuid,
                StudyLearningAttempt.source_release_uuid == release_uuid,
                StudyLearningAttempt.kind == "diagnostic",
                StudyLearningAttempt.status == "completed",
                StudyLearningAttempt.ended_at <= now,
            )
            .order_by(StudyLearningAttempt.ended_at.desc(), StudyLearningAttempt.id.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    if attempt_uuid is None:
        reviewed = await read_reviewed_study_steps(
            db, org, actor, profile, scope[0], course_uuid, release_uuid, now,
        ) if scope is not None else []
        return ReleaseStudySequence(status="awaiting_diagnostic", reviewed_steps=reviewed)

    attempt, access, now = await _own_attempt(request, db, org, actor, attempt_uuid, validate_pool=False)
    if not isinstance(access, DiagnosticAccess) or access.release_source is None:
        raise HTTPException(404, "Study sequence not found.")
    source = access.release_source
    curriculum = access.curriculum
    policy, _, support = await _read_policy(db, org, curriculum, now)
    concepts = {
        int(concept.id): concept
        for concept in (
            await db.execute(
                select(StudyConcept).where(
                    StudyConcept.org_id == org.id,
                    StudyConcept.curriculum_revision_id == curriculum.id,
                    StudyConcept.archived.is_(False),
                )
            )
        ).scalars()
    }
    targets = {cid for cid, concept in concepts.items() if concept.uuid in access.manifest.required_concepts}
    if len(targets) != len(access.manifest.required_concepts):
        raise HTTPException(404, "Study sequence not found.")
    dependencies: dict[int, set[int]] = defaultdict(set)
    for child, parent in (
        await db.execute(
            select(StudyConceptPrerequisite.concept_id, StudyConceptPrerequisite.prerequisite_id)
            .where(
                StudyConceptPrerequisite.org_id == org.id,
                StudyConceptPrerequisite.curriculum_revision_id == curriculum.id,
                StudyConceptPrerequisite.concept_id.in_(concepts),
                StudyConceptPrerequisite.prerequisite_id.in_(concepts),
            )
        )
    ).all():
        dependencies[child].add(parent)
    ordered, prerequisites = _study_order(concepts, dependencies, targets)

    # Share the learner index's schedule, assessed-pass and media checks.
    index = await list_managed_text_lessons(db, org, actor, course_uuid, release_uuid)
    if index.requires_first_use:
        raise HTTPException(404, "Study sequence not found.")
    reviewed = await read_reviewed_study_steps(
        db, org, actor, profile, scope[0], course_uuid, release_uuid, now, lesson_index=index,
    ) if scope is not None else []
    lessons = {
        lesson.activity_uuid: lesson for lesson in index.lessons
        if lesson.available and (
            lesson.activity_uuid != attempt.source_activity_uuid or support == "return_to_lesson"
        )
    }
    release = source.authorization.release
    activity_bindings = scope[1] if scope and scope[0].id == curriculum.id else None
    snapshots = {
        row["activity_uuid"]: (row.get("id"), row.get("current_version"), curriculum_activity_snapshot_digest(row))
        for row in release.snapshot["activities"]
        if isinstance(row, dict)
        and isinstance(row.get("activity_uuid"), str)
        and row["activity_uuid"] in lessons
    }
    by_concept: dict[int, list[StudyConceptActivity]] = defaultdict(list)
    legacy_concepts: dict[str, tuple[str, ...]] = {}
    for mapping in (
        await db.execute(
            select(StudyConceptActivity).where(
                StudyConceptActivity.org_id == org.id,
                StudyConceptActivity.curriculum_revision_id == curriculum.id,
                StudyConceptActivity.course_id == source.authorization.course_id,
                StudyConceptActivity.course_uuid == course_uuid,
                StudyConceptActivity.concept_id.in_(ordered),
                StudyConceptActivity.activity_uuid.in_(lessons),
                StudyConceptActivity.archived.is_(False),
            )
        )
    ).scalars():
        mapped_snapshot = (mapping.activity_id, mapping.activity_version, mapping.activity_digest)
        if snapshots.get(mapping.activity_uuid) != mapped_snapshot:
            continue
        concept_uuid = concepts[mapping.concept_id].uuid
        if activity_bindings is not None:
            binding = activity_bindings.get(mapping.activity_uuid)
            if (
                not isinstance(binding, dict)
                or binding.get("activity_id") != mapping.activity_id
                or binding.get("activity_version") != mapping.activity_version
                or binding.get("activity_digest") != mapping.activity_digest
                or not isinstance(binding.get("concept_uuids"), list)
                or concept_uuid not in binding["concept_uuids"]
            ):
                continue
        else:
            # Older releases resolve lesson bindings through the same ambiguity check as the reader.
            if mapping.activity_uuid not in legacy_concepts:
                try:
                    candidate = await resolve_managed_release_lesson_source(
                        db, org, actor, course_uuid, release_uuid, mapping.activity_uuid, now,
                    )
                except HTTPException as error:
                    if error.status_code != 404:
                        raise
                    legacy_concepts[mapping.activity_uuid] = ()
                else:
                    legacy_concepts[mapping.activity_uuid] = (
                        candidate.concept_uuids if candidate.curriculum.id == curriculum.id else ()
                    )
            if concept_uuid not in legacy_concepts[mapping.activity_uuid]:
                continue
        by_concept[mapping.concept_id].append(mapping)

    watermark = await _watermark(db, org.id, profile.id)
    steps = []
    used: set[str] = set()
    for cid in ordered:
        candidates = [entry for entry in by_concept[cid] if entry.activity_uuid not in used]
        if not candidates:
            continue
        mastery = await _bounded_mastery(db, org.id, profile.id, cid, policy, watermark, now)
        reason = _reason(mastery, cid in prerequisites)
        if reason is None:
            continue
        choice = min(candidates, key=lambda entry: (
            entry.activity_uuid == attempt.source_activity_uuid,
            entry.usage != _PREFERRED_MAPPING[reason],
            lessons[entry.activity_uuid].position,
            entry.activity_uuid,
        ))
        lesson = lessons[choice.activity_uuid]
        steps.append(StudySequenceStep(lesson=lesson, concept_title=concepts[cid].title, reason=reason))
        used.add(lesson.activity_uuid)
    return ReleaseStudySequence(status="ready", steps=steps, reviewed_steps=reviewed)
