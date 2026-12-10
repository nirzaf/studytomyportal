"""Shared normalization and answer-key consistency for AI quiz drafts."""

from collections.abc import Iterable
from unicodedata import normalize


def question_text_key(text: str) -> str:
    # Case and mathematical symbols can distinguish otherwise similar answers.
    return " ".join(normalize("NFC", text).split())


def consistent_quiz_questions[Question](
    candidates: Iterable[tuple[str, dict[str, bool], Question]],
) -> list[Question]:
    """Keep the first copy of each prompt unless valid copies disagree on a shared option."""
    kept: dict[str, Question] = {}
    answer_keys: dict[str, dict[str, bool]] = {}
    conflicting: set[str] = set()
    for prompt, flags, question in candidates:
        if prompt in conflicting:
            continue
        known = answer_keys.setdefault(prompt, {})
        if any(option in known and known[option] != correct for option, correct in flags.items()):
            conflicting.add(prompt)
            kept.pop(prompt, None)
            continue
        known.update(flags)
        kept.setdefault(prompt, question)
    return list(kept.values())
