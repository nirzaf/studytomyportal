"""
Regression tests for teacher MANUAL grading vs. server-side re-verification.

Bug: ``_apply_grade_and_finalize`` re-verified server-gradable task types
(SHORT_ANSWER, NUMBER_ANSWER, QUIZ, FORM, CODE) on EVERY grading flow. On the
teacher's manual grading path that silently overwrote the instructor's
explicit per-task grade with a grade re-derived from the student's answer, so
a teacher could never award credit the exact-matcher would mark wrong, and the
dashboard "Full/Half/Zero" grade controls had no effect on submit.

Fix: the aggregate grading pass skips server-side re-verification for any task
a teacher flagged ``manually_graded`` (set when grading from the dashboard), so
the instructor's explicit per-task grade survives, while non-manual tasks are
still re-verified for anti-tampering. These tests pin both halves of that
contract, including the quiz-score override from issue #891.
"""

from datetime import datetime

from unittest.mock import AsyncMock, patch

import pytest
from fastapi import HTTPException
from sqlmodel import select

from src.db.courses.assignments import (
    Assignment,
    AssignmentTask,
    AssignmentTaskSubmission,
    AssignmentTaskSubmissionUpdate,
    AssignmentTaskTypeEnum,
    AssignmentUserSubmission,
    AssignmentUserSubmissionStatus,
    GradingTypeEnum,
)
from src.db.studytomy.governance import StudyBusinessEvent
from src.db.studytomy.family import StudyLearnerProfile
from src.services.courses.activities.assignments import (
    _apply_grade_and_finalize,
    handle_assignment_task_submission,
)

_PATCH_DISPATCH = "src.services.courses.activities.assignments.dispatch_webhooks"


