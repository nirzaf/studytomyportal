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
