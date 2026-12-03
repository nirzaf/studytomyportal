from types import SimpleNamespace

from src.services.ai.lesson_context import build_lesson_context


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
