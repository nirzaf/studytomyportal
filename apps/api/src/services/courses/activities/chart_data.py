"""Validation shared by the activity save, Markdown authoring and extraction."""

from math import isfinite
from typing import Any

MAX_CHART_LABELS = 30
MAX_CHART_SERIES = 4


def _label(value: Any, limit: int) -> bool:
    return (
        isinstance(value, str) and 0 < len(value) <= limit
        and bool(value.strip()) and not any(char in value for char in "\r\n\t")
    )


def chart_problem(attrs: Any) -> str | None:
    if not isinstance(attrs, dict) or set(attrs) != {"type", "title", "data"}:
        return "A chart needs a type, title and data."
    if attrs["type"] not in ("column", "line") or not _label(attrs["title"], 160):
        return "A chart needs a supported type and a title of up to 160 characters."
    data = attrs["data"]
    if not isinstance(data, dict) or set(data) != {"labels", "series"}:
        return "Chart data needs labels and series."
    labels, series = data["labels"], data["series"]
    if not isinstance(labels, list) or not 1 <= len(labels) <= MAX_CHART_LABELS:
        return f"A chart needs 1 to {MAX_CHART_LABELS} labels."
    if not all(_label(label, 60) for label in labels) or len({label.strip() for label in labels}) != len(labels):
        return "Chart labels must be distinct text of up to 60 characters."
    if not isinstance(series, list) or not 1 <= len(series) <= MAX_CHART_SERIES:
        return f"A chart needs 1 to {MAX_CHART_SERIES} series."
    names = set()
    for item in series:
        if not isinstance(item, dict) or set(item) != {"name", "values"} or not _label(item["name"], 60):
            return "Each chart series needs a name and values."
        name = item["name"].strip()
        if name in names:
            return "Chart series names must be distinct."
        names.add(name)
        values = item["values"]
        if not isinstance(values, list) or len(values) != len(labels):
            return "Each chart series needs one value per label."
        if any(type(value) not in (int, float) or abs(value) > 1e12 or not isfinite(value) for value in values):
            return "Chart values must be finite numbers between −10¹² and 10¹²."
    return None


def document_chart_problem(document: Any) -> str | None:
    stack = [document]
    while stack:
        node = stack.pop()
        if not isinstance(node, dict):
            continue
        children = node.get("content")
        if node.get("type") == "chart":
            if children:
                return "A chart cannot contain child blocks."
            if problem := chart_problem(node.get("attrs")):
                return problem
        elif isinstance(children, list):
            stack.extend(children)
    return None


def chart_text(attrs: Any) -> str:
    if chart_problem(attrs):
        return ""
    labels, series = attrs["data"]["labels"], attrs["data"]["series"]
    header = " | ".join(["Category", *(item["name"] for item in series)])
    rows = (
        " | ".join([label, *(str(item["values"][index]) for item in series)])
        for index, label in enumerate(labels)
    )
    return "\n".join([attrs["title"], header, *rows])
