from types import SimpleNamespace

from src.services.ai.lesson_context import build_lesson_context, lesson_sources


def test_lesson_context_preserves_order_and_omits_protected_subtrees():
    def text(value):
        return {"type": "text", "text": value}

    content = {"type": "doc", "content": [
        {"type": "heading", "content": [text("Vectors")]},
        {"type": "paragraph", "content": [text("Magnitude "), text("and direction.")]},
        {"type": "bulletList", "content": [
            {"type": "listItem", "content": [
                {"type": "paragraph", "content": [text("Compare two vectors.")]}
            ]},
        ]},
        {"type": "conditionalBlock", "content": [text("GROUP_SECRET")]},
        {"type": "assignmentSolution", "content": [text("SOLUTION_SECRET")]},
        {"type": "paragraph", "content": [
            text("Next example."), {"type": "hidden", "content": [text("INLINE_SECRET")]},
        ]},
        {"type": "blockQuiz", "attrs": {"answer": "ANSWER_SECRET"}},
    ]}
    context = build_lesson_context(content, SimpleNamespace(name="Science"), SimpleNamespace(name="Motion"))
    expected = ["Vectors", "Magnitude and direction.", "Compare two vectors.", "Next example."]
    assert all(value in context for value in expected)
    assert [context.index(value) for value in expected] == sorted(context.index(value) for value in expected)
    assert "SECRET" not in context


def test_long_lesson_text_is_bounded():
    content = {"type": "paragraph", "content": [{"type": "text", "text": "x" * 30_000}]}
    context = build_lesson_context(content, SimpleNamespace(name="Science"), SimpleNamespace(name="Motion"))
    assert len(context) < 24_200
    assert "rest of the lesson is omitted" in context


def test_reader_render_can_keep_personalized_variables_out_of_tutor_context():
    from src.services.courses.activities.dynamic_content import RenderContext, render_document

    content = {"type": "doc", "content": [{"type": "paragraph", "content": [
        {"type": "text", "text": "Welcome {{user.email}}"},
        {"type": "dynamicVariable", "attrs": {"path": "user.email", "fallback": "fallback"}},
    ]}]}
    rendered, _ = render_document(
        content, RenderContext(email="learner@example.invalid", expand_variables=False)
    )
    context = build_lesson_context(rendered, SimpleNamespace(name="Science"), SimpleNamespace(name="Motion"))
    assert "Welcome" in context
    assert "learner@example.invalid" not in context
    assert "fallback" not in context


async def test_indexed_lesson_media_rejects_stale_and_unproven_rows(db, org, course, chapter):
    from src.db.course_embeddings import CourseEmbedding
    from src.services.ai.lesson_context import indexed_activity_media
    from src.services.ai.rag.media_revision import activity_media_revision
    from src.tests.services.rag_helpers import ActivitySubTypeEnum, ActivityTypeEnum, add_activity

    activity = await add_activity(
        db, org, course, chapter, 91, activity_type=ActivityTypeEnum.TYPE_DOCUMENT,
        sub_type=ActivitySubTypeEnum.SUBTYPE_DOCUMENT_PDF, content={"filename": "current.pdf"},
    )
    revision = activity_media_revision(activity)
    for text, source_type, locator in (
        ("Approved current material", "document_activity", {"page": 3, "media_revision": revision}),
        ("Stale material", "document_activity", {"page": 4, "media_revision": "old"}),
        ("Legacy material", "document_activity", {"page": 5}),
        ("Invalid citation", "document_activity", {"page": True, "media_revision": revision}),
        ("Other source", "assignment", {"page": 6, "media_revision": revision}),
    ):
        media_revision = locator.pop("media_revision", None)
        db.add(CourseEmbedding(
            org_id=org.id, course_id=course.id, activity_id=activity.id,
            activity_uuid=activity.activity_uuid, source_type=source_type, locator=locator,
            chunk_text=text, embedding=[0.0] * 768,
            provenance={"media_revision": media_revision} if media_revision else None,
        ))
    await db.commit()
    assert await indexed_activity_media(activity, db) == "[PDF, page 3]\nApproved current material"

    activity.content = {"filename": "replacement.pdf"}
    assert await indexed_activity_media(activity, db) == ""


