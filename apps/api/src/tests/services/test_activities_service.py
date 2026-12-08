"""Tests for src/services/courses/activities/activities.py."""

from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import HTTPException
from starlette.requests import Request
from sqlmodel import select

from src.db.courses.activities import Activity, ActivityCreate, ActivityRead, ActivityTypeEnum, ActivitySubTypeEnum, ActivityUpdate
from src.db.organizations import OrganizationRead
from src.db.resource_authors import (
    ResourceAuthor,
    ResourceAuthorshipEnum,
    ResourceAuthorshipStatusEnum,
)
from src.services.courses.activities.access import apply_activity_lock
from src.services.courses.activities.activities import (
    create_activity,
    delete_activity,
    get_activities,
    get_activity,
    get_activityby_id,
    get_editor_bootstrap,
    update_activity,
    EditorBootstrapResponse,
)


class TestCreateActivity:
    @pytest.mark.asyncio
    async def test_raises_404_when_chapter_not_found(
        self, mock_request, db, org, admin_user
    ):
        activity_obj = ActivityCreate(
            name="Test",
            activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE,
            chapter_id=9999,
            course_id=1,
            org_id=org.id,
            content={},
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await create_activity(mock_request, activity_obj, admin_user, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_creates_activity_successfully(
        self, mock_request, db, org, course, chapter, admin_user
    ):
        activity_obj = ActivityCreate(
            name="New Activity",
            activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE,
            chapter_id=chapter.id,
            course_id=course.id,
            org_id=org.id,
            content={"type": "doc", "content": []},
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch("src.services.courses.activities.activities.notify_ee_course_content_changed") as notify, patch(
            "src.services.courses.activities.utils.track", new_callable=AsyncMock
        ) as mock_track:
            result = await create_activity(mock_request, activity_obj, admin_user, db)
        # A new activity changes course progress percentages (LTI).
        notify.assert_called_once()
        mock_track.assert_awaited_once_with(
            event_name="activity_created",
            org_id=course.org_id,
            user_id=admin_user.id,
            properties={
                "course_uuid": course.course_uuid,
                "activity_uuid": result.activity_uuid,
                "activity_type": "TYPE_DYNAMIC",
            },
        )

        assert isinstance(result, ActivityRead)
        assert result.name == "New Activity"


    @pytest.mark.parametrize("block", [
        {"type": "chart", "attrs": {"title": "Incomplete chart"}},
        {"type": "imageCompare", "attrs": {"before": {"url": "https://example.test/external.png"}}},
        {"type": "gallery", "attrs": {"images": [{"id": "foreign", "url": "https://example.test/image.png"}]}},
        {"type": "tabs", "content": [{"type": "tabItem", "content": [{"type": "paragraph"}]}]},
        {"type": "toggleBlock", "attrs": {"summary": "Empty worked example"}, "content": []},
    ])
    async def test_rejects_invalid_blocks_before_creating_activity(
        self, mock_request, db, org, course, chapter, admin_user, block,
    ):
        command = ActivityCreate(
            name="Invalid lesson",
            activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE,
            chapter_id=chapter.id,
            course_id=course.id,
            org_id=org.id,
            content={"type": "doc", "content": [block]},
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ) as authorize, patch("src.services.courses.activities.activities.index_activity") as index:
            with pytest.raises(HTTPException) as failure:
                await create_activity(mock_request, command, admin_user, db)
        assert failure.value.status_code == 422
        authorize.assert_awaited_once()
        index.assert_not_called()
        records = await db.execute(select(Activity.id).where(
            Activity.course_id == course.id, Activity.name == command.name,
        ))
        assert records.first() is None

    async def test_rejects_invalid_video_checkpoints_before_creating_activity(
        self, mock_request, db, org, course, chapter, admin_user,
    ):
        command = ActivityCreate(
            name="Video with invalid checkpoints",
            activity_type=ActivityTypeEnum.TYPE_VIDEO,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED,
            chapter_id=chapter.id,
            course_id=course.id,
            org_id=org.id,
            content={
                "filename": "lesson.mp4",
                "interactive_checkpoints": {
                    "version": 1,
                    "checkpoints": [{
                        "id": "checkpoint_one",
                        "timestampSeconds": 80,
                        "timeLimitSeconds": 30,
                        "answer": "acute",
                    }],
                },
            },
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ) as authorize, patch(
            "src.services.courses.activities.activities.index_activity",
        ) as index:
            with pytest.raises(HTTPException) as failure:
                await create_activity(mock_request, command, admin_user, db)

        assert failure.value.status_code == 422
        authorize.assert_awaited_once()
        index.assert_not_called()
        records = await db.execute(select(Activity.id).where(
            Activity.course_id == course.id, Activity.name == command.name,
        ))
        assert records.first() is None


class TestGetEditorBootstrap:
    @pytest.mark.asyncio
    async def test_raises_404_when_activity_not_found(
        self, mock_request, db, org, course, chapter, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.access.check_ee_activity_paid_access",
            new_callable=AsyncMock,
            return_value=True,
        ), patch(
            "src.services.courses.activities.access.apply_activity_lock",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await get_editor_bootstrap(mock_request, "nonexistent-uuid", admin_user, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_returns_editor_bootstrap_response(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        fake_org_read = MagicMock(spec=OrganizationRead)

        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.access.check_ee_activity_paid_access",
            new_callable=AsyncMock,
            return_value=True,
        ), patch(
            "src.services.courses.activities.access.apply_activity_lock",
            new_callable=AsyncMock,
        ), patch(
            "src.services.orgs.orgs._build_org_read_with_resolved",
            return_value=fake_org_read,
        ), patch(
            "src.services.orgs.orgs._redact_org_email_unless_manager",
            new_callable=AsyncMock,
            return_value=fake_org_read,
        ):
            result = await get_editor_bootstrap(
                mock_request, activity.activity_uuid, admin_user, db
            )

        assert isinstance(result, EditorBootstrapResponse)
        assert result.activity.name == activity.name
        assert result.course.org_uuid == org.org_uuid

    @pytest.mark.asyncio
    async def test_managed_embed_editor_saves_only_validated_lab_descriptors(
        self, mock_request, db, course, activity, admin_user, monkeypatch,
    ):
        monkeypatch.setenv("LEARNHOUSE_STUDYTOMY_APPROVED_LAB_ORIGINS", "http://127.0.0.1:3099")
        monkeypatch.delenv("LEARNHOUSE_STUDYTOMY_APPROVED_LAB_MANIFESTS", raising=False)
        monkeypatch.delenv("LEARNHOUSE_STUDYTOMY_APPROVED_LAB_MANIFEST_FILE", raising=False)
        native = await get_editor_bootstrap(mock_request, activity.activity_uuid, admin_user, db)
        assert native.virtual_lab_options is None

        course.studytomy_managed = True
        course.public = course.published = False
        activity.activity_sub_type = ActivitySubTypeEnum.SUBTYPE_DYNAMIC_EMBED
        activity.published = False
        db.add_all([course, activity])
        await db.commit()

        bootstrap = await get_editor_bootstrap(mock_request, activity.activity_uuid, admin_user, db)
        [option] = bootstrap.virtual_lab_options
        assert option["entry_url"].startswith("http://127.0.0.1:3099/conservation-momentum/")
        version = bootstrap.activity.current_version
        descriptor = {"virtual_lab": option}
        for invalid in (
            {"virtual_lab": {**option, "build_sha256": "0" * 64}},
            {"virtual_lab": {**option, "entry_url": "https://example.invalid/index.html"}},
            {**descriptor, "embed_url": "https://example.invalid/index.html"},
        ):
            with pytest.raises(HTTPException) as failure:
                await update_activity(
                    mock_request, ActivityUpdate(content=invalid, expected_current_version=version),
                    activity.activity_uuid, admin_user, db,
                )
            assert failure.value.status_code == 409

        saved = await update_activity(
            mock_request, ActivityUpdate(content=descriptor, expected_current_version=version),
            activity.activity_uuid, admin_user, db,
        )
        assert saved.content == descriptor
        assert saved.current_version == version + 1
        assert saved.published is False

    @pytest.mark.asyncio
    async def test_grounded_sources_available_only_for_eligible_drafts(
        self, mock_request, db, course, activity, admin_user, monkeypatch,
    ):
        course.studytomy_managed = True
        course.public = course.published = course.open_to_contributors = False
        activity.published = False
        db.add_all([course, activity])
        await db.commit()

        with patch("src.services.courses.activities.activities.check_resource_access", new_callable=AsyncMock):
            monkeypatch.delenv("LEARNHOUSE_STUDYTOMY_GROUNDED_DRAFTS_ENABLED", raising=False)
            disabled = await get_editor_bootstrap(mock_request, activity.activity_uuid, admin_user, db)
            assert disabled.course.grounded_sources_available is False
            assert disabled.course.media_templates_available is False
            monkeypatch.setenv("LEARNHOUSE_STUDYTOMY_MEDIA_TEMPLATES_ENABLED", "true")
            template = await get_editor_bootstrap(mock_request, activity.activity_uuid, admin_user, db)
            assert template.course.media_templates_available is True
            assert template.course.grounded_sources_available is False
            monkeypatch.setenv("LEARNHOUSE_STUDYTOMY_GROUNDED_DRAFTS_ENABLED", "true")
            enabled = await get_editor_bootstrap(mock_request, activity.activity_uuid, admin_user, db)
            assert enabled.course.grounded_sources_available is True
            activity.activity_type = ActivityTypeEnum.TYPE_ASSIGNMENT
            activity.activity_sub_type = ActivitySubTypeEnum.SUBTYPE_ASSIGNMENT_ANY
            await db.commit()
            assignment = await get_editor_bootstrap(mock_request, activity.activity_uuid, admin_user, db)
            assert assignment.course.grounded_sources_available is True
            assert assignment.course.media_templates_available is False
            activity.published = True
            await db.commit()
            published = await get_editor_bootstrap(mock_request, activity.activity_uuid, admin_user, db)
            assert published.course.grounded_sources_available is False
            assert published.course.media_templates_available is False

    @pytest.mark.asyncio
    async def test_scrubs_content_when_no_paid_access(
        self, mock_request, db, org, course, chapter, activity, regular_user
    ):
        # Course editors bypass the paywall scrub, so let a non-editor through
        # the bootstrap gate (patched) and assert the reader-side scrub still runs.
        fake_org_read = MagicMock(spec=OrganizationRead)

        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.access.check_ee_activity_paid_access",
            new_callable=AsyncMock,
            return_value=False,
        ), patch(
            "src.services.courses.activities.access.apply_activity_lock",
            new_callable=AsyncMock,
        ), patch(
            "src.services.orgs.orgs._build_org_read_with_resolved",
            return_value=fake_org_read,
        ), patch(
            "src.services.orgs.orgs._redact_org_email_unless_manager",
            new_callable=AsyncMock,
            return_value=fake_org_read,
        ):
            result = await get_editor_bootstrap(
                mock_request, activity.activity_uuid, regular_user, db
            )

        assert result.activity.content == {"paid_access": False}


class TestEditorBootstrapGates:
    @pytest.mark.asyncio
    async def test_learner_gets_403_and_org_email_is_redacted_for_non_managers(
        self, mock_request, db, org, course, chapter, activity, admin_user, regular_user
    ):
        with pytest.raises(HTTPException) as exc:
            await get_editor_bootstrap(mock_request, activity.activity_uuid, regular_user, db)
        assert exc.value.status_code == 403

        # A course contributor can edit but doesn't manage the org
        db.add(ResourceAuthor(
            resource_uuid=course.course_uuid, user_id=regular_user.id,
            authorship=ResourceAuthorshipEnum.CONTRIBUTOR,
            authorship_status=ResourceAuthorshipStatusEnum.ACTIVE,
            creation_date="now", update_date="now",
        ))
        await db.commit()
        # Fresh requests: RBAC decisions are memoized per request
        fresh = lambda: Request({"type": "http", "method": "GET", "path": "/", "headers": [], "query_string": b""})  # noqa: E731
        contributor_view = await get_editor_bootstrap(fresh(), activity.activity_uuid, regular_user, db)
        admin_view = await get_editor_bootstrap(fresh(), activity.activity_uuid, admin_user, db)
        assert contributor_view.org.email is None
        assert admin_view.org.email == org.email


class TestGetActivity:
    @pytest.mark.asyncio
    async def test_raises_404_for_unknown_activity(
        self, mock_request, db, org, course, chapter, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.access.check_ee_activity_paid_access",
            new_callable=AsyncMock,
            return_value=True,
        ), patch(
            "src.services.courses.activities.access.apply_activity_lock",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await get_activity(mock_request, "nonexistent-uuid", admin_user, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_returns_activity_read(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.access.check_ee_activity_paid_access",
            new_callable=AsyncMock,
            return_value=True,
        ), patch(
            "src.services.courses.activities.access.apply_activity_lock",
            new_callable=AsyncMock,
        ):
            result = await get_activity(
                mock_request, activity.activity_uuid, admin_user, db
            )

        assert isinstance(result, ActivityRead)
        assert result.name == activity.name


class TestUpdateActivity:
    @pytest.mark.asyncio
    async def test_raises_404_when_activity_not_found(
        self, mock_request, db, admin_user
    ):
        update_obj = ActivityUpdate(name="Updated")
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await update_activity(mock_request, update_obj, "nonexistent-uuid", admin_user, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_updates_activity_name(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        update_obj = ActivityUpdate(name="Renamed Activity")
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            result = await update_activity(
                mock_request, update_obj, activity.activity_uuid, admin_user, db
            )
        assert isinstance(result, ActivityRead)
        assert result.name == "Renamed Activity"

    async def test_rejects_invalid_video_checkpoint_update_without_new_version(
        self, mock_request, db, activity, admin_user,
    ):
        activity.activity_type = ActivityTypeEnum.TYPE_VIDEO
        activity.activity_sub_type = ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED
        activity.content = {"filename": "lesson.mp4"}
        db.add(activity)
        await db.commit()
        await db.refresh(activity)
        version = activity.current_version
        original_content = activity.content
        update = ActivityUpdate(
            content={
                "filename": "lesson.mp4",
                "interactive_checkpoints": {
                    "version": 1,
                    "checkpoints": [{
                        "id": "checkpoint_one",
                        "timestampSeconds": 80,
                        "timeLimitSeconds": 30,
                        "answer": "acute",
                    }],
                },
            },
            expected_current_version=version,
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as error:
                await update_activity(mock_request, update, activity.activity_uuid, admin_user, db)

        assert error.value.status_code == 422
        assert activity.current_version == version
        assert activity.content == original_content

    async def test_activity_type_change_cannot_leave_video_only_checkpoint_data(
        self, mock_request, db, activity, admin_user,
    ):
        activity.activity_type = ActivityTypeEnum.TYPE_VIDEO
        activity.activity_sub_type = ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED
        activity.content = {
            "filename": "lesson.mp4",
            "interactive_checkpoints": {
                "version": 1,
                "checkpoints": [{
                    "id": "checkpoint_one",
                    "timestampSeconds": 80,
                    "timeLimitSeconds": 30,
                }],
            },
        }
        db.add(activity)
        await db.commit()
        update = ActivityUpdate(
            activity_type=ActivityTypeEnum.TYPE_DYNAMIC,
            activity_sub_type=ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE,
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as error:
                await update_activity(mock_request, update, activity.activity_uuid, admin_user, db)

        assert error.value.status_code == 422
        await db.refresh(activity)
        assert activity.activity_type == ActivityTypeEnum.TYPE_VIDEO
        assert activity.activity_sub_type == ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED

    async def test_checkpoint_patch_preserves_video_fields_and_versions_content(
        self, mock_request, db, activity, admin_user,
    ):
        activity.activity_type = ActivityTypeEnum.TYPE_VIDEO
        activity.activity_sub_type = ActivitySubTypeEnum.SUBTYPE_VIDEO_HOSTED
        activity.content = {"filename": "lesson.mp4", "other_video_setting": "kept"}
        db.add(activity)
        await db.commit()
        await db.refresh(activity)
        initial_version = activity.current_version
        manifest = {
            "version": 1,
            "checkpoints": [{
                "id": "checkpoint_one",
                "timestampSeconds": 80,
                "timeLimitSeconds": 30,
            }],
        }
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.activities.stage_activity_version",
            new_callable=AsyncMock,
            return_value=None,
        ), patch("src.services.courses.activities.activities.index_activity"):
            updated = await update_activity(
                mock_request,
                ActivityUpdate(interactive_checkpoints=manifest, expected_current_version=initial_version),
                activity.activity_uuid,
                admin_user,
                db,
            )

        assert updated.current_version == initial_version + 1
        assert updated.content == {
            "filename": "lesson.mp4",
            "other_video_setting": "kept",
            "interactive_checkpoints": manifest,
        }

        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.activities.stage_activity_version",
            new_callable=AsyncMock,
            return_value=None,
        ), patch("src.services.courses.activities.activities.index_activity"):
            removed = await update_activity(
                mock_request,
                ActivityUpdate(interactive_checkpoints=None, expected_current_version=updated.current_version),
                activity.activity_uuid,
                admin_user,
                db,
            )

        assert removed.current_version == initial_version + 2
        assert removed.content == {"filename": "lesson.mp4", "other_video_setting": "kept"}

    async def test_incomplete_chart_data_does_not_save_a_content_version(
        self, mock_request, db, activity, admin_user
    ):
        version = activity.current_version
        original_content = activity.content
        update = ActivityUpdate(
            expected_current_version=version,
            content={"type": "doc", "content": [{"type": "chart", "attrs": {
                "type": "line", "title": "Plant height (cm)",
                "data": {"labels": ["Day 1", "Day 2"], "series": [{"name": "Tray A", "values": [4]}]},
            }}]},
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as error:
                await update_activity(mock_request, update, activity.activity_uuid, admin_user, db)

        assert error.value.status_code == 422
        assert activity.current_version == version
        assert activity.content == original_content

    async def test_invalid_expandable_section_does_not_save_a_content_version(
        self, mock_request, db, activity, admin_user
    ):
        version = activity.current_version
        original_content = activity.content
        update = ActivityUpdate(
            expected_current_version=version,
            content={"type": "doc", "content": [{
                "type": "toggleBlock",
                "attrs": {"summary": "Worked example", "defaultOpen": "false"},
                "content": [{"type": "paragraph"}],
            }]},
        )
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as error:
                await update_activity(mock_request, update, activity.activity_uuid, admin_user, db)

        assert error.value.status_code == 422
        assert activity.current_version == version
        assert activity.content == original_content

    @pytest.mark.asyncio
    async def test_updates_activity_content_creates_version(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        original_content = {
            "type": "doc",
            "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Saved lesson"}]}],
        }
        activity.content = original_content
        activity.current_version = 6
        db.add(activity)
        await db.commit()
        await db.refresh(activity)

        new_content = {"type": "doc", "content": [{"type": "paragraph"}]}
        update_obj = ActivityUpdate(content=new_content, expected_current_version=6)
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.activities.stage_activity_version",
            new_callable=AsyncMock,
            return_value=None,
        ) as mock_version, patch(
            "src.services.courses.activities.activities.index_activity",
        ) as mock_index:
            result = await update_activity(
                mock_request, update_obj, activity.activity_uuid, admin_user, db
            )
        assert isinstance(result, ActivityRead)
        assert result.current_version == 7
        assert result.content == new_content
        mock_version.assert_called_once()
        mock_index.assert_called_once_with(activity.id)

    async def test_unchanged_content_does_not_create_a_version_or_reindex(
        self, mock_request, db, activity, admin_user
    ):
        content = {
            "type": "doc",
            "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Saved lesson"}]}],
        }
        activity.content = content
        activity.current_version = 4
        db.add(activity)
        await db.commit()
        await db.refresh(activity)
        original_update_date = activity.update_date

        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.activities.stage_activity_version",
            new_callable=AsyncMock,
        ) as mock_version, patch(
            "src.services.courses.activities.activities.index_activity",
        ) as mock_index:
            saved = await update_activity(
                mock_request,
                ActivityUpdate(content=content, expected_current_version=4),
                activity.activity_uuid,
                admin_user,
                db,
            )

        assert saved.current_version == 4
        assert saved.content == content
        assert saved.update_date == original_update_date
        mock_version.assert_not_awaited()
        mock_index.assert_not_called()

    async def test_unchanged_content_still_rejects_a_stale_expected_version(
        self, mock_request, db, activity, admin_user
    ):
        content = {"type": "doc", "content": [{"type": "paragraph"}]}
        activity.content = content
        activity.current_version = 4
        db.add(activity)
        await db.commit()

        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as error:
                await update_activity(
                    mock_request,
                    ActivityUpdate(content=content, expected_current_version=3),
                    activity.activity_uuid,
                    admin_user,
                    db,
                )

        assert error.value.status_code == 409

    async def test_unchanged_content_still_runs_transactional_callback_without_version(
        self, mock_request, db, activity, admin_user
    ):
        content = {"type": "doc", "content": [{"type": "paragraph"}]}
        activity.content = content
        activity.current_version = 4
        db.add(activity)
        await db.commit()

        callback = AsyncMock()
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.activities.stage_activity_version",
            new_callable=AsyncMock,
        ) as mock_version:
            result = await update_activity(
                mock_request,
                ActivityUpdate(content=content, expected_current_version=4),
                activity.activity_uuid,
                admin_user,
                db,
                before_commit=callback,
            )

        assert result.current_version == 4
        callback.assert_awaited_once()
        assert callback.await_args.args[0].content == content
        mock_version.assert_not_awaited()

    async def test_json_boolean_change_is_not_treated_as_an_unchanged_number(
        self, mock_request, db, activity, admin_user
    ):
        original = {"type": "doc", "attrs": {"value": 1}, "content": [{"type": "paragraph"}]}
        updated = {"type": "doc", "attrs": {"value": True}, "content": [{"type": "paragraph"}]}
        activity.content = original
        activity.current_version = 4
        db.add(activity)
        await db.commit()

        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.activities.activities.stage_activity_version",
            new_callable=AsyncMock,
            return_value=None,
        ) as mock_version:
            result = await update_activity(
                mock_request,
                ActivityUpdate(content=updated, expected_current_version=4),
                activity.activity_uuid,
                admin_user,
                db,
            )

        assert result.current_version == 5
        assert result.content == updated
        mock_version.assert_awaited_once()


    @pytest.mark.asyncio
    async def test_update_keeps_server_owned_caption_and_hls_state(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        server_captions = {"enabled": True, "status": "ready", "languages": [{"code": "fr", "status": "ready"}]}
        activity.extra_metadata = {"captions": server_captions, "note": "old"}
        db.add(activity)
        await db.commit()

        forged = ActivityUpdate(extra_metadata={
            "captions": {"enabled": True, "status": "processing", "languages": [{"code": "../../x"}]},
            "hls": {"status": "ready", "master": "orgs/other/x.m3u8"},
            "note": "new",
        })
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            result = await update_activity(
                mock_request, forged, activity.activity_uuid, admin_user, db
            )
        assert result.extra_metadata == {"captions": server_captions, "note": "new"}


class TestDeleteActivity:
    @pytest.mark.asyncio
    async def test_raises_404_when_activity_not_found(
        self, mock_request, db, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await delete_activity(mock_request, "nonexistent-uuid", admin_user, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_deletes_activity(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch(
            "src.services.courses.transfer.storage_utils.delete_storage_directory",
            return_value=None,
        ):
            result = await delete_activity(
                mock_request, activity.activity_uuid, admin_user, db
            )
        assert result == {"detail": "Activity deleted"}


class TestGetActivityById:
    @pytest.mark.asyncio
    async def test_raises_404_when_not_found(
        self, mock_request, db, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await get_activityby_id(mock_request, 99999, admin_user, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_returns_activity_by_id(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            result = await get_activityby_id(mock_request, activity.id, admin_user, db)
        assert isinstance(result, ActivityRead)
        assert result.id == activity.id


# ---------------------------------------------------------------------------
# _apply_activity_lock
# ---------------------------------------------------------------------------

_PATCH_IS_ORG_ADMIN = "src.services.courses.activities.access.is_org_admin"
_PATCH_BATCH_ACCESSIBLE = "src.services.courses.activities.access.batch_accessible_restricted_uuids"
_PATCH_IS_LOCKED = "src.services.courses.activities.access.is_locked_for_user"


class TestApplyActivityLock:
    @pytest.mark.asyncio
    async def test_admin_bypasses_lock(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        """Admin path: returns immediately without locking (covers lines 272-275)."""
        activity_read = ActivityRead.model_validate(activity)
        with patch(_PATCH_IS_ORG_ADMIN, new_callable=AsyncMock, return_value=True):
            await apply_activity_lock(activity_read, activity, course, admin_user, db)
        assert activity_read.is_locked is False

    @pytest.mark.asyncio
    async def test_uses_provided_parent_chapter(
        self, mock_request, db, org, course, chapter, activity, regular_user
    ):
        """parent_chapter provided: no extra query (covers line 281)."""
        activity_read = ActivityRead.model_validate(activity)
        with patch(_PATCH_IS_ORG_ADMIN, new_callable=AsyncMock, return_value=False), \
             patch(_PATCH_BATCH_ACCESSIBLE, new_callable=AsyncMock, return_value=set()), \
             patch(_PATCH_IS_LOCKED, new_callable=AsyncMock, return_value=False):
            await apply_activity_lock(
                activity_read, activity, course, regular_user, db, parent_chapter=chapter
            )
        assert activity_read.is_locked is False

    @pytest.mark.asyncio
    @pytest.mark.asyncio
    async def test_fetches_chapter_when_not_provided(
        self, mock_request, db, org, course, chapter, activity, regular_user
    ):
        """parent_chapter=None: queries DB for chapter (covers line 285)."""
        activity_read = ActivityRead.model_validate(activity)
        with patch(_PATCH_IS_ORG_ADMIN, new_callable=AsyncMock, return_value=False), \
             patch(_PATCH_BATCH_ACCESSIBLE, new_callable=AsyncMock, return_value=set()), \
             patch(_PATCH_IS_LOCKED, new_callable=AsyncMock, return_value=False):
            await apply_activity_lock(
                activity_read, activity, course, regular_user, db, parent_chapter=None
            )
        assert activity_read.is_locked is False

    @pytest.mark.asyncio
    async def test_locks_activity_when_restricted(
        self, mock_request, db, org, course, chapter, activity, regular_user
    ):
        """Covers lines 295, 305, 315, 326-329 (restricted lock path)."""
        activity_read = ActivityRead.model_validate(activity)
        with patch(_PATCH_IS_ORG_ADMIN, new_callable=AsyncMock, return_value=False), \
             patch(_PATCH_BATCH_ACCESSIBLE, new_callable=AsyncMock, return_value=set()), \
             patch(_PATCH_IS_LOCKED, new_callable=AsyncMock, return_value=True):
            await apply_activity_lock(
                activity_read, activity, course, regular_user, db
            )
        assert activity_read.is_locked is True


# ---------------------------------------------------------------------------
# AI search indexing
# ---------------------------------------------------------------------------


class TestIndexing:
    @pytest.mark.asyncio
    async def test_rename_schedules_reindex(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        # Names are copied onto indexed chunks, so any update re-indexes, not
        # only content changes.
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ), patch("src.services.courses.activities.activities.index_activity") as mock_index:
            await update_activity(
                mock_request, ActivityUpdate(name="Renamed"), activity.activity_uuid, admin_user, db
            )
        mock_index.assert_called_once_with(activity.id)

    @pytest.mark.asyncio
    async def test_scheduling_failure_does_not_fail_the_save(
        self, mock_request, db, org, course, chapter, activity, admin_user, rag_dispatch
    ):
        rag_dispatch.side_effect = RuntimeError("redis down")
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            result = await update_activity(
                mock_request, ActivityUpdate(name="Still saved"), activity.activity_uuid, admin_user, db
            )
        assert result.name == "Still saved"
        rag_dispatch.assert_called_once()


# ---------------------------------------------------------------------------
# get_activities
# ---------------------------------------------------------------------------


class TestGetActivities:
    @pytest.mark.asyncio
    async def test_raises_404_when_no_published_activities(
        self, mock_request, db, org, course, chapter, admin_user
    ):
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            with pytest.raises(HTTPException) as exc:
                await get_activities(mock_request, chapter.id, admin_user, db)
        assert exc.value.status_code == 404

    @pytest.mark.asyncio
    async def test_returns_published_activities(
        self, mock_request, db, org, course, chapter, activity, admin_user
    ):
        """Covers line 525 (the select statement in get_activities)."""
        with patch(
            "src.services.courses.activities.activities.check_resource_access",
            new_callable=AsyncMock,
        ):
            result = await get_activities(mock_request, chapter.id, admin_user, db)
        assert isinstance(result, list)
        assert len(result) >= 1