async def _setup(db, org, course, chapter, activity, regular_user, *, student_answer, stored_grade, manually_graded=False):
    """Create an assignment + one SHORT_ANSWER task (correct answer '4', exact)
    plus a student submission whose stored answer / grade we control."""
    assignment = Assignment(
        title="Manual Grade",
        description="x",
        due_date="2030-01-01",
        published=True,
        grading_type=GradingTypeEnum.NUMERIC,
        auto_grading=False,
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=activity.id,
        assignment_uuid="assignment_manual_test",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(assignment)
    await db.commit()
    await db.refresh(assignment)

    task = AssignmentTask(
        title="Q1",
        description="What is 2+2?",
        hint="",
        reference_file=None,
        assignment_type=AssignmentTaskTypeEnum.SHORT_ANSWER,
        contents={"correct_answers": ["4"], "match_mode": "exact"},
        max_grade_value=100,
        assignment_id=assignment.id,
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=activity.id,
        assignment_task_uuid="assignmenttask_manual_test",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)

    user_submission = AssignmentUserSubmission(
        user_id=regular_user.id,
        assignment_id=assignment.id,
        grade=0,
        submission_status=AssignmentUserSubmissionStatus.SUBMITTED,
        attempt_number=1,
        assignmentusersubmission_uuid="aus_manual_test",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(user_submission)

    task_submission = AssignmentTaskSubmission(
        assignment_task_submission_uuid="ats_manual_test",
        task_submission={"answer": student_answer},
        grade=stored_grade,
        manually_graded=manually_graded,
        task_submission_grade_feedback="",
        assignment_type=AssignmentTaskTypeEnum.SHORT_ANSWER,
        user_id=regular_user.id,
        activity_id=task.activity_id,
        course_id=task.course_id,
        chapter_id=task.chapter_id,
        assignment_task_id=task.id,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(task_submission)
    await db.commit()
    await db.refresh(user_submission)
    await db.refresh(task_submission)
    return assignment, user_submission


async def test_managed_manual_mark_preserves_handed_in_answer(
    db, org, course, chapter, activity, regular_user, admin_user, mock_request,
):
    course.studytomy_managed = True
    course.public = False
    course.published = False
    db.add(course)
    _, attempt = await _setup(
        db, org, course, chapter, activity, regular_user,
        student_answer="5", stored_grade=0,
    )
    module = "src.services.courses.activities.assignments"
    with (
        patch(f"{module}.authorization_verify_based_on_roles", new_callable=AsyncMock, return_value=True),
        patch(f"{module}.check_resource_access", new_callable=AsyncMock),
    ):
        mark = AssignmentTaskSubmissionUpdate(
            assignment_task_submission_uuid="ats_manual_test",
            task_submission={"answer": "4"},
            manually_graded=True,
            grade=101,
        )
        with pytest.raises(HTTPException) as exc:
            await handle_assignment_task_submission(
                mock_request, "assignmenttask_manual_test", mark, admin_user, db
            )
        assert exc.value.status_code == 422

        mark.grade = 80
        marked = await handle_assignment_task_submission(
            mock_request, "assignmenttask_manual_test", mark, admin_user, db
        )
        assert marked.task_submission == {"answer": "5"}
        assert marked.grade == 80
        assert marked.manually_graded is True

        mark.grade = 85
        await handle_assignment_task_submission(
            mock_request, "assignmenttask_manual_test", mark, admin_user, db
        )
        attempt.submission_status = AssignmentUserSubmissionStatus.PENDING
        db.add(attempt)
        await db.flush()
        with pytest.raises(HTTPException) as exc:
            await handle_assignment_task_submission(
                mock_request, "assignmenttask_manual_test", mark, admin_user, db
            )
        assert exc.value.status_code == 409

    events = (await db.execute(
        select(StudyBusinessEvent)
        .where(StudyBusinessEvent.action == "studytomy.assessment.task_marked")
        .order_by(StudyBusinessEvent.id)
    )).scalars().all()
    assert [event.actor_user_id for event in events] == [admin_user.id, admin_user.id]
    assert events[0].operation_uuid == events[1].operation_uuid
    assert [event.reason for event in events] == ["EDUCATOR_MARK_RECORDED", "EDUCATOR_MARK_UPDATED"]
    assert [event.after_state for event in events] == [
        {"score_points": 80, "maximum_points": 100},
        {"score_points": 85, "maximum_points": 100},
    ]
    assert events[1].before_state == {"score_points": 80}


class TestManualGradeOverridePreserved:
    async def test_manual_grade_is_not_overwritten_by_reverification(
        self, db, org, course, chapter, activity, regular_user
    ):
        # Student answered WRONG ("5"), but the teacher manually graded the task
        # to 100 and flagged it ``manually_graded``. The per-task flag must keep
        # the 100 even though the auto-verifier would compute 0 for "5".
        assignment, submission = await _setup(
            db, org, course, chapter, activity, regular_user,
            student_answer="5", stored_grade=100, manually_graded=True,
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                overall_feedback="Credit for reasoning",
                auto_graded=False,
            )
        # Teacher's 100 survives (would be 0 if re-verification clobbered it).
        assert computed["grade"] == 100
        assert computed["percentage"] == 100.0
        assert submission.submission_status == AssignmentUserSubmissionStatus.GRADED
        assert submission.overall_feedback == "Credit for reasoning"

    async def test_protected_learner_grade_is_not_sent_to_generic_webhooks(
        self, db, org, course, chapter, activity, regular_user, admin_user
    ):
        db.add(StudyLearnerProfile(
            org_id=org.id,
            user_id=regular_user.id,
            created_by_user_id=admin_user.id,
            status="active",
            control_mode="dependent",
        ))
        await db.commit()
        assignment, submission = await _setup(
            db, org, course, chapter, activity, regular_user,
            student_answer="4", stored_grade=100, manually_graded=True,
        )

        with patch(_PATCH_DISPATCH, new_callable=AsyncMock) as mock_dispatch:
            result = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=False,
            )

        assert result["grade"] == 100
        mock_dispatch.assert_not_awaited()


class TestGradeNotifiesEE:
    async def test_grading_tells_ee_the_learner_progressed(
        self, db, org, course, chapter, activity, regular_user
    ):
        # EE forwards grades to external gradebooks (LTI); it must hear about
        # every grade, including bulk regrades that skip the webhook.
        assignment, submission = await _setup(
            db, org, course, chapter, activity, regular_user,
            student_answer="5", stored_grade=100, manually_graded=True,
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock), patch(
            "src.services.courses.activities.assignments.notify_ee_learner_progress"
        ) as notify:
            await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                overall_feedback=None,
                auto_graded=False,
                dispatch_webhook=False,
            )
        notify.assert_called_once_with(regular_user.id, course.id)


class TestAutoGradeStillReverifies:
    async def test_auto_grade_overwrites_tampered_grade(
        self, db, org, course, chapter, activity, regular_user
    ):
        # Same WRONG answer ("5") with a tampered stored grade of 100. On the
        # auto-grade path the server must re-verify and award 0.
        assignment, submission = await _setup(
            db, org, course, chapter, activity, regular_user,
            student_answer="5", stored_grade=100,
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=True,
            )
        assert computed["grade"] == 0
        assert computed["percentage"] == 0.0

    async def test_auto_grade_awards_correct_answer(
        self, db, org, course, chapter, activity, regular_user
    ):
        # Correct answer ("4") with stored grade 0 (client saves 0): auto-grade
        # re-verification must compute the real 100.
        assignment, submission = await _setup(
            db, org, course, chapter, activity, regular_user,
            student_answer="4", stored_grade=0,
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=True,
            )
        assert computed["grade"] == 100
        assert computed["percentage"] == 100.0


# ---------------------------------------------------------------------------
# Issue #891: instructor cannot override an auto-graded QUIZ score.
# A single-quiz assignment auto-grades to 67% (2 of 3 options correct). The
# teacher sets the quiz to full marks; the manual override must stick instead
# of being reverted to 67% by the aggregate re-verification pass.
# ---------------------------------------------------------------------------

# One question, three options: two of the student's choices match the answer
# key and one does not → 2/3 → round(66.67) → 67 on auto-grade.
# Three single-correct questions. Student answers q1 and q2 correctly and leaves
# q3 blank → 2 of 3 QUESTIONS correct → per-question auto-grade 67/100.
_QUIZ_CONTENTS = {
    "questions": [
        {"questionUUID": "q1", "options": [{"optionUUID": "o1", "assigned_right_answer": True}]},
        {"questionUUID": "q2", "options": [{"optionUUID": "o2", "assigned_right_answer": True}]},
        {"questionUUID": "q3", "options": [{"optionUUID": "o3", "assigned_right_answer": True}]},
    ]
}
_QUIZ_SUBMISSION = {"submissions": [
    {"questionUUID": "q1", "optionUUID": "o1", "answer": True},
    {"questionUUID": "q2", "optionUUID": "o2", "answer": True},
]}


async def _setup_quiz(db, org, course, chapter, activity, regular_user, *, stored_grade, manually_graded):
    """Assignment with one QUIZ task (max 100) whose stored answer auto-grades
    to 67, plus a task submission whose grade / manually_graded we control."""
    assignment = Assignment(
        title="Quiz 891",
        description="x",
        due_date="2030-01-01",
        published=True,
        grading_type=GradingTypeEnum.NUMERIC,
        auto_grading=False,
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=activity.id,
        assignment_uuid="assignment_quiz_891",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(assignment)
    await db.commit()
    await db.refresh(assignment)

    task = AssignmentTask(
        title="Q1",
        description="Pick the right options",
        hint="",
        reference_file=None,
        assignment_type=AssignmentTaskTypeEnum.QUIZ,
        contents=_QUIZ_CONTENTS,
        max_grade_value=100,
        assignment_id=assignment.id,
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=activity.id,
        assignment_task_uuid="assignmenttask_quiz_891",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)

    user_submission = AssignmentUserSubmission(
        user_id=regular_user.id,
        assignment_id=assignment.id,
        grade=0,
        submission_status=AssignmentUserSubmissionStatus.SUBMITTED,
        attempt_number=1,
        assignmentusersubmission_uuid="aus_quiz_891",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(user_submission)

    task_submission = AssignmentTaskSubmission(
        assignment_task_submission_uuid="ats_quiz_891",
        task_submission=_QUIZ_SUBMISSION,
        grade=stored_grade,
        manually_graded=manually_graded,
        task_submission_grade_feedback="",
        assignment_type=AssignmentTaskTypeEnum.QUIZ,
        user_id=regular_user.id,
        activity_id=task.activity_id,
        course_id=task.course_id,
        chapter_id=task.chapter_id,
        assignment_task_id=task.id,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(task_submission)
    await db.commit()
    await db.refresh(user_submission)
    return assignment, user_submission


class TestQuizManualOverride:
    async def test_manual_quiz_override_survives(
        self, db, org, course, chapter, activity, regular_user
    ):
        # Issue #891: teacher sets the quiz to 100 and flags it manually_graded.
        # The aggregate pass must keep 100, NOT revert to the auto-graded 67.
        assignment, submission = await _setup_quiz(
            db, org, course, chapter, activity, regular_user,
            stored_grade=100, manually_graded=True,
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=False,
            )
        assert computed["grade"] == 100
        assert computed["percentage"] == 100.0

    async def test_non_manual_quiz_is_reverified_to_auto_score(
        self, db, org, course, chapter, activity, regular_user
    ):
        # Same quiz, but NOT flagged manual: a stale/tampered stored 100 must be
        # re-verified back down to the real auto-graded 67 (anti-tampering).
        assignment, submission = await _setup_quiz(
            db, org, course, chapter, activity, regular_user,
            stored_grade=100, manually_graded=False,
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock) as mock_dispatch, patch(
            "src.services.courses.activities.assignments.track", new_callable=AsyncMock
        ) as mock_track:
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=True,
            )
        assert computed["grade"] == 67
        assert computed["percentage"] == 67.0
        events = {c.kwargs["event_name"]: c.kwargs for c in mock_track.await_args_list}
        assert events["assignment_graded"]["user_id"] == regular_user.id
        assert events["assignment_graded"]["properties"] == {
            "course_uuid": course.course_uuid,
            "assignment_uuid": assignment.assignment_uuid,
            "grade": 67,
            "max_grade": 100,
            "passed": computed["passed"],
        }
        assert events["quiz_submitted"]["properties"] == {
            "course_uuid": course.course_uuid,
            "score": 67,
            "max_score": 100,
            "passed": computed["tasks"][0]["passed"],
        }
        mock_dispatch.assert_awaited_once()


# ---------------------------------------------------------------------------
# H4: a CODE task that can't be server-verified (Judge0 outage) must NOT
# finalize an auto-graded submission at a bogus 0. The submission stays
# SUBMITTED (pending) so it can be re-graded once Judge0 recovers.
# ---------------------------------------------------------------------------
async def _setup_code(db, org, course, chapter, activity, regular_user):
    """Assignment with one CODE task + a student submission with real source."""
    assignment = Assignment(
        title="Code Outage",
        description="x",
        due_date="2030-01-01",
        published=True,
        grading_type=GradingTypeEnum.NUMERIC,
        auto_grading=True,
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=activity.id,
        assignment_uuid="assignment_code_outage",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(assignment)
    await db.commit()
    await db.refresh(assignment)

    task = AssignmentTask(
        title="Solve it",
        description="Print 1",
        hint="",
        reference_file=None,
        assignment_type=AssignmentTaskTypeEnum.CODE,
        contents={
            "language_id": 71,
            "grading_mode": "equal_weight",
            "test_cases": [{"expectedStdout": "1"}, {"expectedStdout": "2"}],
        },
        max_grade_value=100,
        assignment_id=assignment.id,
        org_id=org.id,
        course_id=course.id,
        chapter_id=chapter.id,
        activity_id=activity.id,
        assignment_task_uuid="assignmenttask_code_outage",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)

    user_submission = AssignmentUserSubmission(
        user_id=regular_user.id,
        assignment_id=assignment.id,
        grade=0,
        submission_status=AssignmentUserSubmissionStatus.SUBMITTED,
        attempt_number=1,
        assignmentusersubmission_uuid="aus_code_outage",
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(user_submission)

    task_submission = AssignmentTaskSubmission(
        assignment_task_submission_uuid="ats_code_outage",
        task_submission={"source_code": "print(1)", "language_id": 71},
        grade=0,
        manually_graded=False,
        task_submission_grade_feedback="",
        assignment_type=AssignmentTaskTypeEnum.CODE,
        user_id=regular_user.id,
        activity_id=task.activity_id,
        course_id=task.course_id,
        chapter_id=task.chapter_id,
        assignment_task_id=task.id,
        creation_date=str(datetime.now()),
        update_date=str(datetime.now()),
    )
    db.add(task_submission)
    await db.commit()
    await db.refresh(user_submission)
    return assignment, user_submission


class TestCodeUnverifiableDefersAutoGrade:
    async def test_auto_grade_defers_when_judge0_unreachable(
        self, db, org, course, chapter, activity, regular_user
    ):
        # Judge0 raises on every call → grade unverifiable. The auto-grade must
        # NOT finalize: it returns finalized=False and leaves the submission
        # SUBMITTED so a bogus 0 is never stamped on the learner.
        assignment, submission = await _setup_code(
            db, org, course, chapter, activity, regular_user
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock) as dispatch, patch(
            "src.routers.code_execution._get_judge0_config",
            lambda: {"cfg": "fake"},
        ), patch(
            "src.routers.code_execution._submit_single",
            new_callable=AsyncMock,
            side_effect=RuntimeError("judge0 down"),
        ):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=True,
            )
        assert computed == {"finalized": False, "reason": "code_unverifiable"}
        # Left pending: NOT flipped to GRADED, and no graded webhook fired.
        assert submission.submission_status == AssignmentUserSubmissionStatus.SUBMITTED
        dispatch.assert_not_called()

    async def test_manual_grade_still_finalizes_despite_outage(
        self, db, org, course, chapter, activity, regular_user
    ):
        # On the MANUAL path (auto_graded=False) a teacher is deliberately
        # grading; an unverifiable CODE task keeps its stored grade and the
        # submission still finalizes to GRADED (teacher owns the outcome).
        assignment, submission = await _setup_code(
            db, org, course, chapter, activity, regular_user
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock), patch(
            "src.routers.code_execution._get_judge0_config",
            lambda: {"cfg": "fake"},
        ), patch(
            "src.routers.code_execution._submit_single",
            new_callable=AsyncMock,
            side_effect=RuntimeError("judge0 down"),
        ):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=False,
            )
        assert computed.get("finalized") is not False
        assert submission.submission_status == AssignmentUserSubmissionStatus.GRADED


class TestTaskListIsReusedNotRefetched:
    """The submit path loads the task list to decide whether every task is
    auto-gradable, then hands that same list to the grading helper instead of
    querying for it a second time inside one request."""

    async def test_passed_in_tasks_are_used_instead_of_a_fresh_query(
        self, db, org, course, chapter, activity, regular_user
    ):
        assignment, submission = await _setup(
            db, org, course, chapter, activity, regular_user,
            student_answer="4", stored_grade=100, manually_graded=True,
        )

        # An empty list is something the DB would never return here, so if the
        # helper still queried we would see the real task's max_grade instead.
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=True,
                assignment_tasks=[],
            )

        assert computed["max_grade"] == 0

    async def test_omitting_them_still_loads_the_tasks(
        self, db, org, course, chapter, activity, regular_user
    ):
        assignment, submission = await _setup(
            db, org, course, chapter, activity, regular_user,
            student_answer="4", stored_grade=100, manually_graded=True,
        )
        with patch(_PATCH_DISPATCH, new_callable=AsyncMock):
            computed = await _apply_grade_and_finalize(
                assignment=assignment,
                course=course,
                user_id=regular_user.id,
                assignment_user_submission=submission,
                db_session=db,
                auto_graded=True,
            )
        assert computed["max_grade"] > 0
