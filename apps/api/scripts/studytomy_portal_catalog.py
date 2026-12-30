"""Reviewed local MCP operation catalogue for the pinned Community Edition API.

The OpenAPI snapshot does not describe router dependencies. Keep registration,
credential hints and policy together. The API remains authoritative for every
request. Review routing, permissions and tests before updating the digest.
"""

import hashlib
import json
import re
from dataclasses import dataclass
from functools import cache
from pathlib import Path

from scripts import studytomy_admin_secrets as admin

SNAPSHOT = Path(__file__).resolve().with_name("portal-openapi.json")
if not SNAPSHOT.exists():
    SNAPSHOT = (
        Path(__file__)
        .resolve()
        .parent.joinpath("../../../packages/api-sdk/openapi.json")
        .resolve()
    )
REVIEWED_SHA256 = "e761406b33a0d7707b4d1222500c94d9151e4fade536137b5a6f00a04f7a395b"
PREFIX = "/api/v1/"

# These are operation names, never caller-provided request paths.
_MEMBER_GROUPS = {
    "ai",
    "auth",
    "blocks",
    "boards",
    "calendar",
    "code",
    "course-drafts",
    "editor-templates",
    "editor-variables",
    "health",
    "instance",
    "mcp",
    "messaging",
    "monitoring",
    "orgs",
    "playgrounds",
    "roles",
    "stream",
    "studytomy",
    "trail",
    "users",
    "utils",
}
_MEMBER_ACTIONS = {
    "upload_migration_files",
    "suggest_structure",
    "create_from_migration",
    "get_my_paths",
    "upload_path_thumbnail",
    "enroll_in_path",
    "leave_path",
    "get_my_path_certificates",
    "get_user_certificates_for_course",
    "get_all_user_certificates",
    "put_assignment_task_sub_file",
    "read_user_assignment_task_submissions_me_batch",
    "read_user_assignment_task_submissions_me",
    "read_user_assignment_submission_me",
    "delete_assignment_task_submissions",
    "delete_user_assignment_submissions",
    "retry_assignment_submission",
    "submission_mark_as_done",
}
_EXCLUDED_GROUPS = {
    "auth": "Use the native sign-in and account security flows.",
    "mcp": "MCP connection management and approvals require a person in the portal.",
    "dev": "Development and migration controls are outside the portal client.",
    "demo": "Demo sessions are managed by the portal.",
    "internal": "Internal service endpoint.",
    "integrations": "Integration credentials and subscriptions use their own client.",
    "emails": "The personal unsubscribe link belongs in the recipient's browser.",
}
# These read-only views contain status and policy data. Keep the associated
# sign-in, secret issuance, callback addresses and consent flows out of MCP.
_STATUS_ACTIONS = {
    "check_portal_mcp_access",
    "me",
    "mfa_status",
    "org_mfa_compliance",
    "org_mfa_compliance_list",
    "get_org_security_policy",
    "list_connections",
    "get_settings",
    "get_approval",
    "demo_status",
    "list_webhook_events",
    "list_custom_domains",
    "get_custom_domain",
    "check_domain_ssl_status",
    "zapier_me",
    "zapier_list_events",
    "zapier_list_courses",
    "zapier_list_users",
    "zapier_list_usergroups",
}
# Optional fields requiring personal re-authentication never enter MCP.
OMIT_FIELDS = {
    "update_user": {"current_password", "mfa_code"},
    "admin_provision_user": {"password"},
}
_CREDENTIAL_ACTIONS = {
    "join_an_org",
    "admin_issue_token",
    "admin_issue_magic_link",
    "admin_magic_consume",
    "request_guest_support_challenge",
    "redeem_guest_support",
    "serve_shared_media",
    "head_shared_media",
    "get_invite_code",
}
_OUTSIDE_TENANT = {
    "create_org",
    "create_org_withconfig",
    "add_org_ai_credits",
    "reset_org_ai_credits",
    "set_org_ai_credits",
}
# The dashboard's Danger Zone and account recovery/settings workflows must be
# opted into by exact name by the local operator, never by the MCP caller.
_RESTRICTED_ADMIN = {
    "delete_org",
    "remove_all_users_from_org",
    "wipe_org_content",
    "set_org_mfa_policy",
    "org_reset_member_mfa",
    "delete_connection",
    "put_settings",
}
_DESTRUCTIVE = re.compile(
    r"(?:^|_)(?:delete|remove|wipe|revoke|unenroll|anonymize|reset|withdraw|"
    r"unlink|retire|restore|clear|supersede|cancel|leave|replace|removal)(?:_|$)"
)


