"""A copied course keeps working assignments, and never learners' work.

Adapted from LearnHouse a184a7c9 (AGPL-3.0). Before the change the copy of an
assignment activity had no assignment of its own, and the copied activity
folder carried learners' uploaded submissions (``subs/``) into the new course.
"""

from datetime import datetime
from unittest.mock import patch

from sqlmodel import select

from src.db.courses.activities import Activity, ActivitySubTypeEnum, ActivityTypeEnum
from src.db.courses.assignments import (
    Assignment,
    AssignmentTask,
    AssignmentTaskTypeEnum,
    GradingTypeEnum,
)
from src.db.courses.chapters import Chapter


async def _assignment_activity(db, org, course, chapter):
    now = str(datetime.now())
    activity = Activity(
        name="Plan your first harvest", activity_type=ActivityTypeEnum.TYPE_ASSIGNMENT,
        activity_sub_type=ActivitySubTypeEnum.SUBTYPE_ASSIGNMENT_ANY, content={}, published=True,
        org_id=org.id, course_id=course.id, activity_uuid="activity_orig", creation_date=now, update_date=now,
    )
    db.add(activity)
    await db.flush()
    assignment = Assignment(
        title="Plan", description="Write a plan", grading_type=GradingTypeEnum.NUMERIC, published=True,
        auto_grading=True, org_id=org.id, course_id=course.id, chapter_id=chapter.id,
        activity_id=activity.id, assignment_uuid="assignment_orig", creation_date=now, update_date=now,
    )
    db.add(assignment)
    await db.flush()
    db.add(AssignmentTask(
        title="Your plan", description="", hint="", assignment_type=AssignmentTaskTypeEnum.FORM,
        contents={"questions": [1]}, max_grade_value=100, assignment_task_uuid="assignmenttask_orig", order=1,
        assignment_id=assignment.id, org_id=org.id, course_id=course.id, chapter_id=chapter.id,
        activity_id=activity.id, creation_date=now, update_date=now,
    ))
    await db.commit()
    return activity


async def test_a_copied_assignment_activity_has_its_own_assignment_and_tasks(db, org, course):
    from src.services.courses.courses import clone_activity

    now = str(datetime.now())
    chapter = Chapter(
        name="Harvest", description="", org_id=org.id, course_id=course.id,
        chapter_uuid="chapter_clone", creation_date=now, update_date=now,
    )
    db.add(chapter)
    await db.commit()
    original = await _assignment_activity(db, org, course, chapter)

    moved = []
    with patch("src.services.courses.transfer.storage_utils.list_directory", return_value=[]), \
         patch("src.services.courses.courses._copy_storage_directory", side_effect=lambda a, b: moved.append((a, b))), \
         patch("src.services.courses.courses._delete_storage_directory"):
        new = await clone_activity(
            db, original, [], org_uuid=org.org_uuid, org_id=org.id, source_course_path="x",
            new_course_uuid=course.course_uuid, new_course_path="y", new_course_id=course.id,
            new_chapter_id=chapter.id, order=2,
        )
    await db.commit()

    copy = (await db.execute(select(Assignment).where(Assignment.activity_id == new.id))).scalars().one()
    assert copy.assignment_uuid != "assignment_orig" and copy.description == "Write a plan"
    tasks = (await db.execute(select(AssignmentTask).where(AssignmentTask.assignment_id == copy.id))).scalars().all()
    assert len(tasks) == 1 and tasks[0].assignment_task_uuid != "assignmenttask_orig"
    assert tasks[0].contents == {"questions": [1]} and tasks[0].activity_id == new.id
    assert any(b.endswith(f"assignments/{copy.assignment_uuid}/tasks/{tasks[0].assignment_task_uuid}") for _a, b in moved)
    original_row = (await db.execute(select(Assignment).where(Assignment.activity_id == original.id))).scalars().one()
    assert original_row.assignment_uuid == "assignment_orig"


def test_learner_uploads_are_never_copied_on_local_storage(tmp_path):
    from src.services.courses.courses import _copy_storage_directory

    src = tmp_path / "activity_orig"
    task = src / "assignments" / "assignment_orig" / "tasks" / "assignmenttask_orig"
    (task / "subs").mkdir(parents=True)
    (task / "subs" / "learner_work.pdf").write_bytes(b"private")
    (task / "brief.pdf").write_bytes(b"teacher")
    dst = tmp_path / "activity_copy"

    with patch("src.services.courses.transfer.storage_utils.is_s3_enabled", return_value=False):
        _copy_storage_directory(str(src), str(dst))

    copied = dst / "assignments" / "assignment_orig" / "tasks" / "assignmenttask_orig"
    assert (copied / "brief.pdf").read_bytes() == b"teacher"
    assert not (copied / "subs").exists()


def test_learner_uploads_are_never_copied_on_s3():
    from src.services.courses.courses import _copy_storage_directory

    keys = [
        "content/a/assignments/x/tasks/t/brief.pdf",
        "content/a/assignments/x/tasks/t/subs/user_1/work.pdf",
    ]

    class Client:
        copied: list = []

        def get_paginator(self, _name):
            class P:
                def paginate(self, **_kw):
                    return [{"Contents": [{"Key": k} for k in keys]}]
            return P()

        def copy_object(self, **kw):
            Client.copied.append(kw["Key"])

    with patch("src.services.courses.transfer.storage_utils.is_s3_enabled", return_value=True), \
         patch("src.services.courses.transfer.storage_utils.get_storage_client", return_value=Client()), \
         patch("src.services.courses.transfer.storage_utils.get_s3_bucket_name", return_value="b"):
        _copy_storage_directory("content/a", "content/b")

    assert Client.copied == ["content/b/assignments/x/tasks/t/brief.pdf"]
