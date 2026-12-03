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


async def test_embedded_pdf_uses_index_only_while_its_current_reference_is_visible(postgres_test_rows):
    from src.db.courses.blocks import Block, BlockTypeEnum
    from src.services.ai.rag.media_revision import block_media_revision

    data = postgres_test_rows
    async with data.session_factory.begin() as db:
        course = Course(
            org_id=data.org_id, course_uuid=f"course_{data.token}", name="Synthetic course",
            public=False, open_to_contributors=False,
        )
        db.add(course)
        await db.flush()
        activity = Activity(
            org_id=data.org_id, course_id=course.id, activity_uuid=f"activity_{data.token}",
            name="Synthetic lesson", published=False, activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE, content={"type": "doc"},
        )
        db.add(activity)
        await db.flush()
        block = Block(
            org_id=data.org_id, course_id=course.id, activity_id=activity.id,
            block_type=BlockTypeEnum.BLOCK_DOCUMENT_PDF, block_uuid=f"block_{data.token}",
            content={"file_id": "lesson", "file_format": "pdf"}, creation_date="", update_date="",
        )
        db.add(block)
        await db.flush()
        db.add(CourseEmbedding(
            org_id=data.org_id, course_id=course.id, activity_id=activity.id, activity_uuid=activity.activity_uuid,
            block_uuid=block.block_uuid, source_type="pdf_block", chunk_text="From the visible PDF",
            locator={"page": 2}, embedding=[1.0] + [0.0] * 767,
            provenance={"media_revision": block_media_revision(block, activity.activity_uuid)},
        ))
        await db.flush()
        visible = {"type": "doc", "content": [{"type": "blockPDF", "attrs": {"blockObject": {
            "block_uuid": block.block_uuid, "content": block.content.copy(),
        }}}]}
        assert await indexed_activity_media(activity, db, reader_content=visible) == "[PDF, page 2]\nFrom the visible PDF"
        assert await indexed_activity_media(activity, db, reader_content={"type": "doc"}) == ""
        block.content = {"file_id": "replacement", "file_format": "pdf"}
        await db.flush()
        assert await indexed_activity_media(activity, db, reader_content=visible) == ""
