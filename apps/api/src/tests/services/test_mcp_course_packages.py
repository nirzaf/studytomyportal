"""Hosted MCP course ZIPs through the real upload store, registry and importer."""

import hashlib
import io
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock
from zipfile import ZipFile

import pytest
from sqlmodel import select

from src.db.courses.activities import Activity
from src.db.courses.assignments import Assignment
from src.db.courses.courses import Course
from src.db.users import APITokenUser
from src.services.ai.tools import (
    ToolContext,
    ToolRegistry,
    make_synthetic_request,
    run_tool,
)
from src.services.mcp import course_packages as packages
from src.services.mcp import transfer_store as store

LIST = "list_course_packages"
PLAN = "plan_course_import"
IMPORT = "import_course_package"
COURSE = "courses/course_src"
CHAPTER = COURSE + "/chapters/chapter_a"
ACTIVITY = CHAPTER + "/activities/activity_a"


def build_zip(
    *, name="Fractions", extra=None, multiple=False, published=False, assignment=False
):
    stream = io.BytesIO()
    entry = dict(course_uuid="course_src", name=name, path=COURSE)
    files = {
        "manifest.json": dict(
            format="learnhouse-course-export",
            version="1.0.0",
            courses=[entry] * (2 if multiple else 1),
        ),
        COURSE + "/course.json": dict(entry, public=True, published=True),
        CHAPTER + "/chapter.json": {"name": "Getting started"},
        ACTIVITY + "/activity.json": {
            "name": "Equal parts",
            "published": published,
            "activity_type": "TYPE_ASSIGNMENT" if assignment else "TYPE_DYNAMIC",
            "activity_sub_type": "SUBTYPE_ASSIGNMENT_ANY"
            if assignment
            else "SUBTYPE_DYNAMIC_PAGE",
            "content": {"type": "doc", "content": []},
        },
    }
    if assignment:
        files[ACTIVITY + "/assignment.json"] = {
            "assignment": {"title": "Question", "published": False}
        }
    with ZipFile(stream, "w") as z:
        for key, value in (files | (extra or {})).items():
            z.writestr(key, json.dumps(value))
    return stream.getvalue()


