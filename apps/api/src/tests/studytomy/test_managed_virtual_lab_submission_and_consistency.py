"""Regression tests for managed virtual-lab submissions, release consistency, and build pinning."""

from __future__ import annotations

import asyncio
import io
import zipfile
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import FastAPI, HTTPException, Request, UploadFile
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select
from starlette.datastructures import Headers

from src.core.events.database import get_db_session
from src.db.courses.activities import Activity, ActivityTypeEnum
from src.db.courses.assignments import (
    Assignment,
    AssignmentTask,
    AssignmentTaskSubmission,
    AssignmentTaskTypeEnum,
    AssignmentUserSubmission,
    AssignmentUserSubmissionStatus,
    GradingTypeEnum,
)
from src.db.courses.chapter_activities import ChapterActivity
from src.db.courses.chapters import Chapter
from src.db.courses.course_chapters import CourseChapter
from src.db.courses.courses import Course
from src.db.studytomy.access import StudyCourseAccessGrant
from src.db.studytomy.adaptive import StudyCurriculumRevision
from src.db.studytomy.adaptive_evidence import StudyLearningEvidence
from src.db.studytomy.assessment_archive import StudyAssessmentResponseArchive
from src.db.studytomy.education import StudyCourseRelease, StudyCourseReview
from src.db.studytomy.family import (
    StudyEligibilityDecision,
    StudyLearnerControlMode,
    StudyLearnerProfile,
    StudyLearnerProfileStatus,
)
from src.db.studytomy.governance import (
    StudyOwnerFunction,
    StudyPolicyBody,
    StudyPolicyKey,
)
from src.db.studytomy.operations import StudyEvidenceFile
from src.db.studytomy.privacy import StudyConsentEvent
from src.db.users import User
from src.router import v1_router
from src.routers.studytomy.commerce import ManagedTaskDraftRequest
from src.security.studytomy_access import StudytomyCapabilityName
from src.services.auth.session import mint_session_tokens
from src.services.courses.activities.assignments import (
    AssignmentTaskSubmissionUpdate,
    delete_assignment_task,
    get_grade_assignment_submission,
    grade_assignment_submission,
    handle_assignment_task_submission,
    read_assignment_submissions,
)
from src.services.studytomy.access_policy import (
    list_managed_text_lessons,
    read_managed_linked_assignment,
    read_managed_submission_file_download,
    retry_managed_linked_assignment,
    save_managed_assignment_task_draft,
    submit_managed_linked_assignment,
    upload_managed_assignment_task_file,
)
from src.services.studytomy.idempotency import canonical_request_hash
from src.services.studytomy.managed_assessments import validate_release_assignment_schedule
from src.services.studytomy.releases import (
    course_candidate_snapshot,
    validate_release_media_coverage,
)
from src.services.studytomy.virtual_labs import (
    validate_governed_virtual_lab_content,
)
from src.tests.studytomy.test_current_head_audit_remediations import _seed_policies_with_approvals
from src.tests.studytomy.test_studytomy_access import _grant_role_capabilities, _seed_staff_scope
from src.tests.studytomy.test_virtual_lab_and_platform_audit import (
    _to_public_user,
    _valid_lab_content,
)


def _mock_request(user_id: int) -> MagicMock:
    req = MagicMock(spec=Request)
    req.headers = {}
    req.client = MagicMock(host="127.0.0.1")
    req.state = MagicMock()
    req.state.session_provenance = None
    return req


def _zip_upload(filename: str = "momentum-readings.zip") -> UploadFile:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("run-1.csv", "# Run ID: 1\n# mass1=2,mass2=2,v1=2.5,v2=0,e=1\nt,total_p_x\n0,5.0\n")
    buf.seek(0)
    return UploadFile(
        file=buf,
        filename=filename,
        headers=Headers({"content-type": "application/zip"}),
    )