@dataclass(frozen=True)
class Operation:
    name: str
    method: str
    path: str
    group: str
    summary: str
    schema: dict
    blocked_reason: str | None
    credential: str
    destructive: bool

    @property
    def admin_opt_in(self):
        return self.name in _RESTRICTED_ADMIN or (
            self.name in admin.ADMIN_ACTIONS and self.requires_plan
        )

    @property
    def private_receipt(self):
        return self.name in admin.PRIVATE_ACTIONS

    @property
    def requires_plan(self):
        # Some GETs initiate external requests, expire a draft or record
        # assignment exposure and issue a grading contract to a student.
        return (
            self.destructive
            or self.private_receipt
            or self.method not in ("GET", "HEAD")
            or self.name
            in {
                "link_preview",
                "check_domain_ssl_status",
                "read_assignment_task",
                "read_assignment_tasks",
            }
        )


def _reviewed(snapshot):
    canonical = json.dumps(snapshot, sort_keys=True, separators=(",", ":")).encode()
    if hashlib.sha256(canonical).hexdigest() != REVIEWED_SHA256:
        raise ValueError(
            "The API snapshot changed. Review the MCP operation policy before use."
        )
    return snapshot


@cache
def _snapshot():
    return _reviewed(json.loads(SNAPSHOT.read_bytes()))


def components() -> dict:
    return _snapshot()["components"]


def resolve(schema: dict) -> dict:
    """Expand a single local schema reference, retaining any sibling constraints."""
    if "$ref" not in schema:
        return schema
    ref = schema["$ref"]
    prefix = "#/components/schemas/"
    if not isinstance(ref, str) or not ref.startswith(prefix):
        raise ValueError("Expected a local component reference.")
    target = components()["schemas"].get(ref[len(prefix) :])
    if target is None:
        raise ValueError("Unknown component reference.")
    return {**target, **{k: v for k, v in schema.items() if k != "$ref"}}


def _name(path, schema):
    name = schema["operationId"].split("_api_v1_", 1)[0].removeprefix("api_")
    # FastAPI uses the same handler name for different session resources.
    if name == "get_session_state":
        return "get_" + "_".join(path.split("/")[:2]) + "_session_state"
    if name == "read_assessment_integrity_review" and path.endswith("/integrity-cases"):
        return "list_assessment_integrity_reviews"
    return name


def _blocked(group, name, path):
    if (
        name in _STATUS_ACTIONS
        or name in _RESTRICTED_ADMIN
        or name in admin.ADMIN_ACTIONS
    ):
        return None
    if name == "stream":
        return "Use the portal for live presence and persistent messaging streams."
    if name in ("stream_activity_hls", "stream_block_hls"):
        return "Use the native player for signed playlists and stream keys."
    if name in ("get_ydoc_state", "store_ydoc_state"):
        return "The collaborative board editor uses a binary sync protocol."
    if group in _EXCLUDED_GROUPS:
        return _EXCLUDED_GROUPS[group]
    if name in _OUTSIDE_TENANT:
        return (
            "New tenants and platform credit controls require platform administration."
        )
    if (
        name in _CREDENTIAL_ACTIONS
        or "password" in name
        or name.startswith("create_user_with")
        or any(s in path.split("/") for s in ("api-tokens", "webhooks", "domains"))
    ):
        return "This operation handles credentials or service secrets. Use its native flow."
    return None


