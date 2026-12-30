"""Offline policy and wire compatibility tests for the local MCP catalogue."""

import json
import re

import pytest

from scripts import studytomy_portal_catalog as portal


def test_every_v1_operation_has_one_reviewed_entry():
    raw = json.loads(portal.SNAPSHOT.read_bytes())
    expected = {
        (verb.upper(), route.removeprefix("/api/v1/"), spec["operationId"])
        for route, methods in raw["paths"].items()
        if route.startswith("/api/v1/")
        for verb, spec in methods.items()
    }
    ops = portal.catalog()
    assert len(ops) == len(expected) == 869
    assert {
        (op.method, op.path, op.schema["operationId"]) for op in ops.values()
    } == expected
    assert all(
        name == op.name and re.fullmatch("[a-z0-9_]+", name) for name, op in ops.items()
    )
    assert all(
        op.credential in {"either", "api_token", "member"} for op in ops.values()
    )
    assert all(
        not op.path.startswith("/") and ".." not in op.path for op in ops.values()
    )
    assert all(op.destructive for op in ops.values() if op.method == "DELETE")
    assert (
        sum(portal.describe(n).get("body_format") == "multipart/form-data" for n in ops)
        == 51
    )
    assert sum(bool(op.blocked_reason) for op in ops.values()) == 64
    assert sum(op.admin_opt_in for op in ops.values()) == 24
    assert sum(op.private_receipt for op in ops.values()) == 8
    assert all(
        op.requires_plan and op.credential == "member" and not op.blocked_reason
        for op in ops.values()
        if op.admin_opt_in
    )


def test_new_operation_or_modified_component_requires_review():
    raw = json.loads(portal.SNAPSHOT.read_bytes())
    raw["paths"]["/api/v1/courses/unreviewed"] = {"post": {"operationId": "unreviewed"}}
    with pytest.raises(ValueError, match="snapshot changed"):
        portal._reviewed(raw)
    del raw["paths"]["/api/v1/courses/unreviewed"]
    raw["components"]["schemas"]["CourseUpdate"]["properties"]["unreviewed"] = {
        "type": "string"
    }
    with pytest.raises(ValueError, match="snapshot changed"):
        portal._reviewed(raw)


def test_exact_operation_names_only_and_safe_pagination():
    for name in (
        "../orgs",
        "https://example.test/",
        "courses/",
        "POST",
        "admin_issue_token?",
    ):
        with pytest.raises(ValueError, match="Unknown operation"):
            portal.describe(name)
    for ref in (
        "https://example.test/#/secret",
        "#/components/schemas/private",
        "#/paths/auth",
    ):
        with pytest.raises(ValueError):
            portal.resolve({"$ref": ref})
    with pytest.raises(ValueError):
        portal.search(offset=-1)
    with pytest.raises(ValueError):
        portal.search(limit=101)
    first = portal.search("create course", group="courses", limit=1)
    assert first["items"][0]["name"] == "create_course"
    second = portal.search(
        "create course", group="courses", offset=first["next_offset"], limit=1
    )
    assert second["items"][0]["name"] != first["items"][0]["name"]
    all_names = set()
    offset = 0
    while offset is not None:
        page = portal.search(offset=offset)
        for item in page["items"]:
            assert item["name"] not in all_names
            all_names.add(item["name"])
        offset = page["next_offset"]
    assert all_names == set(portal.catalog())


@pytest.mark.parametrize(
    "action",
    [
        "login",
        "mfa_disable",
        "refresh",
        "update_user_password",
        "admin_issue_token",
        "admin_issue_magic_link",
        "admin_magic_consume",
        "get_invite_code",
        "stream",
        "stream_activity_hls",
        "stream_block_hls",
        "decide_approval",
        "post_authorization_decision",
        "get_ydoc_state",
        "store_ydoc_state",
        "config",
        "migrate",
        "create_org",
        "set_org_ai_credits",
        "activate_pack",
        "serve_shared_media",
    ],
)
def test_protected_controls_listed_only_with_reason(action):
    op = portal.catalog()[action]
    result = portal.describe(action)
    assert result["blocked_reason"] == op.blocked_reason
    assert (
        result["blocked_reason"]
        and "path" not in result
        and "body_schema" not in result
    )
    assert portal.search(action)["items"][0]["blocked_reason"]