async def _seed_pilot_environment(
    db: AsyncSession,
    org,
    admin_user: User,
    regular_user: User,
    *,
    due_date: str = "2099-12-31",
    allow_retries: bool = False,
    max_retries: int = 0,
    tag: str = "pilot",
    standalone_assessment: bool = False,
    duration_minutes: int | None = None,
    use_rubric: bool = False,
    publish_curriculum_after_insert: bool = False,
):
    now = datetime.now(timezone.utc)
    course = Course(
        org_id=org.id,
        course_uuid=f"course_{tag}_momentum",
        name="Grade 12 G.C.E. A/L Physics — Conservation of Momentum",
        description="NIE / MoE Grade 12 Mechanics Pilot",
        about="",
        learnings="",
        tags="",
        thumbnail_type="image",
        thumbnail_image="",
        public=False,
        published=False,
        open_to_contributors=False,
        studytomy_managed=True,
        creation_date="2026-01-01",
        update_date="2026-01-01",
    )
    db.add(course)
    await db.flush()
    curriculum = StudyCurriculumRevision(
        org_id=org.id,
        owner_course_uuid=course.course_uuid,
        curriculum_key="LK-PHY-G12",
        subject="Science",
        level="Grade 12",
        language="en",
        jurisdiction="Sri Lanka",
        source_reference="TEST synthetic science curriculum",
        rights_reference="TEST synthetic science curriculum permission",
        status="draft" if publish_curriculum_after_insert else "published",
        version=1,
        content_digest=None if publish_curriculum_after_insert else "a" * 64,
        reviewer_id=None if publish_curriculum_after_insert else admin_user.id,
        approved_at=None if publish_curriculum_after_insert else datetime.now(timezone.utc),
    )
    db.add(curriculum)
    await db.flush()
    if publish_curriculum_after_insert:
        # Exercise the persisted draft-to-published transition. PostgreSQL
        # intentionally rejects inserting a revision directly as published.
        curriculum.status = "published"
        curriculum.version += 1
        curriculum.content_digest = "a" * 64
        curriculum.reviewer_id = admin_user.id
        curriculum.approved_at = datetime.now(timezone.utc)
        await db.flush()

    chapter = Chapter(
        org_id=org.id,
        course_id=course.id,
        chapter_uuid=f"chap_{tag}_1",
        name="Conservation of Linear Momentum",
        description="",
        thumbnail_image="",
        creation_date="2026-01-01",
        update_date="2026-01-01",
    )
    db.add(chapter)
    await db.flush()
    db.add(CourseChapter(org_id=org.id, course_id=course.id, chapter_id=chapter.id, order=1, creation_date="2026-01-01", update_date="2026-01-01"))

    asg_act = Activity(
        org_id=org.id,
        course_id=course.id,
        activity_uuid=f"act_{tag}_asg",
        name="Momentum Practical Report",
        activity_type=ActivityTypeEnum.TYPE_ASSIGNMENT,
        activity_sub_type="SUBTYPE_ASSIGNMENT_ANY",
        content={},
        details={},
        extra_metadata={"studytomy_exam_paper": {"duration_minutes": duration_minutes}} if duration_minutes else None,
        published=True,
        current_version=1,
        creation_date="2026-01-01",
        update_date="2026-01-01",
    )
    db.add(asg_act)
    await db.flush()

    lab_act = Activity(
        org_id=org.id,
        course_id=course.id,
        activity_uuid=f"act_{tag}_lab",
        name="Virtual Lab: Conservation of Linear Momentum",
        activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
        activity_sub_type="SUBTYPE_DYNAMIC_EMBED",
        content=_valid_lab_content(linked_assignment_activity_uuid=asg_act.activity_uuid),
        details={},
        published=True,
        current_version=1,
        creation_date="2026-01-01",
        update_date="2026-01-01",
    )
    db.add(lab_act)
    await db.flush()

    db.add(ChapterActivity(org_id=org.id, course_id=course.id, chapter_id=chapter.id, activity_id=lab_act.id, order=1, creation_date="2026-01-01", update_date="2026-01-01"))
    db.add(ChapterActivity(org_id=org.id, course_id=course.id, chapter_id=chapter.id, activity_id=asg_act.id, order=2, creation_date="2026-01-01", update_date="2026-01-01"))

    assignment = Assignment(
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=asg_act.id,
        assignment_uuid=f"asg_{tag}_1",
        title="Momentum Practical Assessment",
        description="Submit calculated velocities and a ZIP/PDF practical report.",
        due_date=due_date,
        published=True,
        grading_type=GradingTypeEnum.NUMERIC,
        allow_retries=allow_retries,
        max_retries=max_retries,
        creation_date="2026-01-01",
        update_date="2026-01-01",
    )
    if standalone_assessment:
        assignment.auto_grading = not use_rubric
    db.add(assignment)
    await db.flush()

    task_num = AssignmentTask(
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=asg_act.id,
        assignment_id=assignment.id,
        assignment_task_uuid=f"task_{tag}_num",
        title="Equal-mass Elastic Collision v2f",
        description="Calculate body 2 final velocity (m/s).",
        hint="",
        assignment_type=AssignmentTaskTypeEnum.NUMBER_ANSWER,
        contents={"prompt": "Find v2f in m/s", "unit": "m/s", "correct_value": 2.5, "tolerance": 0.05},
        max_grade_value=2,
        order=0,
        creation_date="2026-01-01",
        update_date="2026-01-01",
    )
    task_file = AssignmentTask(
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=asg_act.id,
        assignment_id=assignment.id,
        assignment_task_uuid=f"task_{tag}_file",
        title="Practical Report & Exported Runs (PDF/ZIP)",
        description="Upload ZIP with CSV runs or PDF report.",
        hint="",
        assignment_type=AssignmentTaskTypeEnum.FILE_SUBMISSION,
        contents={"instructions": "Package CSV runs in ZIP."},
        max_grade_value=8,
        order=1,
        creation_date="2026-01-01",
        update_date="2026-01-01",
    )
    db.add(task_num)
    db.add(task_file)
    task_quiz = None
    if standalone_assessment:
        task_file.assignment_type = AssignmentTaskTypeEnum.SHORT_ANSWER
        task_file.title = "Name the conserved quantity"
        task_file.description = ""
        task_file.contents = {"prompt": "Name the conserved quantity.", "correct_answers": ["momentum"]}
        task_quiz = AssignmentTask(
            org_id=org.id, course_id=course.id, chapter_id=chapter.id, activity_id=asg_act.id,
            assignment_id=assignment.id, assignment_task_uuid=f"task_{tag}_quiz",
            title="Choose a quantity", description="", hint="", max_grade_value=10, order=2,
            assignment_type=AssignmentTaskTypeEnum.QUIZ, contents={"questions": [{
                "questionUUID": "vector_quantity",
                "questionText": "Which quantity is a vector?",
                "options": [
                    {"optionUUID": "mass", "text": "Mass", "assigned_right_answer": False},
                    {"optionUUID": "velocity", "text": "Velocity", "assigned_right_answer": True,
                     "private_grading_note": "reviewer-only note"},
                ],
            }]},
            creation_date="2026-01-01", update_date="2026-01-01",
        )
        db.add(task_quiz)
    await db.flush()

    delivery = (
        {"ungated_assignment_activities": {course.course_uuid: [asg_act.activity_uuid]}}
        if standalone_assessment else
        {"ungated_lab_activities": {course.course_uuid: [lab_act.activity_uuid]}}
    )
    assessment = {"pass_marks": {"passing_score": 50}, "assistance": {"adaptive_guidance": {"enabled": True}}}
    if use_rubric:
        assessment["marking_method"] = {"rubrics_by_course": {course.course_uuid: [{
            "task_uuid": task_file.assignment_task_uuid, "criteria": [
                {"key": "concept", "label": "Correct concept", "maximum_points": 3},
                {"key": "reasoning", "label": "Reasoning", "maximum_points": 5},
            ],
        }]}}
    policies, owners = await _seed_policies_with_approvals(
        db,
        org,
        admin_user.id,
        {
            StudyPolicyKey.D_01: {"markets": ["LK"], "learner_age_limits": {"grades": "6-13"}, "independent_participation": {"verified": True}},
            StudyPolicyKey.D_02: {"subjects": ["Science"], "learner_levels": ["Grade 12"], "languages": ["en"], "curriculum_claims": {"adaptive_curriculum_keys": ["LK-PHY-G12"]}},
            StudyPolicyKey.D_03: {"guardian_authority": {"verification": "human"}, "adult_transition": {"review": "human"}},
            **({StudyPolicyKey.D_04: {}} if duration_minutes or use_rubric else {}),
            StudyPolicyKey.D_05: {"prices": {"currency": "LKR"}, "access_periods": {"term_days": 90}, "learner_allocation": {"single_named_learner": True}},
            StudyPolicyKey.D_08: assessment,
            StudyPolicyKey.D_09: {
                "release_schedule": {
                    "mode": "frozen",
                    **delivery,
                },
                "completion_prerequisites": {"required": False},
                "mastery_gate": {"separate": True},
            },
            StudyPolicyKey.D_11: {"community_audiences": {"restricted": True}, "adult_contact_boundaries": {"moderated": True}, "moderation": {"enabled": True}},
            StudyPolicyKey.D_12: {"information_uses": {"learning_terms": ["course_release"]}, "consent": {"notice_versions": {"learning_terms": "v1"}, "notice_texts": {"learning_terms": "Approved"}}, "parent_report_scope": ["consent_management"]},
            StudyPolicyKey.D_13: {
                "retention": {"learner_evidence_retention_category": "education_7y", "managed_assessment_archive_days": 365},
                "record_access": {"assigned_reviewer_only": True},
            },
            StudyPolicyKey.D_15: {"accessibility_standard": {"wcag": "2.1-AA"}, "supported_formats": {"media_types": ["application/pdf"], "max_bytes": 10_000_000}, "service_recovery": {"fallback": "draft"}},
            StudyPolicyKey.D_16: {"content_rights": {"verified": True}, "review_approvals": {"independent_reviewer": True}, "certificate_presentation": {"none": True}},
            StudyPolicyKey.D_18: {"customer_terms": {"version": "v1"}, "selected_market_requirements": {"jurisdiction": "LK"}},
        },
    )
    edu_owner = owners[StudyOwnerFunction.EDUCATION]

    snapshot = await course_candidate_snapshot(db, course)
    validate_release_media_coverage(snapshot)
    sha = canonical_request_hash(snapshot)
    rights_ev = StudyEvidenceFile(
        evidence_uuid=f"ev_rights_{tag}_{sha[:8]}",
        org_id=org.id,
        course_uuid=course.course_uuid,
        revision_sha256=sha,
        purpose="content_rights",
        storage_reference=f"mem://rights_{tag}_{sha[:8]}.pdf",
        content_sha256="1" * 64,
        policy_version_ids=[int(policies[StudyPolicyKey.D_16].id)],
        media_type="application/pdf",
        size_bytes=128,
        retention_category="education_7y",
        upload_status="ready",
        uploaded_by_user_id=admin_user.id,
    )
    access_ev = StudyEvidenceFile(
        evidence_uuid=f"ev_access_{tag}_{sha[:8]}",
        org_id=org.id,
        course_uuid=course.course_uuid,
        revision_sha256=sha,
        purpose="content_accessibility",
        storage_reference=f"mem://access_{tag}_{sha[:8]}.pdf",
        content_sha256="2" * 64,
        policy_version_ids=[int(policies[StudyPolicyKey.D_15].id)],
        media_type="application/pdf",
        size_bytes=128,
        retention_category="education_7y",
        upload_status="ready",
        uploaded_by_user_id=admin_user.id,
    )
    db.add_all([rights_ev, access_ev])
    await db.flush()
    review = StudyCourseReview(
        org_id=org.id,
        course_uuid=course.course_uuid,
        revision_sha256=sha,
        owner_user_id=regular_user.id,
        reviewer_user_id=admin_user.id,
        reviewer_assignment_id=edu_owner.id,
        rights_evidence_id=rights_ev.id,
        accessibility_evidence_id=access_ev.id,
        policy_version_ids=[int(policies[StudyPolicyKey.D_09].id)],
        decision="approved",
        accessibility_confirmed=True,
        assessment_confirmed=True,
    )
    db.add(review)
    await db.flush()
    release = StudyCourseRelease(
        org_id=org.id,
        course_uuid=course.course_uuid,
        review_id=review.id,
        assessment_policy_id=policies[StudyPolicyKey.D_08].id,
        progression_policy_id=policies[StudyPolicyKey.D_09].id,
        retention_policy_id=policies[StudyPolicyKey.D_13].id,
        rights_policy_id=policies[StudyPolicyKey.D_16].id,
        retention_category="education_7y",
        policy_binding={"policy_version_ids": [int(policies[StudyPolicyKey.D_09].id)]},
        snapshot=snapshot,
        snapshot_sha256=sha,
        media_manifest={},
        released_by_user_id=admin_user.id,
    )
    db.add(release)
    await db.flush()

    profile = StudyLearnerProfile(
        org_id=org.id,
        user_id=regular_user.id,
        learner_uuid=f"lrn_{tag}_1",
        created_by_user_id=admin_user.id,
        status=StudyLearnerProfileStatus.ACTIVE.value,
        control_mode=StudyLearnerControlMode.INDEPENDENT.value,
    )
    db.add(profile)
    await db.flush()
    el_policy_ids = [int(policies[k].id) for k in (StudyPolicyKey.D_01, StudyPolicyKey.D_02, StudyPolicyKey.D_12)]
    indep_policy_ids = [int(policies[k].id) for k in (StudyPolicyKey.D_01, StudyPolicyKey.D_03, StudyPolicyKey.D_12)]
    c_policy_ids = [int(policies[k].id) for k in (StudyPolicyKey.D_01, StudyPolicyKey.D_03, StudyPolicyKey.D_12, StudyPolicyKey.D_05, StudyPolicyKey.D_18)]
    db.add(StudyEligibilityDecision(
        org_id=org.id, learner_profile_id=profile.id, eligibility_kind="learning",
        outcome="eligible", evidence_reference="ELIG-P1", policy_version_ids=el_policy_ids,
        reviewer_user_id=admin_user.id, owner_assignment_id=edu_owner.id, effective_from=now - timedelta(hours=1),
    ))
    db.add(StudyEligibilityDecision(
        org_id=org.id, learner_profile_id=profile.id, eligibility_kind="independent_participation",
        outcome="eligible", evidence_reference="ELIG-INDEP-P1", policy_version_ids=indep_policy_ids,
        reviewer_user_id=admin_user.id, owner_assignment_id=edu_owner.id, effective_from=now - timedelta(hours=1),
    ))
    consent = StudyConsentEvent(
        org_id=org.id, learner_profile_id=profile.id, actor_user_id=regular_user.id,
        subject_user_id=regular_user.id, purpose_code="learning_terms", choice="accept",
        notice_version="v1", scope_codes=["course_release"], policy_version_ids=c_policy_ids,
        effective_at=now - timedelta(hours=1),
    )
    db.add(consent)
    grant = StudyCourseAccessGrant(
        org_id=org.id, learner_profile_id=profile.id, course_uuid=course.course_uuid,
        release_id=release.id, source_kind="free" if standalone_assessment else "order_line",
        source_uuid="synthetic-assessment" if standalone_assessment else "ord_pilot_1",
        start_basis="after_first_access" if standalone_assessment else "fixed_period",
        starts_at=None if standalone_assessment else now - timedelta(hours=1),
        ends_at=None if standalone_assessment else now + timedelta(days=30),
        duration_days=30 if standalone_assessment else None, created_at=now - timedelta(hours=1),
    )
    db.add(grant)
    await db.commit()
    return {
        "course": course, "release": release, "lab_act": lab_act, "asg_act": asg_act,
        "assignment": assignment, "task_num": task_num, "task_file": task_file,
        "task_quiz": task_quiz,
        "profile": profile, "grant": grant, "consent": consent, "policies": policies,
        "edu_owner": edu_owner,
    }


