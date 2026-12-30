"""Compare the offline MCP guide with the shipped browser and API contracts."""

import re
from pathlib import Path

import pytest

from scripts import studytomy_admin_workflows as workflows
from scripts.studytomy_portal_catalog import catalog

WEB = Path(__file__).resolve().parents[4] / "web"
PAGES = {w.page for w in workflows.WORKFLOWS}


def test_dashboard_menu_and_staff_workspace_links_have_a_guide():
    menu = (WEB / "lib/dashboard-menu-items.ts").read_text(encoding="utf8")
    links = set(re.findall(r"""href:\s*["'](/[^"']+)["']""", menu))
    assert {"/dash/courses", "/dash/library", "/studytomy/cases"} <= links
    assert links <= PAGES


def test_every_dashboard_page_and_subpage_is_mapped():
    dash = WEB / "app/orgs/[orgslug]/dash"
    assert dash.is_dir()
    for page in dash.rglob("page.tsx"):
        route = "/" + page.parent.relative_to(dash.parent).as_posix()
        source = page.read_text(encoding="utf8")
        if "redirect(" in source and route in {
            "/dash/developers",
            "/dash/communities/[communityuuid]",
        }:
            # These index pages only redirect to a mapped settings tab.
            continue
        if route.endswith("/[subpage]"):
            tabs = set(
                re.findall(r"""(?:subpage\s*={2,3}|key:)\s*['"]([\w-]+)['"]""", source)
            )
            assert {route.replace("[subpage]", tab) for tab in tabs} <= PAGES
            prefix = route.removesuffix("[subpage]")
            assert any(p.startswith(prefix) for p in PAGES), route
        elif route.endswith("/[assignmentuuid]"):
            tabs = re.findall(r"""selectedSubPage\s*===\s*['"]([\w-]+)['"]""", source)
            assert tabs
            assert {route + "?subpage=" + tab for tab in tabs} <= PAGES
        else:
            assert route in PAGES, route


def test_platform_dashboard_is_separate_from_organization_admin():
    platform = WEB / "app/admin"
    routes = {
        "/"
        + "/".join(
            part
            for part in page.parent.relative_to(WEB / "app").parts
            if not part.startswith("(")
        )
        for page in platform.rglob("page.tsx")
    }
    assert "/admin" in routes
    assert routes == {
        row.page
        for row in workflows.WORKFLOWS
        if row.page.startswith("/admin") and row.blocked_reason and not row.steps
    }


def test_all_suggested_steps_are_reviewed_and_usable_with_one_profile():
    ops = catalog()
    seen = set()
    actions = set()
    for row in workflows.WORKFLOWS:
        key = row.page, row.task
        assert key not in seen
        seen.add(key)
        assert bool(row.blocked_reason) != bool(row.steps)
        assert all(not ops[name].blocked_reason for name in row.steps)
        assert len({ops[name].credential for name in row.steps} - {"either"}) <= 1
        actions.update(row.steps)
    assert {name for name, op in ops.items() if op.admin_opt_in} <= actions


def test_danger_zone_lists_separate_individually_gated_actions():
    rows = workflows.search("organization danger")["items"]
    expected = {"delete_org", "wipe_org_content", "remove_all_users_from_org"}
    assert len(rows) == len(expected)
    assert {r["steps"][-1] for r in rows} == expected
    for item in rows:
        assert item["steps"] == ["get_org_by_slug", *item["admin_opt_in"]]
        assert len(item["admin_opt_in"]) == 1


@pytest.mark.parametrize(
    "query, action",
    [
        ("upload course thumbnails", "create_course_thumbnail"),
        ("course import zip", "analyze_import_package"),
        ("edit lesson", "update_activity"),
        ("library files", "create_media"),
        ("video lesson", "create_video_file_block"),
        ("sign in methods", "set_org_mfa_policy"),
        ("user groups", "create_usergroup"),
        ("grade submission", "final_grade_submission"),
        ("invite users", "invite_batch_users"),
        ("course analytics", "admin_get_course_analytics"),
        ("webhook secret", "regenerate_webhook_secret"),
        ("syllabus package", "syllabus_package_preflight"),
        ("support cases", "staff_support_queue"),
    ],
)
def test_search_by_task_or_exact_operation_name(query, action):
    assert any(action in item["steps"] for item in workflows.search(query)["items"])
    assert action in workflows.search(action, limit=1)["items"][0]["steps"]


def test_discovery_keeps_secrets_private_and_external_actions_distinct():
    token = workflows.search("create_api_token")["items"][0]
    assert (
        token["steps"]
        == token["admin_opt_in"]
        == token["private_receipts"]
        == ["create_api_token"]
    )
    feed = workflows.search("RSS feed")["items"]
    assert any(
        "podcast_feed" in item["notes"] and item["steps"] == ["get_podcast"]
        for item in feed
    )
    assert any(item["blocked_reason"] and not item["steps"] for item in feed)
    for query in (
        "live sessions",
        "audit logs",
        "MCP authorization",
        "board canvas",
        "SSO",
    ):
        row = workflows.search(query)["items"][0]
        assert row["blocked_reason"] and not row["steps"]


def test_search_pagination_is_stable_and_bounded():
    seen = []
    offset = 0
    while offset is not None:
        page = workflows.search(offset=offset, limit=31)
        assert page["total"] == len(workflows.WORKFLOWS)
        seen.extend((item["page"], item["task"]) for item in page["items"])
        offset = page["next_offset"]
    assert seen == [(w.page, w.task) for w in workflows.WORKFLOWS]
    assert workflows.search("https://invalid.invalid/") == {
        "total": 0,
        "items": [],
        "next_offset": None,
    }
    for kwargs in ({"offset": -1}, {"limit": 0}, {"limit": 51}, {"limit": True}):
        with pytest.raises(ValueError):
            workflows.search(**kwargs)
