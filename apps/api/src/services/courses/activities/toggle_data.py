"""Validation for expandable lesson sections in persisted editor documents."""


def document_toggle_problem(document: dict) -> str | None:
    stack = [document]
    while stack:
        node = stack.pop()
        if not isinstance(node, dict):
            continue
        content = node.get("content")
        if node.get("type") == "toggleBlock":
            attrs = node.get("attrs", {})
            if (
                not isinstance(attrs, dict)
                or not isinstance(attrs.get("summary", ""), str)
                or len(attrs.get("summary", "")) > 160
                or not isinstance(attrs.get("defaultOpen", False), bool)
            ):
                return "An expandable section requires a title of at most 160 characters and a boolean open setting."
            if not isinstance(content, list) or not content or any(
                not isinstance(child, dict)
                or not isinstance(child.get("type"), str)
                or child["type"] in ("doc", "text", "hardBreak", "inlineMath")
                for child in content
            ):
                return "An expandable section must contain lesson blocks."
        if isinstance(content, list):
            stack.extend(content)
    return None