@pytest.mark.asyncio
async def test_scheduled_assessment_opens_and_grades_from_retained_tasks(db, org, admin_user, regular_user):
    seeded = await _seed_pilot_environment(db, org, admin_user, regular_user, standalone_assessment=True)
    learner = _to_public_user(regular_user)
    course, release, activity = seeded["course"], seeded["release"], seeded["asg_act"]
    scope = (db, org, learner, course.course_uuid, release.uuid)
    assignment_scope = (*scope, activity.activity_uuid)

    index = await list_managed_text_lessons(*scope)
    assert index.requires_first_use and index.lessons == []
    assert index.model_dump().get("assessments", []) == [{
        "activity_uuid": activity.activity_uuid,
        "title": seeded["assignment"].title,
        "availability": "ready",
        "deadline": datetime(2100, 1, 1).astimezone(timezone.utc),
        "deadline_kind": "scheduled",
    }]
    assert seeded["grant"].starts_at is None
    with pytest.raises(HTTPException) as pending:
        await read_managed_linked_assignment(*assignment_scope)
    assert pending.value.status_code == 404
    with pytest.raises(HTTPException) as unlisted:
        await read_managed_linked_assignment(*scope, seeded["lab_act"].activity_uuid, start_first_use=True)
    assert unlisted.value.status_code == 404
    assert seeded["grant"].starts_at is None

    opened = await read_managed_linked_assignment(*assignment_scope, start_first_use=True)
    assert opened.submission_uuid is None and opened.can_submit
    started = seeded["grant"].starts_at
    assert started is not None
    await read_managed_linked_assignment(*assignment_scope, start_first_use=True)
    assert seeded["grant"].starts_at.replace(tzinfo=timezone.utc) == started
    assert (await list_managed_text_lessons(*scope)).requires_first_use is False
    for private in ("assigned_right_answer", "correct_value", "correct_answers", "reviewer-only note"):
        assert private not in opened.model_dump_json()
    assert opened.tasks[2].contents["questions"][0]["response_type"] == "single"

    progression = StudyPolicyBody.model_validate(seeded["policies"][StudyPolicyKey.D_09].body)
    validate_release_assignment_schedule(progression, release.snapshot)
    invalid_snapshot = deepcopy(release.snapshot)
    next(row for row in invalid_snapshot["activities"] if row["id"] == activity.id)["lock_type"] = "restricted"
    with pytest.raises(HTTPException) as restricted:
        validate_release_assignment_schedule(progression, invalid_snapshot)
    assert restricted.value.detail["code"] == "RELEASE_ASSIGNMENT_SCHEDULE_INVALID"

    quiz_uuid = seeded["task_quiz"].assignment_task_uuid
    answer = {"questionUUID": "vector_quantity", "optionUUID": "velocity", "answer": True}
    for bad in (
        [answer, answer],
        [answer, {**answer, "optionUUID": "mass"}],
        [{**answer, "optionUUID": "invented"}],
        [{**answer, "answer": "true"}],
        [{**answer, "answer": False}],
    ):
        with pytest.raises(HTTPException) as invalid:
            await save_managed_assignment_task_draft(*assignment_scope, quiz_uuid, {"submissions": bad})
        assert invalid.value.status_code == 422

    for label, response in (
        ("task_num", {"answer": "2.5"}),
        ("task_file", {"answer": "Momentum"}),
        ("task_quiz", {"submissions": [answer]}),
    ):
        saved = await save_managed_assignment_task_draft(
            *assignment_scope, seeded[label].assignment_task_uuid, response, idempotency_key=label,
        )
        assert saved.submission_status == "PENDING"
    assert (await list_managed_text_lessons(*scope)).assessments[0].availability == "in_progress"
    changed_quiz = deepcopy(seeded["task_quiz"].contents)
    for option in changed_quiz["questions"][0]["options"]:
        option["assigned_right_answer"] = not option["assigned_right_answer"]
    seeded["task_quiz"].contents = changed_quiz
    await db.flush()
    assert (await read_managed_linked_assignment(*assignment_scope)).tasks[2].submitted_answer == {
        "submissions": [answer],
    }
    submitted = await submit_managed_linked_assignment(*assignment_scope, idempotency_key="submit-assessment")
    assert submitted.submission_status == "GRADED" and submitted.grade == submitted.max_grade == 20
    assert submitted.tasks[2].student_grade == 10
    assert "assigned_right_answer" not in submitted.model_dump_json()
    graded = (await list_managed_text_lessons(*scope)).assessments[0]
    assert graded.submission_status == "graded" and graded.deadline is None and graded.availability is None
    assert graded.model_dump()["published_result"] == {"score_points": 20, "maximum_points": 20}


