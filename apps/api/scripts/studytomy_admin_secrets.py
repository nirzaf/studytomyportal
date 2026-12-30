"""Admin-specific MCP responses. Never return new credentials over stdio."""

import json
import os
import re
import stat
from pathlib import Path
from uuid import uuid4

import httpx

from scripts.studytomy_course_import import API, ImportProblem, require
from scripts.studytomy_mcp_output import MAX_JSON, _body, _private_text

# These operations return one-time plaintext or DNS verification records.
# Even a GET that writes DNS data locally requires a plan and private output.
_PRIVATE_FIELDS = {
    "create_api_token": ("token",),
    "regenerate_api_token": ("token",),
    "create_webhook_endpoint": ("secret",),
    "regenerate_webhook_secret": ("secret",),
    "create_invite_code": ("invite_code",),
    "create_media_share_link": ("token",),
    "add_custom_domain": ("verification_token",),
    "get_domain_verification_info": (
        "txt_record_host",
        "txt_record_value",
        "cname_record_host",
        "cname_record_value",
    ),
}
PRIVATE_ACTIONS = frozenset(_PRIVATE_FIELDS)
# Rotation immediately invalidates an active credential.
DESTRUCTIVE = frozenset({"regenerate_api_token", "regenerate_webhook_secret"})
ADMIN_ACTIONS = PRIVATE_ACTIONS | {
    "list_api_tokens",
    "get_api_token",
    "update_api_token",
    "revoke_api_token",
    "list_webhook_events",
    "list_webhook_endpoints",
    "get_webhook_endpoint",
    "update_webhook_endpoint",
    "delete_webhook_endpoint",
    "send_test_event",
    "get_webhook_deliveries",
    "list_custom_domains",
    "get_custom_domain",
    "delete_custom_domain",
    "verify_custom_domain",
    "check_domain_ssl_status",
    "check_domain",
    "get_invite_codes",
    "delete_invite_code",
}


def _private_acl(path):
    if os.name != "nt":
        info = path.lstat()
        return info.st_uid == os.getuid() and not info.st_mode & 0o077

    # pywin32 is already part of the locked Windows MCP runtime. Windows
    # chmod does not enforce confidentiality. Only accept a private DACL like
    # the one created by Python 3.14's mkdir(mode=0o700) on NTFS.
    try:
        import win32api
        import win32con
        import win32security as security

        sid = security.ConvertSidToStringSid
        token = security.OpenProcessToken(
            win32api.GetCurrentProcess(), win32con.TOKEN_QUERY
        )
        try:
            user = sid(security.GetTokenInformation(token, security.TokenUser)[0])
        finally:
            token.Close()
        descriptor = security.GetFileSecurity(
            str(path),
            security.OWNER_SECURITY_INFORMATION | security.DACL_SECURITY_INFORMATION,
        )
        # Elevated operators can own files as BUILTIN\Administrators. The
        # remaining trusted SIDs are Local System and OWNER RIGHTS.
        allowed = {user, "S-1-5-32-544"}
        if sid(descriptor.GetSecurityDescriptorOwner()) not in allowed:
            return False
        allowed.update({"S-1-5-18", "S-1-3-4"})
        acl = descriptor.GetSecurityDescriptorDacl()
        if acl is None or not acl.GetAceCount():
            return False
        for index in range(acl.GetAceCount()):
            entry = acl.GetAce(index)
            kind = entry[0][0]
            if kind == security.ACCESS_DENIED_ACE_TYPE:
                continue
            if (
                kind != security.ACCESS_ALLOWED_ACE_TYPE
                or sid(entry[-1]) not in allowed
            ):
                return False
        return True
    except Exception:
        # ACLs that cannot be inspected must never be treated as private.
        return False


def validate_output(
    secrets_output: Path, source: Path | None = None, output: Path | None = None
):
    """Check the dedicated operator-owned location, including on every write."""
    try:
        require(
            isinstance(secrets_output, Path)
            and secrets_output.resolve(strict=True) == secrets_output
            and stat.S_ISDIR(secrets_output.lstat().st_mode)
            and not secrets_output.is_junction()
            and _private_acl(secrets_output),
            "Set --secrets-output to an existing private operator-only directory.",
        )
        for other in (source, output):
            if other is not None:
                root = other.resolve(strict=True)
                require(
                    not secrets_output.is_relative_to(root)
                    and not root.is_relative_to(secrets_output),
                    "Keep secret receipts separate from uploads and downloads.",
                )
    except OSError:
        raise ImportProblem("Cannot verify the private receipt directory.") from None


def _save(folder, payload):
    # Never use a supplied filename. O_EXCL prevents overwrites and link
    # substitution. Verify the actual inherited ACL before writing a secret.
    validate_output(folder)
    path = folder / f"studytomy-secret-{uuid4().hex}.json"
    flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_BINARY", 0)
    fd = os.open(path, flags, 0o600)
    keep = False
    try:
        with os.fdopen(fd, "wb") as stream:
            info = os.fstat(fd)
            require(
                info.st_nlink == 1
                and os.path.samestat(info, path.lstat())
                and path.resolve(strict=True) == path
                and _private_acl(path),
                "Cannot guarantee a private receipt.",
            )
            if payload is not None:
                stream.write(payload)
                stream.flush()
                os.fsync(fd)
        keep = payload is not None
    finally:
        if not keep:
            path.unlink(missing_ok=True)
    return path.name