@pytest.mark.parametrize(
    "name,method,group,credential",
    [
        ("create_course", "POST", "courses", "either"),
        ("update_course", "PUT", "courses", "either"),
        ("create_course_thumbnail", "PUT", "courses", "either"),
        ("update_activity", "PUT", "activities", "either"),
        ("create_media", "POST", "media", "either"),
        ("add_folder_content", "POST", "folders", "either"),
        ("create_image_file_block", "POST", "blocks", "member"),
        ("create_video_file_block", "POST", "blocks", "member"),
        ("get_video_file_block", "GET", "blocks", "member"),
        ("upload_video_captions", "POST", "activities", "either"),
        ("upload_managed_assignment_file", "POST", "studytomy", "member"),
        ("admin_enroll_user", "POST", "admin", "api_token"),
        ("admin_provision_user", "POST", "admin", "api_token"),
        ("update_user", "PUT", "users", "member"),
        ("get_custom_domain", "GET", "orgs", "member"),
        ("me", "GET", "auth", "either"),
        ("zapier_list_courses", "GET", "integrations", "api_token"),
        ("get_my_paths", "GET", "paths", "member"),
        ("save_my_course_draft", "PUT", "course-drafts", "member"),
    ],
)
def test_authoring_and_learner_operations(name, method, group, credential):
    op = portal.describe(name)
    assert op["blocked_reason"] is None
    assert (op["method"], op["group"], op["credential"]) == (method, group, credential)
    assert op["responses"] and op["summary"]


def test_non_delete_methods_with_destructive_effects():
    for name in (
        "org_reset_member_mfa",
        "regenerate_webhook_secret",
        "regenerate_api_token",
        "remove_all_users_from_org",
        "delete_org",
        "wipe_org_content",
        "admin_reset_user_progress",
        "admin_bulk_unenroll",
        "admin_anonymize_user",
        "restore_activity_version",
        "remove_bulk_course_contributors",
        "retry_assignment_submission",
        "restrict_relationship_authority",
        "set_path_courses",
        "get_my_course_draft",
        "resume_tutor_session",
        "read_tutor_turn",
    ):
        assert portal.catalog()[name].destructive
        assert portal.describe(name)["requires_plan"]
    assert not portal.catalog()["get_course"].destructive
    assert not portal.describe("get_course")["requires_plan"]
    for name in (
        "link_preview",
        "check_domain_ssl_status",
        "read_assignment_task",
        "read_assignment_tasks",
    ):
        assert portal.describe(name)["requires_plan"]


def test_personal_security_fields_absent_from_account_operations():
    for name, fields in portal.OMIT_FIELDS.items():
        assert not fields.intersection(
            portal.describe(name)["body_schema"]["properties"]
        )
        assert fields.issubset(
            portal.resolve(
                portal.catalog()[name].schema["requestBody"]["content"][
                    "application/json"
                ]["schema"]
            )["properties"]
        )


def test_request_shapes_and_sdk_parent_parameter_compatibility():
    course = portal.describe("create_course")
    assert course["body_format"] == "multipart/form-data" and course["body_required"]
    assert set(course["body_schema"]["required"]) == {
        "name",
        "description",
        "public",
        "about",
    }
    assert "thumbnail" in course["body_schema"]["properties"]
    assert "ThumbnailType" in course["components"]["schemas"]
    assert "CourseRead" not in course["components"]["schemas"]
    assert "published" in portal.describe("update_course")["body_schema"]["properties"]
    media = portal.describe("create_media")
    assert "folder_uuid" in media["body_schema"]["properties"]
    assert (
        media["body_schema"]["properties"]["file"]["anyOf"][0]["contentMediaType"]
        == "application/octet-stream"
    )
    for op in portal.catalog().values():
        if not op.blocked_reason:
            params = portal.describe(op.name)["parameters"]
            assert {
                p["name"] for p in params if p["in"] == "path" and p["required"]
            } == set(re.findall(r"{(\w+)}", op.path))
            assert all(
                p["name"] == "Idempotency-Key" for p in params if p["in"] == "header"
            )
