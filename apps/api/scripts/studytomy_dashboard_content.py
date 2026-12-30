"""Dashboard links and typed file routes outside the versioned API.

Match services/media/media.ts and services/ai/tools/refs.py. Only the operator
chooses the host and download directory. The content router enforces access.
"""

import re
from urllib.parse import quote

from scripts.studytomy_course_import import API, require

ORIGIN = API.removesuffix("/api/v1/")
PAGES = {
    "course": "course/{course}",
    "course_editor": "dash/courses/course/{course}/content",
    "lesson": "course/{course}/activity/{activity}",
    "lesson_editor": "course/{course}/activity/{activity}/edit",
    "folder": "library/folder/{folder}",
    "podcast": "podcast/{podcast}",
    "podcast_feed": "podcast/{podcast}/feed",
    "community": "community/{community}",
    "discussion": "community/{community}/discussion/{discussion}",
    "assignment": "dash/assignments/{assignment}",
    "board": "dash/boards/{board}/general",
    "playground": "playground/{playground}",
    "path": "path/{path}",
    "path_editor": "dash/paths/path/{path}/general",
}

_ACTIVITY = "courses/{course}/activities/{activity}/"
_ASSIGNMENT = _ACTIVITY + "assignments/{assignment}/"
_EPISODE = "podcasts/{podcast}/episodes/{episode}/"
CONTENT = {
    **{
        name: name
        for name in (
            "logos",
            "thumbnails",
            "previews",
            "og_images",
            "auth_backgrounds",
            "square_logos",
            "favicons",
            "landing",
            "ai_images",
        )
    },
    **{
        name + "_thumbnail": plural + "/{" + name + "}/thumbnails"
        for name, plural in {
            "course": "courses",
            "folder": "folders",
            "path": "paths",
            "board": "boards",
            "community": "communities",
            "podcast": "podcasts",
            "playground": "playgrounds",
        }.items()
    },
    **{
        name + "_block": _ACTIVITY + "dynamic/blocks/" + name + "Block/{block}"
        for name in ("image", "pdf", "audio", "video")
    },
    "episode_thumbnail": _EPISODE + "thumbnails",
    "episode_audio": _EPISODE + "audio",
    "solution": _ASSIGNMENT + "solution",
    "task_reference": _ASSIGNMENT + "tasks/{assignmenttask}",
    "submission": _ASSIGNMENT + "tasks/{assignmenttask}/subs",
    "activity_video": _ACTIVITY + "video",
    "activity_pdf": _ACTIVITY + "documentpdf",
    "avatar": "users/{user}/avatars",
}


def _path(templates, name, ids):
    require(name in templates, "Select a known dashboard route.")
    template = templates[name]
    require(
        set(re.findall(r"{(\w+)}", template)) == ids.keys(),
        "Supply the exact identifiers for this route.",
    )
    values = {}
    for key, value in ids.items():
        require(
            isinstance(value, str)
            and re.fullmatch(key + r"_[A-Za-z0-9_-]{1,120}", value),
            "Use the full prefixed resource identifier.",
        )
        values[key] = value.removeprefix(key + "_") if templates is PAGES else value
    return template.format(**values)


def page_url(page, ids):
    return ORIGIN + "/" + _path(PAGES, page, ids)


def content_url(kind, ids, filename, org_uuid):
    require(
        re.fullmatch(r"org_[A-Za-z0-9_-]{1,120}", org_uuid or ""),
        "Could not verify the organisation.",
    )
    require(
        0 < len(filename) <= 255
        and filename.isprintable()
        and not filename.startswith(".")
        and ".." not in filename
        and not re.search(r"[/\\%?#:]", filename),
        "Use a single stored filename from the portal.",
    )
    path = _path(CONTENT, kind, ids)
    if kind != "avatar":
        path = f"orgs/{org_uuid}/{path}"
    return f"{ORIGIN}/content/{path}/{quote(filename, safe='')}"