def preflight(name: str, secrets_output: Path | None):
    """Test actual write access before issuing or rotating one-time secrets."""
    if name in PRIVATE_ACTIONS:
        try:
            _save(secrets_output, None)
        except OSError:
            raise ImportProblem(
                "Cannot create a private receipt. Check --secrets-output."
            ) from None


def _safe_text(value):
    return (
        isinstance(value, str)
        and len(value) <= 256
        and value.isprintable()
        and not any(mark in value for mark in ("/", "\\", "@", "?", "#", "whsec_"))
        and not _private_text(value)
    )


def _metadata(row):
    """Allow only management references and scalar status. Never echo freeform
    descriptions, callbacks, credentials, token prefixes or delivery content.
    """
    require(isinstance(row, dict), "Unexpected admin metadata.")
    out = {}
    for key in (
        "id",
        "org_id",
        "webhook_id",
        "response_status",
        "attempt",
        "usergroup_id",
        "invite_code_expires",
    ):
        if type(row.get(key)) is int:
            out[key] = row[key]
    for key in ("is_active", "has_secret", "has_ssl", "success", "ok", "primary"):
        if isinstance(row.get(key), bool):
            out[key] = row[key]
    for key in (
        "token_uuid",
        "webhook_uuid",
        "domain_uuid",
        "invite_code_uuid",
        "delivery_uuid",
        "domain",
        "name",
        "event_name",
        "status",
        "created_at",
        "creation_date",
        "update_date",
        "last_used_at",
        "expires_at",
        "expires",
        "verified_at",
        "last_check_at",
    ):
        if _safe_text(row.get(key)):
            out[key] = row[key]
    if isinstance(row.get("events"), list):
        out["events"] = [event for event in row["events"] if _safe_text(event)]
    if isinstance(row.get("rights"), dict):
        out["rights"] = {
            group: {
                k: v
                for k, v in grants.items()
                if k.startswith("action_") and type(v) is bool
            }
            for group, grants in row["rights"].items()
            if _safe_text(group) and isinstance(grants, dict)
        }
    # A service can mirror one-time values in other fields. Remove matching
    # values even if a new response variant places them under a public name.
    for key in (
        "token",
        "secret",
        "invite_code",
        "verification_token",
        "txt_record_value",
    ):
        if isinstance(value := row.get(key), str) and value:
            out = {
                k: v
                for k, v in out.items()
                if value not in json.dumps(v, ensure_ascii=False)
            }
    return out


def _receipt(name, row):
    require(isinstance(row, dict), "Missing private receipt.")
    receipt = {"operation": name}
    for field in _PRIVATE_FIELDS[name]:
        value = row.get(field)
        require(
            isinstance(value, str) and 0 < len(value) <= 4096 and value.isprintable(),
            "Missing or invalid private receipt. Check the Portal before retrying.",
        )
        receipt[field] = value
    for field in (
        "token_uuid",
        "webhook_uuid",
        "invite_code_uuid",
        "domain_uuid",
        "domain",
    ):
        if _safe_text(row.get(field)):
            receipt[field] = row[field]
    if name == "create_media_share_link":
        require(
            re.fullmatch("[A-Za-z0-9_-]+", receipt["token"]), "Unexpected share token."
        )
        receipt["url"] = f"{API}media/shared/{receipt['token']}/file"
    return (json.dumps(receipt, ensure_ascii=False) + "\n").encode()


def result(name: str, response: httpx.Response, secrets_output: Path | None) -> dict:
    """Read a bounded successful JSON response. Keep private values off stdio."""
    require(name in ADMIN_ACTIONS and response.is_success, "Unexpected admin response.")
    reply = {"status": response.status_code, "data": None}
    # Native invite deletion returns raw Redis keys containing the invite code.
    # For acknowledgements, the HTTP success status is sufficient.
    if name in {
        "delete_invite_code",
        "delete_custom_domain",
        "delete_webhook_endpoint",
        "revoke_api_token",
        "send_test_event",
    }:
        return reply
    try:
        require(
            response.headers.get("content-encoding", "identity").strip().lower()
            == "identity"
            and response.headers.get("content-type", "")
            .partition(";")[0]
            .strip()
            .lower()
            == "application/json",
            "Expected uncompressed admin JSON. Check the Portal before retrying.",
        )
        data = json.loads(
            _body(response, 65536 if name in PRIVATE_ACTIONS else MAX_JSON)
        )
        if name in PRIVATE_ACTIONS:
            reply["private_file"] = _save(secrets_output, _receipt(name, data))
        if name == "list_webhook_events":
            require(
                isinstance(data, dict) and isinstance(data.get("events"), dict),
                "Unexpected events.",
            )
            reply["data"] = {"events": [k for k in data["events"] if _safe_text(k)]}
        else:
            reply["data"] = (
                [_metadata(row) for row in data]
                if isinstance(data, list)
                else _metadata(data)
            )
        return reply
    except OSError, ValueError, RecursionError, httpx.HTTPError, httpx.StreamError:
        raise ImportProblem(
            "Admin response or private receipt unconfirmed. Check the Portal before retrying."
        ) from None