@pytest.fixture
def tools(db, org, admin_user, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(store, "ROOT", tmp_path / "transfers")
    for name in (
        "check_limits_with_usage",
        "enqueue_course",
        "increase_feature_usage",
        "track",
    ):
        monkeypatch.setattr(packages.transfer, name, AsyncMock())
    monkeypatch.setattr(packages.transfer, "is_s3_enabled", lambda: False)
    registry = ToolRegistry()
    registry.register_all(packages.SPECS)

    def context(
        *, approved=True, user=admin_user, read_only=False, scope="mcp:one", org=org
    ):
        return ToolContext(
            request=make_synthetic_request(),
            db_session=db,
            user=user,
            org=org,
            org_slug=org.slug,
            surface="mcp",
            scope_key=scope,
            approved=approved,
            read_only=read_only,
            mode="execute",
        )

    def stage(data, name="course.zip", **kwargs):
        who = store.owner(context(**kwargs))
        file = store.begin_upload(who, name, len(data))["file"]
        store.upload_chunk(who, file, 0, data)
        digest = hashlib.sha256(data).hexdigest()
        store.finish_upload(who, file, digest)
        return {"file": file, "sha256": digest}

    async def call(name, args, **kwargs):
        out = await run_tool(registry, name, args, context(**kwargs))
        if out.status == "executed":
            await db.commit()
        return out

    return SimpleNamespace(stage=stage, call=call)


def test_specs_use_write_scope_and_approval_only_for_import():
    specs = {s.name: s for s in packages.SPECS}
    assert set(specs) == {LIST, PLAN, IMPORT}
    for name, spec in specs.items():
        assert spec.toolset == "packages"
        assert spec.required_access == "write" and spec.rights_bucket == "courses"
        assert spec.may_need_approval is (name == IMPORT)
        assert not spec.audit_arguments and not spec.open_world


@pytest.mark.parametrize("assignment", [False, True])
async def test_real_transfer_private_verified_and_duplicate_safe(tools, db, assignment):
    ref = tools.stage(build_zip(assignment=assignment))
    plan = await tools.call(PLAN, ref)
    assert plan.status == "executed", plan.reason
    assert plan.result["status"] == "new" and plan.result["activities_count"] == 1
    assert plan.result["assignments_count"] == int(assignment)
    assert not (await db.execute(select(Course))).scalars().all()
    out = await tools.call(IMPORT, ref)
    assert out.status == "executed", out.reason
    assert out.result["status"] == "created_verified"
    course = (await db.execute(select(Course))).scalars().one()
    assert course.name == "Fractions" and not course.public and not course.published
    assert out.result["course_uuid"] == course.course_uuid != "course_src"
    activity = (await db.execute(select(Activity))).scalars().one()
    assert not activity.published
    if assignment:
        assert not (await db.execute(select(Assignment))).scalars().one().published
    assert (await tools.call(PLAN, ref)).result["status"] == "existing"
    replay = await tools.call(IMPORT, ref)
    assert replay.status == "executed", replay.reason
    assert replay.result["status"] == "already_imported"
    assert replay.result["course_uuid"] == course.course_uuid
    assert packages.transfer.enqueue_course.await_count == 1
    course.published = True
    db.add(course)
    await db.commit()
    assert (await tools.call(IMPORT, ref)).denied_code == "course_import_unconfirmed"


async def test_access_check_precedes_reading_staged_files(
    tools, regular_user, monkeypatch
):
    ref = tools.stage(build_zip())
    monkeypatch.setattr(store, "open_upload", lambda *args: pytest.fail("staging read"))
    assert (
        await tools.call(IMPORT, ref, approved=False)
    ).denied_code == "approval_required"
    for name in (LIST, PLAN, IMPORT):
        args = {} if name == LIST else ref
        assert (
            await tools.call(name, args, read_only=True)
        ).denied_code == "insufficient_scope"
        assert (await tools.call(name, args, user=regular_user)).status == "denied"
        wrong = APITokenUser(org_id=2, created_by_user_id=1)
        assert (await tools.call(name, args, user=wrong)).denied_code == "org_mismatch"
        weak = APITokenUser(
            org_id=1, created_by_user_id=1, rights={"courses": {"action_read": True}}
        )
        assert (await tools.call(name, args, user=weak)).denied_code == "missing_right"


async def test_list_is_paged_filtered_and_connection_scoped(tools):
    tools.stage(b"unrelated file", "notes.pdf")
    ref = tools.stage(build_zip())
    page = (await tools.call(LIST, {"limit": 1})).result
    second = (
        await tools.call(LIST, {"offset": page["next_offset"], "limit": 1})
    ).result
    assert [e["file"] for e in page["items"] + second["items"]] == [ref["file"]]
    assert not (await tools.call(LIST, {}, scope="mcp:other")).result["items"]
    for name in (PLAN, IMPORT):
        assert (await tools.call(name, ref, scope="mcp:other")).status == "denied"
        assert (await tools.call(name, ref | {"sha256": "0" * 64})).status == "denied"
    assert not packages.transfer.enqueue_course.await_count


@pytest.mark.parametrize(
    "bad",
    [
        {"file": "../course.zip"},
        {"file": "https://example.invalid/course.zip"},
        {"sha256": "not-a-hash"},
        {"set_private": False},
        {"org_id": 2},
        {"url": "https://example.invalid/course.zip"},
        {"approval_id": "fake"},
    ],
)
async def test_only_staged_input_handles_and_hashes(tools, bad):
    ref = tools.stage(build_zip())
    for name in (PLAN, IMPORT):
        assert (await tools.call(name, ref | bad)).denied_code == "invalid_args"


@pytest.mark.parametrize(
    "options",
    [
        {"multiple": True},
        {"published": True},
        {"extra": {ACTIVITY + "/assignment.json": {"assignment": {"published": True}}}},
        {"extra": {ACTIVITY + "/%61ctivity.json": {"published": True}}},
        {"extra": {COURSE + "/library/media_a/media.json": {"public": True}}},
        {"extra": {COURSE + "/library/media_a/media.json": {}}},
        {"extra": {"../outside.json": {}}},
    ],
)
async def test_reject_bad_packages_before_native_transfer(tools, options, monkeypatch):
    analyze = AsyncMock()
    monkeypatch.setattr(packages.transfer, "analyze_import_package", analyze)
    ref = tools.stage(build_zip(**options))
    for name in (PLAN, IMPORT):
        assert (await tools.call(name, ref)).status == "denied"
    analyze.assert_not_awaited()


async def test_conflict_does_not_expose_another_course_or_import(tools, course):
    ref = tools.stage(build_zip(name="  TEST   course  "))
    plan = await tools.call(PLAN, ref)
    assert plan.result["status"] == "existing" and course.course_uuid not in str(
        plan.result
    )
    assert (await tools.call(IMPORT, ref)).denied_code == "course_title_conflict"
    packages.transfer.enqueue_course.assert_not_awaited()


async def test_analysis_mismatch_stops_before_import(tools, monkeypatch, tmp_path):
    analyze = packages.transfer.analyze_import_package

    async def mismatch(*args):
        result = await analyze(*args)
        result.courses[0].activities_count += 1
        return result

    monkeypatch.setattr(packages.transfer, "analyze_import_package", mismatch)
    ref = tools.stage(build_zip())
    assert (await tools.call(IMPORT, ref)).denied_code == "package_analysis_mismatch"
    assert not list((tmp_path / packages.transfer.TEMP_IMPORT_DIR).iterdir())
    packages.transfer.enqueue_course.assert_not_awaited()


async def test_native_commit_failure_requires_reconciliation(tools, db):
    packages.transfer.enqueue_course.side_effect = RuntimeError("private diagnostic")
    ref = tools.stage(build_zip())
    result = await tools.call(IMPORT, ref)
    assert result.denied_code == "course_import_unconfirmed"
    assert "private diagnostic" not in result.reason
    assert not (await db.execute(select(Course))).scalars().one().published


async def test_changed_reupload_cannot_duplicate_course_under_new_name(tools, db):
    ref = tools.stage(build_zip())
    assert (await tools.call(IMPORT, ref)).status == "executed"
    changed = tools.stage(build_zip(name="Renamed export"))
    assert (await tools.call(IMPORT, changed)).denied_code == "course_import_conflict"
    assert (await db.execute(select(Course))).scalars().one().name == "Fractions"
    assert packages.transfer.enqueue_course.await_count == 1


async def test_api_token_requires_create_rights_of_current_member(
    tools, admin_user, regular_user
):
    def token(user):
        return APITokenUser(
            org_id=1,
            created_by_user_id=user.id,
            rights={"courses": {"action_create": True, "action_read": True}},
        )

    settings = {"user": token(regular_user), "scope": "mcp:api_token:weak"}
    ref = tools.stage(build_zip(), **settings)
    assert (await tools.call(IMPORT, ref, **settings)).status == "denied"
    settings = {"user": token(admin_user), "scope": "mcp:api_token:valid"}
    ref = tools.stage(build_zip(), **settings)
    assert (await tools.call(PLAN, ref, **settings)).result["status"] == "new"
    result = await tools.call(IMPORT, ref, **settings)
    assert result.status == "executed", result.reason
    assert result.result["status"] == "created_verified"