@cache
def catalog() -> dict[str, Operation]:
    result = {}
    for route, verbs in _snapshot()["paths"].items():
        # The root page and /content/* are not v1 operations.
        if not route.startswith(PREFIX):
            continue
        path = route[len(PREFIX) :]
        group = path.split("/")[0]
        for verb, schema in verbs.items():
            name = _name(path, schema)
            if name in result or not re.fullmatch(r"[a-z0-9_]+", name):
                raise ValueError("Invalid or duplicate MCP operation name.")
            credential = "either"
            if group in ("admin", "integrations"):
                credential = "api_token"
            elif name not in ("me", "check_portal_mcp_access") and (
                group in _MEMBER_GROUPS
                or name in _MEMBER_ACTIONS
                or name in admin.ADMIN_ACTIONS
            ):
                credential = "member"
            result[name] = Operation(
                name,
                verb.upper(),
                path,
                group,
                schema.get("summary", name.replace("_", " ")),
                schema,
                _blocked(group, name, path),
                credential,
                verb == "delete"
                or name in _RESTRICTED_ADMIN
                or name in admin.DESTRUCTIVE
                or name
                in {
                    "retry_assignment_submission",
                    "set_path_courses",
                    "restrict_relationship_authority",
                    "get_my_course_draft",
                    "read_tutor_turn",
                    "resume_tutor_session",
                }
                or (verb not in ("get", "head") and bool(_DESTRUCTIVE.search(name))),
            )
    return result


def _summary(op):
    return {
        "name": op.name,
        "method": op.method,
        "group": op.group,
        "summary": op.summary,
        "credential": op.credential,
        "requires_plan": op.requires_plan,
        "admin_opt_in": op.admin_opt_in,
        "private_receipt": op.private_receipt,
        "destructive": op.destructive,
        "blocked_reason": op.blocked_reason,
    }


def search(query: str = "", group: str = "", offset: int = 0, limit: int = 25) -> dict:
    if offset < 0 or not 1 <= limit <= 100:
        raise ValueError("Use a non-negative offset and a limit from 1 to 100.")
    words = re.findall(r"\w+", query.lower().replace("_", " "))
    matches = []
    for op in catalog().values():
        if group and group.lower() != op.group:
            continue
        text = f"{op.name} {op.summary} {op.path}".lower()
        if all(word in text for word in words):
            matches.append(op)
    matches.sort(key=lambda op: (op.name != query, bool(op.blocked_reason), op.name))
    end = offset + limit
    return {
        "total": len(matches),
        "items": [_summary(op) for op in matches[offset:end]],
        "next_offset": end if end < len(matches) else None,
    }


def _references(request):
    """Include the transitive request schemas only, even for recursive models."""
    definitions = {}
    stack = [request]
    while stack:
        item = stack.pop()
        if isinstance(item, list):
            stack.extend(item)
        if isinstance(item, dict):
            if "$ref" in item:
                key = item["$ref"].split("/")[-1]
                if key not in definitions:
                    definitions[key] = resolve({"$ref": item["$ref"]})
                    stack.append(definitions[key])
            stack.extend(item.values())
    return definitions


def describe(name: str) -> dict:
    op = catalog().get(name)
    if op is None:
        raise ValueError("Unknown operation. Search for an exact operation name.")
    result = _summary(op)
    if op.blocked_reason:
        return result
    params = list(op.schema.get("parameters", []))
    # Match the private SDK's missing parent path correction for assignment tasks.
    declared = {p["name"] for p in params if p["in"] == "path"}
    for key in re.findall(r"{(\w+)}", op.path):
        if key not in declared:
            params.append(
                {
                    "in": "path",
                    "name": key,
                    "required": True,
                    "schema": {"type": "string"},
                }
            )
    body = op.schema.get("requestBody", {})
    media = body.get("content", {})
    kind = next(iter(media), None)
    model = resolve(media[kind]["schema"]) if kind else None
    if name in OMIT_FIELDS:
        model = {
            **model,
            "properties": {
                key: value
                for key, value in model["properties"].items()
                if key not in OMIT_FIELDS[name]
            },
        }
    return {
        **result,
        "path": op.path,
        "description": op.schema.get("description", ""),
        "parameters": params,
        "body_format": kind,
        "body_required": body.get("required", False),
        "body_schema": model,
        "components": {"schemas": _references([model, params])},
        "responses": {
            status: {
                "description": r.get("description", ""),
                "formats": list(r.get("content", {})),
            }
            for status, r in op.schema.get("responses", {}).items()
        },
    }
