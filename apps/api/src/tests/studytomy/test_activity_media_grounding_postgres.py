from src.db.course_embeddings import CourseEmbedding
from src.db.courses.activities import Activity, ActivitySubTypeEnum, ActivityTypeEnum
from src.db.courses.courses import Course
from src.services.ai.lesson_context import indexed_activity_media
from src.services.ai.rag.media_revision import activity_media_revision


async def test_only_current_pdf_provenance_can_ground_activity_chat(postgres_test_rows):
    data = postgres_test_rows
    async with data.session_factory.begin() as db:
        course = Course(org_id=data.org_id, course_uuid=f"course_{data.token}", name="Synthetic course", public=False, open_to_contributors=False)
        db.add(course)
        await db.flush()
        activity = Activity(
            org_id=data.org_id, course_id=course.id, activity_uuid=f"activity_{data.token}",
            name="Synthetic document", published=False, activity_type=ActivityTypeEnum.TYPE_DOCUMENT,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_DOCUMENT_PDF, content={"filename": "lesson.pdf"},
        )
        db.add(activity)
        await db.flush()
        for text, revision in (("Current", activity_media_revision(activity)), ("Stale", "old"), ("Legacy", None)):
            db.add(CourseEmbedding(
                org_id=data.org_id, course_id=course.id, activity_id=activity.id,
                activity_uuid=activity.activity_uuid, source_type="document_activity",
                chunk_text=text, locator={"page": 2}, embedding=[1.0] + [0.0] * 767,
                provenance={"media_revision": revision} if revision else None,
            ))
        await db.flush()
        assert await indexed_activity_media(activity, db) == "[PDF, page 2]\nCurrent"

        activity.content = {"filename": "replacement.pdf"}
        await db.flush()
        assert await indexed_activity_media(activity, db) == ""