async def test_embedded_media_requires_visible_current_file_in_same_activity(db, org, course, chapter):
    from src.db.course_embeddings import CourseEmbedding
    from src.db.courses.blocks import Block, BlockTypeEnum
    from src.services.ai.lesson_context import indexed_activity_media
    from src.services.ai.rag.media_revision import block_media_revision
    from src.services.courses.activities.dynamic_content import RenderContext, render_document
    from src.tests.services.rag_helpers import ActivitySubTypeEnum, ActivityTypeEnum, add_activity

    activity = await add_activity(
        db, org, course, chapter, 94, activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
        sub_type=ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE,
    )

    def node(uuid, file_id):
        return {"type": "blockPDF", "attrs": {"blockObject": {
            "block_uuid": uuid, "content": {"file_id": file_id, "file_format": "pdf"},
        }}}

    content = {"type": "doc", "content": [
        node("block_visible", "current"),
        node("block_stale", "old_upload"),
        {"type": "conditionalBlock", "attrs": {"rules": {"conditions": [
            {"field": "user.role", "op": "eq", "value": "admin"},
        ]}},
         "content": [node("block_hidden", "current")]},
        {"type": "assessmentSolution", "content": [node("block_protected", "current")]},
    ]}
    rendered, _ = render_document(content, RenderContext())

    for name in ("visible", "stale", "hidden", "protected", "removed"):
        block = Block(
            org_id=org.id, course_id=course.id, activity_id=activity.id,
            block_type=BlockTypeEnum.BLOCK_DOCUMENT_PDF, block_uuid=f"block_{name}",
            content={"file_id": "current", "file_format": "pdf"},
            creation_date="", update_date="",
        )
        db.add(block)
        await db.flush()
        db.add(CourseEmbedding(
            org_id=org.id, course_id=course.id, activity_id=activity.id, activity_uuid=activity.activity_uuid,
            block_uuid=block.block_uuid, source_type="pdf_block",
            chunk_text=name, locator={"page": 1}, embedding=[0.0] * 768,
            provenance={"media_revision": block_media_revision(block, activity.activity_uuid)},
        ))
    await db.commit()

    assert await indexed_activity_media(activity, db, reader_content=rendered) == "[PDF, page 1]\nvisible"

    admin_render, _ = render_document(content, RenderContext(role="admin"))
    assert await indexed_activity_media(activity, db, reader_content=admin_render) == (
        "[PDF, page 1]\nvisible\n\n[PDF, page 1]\nhidden"
    )


def test_lesson_sources_list_the_lesson_and_surviving_media_locators():
    course = SimpleNamespace(name="Science", course_uuid="course_1")
    activity = SimpleNamespace(name="Motion", activity_uuid="activity_1")
    media = "\n\n".join([
        "[Video at 3:12]\nSpeed is distance over time.",
        "[PDF, page 4]\nA worked example.",
        "[Video at 3:12]\nRepeated chunk.",
        "[Audio at 0:05]\nIntro.",
        "[PDF, page 0]\nNot a real page.",
    ])
    context = build_lesson_context({"type": "paragraph", "content": [
        {"type": "text", "text": "Lesson text mentions [Video at 9:99] inline, which is not a label."},
    ]}, course, activity, media=media)

    sources = lesson_sources(course, activity, context)

    assert sources[0] == {
        "course_uuid": "course_1", "course_name": "Science", "activity_uuid": "activity_1",
        "activity_name": "Motion", "title": "Motion", "source_type": "lesson", "context_limited": False,
    }
    assert [(s["source_type"], s["locator"]) for s in sources[1:]] == [
        ("video", {"start": 192}), ("pdf", {"page": 4}), ("audio", {"start": 5}),
    ]


def test_lesson_sources_flag_a_truncated_lesson_and_drop_cut_media():
    course = SimpleNamespace(name="Science", course_uuid="course_1")
    activity = SimpleNamespace(name="Motion", activity_uuid="activity_1")
    content = {"type": "paragraph", "content": [{"type": "text", "text": "x" * 30_000}]}
    context = build_lesson_context(content, course, activity, media="[PDF, page 2]\nLate excerpt.")

    sources = lesson_sources(course, activity, context)

    assert len(sources) == 1
    assert sources[0]["context_limited"] is True