@pytest.mark.asyncio
@pytest.mark.parametrize("course_deadline_first", [False, True])
async def test_timed_exam_requires_an_explicit_start_and_preserves_its_expiry(
    db, org, admin_user, regular_user, monkeypatch, course_deadline_first,
):
    from src.services.courses.activities import assignments as native_assignments
    from src.services.studytomy import access_policy

    cutoff = datetime.now(timezone.utc) + timedelta(minutes=10)
    seeded = await _seed_pilot_environment(db, org, admin_user, regular_user, standalone_assessment=True,
                                           duration_minutes=30, due_date=cutoff.isoformat() if course_deadline_first else "")
    release, activity = seeded["release"], seeded["asg_act"]
    scope = (db, org, _to_public_user(regular_user), seeded["course"].course_uuid, release.uuid, activity.activity_uuid)

    index = await list_managed_text_lessons(*scope[:-1])
    before_start = index.assessments[0]
    assert index.requires_first_use and seeded["grant"].starts_at is None
    assert before_start.duration_minutes == 30 and before_start.submission_status is None
    assert before_start.availability == "ready"
    assert before_start.deadline == (cutoff if course_deadline_first else None)
    assert before_start.deadline_kind == ("scheduled" if course_deadline_first else None)

    opened = await read_managed_linked_assignment(*scope, start_first_use=True)
    assert opened.tasks == [] and opened.submission_uuid is None and not opened.can_submit
    assert opened.exam_timing is not None and opened.exam_timing.startable
    task_uuid = seeded["task_num"].assignment_task_uuid
    with pytest.raises(HTTPException) as premature:
        await save_managed_assignment_task_draft(*scope, task_uuid, {"answer": "2.5"})
    assert premature.value.detail["code"] == "MANAGED_EXAM_START_REQUIRED"

    started = await access_policy.start_managed_exam(*scope)
    assert started.tasks and started.submission_uuid and started.can_submit
    assert started.exam_timing.started_at is not None
    expected_expiry = cutoff if course_deadline_first else started.exam_timing.started_at + timedelta(minutes=30)
    assert started.exam_timing.expires_at == expected_expiry
    in_progress = (await list_managed_text_lessons(*scope[:-1])).assessments[0]
    assert in_progress.deadline == expected_expiry and in_progress.deadline_kind == "attempt"
    assert in_progress.availability == "in_progress"
    replayed = await access_policy.start_managed_exam(*scope)
    assert replayed.submission_uuid == started.submission_uuid
    assert replayed.exam_timing.expires_at == started.exam_timing.expires_at
    await save_managed_assignment_task_draft(*scope, task_uuid, {"answer": "2.5"})

    class ExpiredClock(datetime):
        @classmethod
        def now(cls, tz=None):
            return (started.exam_timing.expires_at + timedelta(seconds=1)).astimezone(tz)

    monkeypatch.setattr(access_policy, "datetime", ExpiredClock)
    monkeypatch.setattr(native_assignments, "datetime", ExpiredClock)
    expired = await read_managed_linked_assignment(*scope)
    assert expired.past_due and not expired.can_submit and not expired.exam_timing.startable
    assert (await list_managed_text_lessons(*scope[:-1])).assessments[0].availability == "closed"
    assert (await access_policy.start_managed_exam(*scope)).exam_timing.expires_at == started.exam_timing.expires_at
    assert next(task.submitted_answer for task in expired.tasks if task.assignment_task_uuid == task_uuid) == {"answer": "2.5"}
    for update in (
        save_managed_assignment_task_draft(*scope, task_uuid, {"answer": "9"}),
        submit_managed_linked_assignment(*scope),
    ):
        with pytest.raises(HTTPException) as late:
            await update
        assert late.value.status_code == 403
        if course_deadline_first:
            assert late.value.detail == "Assignment deadline has passed"
        else:
            assert late.value.detail["code"] == "MANAGED_EXAM_TIME_EXPIRED"


@pytest.mark.asyncio
async def test_scoped_moderator_restores_an_expired_exam_without_starting_a_new_round(db, org, admin_user, regular_user, monkeypatch):
    from src.services.studytomy import access_policy

    seed = await _seed_pilot_environment(db, org, admin_user, regular_user, standalone_assessment=True,
                                         duration_minutes=30, due_date="")
    course, release, activity = seed["course"], seed["release"], seed["asg_act"]
    await _grant_role_capabilities(db, org.id, admin_user.id, assessment_moderation=True)
    for kind, resource in (("course", course.course_uuid), ("learner", seed["profile"].learner_uuid)):
        await _seed_staff_scope(db, org.id, seed["edu_owner"].id, StudytomyCapabilityName.ASSESSMENT_MODERATION,
                                kind, resource, admin_user.id)

    app = FastAPI()
    app.include_router(v1_router)
    app.dependency_overrides[get_db_session] = lambda: db
    base = f"/api/v1/studytomy/orgs/{org.org_uuid}/learning/courses/{course.course_uuid}/releases/{release.uuid}/assignments/{activity.activity_uuid}"
    learner = {"Authorization": f"Bearer {mint_session_tokens(regular_user.email, amr='password', org_id=org.id).access_token}"}
    moderator = {"Authorization": f"Bearer {mint_session_tokens(admin_user.email, amr='password', org_id=org.id).access_token}"}
    draft = f"{base}/tasks/{seed['task_num'].assignment_task_uuid}/draft"
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://exam-recovery") as client:
        assert (await client.post(f"{base}/open", headers=learner)).status_code == 200
        started = (await client.post(f"{base}/start", headers=learner)).json()
        old_expiry = datetime.fromisoformat(started["exam_timing"]["expires_at"])
        assert (await client.put(draft, headers=learner, json={"task_submission": {"answer": "2.5"}})).status_code == 200

        class ExpiredClock(datetime):
            @classmethod
            def now(cls, tz=None):
                return (old_expiry + timedelta(seconds=1)).astimezone(tz)

        monkeypatch.setattr(access_policy, "datetime", ExpiredClock)
        assert (await client.get(base, headers=learner)).json()["past_due"]
        assert (await client.put(draft, headers=learner, json={"task_submission": {"answer": "9"}})).status_code == 403
        moderation = (f"/api/v1/studytomy/adaptive/orgs/{org.org_uuid}/courses/{course.course_uuid}/assignments/"
                      f"{seed['assignment'].assignment_uuid}/submissions/{started['submission_uuid']}/deadline-adjustments")
        new_expiry = old_expiry + timedelta(minutes=10)
        body = {"expires_at": new_expiry.isoformat(), "reason": "SERVICE_INTERRUPTION"}
        assert (await client.post(moderation, headers=learner, json=body)).status_code in (403, 404)
        wrong_round = await client.post(f"{moderation}?expected_attempt_number=2", headers=moderator, json=body)
        assert wrong_round.status_code == 409
        approved = await client.post(f"{moderation}?expected_attempt_number=1", headers=moderator, json=body)
        assert approved.status_code == 200, approved.text
        replayed = await client.post(moderation, headers=moderator, json=body)
        assert replayed.json() == approved.json()

        resumed = (await client.get(base, headers=learner)).json()
        assert resumed["submission_uuid"] == started["submission_uuid"]
        assert resumed["exam_timing"]["started_at"] == started["exam_timing"]["started_at"]
        assert datetime.fromisoformat(resumed["exam_timing"]["expires_at"]) == new_expiry
        listed = await client.get(f"{base.split('/assignments/', 1)[0]}/lessons", headers=learner)
        assert listed.status_code == 200, listed.text
        timing = listed.json()["assessments"][0]
        assert timing["deadline_kind"] == "adjusted_attempt"
        assert timing["availability"] == "in_progress"
        assert datetime.fromisoformat(timing["deadline"]) == new_expiry
        assert "tasks" not in timing
        assert resumed["can_submit"] and resumed["tasks"][0]["submitted_answer"] == {"answer": "2.5"}
        saved = await client.put(draft, headers=learner, json={"task_submission": {"answer": "2.51"}})
        assert saved.status_code == 200, saved.text
        assert saved.json()["attempt_number"] == 1


