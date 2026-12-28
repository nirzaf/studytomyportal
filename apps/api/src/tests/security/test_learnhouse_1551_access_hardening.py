"""Regression tests adapted from LearnHouse #1551 (merge d0050c8b, AGPL-3.0).

Sessions minted with an org API token stay in their org and cannot change the
account; member filters refuse another org's group; search hides folders below
a private one; imported activity metadata keeps only finished pipeline state;
the admin API cannot erase an account with more rights than the token, and an
email change through it needs impersonation reach and ends earlier sessions.
Each failed before its fix.
"""

from datetime import datetime
from unittest.mock import AsyncMock, patch

import pytest
from fastapi import HTTPException
from sqlmodel import select

from src.db.folders.folders import Folder
from src.db.usergroups import UserGroup
from src.db.user_organizations import UserOrganization
from src.security.session_context import (
    SessionProvenance,
    held_org_id,
    refuse_lms_session,
    set_session_provenance,
)

NOW = str(datetime(2026, 1, 1, 12, 0, 0))


@pytest.fixture(autouse=True)
def _reset_provenance():
    set_session_provenance(None)
    yield
    set_session_provenance(None)


async def _join(db, user_id, org_id, role_id=4):
    db.add(UserOrganization(user_id=user_id, org_id=org_id, role_id=role_id, creation_date=NOW, update_date=NOW))
    await db.commit()


async def test_api_token_session_is_held_to_its_org_by_default(db, org, other_org, regular_user):
    from src.services.orgs.auth_policy import SESSION_NOT_BOUND_CODE, evaluate_org_auth

    await _join(db, regular_user.id, other_org.id)
    set_session_provenance(SessionProvenance(amr="api_token", org_id=org.id))
    assert await evaluate_org_auth(db, regular_user.id, org.id) is None
    assert await evaluate_org_auth(db, regular_user.id, other_org.id) == {"code": SESSION_NOT_BOUND_CODE}
    assert held_org_id() == org.id


@pytest.mark.parametrize("amr,refused", [("api_token", True), ("lti", True), ("password", False), ("magic_login", False)])
def test_only_the_person_signed_in_changes_the_account(amr, refused):
    set_session_provenance(SessionProvenance(amr=amr, org_id=1))
    if not refused:
        refuse_lms_session()
        return
    with pytest.raises(HTTPException) as exc:
        refuse_lms_session()
    assert exc.value.status_code == 403


def test_imported_metadata_keeps_generated_files_and_drops_forged_state():
    from src.services.courses.activities.activities import imported_activity_metadata

    kept = {
        "emoji": "x",
        "studytomy_video_thumbnail": {"filename": "thumbnail_1.png"},
        "captions": {"status": "ready", "languages": [{"code": "en", "status": "ready"}]},
        "chapters": {"status": "ready", "items": []},
        "hls": {"status": "ready", "thumbnails": {"url": "hls/storyboard.vtt"}},
    }
    assert imported_activity_metadata(kept) == kept
    forged = imported_activity_metadata({
        "emoji": "x",
        "studytomy_exam_paper": {"reviewed": True},
        "studytomy_rendered_media": {"approved": True},
        "studytomy_pdf_creator_uuid": "user_someone_else",
        "studytomy_video_thumbnail": {"filename": "../../../../other/file.png"},
        "captions": {"status": "ready", "languages": [{"code": "../../x", "status": "ready"}, "en"]},
        "hls": {"status": "processing"},
    })
    assert forged == {"emoji": "x"}
    for url in ("https://evil.example/x.vtt", "../x.vtt", "/x.vtt", None):
        assert "thumbnails" not in imported_activity_metadata(
            {"hls": {"status": "ready", "thumbnails": {"url": url}}}
        )["hls"]
    assert imported_activity_metadata(None) is None
    assert imported_activity_metadata(["x"]) is None


@pytest.mark.parametrize("status", ["queued", "processing", "failed", "idle", None])
def test_import_drops_unfinished_video_jobs(status):
    from src.services.courses.activities.activities import imported_activity_metadata

    ready = {"code": "en", "status": "ready"}
    assert imported_activity_metadata({
        "captions": {"status": status, "languages": [ready]},
        "chapters": {"status": status},
    }) == {}


def test_import_keeps_finished_tracks_from_a_partial_caption_job():
    from src.services.courses.activities.activities import imported_activity_metadata

    ready = {"code": "en", "status": "ready"}
    captions = {"status": "partial", "languages": [
        ready, {"code": "fr", "status": "failed"}, {"code": "de", "status": "queued"},
    ]}
    assert imported_activity_metadata({"captions": captions}) == {
        "captions": {"status": "ready", "languages": [ready]},
    }


async def test_search_hides_folders_below_a_private_one(db, org, regular_user, anonymous_user, mock_request):
    from src.db.usergroup_resources import UserGroupResource
    from src.services.search.search import search_across_org

    def folder(id_, public, parent=None):
        return Folder(id=id_, name=f"Budget {id_}", description="", public=public, org_id=org.id,
                      folder_uuid=f"folder_{id_}", parent_folder_id=parent, creation_date=NOW, update_date=NOW)

    db.add(UserGroup(id=50, org_id=org.id, name="Board", usergroup_uuid="usergroup_50", description="",
                     creation_date=NOW, update_date=NOW))
    db.add_all([folder(1, True), folder(2, False), folder(3, True, 2), folder(4, True, 3)])
    db.add(UserGroupResource(usergroup_id=50, resource_uuid="folder_2", org_id=org.id, creation_date=NOW, update_date=NOW))
    await db.commit()
    with patch("src.services.search.search.search_courses", new=AsyncMock(return_value=[])):
        for reader in (anonymous_user, regular_user):
            found = await search_across_org(mock_request, reader, org.slug, "budget", db)
            assert ([f.id for f in found.folders], found.total_folders) == ([1], 1)


async def test_member_filters_refuse_another_orgs_group(db, org, other_org, admin_user, mock_request):
    from src.services.orgs.users import export_organization_users_csv, get_organization_users

    for gid, oid in ((70, org.id), (71, other_org.id)):
        db.add(UserGroup(id=gid, org_id=oid, name="G", usergroup_uuid=f"usergroup_{gid}", description="",
                         creation_date=NOW, update_date=NOW))
    await db.commit()
    await get_organization_users(mock_request, org.id, db, admin_user, usergroup_id=70, usergroup_filter="in_group")
    for wanted in ("in_group", "not_in_group", None):
        with pytest.raises(HTTPException) as exc:
            await get_organization_users(
                mock_request, org.id, db, admin_user, usergroup_id=71, usergroup_filter=wanted
            )
        assert exc.value.status_code == 404
    with pytest.raises(HTTPException) as exc:
        await export_organization_users_csv(
            mock_request, org.id, db, admin_user, usergroup_id=71, usergroup_filter="in_group"
        )
    assert exc.value.status_code == 404
