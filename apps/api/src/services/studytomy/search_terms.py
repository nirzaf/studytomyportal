"""Shared lexical normalization for syllabus and draft material search."""


def canonical_search_term(term: str) -> str:
    """Normalize common English plurals without stemming scientific words such as photosynthesis."""
    token = term.casefold()
    if token.endswith("ies") and token not in {"species", "series"} and len(token) > 4:
        return f"{token[:-3]}y"
    if token.endswith(("sses", "shes", "ches", "xes", "zes")):
        return token[:-2]
    if (
        len(token) > 4
        and token.endswith("s")
        and not token.endswith(("ss", "us", "is"))
        and token not in {"gas", "lens", "species", "series"}
    ):
        return token[:-1]
    return token