@pytest.mark.asyncio
async def test_managed_rubric_requires_exact_scores_and_shares_the_final_breakdown(db, org, admin_user, regular_user):
    from src.services.studytomy.assessment_rubrics import validate_release_rubrics

    seed = await _seed_pilot_environment(db, org, admin_user, regular_user, standalone_assessment=True, use_rubric=True)
    course, release, activity, assignment = seed["course"], seed["release"], seed["asg_act"], seed["assignment"]
    assessment = StudyPolicyBody.model_validate(seed["policies"][StudyPolicyKey.D_08].body)
    validate_release_rubrics(assessment, release.snapshot)
    mismatched = deepcopy(release.snapshot)
    next(task for task in mismatched["assignment_tasks"] if task["id"] == seed["task_file"].id)["max_grade_value"] = 9
    with pytest.raises(HTTPException) as rejected:
        validate_release_rubrics(assessment, mismatched)
    assert rejected.value.detail["code"] == "RELEASE_RUBRIC_INVALID"

    app = FastAPI()
    app.include_router(v1_router)
    app.dependency_overrides[get_db_session] = lambda: db
    base = f"/api/v1/studytomy/orgs/{org.org_uuid}/learning/courses/{course.course_uuid}/releases/{release.uuid}/assignments/{activity.activity_uuid}"
    native = f"/api/v1/assignments/{assignment.assignment_uuid}"
    learner = {"Authorization": f"Bearer {mint_session_tokens(regular_user.email, amr='password', org_id=org.id).access_token}"}
    teacher = {"Authorization": f"Bearer {mint_session_tokens(admin_user.email, amr='password', org_id=org.id).access_token}"}
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://rubric") as client:
        opened = await client.post(f"{base}/open", headers=learner)
        assert opened.status_code == 200, opened.text
        assert opened.json()["tasks"][1]["rubric"]["scores"] is None
        assert [row["maximum_points"] for row in opened.json()["tasks"][1]["rubric"]["criteria"]] == [3, 5]

        for label, payload in (
            ("task_num", {"answer": "2.5"}),
            ("task_file", {"answer": "Momentum"}),
            ("task_quiz", {"submissions": [{"questionUUID": "vector_quantity", "optionUUID": "velocity", "answer": True}]}),
        ):
            drafted = await client.put(f"{base}/tasks/{seed[label].assignment_task_uuid}/draft",
                                       headers=learner, json={"task_submission": payload})
            assert drafted.status_code == 200, drafted.text
        handed_in = await client.post(f"{base}/submit", headers=learner)
        assert handed_in.status_code == 200 and handed_in.json()["submission_status"] == "SUBMITTED"
        submission_uuid = handed_in.json()["submission_uuid"]
        listed = await client.get(f"{native}/submissions", headers=teacher)
        assert listed.status_code == 200, listed.text
        assert [row.get("assignmentusersubmission_uuid") for row in listed.json()] == [submission_uuid]
        view = (f"/api/v1/studytomy/adaptive/orgs/{org.org_uuid}/courses/{course.course_uuid}/assignments/"
                f"{assignment.assignment_uuid}/submissions/{submission_uuid}/rubrics")
        plan = await client.get(view, headers=teacher)
        assert plan.status_code == 200, plan.text
        assert (await client.get(view, headers=learner)).status_code in (403, 404)
        (rubric_task,) = plan.json()
        mark_url = f"{native}/tasks/{rubric_task['task_uuid']}/submissions"
        target = {"assignment_task_submission_uuid": rubric_task["submission_uuid"], "manually_graded": True}
        assert (await client.put(mark_url, headers=teacher, json={**target, "grade": 7})).status_code == 422
        incomplete = await client.put(mark_url, headers=teacher, json={**target, "rubric_scores": {"concept": 3}})
        assert incomplete.status_code == 422

        for label, points in (("task_num", 2), ("task_quiz", 10)):
            task = seed[label]
            task_sub = (await db.execute(select(AssignmentTaskSubmission).where(
                AssignmentTaskSubmission.assignment_task_id == task.id, AssignmentTaskSubmission.user_id == regular_user.id,
            ))).scalar_one()
            response = await client.put(f"{native}/tasks/{task.assignment_task_uuid}/submissions", headers=teacher, json={
                "assignment_task_submission_uuid": task_sub.assignment_task_submission_uuid, "manually_graded": True, "grade": points,
            })
            assert response.status_code == 200, response.text
        final_grade_url = f"{native}/submissions/{regular_user.id}/grade"
        pending = await client.post(final_grade_url, headers=teacher)
        assert pending.status_code == 200 and pending.json().get("finalized") is False
        assert (await client.get(base, headers=learner)).json()["grade"] is None
        scores = {"concept": 3, "reasoning": 4}
        graded = await client.put(mark_url, headers=teacher, json={
            **target, "rubric_scores": scores, "task_submission_grade_feedback": "First reviewed feedback.",
        })
        assert graded.status_code == 200 and graded.json()["grade"] == 7
        assert (await client.get(view, headers=teacher)).json()[0]["scores"] == scores
        assert (await client.get(base, headers=learner)).json()["tasks"][1]["rubric"]["scores"] is None

        final = await client.post(final_grade_url, headers=teacher)
        assert final.status_code == 200, final.text
        result = (await client.get(base, headers=learner)).json()
        assert result["grade"] == 19 and result["submission_status"] == "GRADED"
        assert result["tasks"][1]["rubric"]["scores"] == scores
        assert result["tasks"][1]["teacher_feedback"] == "First reviewed feedback."
        original_result_uuid = result["result_uuid"]

        revised_scores = {"concept": 2, "reasoning": 5}
        revision = {**target, "rubric_scores": revised_scores, "task_submission_grade_feedback": "Revised reviewed feedback."}
        for _ in range(2):
            graded = await client.put(mark_url, headers=teacher, json=revision)
            assert graded.status_code == 200 and graded.json()["grade"] == 7
        assert (await client.get(view, headers=teacher)).json()[0]["scores"] == revised_scores
        while_pending = (await client.get(base, headers=learner)).json()["tasks"][1]
        assert while_pending["rubric"]["scores"] == scores
        assert while_pending["student_grade"] == 7 and while_pending["teacher_feedback"] is None

        revised = await client.post(final_grade_url, headers=teacher)
        assert revised.status_code == 200, revised.text
        result = (await client.get(base, headers=learner)).json()
        assert result["grade"] == 19 and result["tasks"][1]["rubric"]["scores"] == revised_scores
        assert result["tasks"][1]["teacher_feedback"] == "Revised reviewed feedback."
        assert result["result_uuid"] != original_result_uuid

        appeals = f"{view.rsplit('/', 1)[0]}/appeals"
        assert (await client.post(appeals, headers=learner, json={"result_uuid": original_result_uuid})).status_code == 409
        request = {"result_uuid": result["result_uuid"]}
        assert (await client.post(appeals, headers=teacher, json=request)).status_code == 404
        receipt = await client.post(appeals, headers=learner, json=request)
        assert receipt.status_code == 200 and receipt.json()["status"] == "received"
        replay = await client.post(appeals, headers=learner, json=request)
        assert replay.json()["appeal_uuid"] == receipt.json()["appeal_uuid"]


