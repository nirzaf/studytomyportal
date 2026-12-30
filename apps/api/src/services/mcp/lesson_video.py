"""Placement shared by the hosted and local MCP tools. No framework imports."""

from copy import deepcopy


def video_slot(doc: dict) -> int:
    """Return a zero-based top-level slot, refusing ambiguous or occupied pages."""
    if not isinstance(doc, dict) or doc.get("type") != "doc":
        raise ValueError("Expected a native lesson document.")
    nodes = doc.get("content")
    if not isinstance(nodes, list):
        raise ValueError("Missing lesson content.")

    slot = None
    for index, node in enumerate(nodes):
        if not isinstance(node, dict) or not node.get("type"):
            raise ValueError("Invalid lesson block.")
        if node["type"] == "blockVideo":
            attrs = node.get("attrs", {})
            if (
                slot is not None
                or not isinstance(attrs, dict)
                or attrs.get("blockObject") is not None
                or node.get("content")
            ):
                raise ValueError("The lesson already has a video or multiple slots.")
            slot = index
        # A video inside a toggle, column or other nested block must never be
        # replaced or duplicated by the automatic top-level placement.
        children = [node]
        while children:
            content = children.pop().get("content")
            if isinstance(content, list):
                for child in content:
                    if isinstance(child, dict):
                        if child.get("type") == "blockVideo":
                            raise ValueError("The lesson already has a nested video.")
                        children.append(child)

    if slot is not None:
        return slot
    return 1 if nodes and nodes[0]["type"] == "callout" else 0


def place_video(doc: dict, block: dict, size: str) -> dict:
    """Give the native player its upload receipt, preserving the rest verbatim."""
    slot = video_slot(doc)
    if size not in ("small", "medium", "large"):
        raise ValueError("Invalid player size.")
    content = block.get("content") if isinstance(block, dict) else None
    if (
        not isinstance(content, dict)
        or not block.get("block_uuid")
        or not content.get("file_id")
        or content.get("file_format") not in ("mp4", "webm")
    ):
        raise ValueError("Missing or invalid uploaded video.")
    result = deepcopy(doc)
    nodes = result["content"]
    if slot == len(nodes) or nodes[slot]["type"] != "blockVideo":
        nodes.insert(slot, {"type": "blockVideo"})
    nodes[slot].setdefault("attrs", {})["blockObject"] = {
        **deepcopy(block),
        "size": size,
    }
    return result
