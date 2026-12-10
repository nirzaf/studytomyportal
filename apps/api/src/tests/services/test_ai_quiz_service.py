"""Tests for src/services/ai/quiz.py (AI editor quiz generation)."""

from unittest.mock import AsyncMock, patch

import pytest

import src.services.ai.quiz as quizsvc
from src.services.ai.schemas.quiz import GeneratedQuiz, GenQuizAnswer, GenQuizQuestion

pytestmark = pytest.mark.asyncio


def _generated():
    return GeneratedQuiz(
        questions=[
            GenQuizQuestion(
                question="2+2?",
                type="multiple_choice",
                answers=[GenQuizAnswer(answer="3", correct=False), GenQuizAnswer(answer="4", correct=True),
                         GenQuizAnswer(answer="5", correct=False)],
            )
        ]
    )


def test_to_block_quiz_stamps_ids():
    bq = quizsvc._to_block_quiz(_generated())
    assert bq["quizId"].startswith("quiz_")
    q = bq["questions"][0]
    assert q["question_id"].startswith("question_")
    assert q["answers"][1]["answer_id"].startswith("answer_")
    assert q["answers"][1]["correct"] is True
    assert q["response_type"] == "single"


def test_to_block_quiz_keeps_a_declared_select_all_that_apply_question():
    generated = GeneratedQuiz(questions=[GenQuizQuestion(
        question="Which are primes?", response_type="multiple",
        answers=[GenQuizAnswer(answer="2", correct=True),
                 GenQuizAnswer(answer="3", correct=True),
                 GenQuizAnswer(answer="4", correct=False)])])
    assert quizsvc._to_block_quiz(generated)["questions"][0]["response_type"] == "multiple"


def test_to_block_quiz_promotes_a_mislabelled_single_with_two_correct_answers():
    """Two correct answers make it select-all-that-apply whatever the model said."""
    generated = GeneratedQuiz(questions=[GenQuizQuestion(
        question="Which are primes?", response_type="single",
        answers=[GenQuizAnswer(answer="2", correct=True),
                 GenQuizAnswer(answer="3", correct=True),
                 GenQuizAnswer(answer="4", correct=False)])])
    assert quizsvc._to_block_quiz(generated)["questions"][0]["response_type"] == "multiple"


def test_to_block_quiz_rejects_duplicate_prompts_with_conflicting_answer_keys():
    generated = GeneratedQuiz(questions=[
        GenQuizQuestion(question="Which is correct?", answers=[
            GenQuizAnswer(answer="A", correct=True),
            GenQuizAnswer(answer="B", correct=False),
            GenQuizAnswer(answer="C", correct=False),
        ]),
        GenQuizQuestion(question=" Which   is correct? ", answers=[
            GenQuizAnswer(answer="A", correct=False),
            GenQuizAnswer(answer="B", correct=True),
            GenQuizAnswer(answer="C", correct=False),
        ]),
    ])

    assert quizsvc._to_block_quiz(generated)["questions"] == []


@pytest.mark.parametrize("option_count", [2, 6])
def test_to_block_quiz_rejects_option_counts_outside_requested_contract(option_count):
    generated = GeneratedQuiz(questions=[GenQuizQuestion(
        question="Which value matches?", response_type="single",
        answers=[GenQuizAnswer(answer=f"Option {index}", correct=index == 0)
                 for index in range(option_count)])])

    assert quizsvc._to_block_quiz(generated)["questions"] == []


def test_to_block_quiz_filters_unusable_questions_and_keeps_valid_keys():
    def question(prompt, *options):
        return GenQuizQuestion(
            question=prompt, response_type="multiple",
            answers=[GenQuizAnswer(answer=text, correct=correct) for text, correct in options],
        )

    generated = GeneratedQuiz(questions=[
        question("  ", ("A", True), ("B", False)),
        question("Conflicting key?", ("One", True), (" One ", False), ("Two", False)),
        question("No correct option?", ("A", False), ("B", False)),
        question("Match the unit?", (" ", False), ("m", True), ("M", False), ("m ", True), ("cm", False)),
        question(" Match  the unit? ", ("A", True), ("B", False)),
        question("Extra question?", ("A", True), ("B", False), ("C", False)),
    ])
    result = quizsvc._to_block_quiz(generated, limit=1)["questions"]
    assert [row["question"] for row in result] == ["Match the unit?"]
    assert result[0]["response_type"] == "single"
    assert [(answer["answer"], answer["correct"]) for answer in result[0]["answers"]] == [
        ("m", True), ("M", False), ("cm", False),
    ]
    assert [row["question"] for row in quizsvc._to_block_quiz(generated)["questions"]] == [
        "Match the unit?", "Extra question?",
    ]


def test_build_prompt_includes_difficulty_and_context():
    p = quizsvc._build_prompt("photosynthesis", 3, "hard", "leaf content")
    assert "3 quiz question" in p and "hard" in p and "leaf content" in p


def test_compact_refine_turn_preserves_questions_keys_and_language():
    quiz = quizsvc._to_block_quiz(_generated())
    question = quiz["questions"][0]
    question["question"] = "What is the value of π?"
    turn = quizsvc.compact_quiz_turn(quiz)
    assert "π" in turn
    assert "question_id" not in turn and "answer_id" not in turn
    assert '"answer":"4","correct":true' in turn


async def test_generate_quiz_keeps_difficulty_and_passes_scoped_history():
    history = [{"role": "user", "content": "Original instructions"},
               {"role": "model", "content": quizsvc.compact_quiz_turn(quizsvc._to_block_quiz(_generated()))}]
    with (
        patch.object(quizsvc, "extract_text_from_prosemirror", return_value="grounded text"),
        patch.object(quizsvc, "generate", new=AsyncMock(return_value=_generated())) as provider,
    ):
        quiz, session = await quizsvc.generate_quiz(
            prompt="Make it harder", model_name="m", activity_content={"type": "doc"},
            num_questions=1, difficulty="hard", session_uuid="scoped-session", history=history,
        )
    assert session == "scoped-session"
    assert len(quiz["questions"]) == 1
    assert provider.await_args.kwargs["history"] == history
    assert "Difficulty: hard" in provider.await_args.kwargs["user_prompt"]
    assert "grounded text" in provider.await_args.kwargs["user_prompt"]


async def test_generate_quiz_clamps_question_count():
    with patch.object(quizsvc, "generate", new=AsyncMock(return_value=_generated())) as provider:
        _, session = await quizsvc.generate_quiz(prompt="p", model_name="m", num_questions=999)
    assert session.startswith("aichat_")
    assert f"{quizsvc.MAX_QUESTIONS} quiz question" in provider.await_args.kwargs["user_prompt"]


async def test_generate_quiz_extraction_failure_is_tolerated():
    with (
        patch.object(quizsvc, "extract_text_from_prosemirror", side_effect=Exception("bad content")),
        patch.object(quizsvc, "generate", new=AsyncMock(return_value=_generated())),
    ):
        quiz, _ = await quizsvc.generate_quiz(prompt="p", model_name="m", activity_content={"x": 1})
    assert quiz["questions"]


async def test_generate_quiz_discards_an_unusable_draft():
    unusable = GeneratedQuiz(questions=[GenQuizQuestion(
        question="No marked option?",
        answers=[GenQuizAnswer(answer="One", correct=False), GenQuizAnswer(answer="Two", correct=False)],
    )])
    with patch.object(quizsvc, "generate", new=AsyncMock(return_value=unusable)):
        quiz, _ = await quizsvc.generate_quiz(prompt="p", model_name="m")
    assert quiz["questions"] == []