@pytest.mark.asyncio
async def test_managed_submission_grading_and_idempotency_lifecycle(db, org, admin_user, regular_user, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    seeded = await _seed_pilot_environment(db, org, admin_user, regular_user)
    course = seeded["course"]
    release = seeded["release"]
    asg_act = seeded["asg_act"]
    assignment = seeded["assignment"]
    task_num = seeded["task_num"]
    task_file = seeded["task_file"]
    learner = _to_public_user(regular_user)
    teacher = _to_public_user(admin_user)

    # 1. Read assignment BEFORE submission: answer keys are stripped, editable
    initial = await read_managed_linked_assignment(db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid)
    assert initial.submission_status is None
    assert initial.can_submit is True
    assert "correct_value" not in initial.model_dump_json()

    # 2. Save draft numeric answer
    after_num = await save_managed_assignment_task_draft(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        task_num.assignment_task_uuid, {"answer": "2.5"}, idempotency_key="test",
    )
    assert after_num.submission_status == "PENDING"
    assert after_num.tasks[0].submitted_answer == {"answer": "2.5"}

    # 3. Upload ZIP report containing exported CSV and attach to draft
    upload_receipt = await upload_managed_assignment_task_file(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        task_file.assignment_task_uuid, _zip_upload(), idempotency_key="upload-zip-1",
    )
    assert upload_receipt.file_uuid.endswith(".zip")
    assert f"_submission_u{learner.id}." in upload_receipt.file_uuid

    after_file = await save_managed_assignment_task_draft(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        task_file.assignment_task_uuid, {"fileUUID": upload_receipt.file_uuid}, idempotency_key="draft-file-1",
    )
    assert after_file.tasks[1].submitted_answer == {"fileUUID": upload_receipt.file_uuid}

    # Learner can download own uploaded report
    dl = await read_managed_submission_file_download(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        task_file.assignment_task_uuid, upload_receipt.file_uuid,
    )
    assert dl.filename == upload_receipt.file_uuid

    # 4. Submit with Idempotency-Key -> stays SUBMITTED (manual FILE_SUBMISSION task required)
    submitted = await submit_managed_linked_assignment(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        idempotency_key="submit-round-1",
    )
    assert submitted.submission_status == "SUBMITTED"
    assert submitted.can_submit is False
    assert submitted.submission_uuid is not None

    # Replaying with SAME Idempotency-Key returns same projection safely
    replayed = await submit_managed_linked_assignment(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        idempotency_key="submit-round-1",
    )
    assert replayed.submission_uuid == submitted.submission_uuid
    assert replayed.submission_status == "SUBMITTED"

    # Submitting AGAIN with a DIFFERENT Idempotency-Key is rejected cleanly (409)
    with pytest.raises(HTTPException) as dup_exc:
        await submit_managed_linked_assignment(
            db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
            idempotency_key="submit-round-2",
        )
    assert dup_exc.value.status_code == 409

    # 5. Teacher marks manual FILE_SUBMISSION task and finalizes assignment grade
    task_file_sub = (
        await db.execute(
            select(AssignmentTaskSubmission).where(
                AssignmentTaskSubmission.assignment_task_id == task_file.id,
                AssignmentTaskSubmission.user_id == learner.id,
            )
        )
    ).scalar_one()
    with patch("src.services.courses.activities.assignments.authorize_assignment_access", new_callable=AsyncMock), \
         patch("src.services.courses.activities.assignments.check_resource_access", new_callable=AsyncMock), \
         patch("src.services.courses.activities.assignments._is_assignment_instructor", new_callable=AsyncMock, return_value=True):
        await handle_assignment_task_submission(
            _mock_request(teacher.id),
            task_file.assignment_task_uuid,
            AssignmentTaskSubmissionUpdate(
                assignment_task_submission_uuid=task_file_sub.assignment_task_submission_uuid,
                grade=7,
                task_submission_grade_feedback="Accurate elastic and inelastic momentum tables.",
                manually_graded=True,
            ),
            teacher,
            db,
        )
        graded = await grade_assignment_submission(
            _mock_request(teacher.id),
            learner.id,
            assignment.assignment_uuid,
            teacher,
            db,
            overall_feedback="Strong Grade 12 practical report.",
        )
    assert graded["grade"] == 9  # 2 (auto server-verified) + 7 (manual)
    assert graded["max_grade"] == 10

    # 6. Learner sees GRADED status, teacher feedback, and NO automatic mastery evidence
    final_view = await read_managed_linked_assignment(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid
    )
    assert final_view.submission_status == "GRADED"
    assert final_view.grade == 9
    assert final_view.max_grade == 10
    assert final_view.overall_feedback == "Strong Grade 12 practical report."
    assert final_view.tasks[0].student_grade == 2
    assert final_view.tasks[1].student_grade == 7
    assert final_view.tasks[1].teacher_feedback == "Accurate elastic and inelastic momentum tables."

    mastery_rows = (await db.execute(select(StudyLearningEvidence).where(StudyLearningEvidence.eligible.is_(True)))).scalars().all()
    assert mastery_rows == []


@pytest.mark.asyncio
async def test_release_snapshot_isolation_and_consistency_after_draft_edits(db, org, admin_user, regular_user):
    seeded = await _seed_pilot_environment(db, org, admin_user, regular_user)
    course = seeded["course"]
    rel_v1 = seeded["release"]
    asg_act = seeded["asg_act"]
    assignment = seeded["assignment"]
    task_num = seeded["task_num"]
    task_file = seeded["task_file"]
    policies = seeded["policies"]
    edu_owner = seeded["edu_owner"]
    learner = _to_public_user(regular_user)
    teacher = _to_public_user(admin_user)

    # Learner submits Release v1 BEFORE author edits live draft
    await save_managed_assignment_task_draft(
        db, org, learner, course.course_uuid, rel_v1.uuid, asg_act.activity_uuid,
        task_num.assignment_task_uuid, {"answer": "2.5"},
    )
    fake_file = f"rep_submission_u{learner.id}.zip"
    await save_managed_assignment_task_draft(
        db, org, learner, course.course_uuid, rel_v1.uuid, asg_act.activity_uuid,
        task_file.assignment_task_uuid, {"fileUUID": fake_file},
    )
    await submit_managed_linked_assignment(
        db, org, learner, course.course_uuid, rel_v1.uuid, asg_act.activity_uuid,
        idempotency_key="test",
    )

    # Author edits LIVE draft assignment + tasks (simulating preparation for Release v2)
    assignment.grading_type = GradingTypeEnum.PERCENTAGE
    task_num.contents = {"prompt": "Changed", "unit": "m/s", "correct_value": 999.0, "tolerance": 0.01}
    task_num.max_grade_value = 50
    task_file.max_grade_value = 50
    db.add(assignment)
    db.add(task_num)
    db.add(task_file)
    await db.commit()

    # Deleting a retained task must fail closed with 409 MANAGED_ASSESSMENT_SOURCE_RETAINED
    with patch("src.services.courses.activities.assignments.authorize_assignment_access", new_callable=AsyncMock):
        with pytest.raises(HTTPException) as del_exc:
            await delete_assignment_task(_mock_request(teacher.id), task_num.assignment_task_uuid, teacher, db)
    assert del_exc.value.status_code == 409
    assert del_exc.value.detail["code"] == "MANAGED_ASSESSMENT_SOURCE_RETAINED"

    # Teacher tries to award 12 points on FILE_SUBMISSION (Release v1 max is 8, even though live draft v2 max is 50) -> 422!
    task_file_sub = (
        await db.execute(
            select(AssignmentTaskSubmission).where(
                AssignmentTaskSubmission.assignment_task_id == task_file.id,
                AssignmentTaskSubmission.user_id == learner.id,
            )
        )
    ).scalar_one()
    with patch("src.services.courses.activities.assignments.authorize_assignment_access", new_callable=AsyncMock), \
         patch("src.services.courses.activities.assignments.check_resource_access", new_callable=AsyncMock), \
         patch("src.services.courses.activities.assignments._is_assignment_instructor", new_callable=AsyncMock, return_value=True):
        with pytest.raises(HTTPException) as over_max_exc:
            await handle_assignment_task_submission(
                _mock_request(teacher.id),
                task_file.assignment_task_uuid,
                AssignmentTaskSubmissionUpdate(
                    assignment_task_submission_uuid=task_file_sub.assignment_task_submission_uuid,
                    grade=12,
                    manually_graded=True,
                ),
                teacher,
                db,
            )
        assert over_max_exc.value.status_code == 422

        # Teacher grades validly within Release v1 rubric (8/8) + finalize
        await handle_assignment_task_submission(
            _mock_request(teacher.id),
            task_file.assignment_task_uuid,
            AssignmentTaskSubmissionUpdate(
                assignment_task_submission_uuid=task_file_sub.assignment_task_submission_uuid,
                grade=8,
                manually_graded=True,
                task_submission_grade_feedback="Complete.",
            ),
            teacher,
            db,
        )
        graded = await grade_assignment_submission(
            _mock_request(teacher.id), learner.id, assignment.assignment_uuid, teacher, db,
            overall_feedback="Graded accurately against Release v1.",
        )

    # Release v1 answer key (2.5 -> 2/2) & max_grade=10 & grading_type=NUMERIC MUST win over draft edits!
    assert graded["grade"] == 10
    assert graded["max_grade"] == 10
    assert graded["grading_type"] == "NUMERIC"

    # Native read_assignment_submissions & get_grade_assignment_submission still verify cleanly without 409!
    with patch("src.services.courses.activities.assignments.authorize_assignment_access", new_callable=AsyncMock), \
         patch("src.services.courses.activities.assignments._is_assignment_instructor", new_callable=AsyncMock, return_value=True):
        sub_list = await read_assignment_submissions(_mock_request(teacher.id), assignment.assignment_uuid, teacher, db)
        grade_read = await get_grade_assignment_submission(_mock_request(teacher.id), learner.id, assignment.assignment_uuid, teacher, db)
    assert len(sub_list) == 1
    assert sub_list[0]["submission_status"] == AssignmentUserSubmissionStatus.GRADED
    assert sub_list[0]["grade_display"]["grade"] == 10
    assert grade_read["grade"] == 10

    # Publish Release v2 and grant learner access: Release v2 must isolate & reject conflicting write
    snap_v2 = await course_candidate_snapshot(db, course)
    sha_v2 = canonical_request_hash(snap_v2)
    review_v2 = StudyCourseReview(
        org_id=org.id, course_uuid=course.course_uuid, revision_sha256=sha_v2,
        owner_user_id=regular_user.id, reviewer_user_id=admin_user.id, reviewer_assignment_id=edu_owner.id,
        rights_evidence_id=1, accessibility_evidence_id=2, policy_version_ids=[int(policies[StudyPolicyKey.D_09].id)],
        decision="approved", accessibility_confirmed=True, assessment_confirmed=True,
    )
    db.add(review_v2)
    await db.flush()
    rel_v2 = StudyCourseRelease(
        org_id=org.id, course_uuid=course.course_uuid, review_id=review_v2.id,
        assessment_policy_id=policies[StudyPolicyKey.D_08].id,
        progression_policy_id=policies[StudyPolicyKey.D_09].id,
        retention_policy_id=policies[StudyPolicyKey.D_13].id,
        rights_policy_id=policies[StudyPolicyKey.D_16].id,
        retention_category="education_7y", policy_binding={"policy_version_ids": [int(policies[StudyPolicyKey.D_09].id)]},
        snapshot=snap_v2, snapshot_sha256=sha_v2, media_manifest={}, released_by_user_id=admin_user.id,
    )
    db.add(rel_v2)
    await db.flush()
    now = datetime.now(timezone.utc)
    db.add(StudyCourseAccessGrant(
        org_id=org.id, learner_profile_id=seeded["profile"].id, course_uuid=course.course_uuid,
        release_id=rel_v2.id, source_kind="order_line", source_uuid="ord_pilot_v2",
        start_basis="fixed_period", starts_at=now - timedelta(hours=1),
        ends_at=now + timedelta(days=30), created_at=now - timedelta(hours=1),
    ))
    await db.commit()

    v2_view = await read_managed_linked_assignment(db, org, learner, course.course_uuid, rel_v2.uuid, asg_act.activity_uuid)
    assert v2_view.release_conflict_uuid == rel_v1.uuid
    assert v2_view.submission_status is None
    assert v2_view.grade is None
    assert v2_view.can_submit is False

    with pytest.raises(HTTPException) as conflict_exc:
        await save_managed_assignment_task_draft(
            db, org, learner, course.course_uuid, rel_v2.uuid, asg_act.activity_uuid,
            task_num.assignment_task_uuid, {"answer": "999"},
        )
    assert conflict_exc.value.status_code == 409


@pytest.mark.asyncio
async def test_managed_submission_negative_boundaries_and_retries(db, org, admin_user, regular_user):
    seeded = await _seed_pilot_environment(
        db, org, admin_user, regular_user, allow_retries=True, max_retries=2
    )
    course = seeded["course"]
    release = seeded["release"]
    asg_act = seeded["asg_act"]
    assignment = seeded["assignment"]
    task_num = seeded["task_num"]
    task_file = seeded["task_file"]
    learner = _to_public_user(regular_user)

    # Extra fields forbidden by strict schema (no client grade/feedback injection)
    with pytest.raises(Exception):
        ManagedTaskDraftRequest.model_validate({"task_submission": {"answer": "2.5"}, "grade": 100})

    # Non-numeric answer and raw CSV / cross-learner fileUUID rejected
    with pytest.raises(HTTPException) as bad_num:
        await save_managed_assignment_task_draft(
            db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
            task_num.assignment_task_uuid, {"answer": "not-a-number"},
        )
    assert bad_num.value.status_code == 422

    with pytest.raises(HTTPException) as csv_exc:
        await save_managed_assignment_task_draft(
            db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
            task_file.assignment_task_uuid, {"fileUUID": f"bad_submission_u{learner.id}.csv"},
        )
    assert csv_exc.value.status_code == 415

    with pytest.raises(HTTPException) as other_owner:
        await save_managed_assignment_task_draft(
            db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
            task_file.assignment_task_uuid, {"fileUUID": "other_submission_u99999.zip"},
        )
    assert other_owner.value.status_code == 403

    # Incomplete submit rejected (422)
    await save_managed_assignment_task_draft(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        task_num.assignment_task_uuid, {"answer": "2.5"},
    )
    with pytest.raises(HTTPException) as incomplete_exc:
        await submit_managed_linked_assignment(
            db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        )
    assert incomplete_exc.value.status_code == 422

    # Complete & submit, grade, then test Retry
    await save_managed_assignment_task_draft(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
        task_file.assignment_task_uuid, {"fileUUID": f"ok_submission_u{learner.id}.pdf"},
    )
    await submit_managed_linked_assignment(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
    )
    teacher = _to_public_user(admin_user)
    task_file_sub = (
        await db.execute(
            select(AssignmentTaskSubmission).where(
                AssignmentTaskSubmission.assignment_task_id == task_file.id,
                AssignmentTaskSubmission.user_id == learner.id,
            )
        )
    ).scalar_one()
    with patch("src.services.courses.activities.assignments.authorize_assignment_access", new_callable=AsyncMock), \
         patch("src.services.courses.activities.assignments.check_resource_access", new_callable=AsyncMock), \
         patch("src.services.courses.activities.assignments._is_assignment_instructor", new_callable=AsyncMock, return_value=True):
        await handle_assignment_task_submission(
            _mock_request(teacher.id),
            task_file.assignment_task_uuid,
            AssignmentTaskSubmissionUpdate(
                assignment_task_submission_uuid=task_file_sub.assignment_task_submission_uuid,
                grade=6,
                manually_graded=True,
            ),
            teacher,
            db,
        )
        await grade_assignment_submission(
            _mock_request(teacher.id), learner.id, assignment.assignment_uuid, teacher, db,
        )

    retention_policy = seeded["policies"][StudyPolicyKey.D_13]
    approved_body = retention_policy.body
    retention_policy.body = deepcopy(approved_body)
    retention_policy.body["decision_items"]["retention"]["value"].pop("managed_assessment_archive_days")
    await db.commit()
    blocked_retry = await read_managed_linked_assignment(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
    )
    assert not blocked_retry.can_retry and blocked_retry.grade is not None
    with pytest.raises(HTTPException, match="archive retention period is not approved"):
        await retry_managed_linked_assignment(db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid)
    retention_policy.body = approved_body
    await db.commit()

    retried = await retry_managed_linked_assignment(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid
    )
    assert retried.submission_status == "PENDING"
    assert retried.attempt_number == 2
    assert retried.tasks[0].submitted_answer is None
    (historical,) = retried.previous_results
    assert historical.attempt_number == 1
    assert historical.score_points >= 6 and historical.maximum_points == retried.max_grade
    reloaded = await read_managed_linked_assignment(
        db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
    )
    assert reloaded.previous_results == retried.previous_results
    archives = (await db.execute(select(StudyAssessmentResponseArchive))).scalars().all()
    assert len(archives) == 1

    # Revoking consent OR revoking grant denies further access with 404
    seeded["grant"].revoked_at = datetime.now(timezone.utc)
    db.add(seeded["grant"])
    await db.commit()
    with pytest.raises(HTTPException) as revoked_exc:
        await read_managed_linked_assignment(db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid)
    assert revoked_exc.value.status_code == 404


@pytest.mark.asyncio
async def test_expired_deadline_and_manifest_hash_pinning_fail_closed(db, org, admin_user, regular_user):
    seeded = await _seed_pilot_environment(db, org, admin_user, regular_user, due_date="2020-01-01")
    course = seeded["course"]
    release = seeded["release"]
    asg_act = seeded["asg_act"]
    task_num = seeded["task_num"]
    learner = _to_public_user(regular_user)

    with pytest.raises(HTTPException) as past_due_exc:
        await save_managed_assignment_task_draft(
            db, org, learner, course.course_uuid, release.uuid, asg_act.activity_uuid,
            task_num.assignment_task_uuid, {"answer": "2.5"},
        )
    assert past_due_exc.value.status_code == 403

    # Build manifest pinning rejects unreviewed hashes or unversioned entry URLs (P1)
    tampered = _valid_lab_content()
    tampered["virtual_lab"]["build_sha256"] = "0" * 64
    with pytest.raises(HTTPException) as hash_exc:
        validate_governed_virtual_lab_content(tampered)
    assert hash_exc.value.status_code == 409

    unversioned = _valid_lab_content(entry_url="https://labs.studytomy.com/conservation-momentum/index.html")
    with pytest.raises(HTTPException) as path_exc:
        validate_governed_virtual_lab_content(unversioned)
    assert path_exc.value.status_code == 409


@pytest.mark.studytomy_postgres
@pytest.mark.asyncio
async def test_postgres_concurrent_managed_submissions(postgres_session_factory):
    from uuid import uuid4
    from src.db.organizations import Organization
    from src.db.roles import Role
    from src.db.user_organizations import UserOrganization

    tag = uuid4().hex[:12]
    async with postgres_session_factory() as db:
        role = (await db.execute(select(Role).limit(1))).scalar_one_or_none()
        if role is None:
            role = Role(
                role_uuid=f"role_{tag}",
                name=f"Role {tag}",
                description="",
                rights={},
                role_type="TYPE_GLOBAL",
            )
            db.add(role)
            await db.flush()
        org = Organization(
            name=f"Concurrent Lab Org {tag}",
            org_uuid=f"org_pg_{tag}",
            slug=f"pg-lab-{tag}",
            email=f"pg-{tag}@example.invalid",
        )
        admin_user = User(
            username=f"pg_admin_{tag}",
            first_name="PG",
            last_name="Teacher",
            email=f"pg_admin_{tag}@example.invalid",
            password="hashedpassword",
            user_uuid=f"user_pg_admin_{tag}",
            creation_date="2026-01-01",
            update_date="2026-01-01",
        )
        regular_user = User(
            username=f"pg_learner_{tag}",
            first_name="PG",
            last_name="Learner",
            email=f"pg_learner_{tag}@example.invalid",
            password="hashedpassword",
            user_uuid=f"user_pg_learner_{tag}",
            creation_date="2026-01-01",
            update_date="2026-01-01",
        )
        db.add_all([org, admin_user, regular_user])
        await db.flush()
        db.add_all([
            UserOrganization(user_id=admin_user.id, org_id=org.id, role_id=role.id, creation_date="2026-01-01", update_date="2026-01-01"),
            UserOrganization(user_id=regular_user.id, org_id=org.id, role_id=role.id, creation_date="2026-01-01", update_date="2026-01-01"),
        ])
        await db.flush()
        seeded = await _seed_pilot_environment(
            db, org, admin_user, regular_user, tag=tag, allow_retries=True, max_retries=2,
            publish_curriculum_after_insert=True,
        )
        course_uuid = seeded["course"].course_uuid
        release_uuid = seeded["release"].uuid
        asg_activity_uuid = seeded["asg_act"].activity_uuid
        task_num_uuid = seeded["task_num"].assignment_task_uuid
        task_file_uuid = seeded["task_file"].assignment_task_uuid
        assignment_id = seeded["assignment"].id
        learner = _to_public_user(regular_user)

        await save_managed_assignment_task_draft(
            db, org, learner, course_uuid, release_uuid, asg_activity_uuid,
            task_num_uuid, {"answer": "2.5"},
        )
        await save_managed_assignment_task_draft(
            db, org, learner, course_uuid, release_uuid, asg_activity_uuid,
            task_file_uuid, {"fileUUID": f"pg_submission_u{learner.id}.zip"},
        )
        await db.commit()

    async def worker(idem_key: str):
        async with postgres_session_factory() as wdb:
            worg = await wdb.get(Organization, org.id)
            res = await submit_managed_linked_assignment(
                wdb, worg, learner, course_uuid, release_uuid, asg_activity_uuid,
                idempotency_key=idem_key,
            )
            await wdb.commit()
            return res

    results = await asyncio.gather(
        worker(f"pg-conc-1-{tag}"),
        worker(f"pg-conc-2-{tag}"),
        return_exceptions=True,
    )
    successes = [r for r in results if not isinstance(r, BaseException)]
    failures = [r for r in results if isinstance(r, BaseException)]
    assert len(successes) == 1
    assert len(failures) == 1
    assert isinstance(failures[0], HTTPException) and failures[0].status_code == 409

    async with postgres_session_factory() as verify_db:
        rows = (
            await verify_db.execute(
                select(AssignmentUserSubmission).where(
                    AssignmentUserSubmission.assignment_id == assignment_id,
                    AssignmentUserSubmission.user_id == learner.id,
                )
            )
        ).scalars().all()
        assert len(rows) == 1
        assert rows[0].submission_status == AssignmentUserSubmissionStatus.SUBMITTED

        from src.services.studytomy.grading import recent_managed_attempt_results

        teacher = _to_public_user(admin_user)
        assignment = await verify_db.get(Assignment, assignment_id)
        file_result = (await verify_db.execute(
            select(AssignmentTaskSubmission).join(AssignmentTask).where(
                AssignmentTask.assignment_task_uuid == task_file_uuid,
                AssignmentTaskSubmission.user_id == learner.id,
            )
        )).scalar_one()
        with patch("src.services.courses.activities.assignments.authorize_assignment_access", new_callable=AsyncMock), \
             patch("src.services.courses.activities.assignments.check_resource_access", new_callable=AsyncMock), \
             patch("src.services.courses.activities.assignments._is_assignment_instructor", new_callable=AsyncMock, return_value=True), \
             patch("src.services.courses.activities.assignments.authorization_verify_based_on_roles", new_callable=AsyncMock, return_value=True):
            await handle_assignment_task_submission(
                _mock_request(teacher.id), task_file_uuid,
                AssignmentTaskSubmissionUpdate(
                    assignment_task_submission_uuid=file_result.assignment_task_submission_uuid,
                    grade=6,
                    manually_graded=True,
                ),
                teacher, verify_db,
            )
            await grade_assignment_submission(
                _mock_request(teacher.id), learner.id, assignment.assignment_uuid, teacher, verify_db,
            )

        active_org = await verify_db.get(Organization, org.id)
        graded = await read_managed_linked_assignment(
            verify_db, active_org, learner, course_uuid, release_uuid, asg_activity_uuid,
        )
        retried = await retry_managed_linked_assignment(
            verify_db, active_org, learner, course_uuid, release_uuid, asg_activity_uuid,
        )
        (history,) = retried.previous_results
        assert history.attempt_number == 1
        assert history.score_points == graded.grade and history.maximum_points == graded.max_grade
        assert retried.grade is None and retried.attempt_number == 2
        release = await verify_db.scalar(select(StudyCourseRelease).where(StudyCourseRelease.uuid == release_uuid))
        wrong_release = release.model_copy(update={"snapshot_sha256": "f" * 64})
        assert await recent_managed_attempt_results(verify_db, rows[0], wrong_release) == []

