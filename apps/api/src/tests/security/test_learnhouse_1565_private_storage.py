"""Regression tests adapted from LearnHouse #1565 (merge d4e547c0, AGPL-3.0).

Organization storage is private unless its folder is listed as public, on
both the local and the S3 content routes, and a malformed Range header no
longer fails the request. The refused cases were public before the change.
"""

import importlib
from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException

PUBLIC = [
    *(f"{folder}/a.png" for folder in (
        "ai_images", "auth_backgrounds", "favicons", "landing", "logos",
        "og_images", "previews", "square_logos", "thumbnails",
    )),
    *(f"{owner}/x_1/thumbnails/a.png" for owner in (
        "boards", "communities", "folders", "paths", "playgrounds", "podcasts",
    )),
]

REFUSED = [
    "exports/members.csv",
    "exports/export_1/thumbnails/a.png",
    "boards/board_1/exports/a.png",
    "boards/board_1/a.png",
    "boards/board_1/media/a.png",
    "companies/a.png",
    "newsletter_avatars/a.png",
    "logos",
    "logos/",
    "a.png",
    "live_sessions/livesession_1/recordings/talk.mp4",
]


@pytest.mark.parametrize("router", ["local_content", "content_files"])
async def test_only_known_organization_folders_are_public(router, anonymous_user, regular_user, mock_request):
    check = importlib.import_module(f"src.routers.{router}")._check_content_access
    for path in PUBLIC:
        assert await check(f"orgs/org_x/{path}", anonymous_user, MagicMock(), mock_request) is True, path

    for path in REFUSED:
        for user, code in ((anonymous_user, 401), (regular_user, 403)):
            with pytest.raises(HTTPException) as exc:
                await check(f"orgs/org_x/{path}", user, MagicMock(), mock_request)
            assert exc.value.status_code == code, path


@pytest.mark.parametrize("router", ["local_content", "content_files"])
async def test_studytomy_namespace_stays_closed(router, anonymous_user, mock_request):
    check = importlib.import_module(f"src.routers.{router}")._check_content_access
    with pytest.raises(HTTPException) as exc:
        await check("orgs/org_x/studytomy/evidence/a.pdf", anonymous_user, MagicMock(), mock_request)
    assert exc.value.status_code == 403


@pytest.mark.parametrize(
    "header, expected",
    [("bytes=0-3", (0, 3)), ("bytes=4-", (4, 9)), ("bytes=-3", (7, 9)), ("bytes=2-99", (2, 9)),
     ("bytes=a-b", (0, 9)), ("bytes=0-1,4-5", (0, 9)), ("bytes=-", (0, 9)), ("items=1", (0, 9))],
)
def test_stored_files_accept_any_range_header(header, expected):
    from src.services.media.media_serve import _parse_range

    assert _parse_range(header, 10) == expected
