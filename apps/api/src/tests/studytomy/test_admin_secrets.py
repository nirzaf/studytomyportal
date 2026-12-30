"""Offline tests of the stdio bridge's isolated admin result boundary."""

import json
import os
import stat
from pathlib import Path

import httpx
import pytest

from scripts import studytomy_admin_secrets as admin
from scripts.studytomy_course_import import ImportProblem


@pytest.fixture
def private(tmp_path):
    folder = tmp_path.resolve() / "private"
    folder.mkdir(mode=0o700)
    return folder


def response(data):
    return httpx.Response(
        200,
        json=data,
        headers={
            "Content-Disposition": 'attachment; filename="../untrusted"',
            "Set-Cookie": "hidden",
        },
    )


@pytest.mark.parametrize(
    "name,fields",
    [
        ("create_api_token", {"token": "hidden"}),
        ("regenerate_api_token", {"token": "hidden"}),
        ("create_webhook_endpoint", {"secret": "hidden"}),
        ("regenerate_webhook_secret", {"secret": "hidden"}),
        ("create_invite_code", {"invite_code": "hidden"}),
        ("create_media_share_link", {"token": "hidden"}),
        ("add_custom_domain", {"verification_token": "hidden"}),
        (
            "get_domain_verification_info",
            {
                "txt_record_host": "_domain",
                "txt_record_value": "verification=hidden",
                "cname_record_host": "@",
                "cname_record_value": "target.example",
            },
        ),
    ],
)
def test_only_new_secret_fields_go_to_an_exclusive_private_file(private, name, fields):
    assert name in admin.PRIVATE_ACTIONS
    with pytest.raises(ImportProblem):
        admin.preflight(name, None)
    admin.preflight(name, private)
    assert not list(private.iterdir())
    issued = {
        **fields,
        "name": "sample",
        "description": "do not persist",
        "url": "https://example.invalid/hook/hidden",
        "instructions": "private instructions",
        "request_payload": "private request",
    }
    result = admin.result(name, response(issued), private)
    assert "hidden" not in json.dumps(result)
    assert result["private_file"] == Path(result["private_file"]).name
    receipt = private / result["private_file"]
    assert receipt.suffix == ".json"
    assert admin._private_acl(receipt)
    if os.name != "nt":
        assert stat.S_IMODE(receipt.stat().st_mode) == 0o600
    saved = json.loads(receipt.read_text(encoding="utf-8"))
    if name == "create_media_share_link":
        assert saved.pop("url").endswith("/api/v1/media/shared/hidden/file")
    assert saved == {"operation": name, **fields}
    second = admin.result(name, response(issued), private)
    assert result["private_file"] != second["private_file"]
    assert len(list(private.iterdir())) == 2


def test_list_actions_keep_management_ids_and_omit_payloads():
    rows = {
        "list_api_tokens": {
            "token_uuid": "apitoken_abc",
            "name": "Video uploader",
            "token": "hidden",
            "token_prefix": "hidden",
            "rights": {"courses": {"action_read": True, "note": "hidden"}},
        },
        "get_invite_codes": {
            "invite_code_uuid": "org_invite_code_abc",
            "invite_code": "hidden",
            "invite_code_type": "signup",
        },
        "list_webhook_endpoints": {
            "webhook_uuid": "webhook_abc",
            "url": "https://hidden.invalid/hook",
            "description": "hidden",
            "has_secret": True,
            "events": ["course_completed"],
        },
        "get_webhook_deliveries": {
            "delivery_uuid": "delivery_abc",
            "request_payload": {"lesson": "hidden"},
            "response_body": "hidden",
            "error_message": "hidden",
            "event_name": "course_completed",
            "response_status": 503,
        },
        "list_custom_domains": {
            "domain_uuid": "domain_abc",
            "domain": "learn.example",
            "verification_token": "hidden",
            "check_error": "hidden",
        },
    }
    for name, row in rows.items():
        admin.preflight(name, None)
        result = admin.result(name, response([row]), None)
        assert "hidden" not in json.dumps(result)
        assert "private_file" not in result
        uid = next(key for key in row if key.endswith("_uuid"))
        assert result["data"][0][uid] == row[uid]
        if name == "list_api_tokens":
            assert result["data"][0]["rights"] == {"courses": {"action_read": True}}


def test_invite_delete_never_discloses_redis_keys_and_events_return_names_only():
    result = admin.result("delete_invite_code", response(["org:7:code:hidden"]), None)
    assert result == {"status": 200, "data": None}
    result = admin.result(
        "list_webhook_events",
        response({"events": {"course_completed": {"example": "hidden"}}}),
        None,
    )
    assert result["data"] == {"events": ["course_completed"]}


def test_validate_distinct_existing_directories(private):
    sibling = private.parent / "uploads"
    sibling.mkdir()
    admin.validate_output(private, sibling)
    for source, output in [(private, None), (private.parent, None), (sibling, private)]:
        with pytest.raises(ImportProblem):
            admin.validate_output(private, source, output)
    for bad in [None, private / "missing", private / ".." / private.name]:
        with pytest.raises(ImportProblem):
            admin.preflight("create_api_token", bad)


def test_preflight_and_write_verify_the_receipt_acl_before_writing(
    private, monkeypatch
):
    monkeypatch.setattr(admin, "_private_acl", lambda path: path.is_dir())
    with pytest.raises(ImportProblem):
        admin.preflight("create_api_token", private)
    with pytest.raises(ImportProblem):
        admin.result("create_api_token", response({"token": "hidden"}), private)
    assert not list(private.iterdir())


def test_reject_insecure_folder_permissions(private):
    if os.name == "nt":
        import win32security as security
        import ntsecuritycon

        acl = security.ACL()
        acl.AddAccessAllowedAce(
            security.ACL_REVISION,
            ntsecuritycon.FILE_ALL_ACCESS,
            security.CreateWellKnownSid(security.WinWorldSid),
        )
        descriptor = security.SECURITY_DESCRIPTOR()
        descriptor.SetSecurityDescriptorDacl(True, acl, False)
        security.SetFileSecurity(
            str(private), security.DACL_SECURITY_INFORMATION, descriptor
        )
    else:
        private.chmod(0o755)
    with pytest.raises(ImportProblem):
        admin.preflight("create_api_token", private)


def test_malformed_or_unconfirmed_responses_never_leak(private, monkeypatch):
    for incoming in [
        response({"data": "hidden"}),
        response({"token": "hidden" * 16000}),
        httpx.Response(400, json={"detail": "hidden"}),
        httpx.Response(
            200, content=b"hidden", headers={"Content-Type": "application/json"}
        ),
    ]:
        with pytest.raises(ImportProblem) as error:
            admin.result("create_api_token", incoming, private)
        assert "hidden" not in str(error.value)

    def fail(_):
        raise OSError("hidden")

    monkeypatch.setattr(admin.os, "fsync", fail)
    with pytest.raises(ImportProblem) as error:
        admin.result("create_api_token", response({"token": "hidden"}), private)
    assert "hidden" not in str(error.value)
    assert not list(private.iterdir())


def test_no_overwrite_even_on_name_collision(private, monkeypatch):
    monkeypatch.setattr(admin, "uuid4", lambda: type("Fixed", (), {"hex": "fixed"}))
    existing = private / "studytomy-secret-fixed.json"
    existing.write_text("preserve")
    with pytest.raises(ImportProblem):
        admin.result("create_media_share_link", response({"token": "hidden"}), private)
    assert existing.read_text() == "preserve"
