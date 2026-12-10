"""AI quiz generation service (in-editor `blockQuiz`).

Uses the provider-agnostic ``generate`` with a strict ``GeneratedQuiz`` output
type so the model result is always schema-valid, then stamps the ids the editor
expects. The router supplies author-scoped history from saved quiz drafts.
"""

from __future__ import annotations

import json
import logging
from uuid import uuid4

from src.services.ai.llm import generate, model_for_tier
from src.services.ai.quiz_validation import consistent_quiz_questions, question_text_key
from src.services.ai.rag.content_extraction import extract_text_from_prosemirror
from src.services.ai.schemas.quiz import GeneratedQuiz, GenQuizAnswer, GenQuizQuestion

logger = logging.getLogger(__name__)

MAX_QUESTIONS = 20
MAX_CONTEXT_CHARS = 6000

_SYSTEM_PROMPT = """You are an expert instructional designer creating quiz questions for a course.

Rules:
- Produce clear, unambiguous multiple-choice questions at the requested difficulty.
- Each question has 3-5 answer options; mark exactly the correct one(s) correct.
  At least one option MUST be correct.
- Set response_type per question:
    * "single": exactly one answer is correct, the learner picks one.
    * "multiple": a select-all-that-apply question; mark EVERY correct answer
      correct (two or more) and the learner must find all of them.
  response_type MUST match the number of answers you marked correct. Use
  "multiple" only when the content genuinely has several right answers.
- Write in the same language as the user's request/content.
- Base questions strictly on the provided course content when it is supplied;
  do not invent facts that contradict it.
- Return ONLY the structured quiz, no commentary."""


def _build_prompt(prompt: str, num_questions: int, difficulty: str | None, context: str) -> str:
    parts = [f"Create {num_questions} quiz question(s)."]
    if difficulty:
        parts.append(f"Difficulty: {difficulty}.")
    parts.append(f"Topic / instructions: {prompt.strip()}")
    if context:
        parts.append(f"\nCourse content to base the quiz on:\n{context[:MAX_CONTEXT_CHARS]}")
    return "\n".join(parts)


def _distinct_answers(answers: list[GenQuizAnswer]) -> list[GenQuizAnswer]:
    distinct: dict[str, GenQuizAnswer] = {}
    for answer in answers:
        key = question_text_key(answer.answer)
        if not key:
            continue
        previous = distinct.setdefault(key, answer)
        if previous.correct != answer.correct:
            return []
    return list(distinct.values())


def _to_block_quiz(generated: GeneratedQuiz, limit: int = MAX_QUESTIONS) -> dict:
    """Keep usable, distinct questions and stamp editor ids."""
    candidates: list[
        tuple[str, dict[str, bool], tuple[GenQuizQuestion, list[GenQuizAnswer], int]]
    ] = []
    for question in generated.questions:
        key = question_text_key(question.question)
        if not key:
            continue
        answers = _distinct_answers(question.answers)
        correct_count = sum(answer.correct for answer in answers)
        if not 3 <= len(answers) <= 5 or correct_count == 0:
            continue
        flags = {question_text_key(answer.answer): answer.correct for answer in answers}
        candidates.append((key, flags, (question, answers, correct_count)))

    questions = []
    for question, answers, correct_count in consistent_quiz_questions(candidates)[:limit]:
        questions.append({
            "question_id": f"question_{uuid4()}",
            "question": question.question.strip(),
            "type": question.type,
            "response_type": "multiple" if correct_count > 1 else "single",
            "answers": [
                {"answer_id": f"answer_{uuid4()}", "answer": answer.answer.strip(), "correct": answer.correct}
                for answer in answers
            ],
        })
    return {"quizId": f"quiz_{uuid4()}", "questions": questions}


def compact_quiz_turn(quiz: dict) -> str:
    """Serialize the teacher's draft without editor-only identifiers."""
    return json.dumps({
        "questions": [
            {
                "question": question["question"],
                "response_type": question["response_type"],
                "answers": [{"answer": answer["answer"], "correct": answer["correct"]}
                            for answer in question["answers"]],
            }
            for question in quiz["questions"]
        ],
    }, ensure_ascii=False, separators=(",", ":"))


async def generate_quiz(
    *,
    prompt: str,
    model_name: str,
    activity_content: dict | None = None,
    num_questions: int = 5,
    difficulty: str | None = None,
    session_uuid: str | None = None,
    history: list[dict[str, str]] | None = None,
) -> tuple[dict, str]:
    """Generate a draft and return its editor payload and refinement identifier."""
    num_questions = max(1, min(num_questions, MAX_QUESTIONS))

    context = ""
    if activity_content:
        try:
            context = extract_text_from_prosemirror(activity_content) or ""
        except Exception:
            logger.warning("Failed to extract activity content for quiz grounding", exc_info=True)

    generated: GeneratedQuiz = await generate(
        model_name=model_name or model_for_tier("standard"),
        user_prompt=_build_prompt(prompt, num_questions, difficulty, context),
        system_prompt=_SYSTEM_PROMPT,
        history=history or [],
        output_type=GeneratedQuiz,
    )
    return _to_block_quiz(generated, limit=num_questions), session_uuid or f"aichat_{uuid4()}"
