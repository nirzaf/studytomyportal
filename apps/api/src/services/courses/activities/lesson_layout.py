"""Validation for lesson layout blocks in persisted editor documents."""

import re

MAX_GALLERY_IMAGES = 40
GALLERY_LAYOUTS = ("grid", "carousel", "masonry")
_STORAGE_SEGMENT = re.compile(r"[a-zA-Z0-9_-]{1,160}")


def _storage_segment(value) -> bool:
    return isinstance(value, str) and _STORAGE_SEGMENT.fullmatch(value) is not None


def _is_image_reference(block) -> bool:
    file = block.get("content") if isinstance(block, dict) else None
    return (
        isinstance(file, dict)
        and _storage_segment(block.get("block_uuid"))
        and _storage_segment(file.get("file_id"))
        and file.get("file_format") in ("jpg", "jpeg", "png", "gif", "webp")
    )


def _comparison_problem(attrs) -> str | None:
    if not isinstance(attrs, dict):
        return "An image comparison requires valid settings."
    start = attrs.get("start", 50)
    if (
        type(start) is not int or not 0 <= start <= 100
        or attrs.get("orientation", "horizontal") not in ("horizontal", "vertical")
    ):
        return "An image comparison requires a supported orientation and a reveal position from 0 to 100."
    for field in ("before", "after"):
        side = attrs.get(field, {})
        if not isinstance(side, dict):
            return "An image comparison requires valid before and after settings."
        block = side.get("blockObject")
        if (block is not None and not _is_image_reference(block)) or side.get("url"):
            return "An image comparison requires uploaded image references."
        for key, limit in (("label", 120), ("alt", 500)):
            value = side.get(key, "")
            if not isinstance(value, str) or len(value) > limit:
                return "Image comparison descriptions exceed the supported length."
    return None


def _gallery_problem(attrs) -> str | None:
    if not isinstance(attrs, dict):
        return "An image gallery requires valid settings."
    images = attrs.get("images", [])
    if (
        attrs.get("layout", "grid") not in GALLERY_LAYOUTS
        or type(attrs.get("columns", 3)) is not int
        or attrs.get("columns", 3) not in (2, 3, 4)
        or not isinstance(images, list)
        or len(images) > MAX_GALLERY_IMAGES
    ):
        return "An image gallery requires a supported layout and at most 40 images."
    seen = set()
    for image in images:
        if not isinstance(image, dict):
            return "An image gallery requires uploaded image references."
        key = image.get("id")
        if (
            not isinstance(key, str) or not 1 <= len(key) <= 80 or key in seen
            or not _is_image_reference(image.get("blockObject"))
        ):
            return "An image gallery requires unique items and uploaded image references."
        for field, limit in (("alt", 500), ("caption", 300)):
            value = image.get(field, "")
            if not isinstance(value, str) or len(value) > limit:
                return "Image gallery descriptions exceed the supported length."
        seen.add(key)
    return None



def document_layout_problem(document: dict) -> str | None:
    stack = [(document, None)]
    while stack:
        node, parent_type = stack.pop()
        if not isinstance(node, dict):
            continue
        content = node.get("content")
        if node.get("type") == "imageCompare":
            if content:
                return "An image comparison stores images in its settings."
            if problem := _comparison_problem(node.get("attrs", {})):
                return problem
        if node.get("type") == "gallery":
            if content:
                return "An image gallery stores images in its settings."
            if problem := _gallery_problem(node.get("attrs", {})):
                return problem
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
