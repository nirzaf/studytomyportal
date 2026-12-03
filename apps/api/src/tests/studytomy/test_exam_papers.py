from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from fastapi import FastAPI, HTTPException
from httpx import ASGITransport, AsyncClient
from sqlmodel import select

from src.core.events.database import get_db_session
from src.db.courses.activities import Activity, ActivityTypeEnum
from src.db.courses.assignments import Assignment, AssignmentTask
from src.db.courses.chapter_activities import ChapterActivity
from src.db.courses.chapters import Chapter
from src.db.courses.course_chapters import CourseChapter
from src.db.courses.courses import Course
from src.db.studytomy.adaptive import StudyConcept, StudyCurriculumRevision
from src.db.studytomy.governance import StudyOwnerFunction, StudyPolicyKey
from src.router import v1_router
from src.security.studytomy_access import StudytomyCapabilityName
from src.services.auth.session import mint_session_tokens
from src.services.studytomy.releases import course_candidate_snapshot, load_release_policy_binding
from src.tests.studytomy.test_current_head_audit_remediations import _seed_policies_with_approvals
from src.tests.studytomy.test_studytomy_access import (
    _grant_role_capabilities,
    _seed_staff_scope,
    _synthetic_policy_body,
)


async def test_approved_blueprint_assembles_only_current_private_items(db, org, admin_user, regular_user):
    course = Course(org_id=org.id, course_uuid=f"course_{uuid4()}", name="Synthetic exam",
                    public=False, published=False, open_to_contributors=False, studytomy_managed=True)
    db.add(course)
    await db.flush()
    chapter = Chapter(org_id=org.id, course_id=course.id, chapter_uuid=f"chapter_{uuid4()}", name="Exam preparation")
    db.add(chapter)
    await db.flush()
    db.add(CourseChapter(org_id=org.id, course_id=course.id, chapter_id=chapter.id, order=1,
                         creation_date="", update_date=""))

    async def assignment(title: str, order: int):
        activity = Activity(
            org_id=org.id, course_id=course.id, activity_uuid=f"activity_{uuid4()}", name=title,
            activity_type=ActivityTypeEnum.TYPE_ASSIGNMENT, activity_sub_type="SUBTYPE_ASSIGNMENT_ANY",
            published=False,
        )
        db.add(activity)
        await db.flush()
        db.add(ChapterActivity(org_id=org.id, course_id=course.id, chapter_id=chapter.id,
                               activity_id=activity.id, order=order, creation_date="", update_date=""))
        row = Assignment(
            org_id=org.id, course_id=course.id, chapter_id=chapter.id, activity_id=activity.id,
            assignment_uuid=f"assignment_{uuid4()}", title=title, description="", grading_type="NUMERIC",
            published=False, creation_date="", update_date="",
        )
        db.add(row)
        await db.flush()
        return activity, row

    _, bank = await assignment("Private bank", 1)
    paper_activity, paper = await assignment("Exam draft", 2)
    question = AssignmentTask(
        org_id=org.id, course_id=course.id, chapter_id=chapter.id, activity_id=bank.activity_id,
        assignment_id=bank.id, assignment_task_uuid=f"assignmenttask_{uuid4()}",
        title="Fraction of the whole", description="", hint="",
        assignment_type="NUMBER_ANSWER", contents={"prompt": "Write one quarter as a decimal.", "correct_value": 0.25},
        creation_date="", update_date="",
    )
    db.add(question)
    curriculum = StudyCurriculumRevision(
        org_id=org.id, owner_course_uuid=course.course_uuid, curriculum_key="fixture-math",
        status="published", subject="Mathematics", level="Grade 7", language="en",
        source_reference="TEST-CURRICULUM", rights_reference="TEST-CURRICULUM-RIGHTS",
        content_digest="a" * 64, approved_at=datetime.now(UTC), reviewer_id=regular_user.id,
    )
    db.add(curriculum)
    await db.flush()
    concept = StudyConcept(
        org_id=org.id, curriculum_revision_id=curriculum.id, code="fraction", title="Fraction equivalents",
        objective="Write a fraction as a decimal.",
    )
    db.add(concept)
    await db.commit()
    await _grant_role_capabilities(db, org.id, admin_user.id, adaptive_curriculum_author=True)

    programme = {"subjects": ["Mathematics"], "learner_levels": ["Grade 7"], "languages": ["en"],
                 "curriculum_claims": {"adaptive_curriculum_keys": [curriculum.curriculum_key]}}
    rights = {"content_rights": {"adaptive_curriculum_rights": [curriculum.rights_reference],
                                  "exam_question_rights": ["TEST-ORIGINAL-QUESTION"]},
              "review_approvals": {"adaptive_curriculum_reviews": [{
                  "revision_uuid": curriculum.uuid, "digest": curriculum.content_digest,
                  "rights_reference": curriculum.rights_reference, "evidence_reference": "TEST-CURRICULUM-REVIEW",
              }]}}
    blueprint = {
        "key": "fraction-paper", "title": "Fraction paper", "curriculum_uuid": curriculum.uuid,
        "due_at": (datetime.now(UTC) + timedelta(days=10)).isoformat(),
        "pass_percentage": 60, "max_attempts": 1, "show_correct_answers": False,
        "sections": [{"title": "Fractions", "slots": [
            {"concept_uuid": concept.uuid, "kind": "NUMBER_ANSWER", "difficulty": 2, "count": 1, "marks": 5},
        ]}],
    }
    policies, owners = await _seed_policies_with_approvals(db, org, admin_user.id, {
        StudyPolicyKey.D_02: programme,
        StudyPolicyKey.D_08: {"marking_method": {"exam_blueprints_by_course": {course.course_uuid: [blueprint]}}},
        StudyPolicyKey.D_09: {"release_schedule": {"ungated_assignment_activities": {
            course.course_uuid: [paper_activity.activity_uuid],
        }}},
        StudyPolicyKey.D_13: {"retention": {"course_release_retention_category": "synthetic_exam"}},
        StudyPolicyKey.D_16: rights,
    })
    await _seed_staff_scope(db, org.id, owners[StudyOwnerFunction.EDUCATION].id,
                            StudytomyCapabilityName.ADAPTIVE_CURRICULUM_AUTHOR, "course", course.course_uuid, admin_user.id)

    app = FastAPI()
    app.include_router(v1_router)
    app.dependency_overrides[get_db_session] = lambda: db
    path = f"/api/v1/studytomy/adaptive/orgs/{org.org_uuid}/courses/{course.course_uuid}/exam-papers"
    coverage_path = f"/api/v1/studytomy/adaptive/orgs/{org.org_uuid}/curriculum-revisions/{curriculum.uuid}/coverage"
    headers = {"Authorization": f"Bearer {mint_session_tokens(admin_user.email, amr='password', org_id=org.id).access_token}"}
    other = {"Authorization": f"Bearer {mint_session_tokens(regular_user.email, amr='password', org_id=org.id).access_token}"}
    selection = {"assignment_uuid": paper.assignment_uuid, "blueprint_key": blueprint["key"]}

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://exam") as client:
        catalogue = await client.get(path, headers=headers)
        assert catalogue.status_code == 200, catalogue.text
        assert (await client.get(path, headers=other)).status_code in (403, 404)
        assert catalogue.headers["cache-control"] == "private, no-store"
        assert "correct_value" not in catalogue.text
        candidate = next(row for row in catalogue.json()["bank_items"] if row["task_uuid"] == question.assignment_task_uuid)
        initial_coverage = await client.get(coverage_path, headers=headers)
        assert initial_coverage.status_code == 200, initial_coverage.text
        assert initial_coverage.json()["concepts"][0]["reviewed_exam_questions"] == 0
        assert (await client.get(coverage_path, headers=other)).status_code in (403, 404)
        insufficient = await client.post(f"{path}/preview", json=selection, headers=headers)
        assert insufficient.status_code == 409
        rights["review_approvals"]["exam_questions_by_course"] = {course.course_uuid: [{
            "task_uuid": candidate["task_uuid"], "digest": candidate["digest"],
            "curriculum_uuid": curriculum.uuid, "concept_uuid": concept.uuid, "difficulty": 2,
            "rights_reference": "TEST-ORIGINAL-QUESTION", "evidence_reference": "TEST-QUESTION-REVIEW",
        }]}
        policies[StudyPolicyKey.D_16].body = _synthetic_policy_body(StudyPolicyKey.D_16, rights).model_dump(mode="json")
        await db.commit()
        coverage = await client.get(coverage_path, headers=headers)
        assert coverage.status_code == 200 and coverage.headers["Cache-Control"] == "private, no-store"
        assert coverage.json() == {"curriculum_uuid": curriculum.uuid, "concepts": [{
            "concept_uuid": concept.uuid, "title": concept.title,
            "teaching_lessons": 0, "practice_lessons": 0, "review_lessons": 0, "changed_mappings": 0,
            "published_question_families": 0, "reviewed_exam_questions": 1,
        }]}
        assert "correct_value" not in coverage.text

        preview = await client.post(f"{path}/preview", json=selection, headers=headers)
        assert preview.status_code == 200, preview.text
        assert preview.json()["total_marks"] == 5
        command = {**selection, "expected_digest": preview.json()["digest"]}
        operation = {**headers, "Idempotency-Key": "assemble-paper"}
        stale_preview = await client.post(path, json={**command, "expected_digest": "0" * 64},
                                          headers={**headers, "Idempotency-Key": "stale-paper"})
        assert stale_preview.status_code == 409
        assert stale_preview.json()["detail"]["code"] == "EXAM_PAPER_REVIEW_REQUIRED"
        await db.rollback()
        saved = await client.post(path, json=command, headers=operation)
        assert saved.status_code == 201, saved.text
        replay = await client.post(path, json=command, headers=operation)
        assert replay.json() == saved.json()
        assert paper.published is False and paper_activity.published is False
        (task,) = (await db.exec(select(AssignmentTask).where(AssignmentTask.assignment_id == paper.id))).all()
        assert task.max_grade_value == 5 and task.contents["correct_value"] == 0.25
        updated_catalogue = await client.get(path, headers=headers)
        assert updated_catalogue.status_code == 200
        assert {row["task_uuid"] for row in updated_catalogue.json()["bank_items"]} == {question.assignment_task_uuid}

    paper.published = paper_activity.published = True
    await db.commit()
    snapshot = await course_candidate_snapshot(db, course)
    with pytest.raises(HTTPException) as self_review:
        await load_release_policy_binding(db, org, datetime.now(UTC), candidate_snapshot=snapshot,
                                          reviewer_user_id=admin_user.id)
    assert self_review.value.detail["code"] == "INDEPENDENT_REVIEW_REQUIRED"
    await load_release_policy_binding(db, org, datetime.now(UTC), candidate_snapshot=snapshot,
                                      reviewer_user_id=regular_user.id)
    original_source = question.contents
    question.contents = {**original_source, "correct_value": 0.5}
    await db.commit()
    with pytest.raises(HTTPException) as changed_source:
        await load_release_policy_binding(db, org, datetime.now(UTC), candidate_snapshot=await course_candidate_snapshot(db, course))
    assert changed_source.value.detail["code"] == "EXAM_PAPER_REVIEW_REQUIRED"
    question.contents = original_source
    task.contents = {**task.contents, "correct_value": 0.75}
    await db.commit()
    with pytest.raises(HTTPException) as changed:
        await load_release_policy_binding(db, org, datetime.now(UTC), candidate_snapshot=await course_candidate_snapshot(db, course))
    assert changed.value.detail["code"] == "EXAM_PAPER_REVIEW_REQUIRED"
