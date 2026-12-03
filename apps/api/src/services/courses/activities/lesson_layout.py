"""Validation for lesson layout blocks in persisted editor documents."""


def document_layout_problem(document: dict) -> str | None:
    stack = [(document, None)]
    while stack:
        node, parent_type = stack.pop()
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
        if node.get("type") == "tabs" and (
            not isinstance(content, list)
            or not 2 <= len(content) <= 8
            or any(not isinstance(child, dict) or child.get("type") != "tabItem" for child in content)
        ):
            return "Lesson tabs must contain two to eight panels."
        if node.get("type") == "tabItem":
            if parent_type != "tabs":
                return "A lesson tab must belong to a lesson tabs block."
            attrs = node.get("attrs", {})
            if not isinstance(attrs, dict) or not isinstance(attrs.get("title", ""), str) or len(attrs.get("title", "")) > 160:
                return "A lesson tab title must be text of at most 160 characters."
            if not isinstance(content, list) or not content or any(
                not isinstance(child, dict)
                or not isinstance(child.get("type"), str)
                or child["type"] in ("doc", "text", "hardBreak", "inlineMath", "tabItem")
                for child in content
            ):
                return "A lesson tab must contain lesson blocks."
        if isinstance(content, list):
            stack.extend((child, node.get("type")) for child in content)
    return None
