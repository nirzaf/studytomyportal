"""Exercise the browser picker through ASGI with a real local grant and store."""

import hashlib
import json
import re
import time
from dataclasses import replace
from types import SimpleNamespace

import httpx
import pytest
from fastapi import FastAPI, HTTPException

from src.db.mcp_oauth import MCPOAuthClient, MCPOAuthGrant
from src.db.users import APITokenUser
from src.security.mcp_auth import MCPPrincipal
from src.services.ai.tools import ToolRegistry, run_tool
from src.services.mcp import oauth, server
from src.services.mcp import transfer_pages as pages
from src.services.mcp import transfer_store as store
from src.tests.services.test_mcp_approvals import FakeRedis

ORIGIN = "https://portal.test"
HEADERS = {"Origin": ORIGIN, "X-Studytomy-Transfer": "1"}
NAME = "Lesson 7.MP4"
DATA = b"\x00\x00\x00\x18ftypmp42" + bytes(range(256))
SHA = hashlib.sha256(DATA).hexdigest()


@pytest.fixture
async def browser(tmp_path, db, org, admin_user, monkeypatch):
    redis = FakeRedis()
    monkeypatch.setattr(store, "ROOT", tmp_path.resolve() / "staging")
    monkeypatch.setattr(pages, "get_redis_client", lambda: redis)
    monkeypatch.setattr(oauth, "frontend_base", lambda: ORIGIN)
    monkeypatch.setattr(server, "mcp_allowed", lambda config: True)
    client = MCPOAuthClient(
        client_id="client_test",
        client_name="Classroom <script> & files",
        created_at=int(time.time()),
    )
    db.add(client)
    await db.commit()
    grant = MCPOAuthGrant(
        user_id=admin_user.id,
        org_id=org.id,
        grant_uuid="grant_test",
        scope=" ".join(oauth.SUPPORTED_SCOPES),
        client_id=client.client_id,
        created_at=int(time.time()),
    )
    db.add(grant)
    await db.commit()
    principal = MCPPrincipal(
        user=admin_user,
        org_id=org.id,
        scopes=frozenset(grant.scope.split()),
        kind="oauth",
        grant_uuid=grant.grant_uuid,
    )
    ctx = server.tool_context(principal, org, db)
    registry = ToolRegistry()
    registry.register_all(pages.SPECS)
    app = FastAPI()
    app.include_router(pages.router)
    state = SimpleNamespace(
        user=admin_user,
        grant=grant,
        db=db,
        redis=redis,
        ctx=ctx,
        registry=registry,
        app=app,
    )
    app.dependency_overrides[pages.get_current_user] = lambda: state.user
    app.dependency_overrides[pages.get_db_session] = lambda: db
    result = await run_tool(registry, "open_upload_page", {}, ctx)
    assert result.status == "executed", result.reason
    state.url = result.result["url"]
    assert result.result["expires_in"] == store.TTL_SECONDS
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url=ORIGIN
    ) as client:
        state.http = client
        yield state


async def test_picker_html_is_private_escapes_client_and_uses_a_fresh_nonce(browser):
    assert re.fullmatch(ORIGIN + pages.PREFIX + "/[a-f0-9]{48}", browser.url)
    assert not browser.app.openapi()["paths"]
    response = await browser.http.get(browser.url)
    assert response.status_code == 200
    assert "no-store" in response.headers["cache-control"]
    assert response.headers["referrer-policy"] == "no-referrer"
    assert response.headers["x-frame-options"] == "DENY"
    csp = response.headers["content-security-policy"]
    assert "default-src 'none'" in csp and "connect-src 'self'" in csp
    nonce = re.search(r"script-src 'nonce-([^']+)'", csp)[1]
    assert f'<script nonce="{nonce}">' in response.text
    assert f'<style nonce="{nonce}">' in response.text
    assert '<input id="files" type="file" multiple' in response.text
    assert "Classroom &lt;script&gt; &amp; files" in response.text
    assert "Classroom <script>" not in response.text
    assert browser.grant.grant_uuid not in response.text
    assert nonce not in (await browser.http.get(browser.url)).text


async def test_browser_round_trip_to_mcp_listing_and_verified_read(browser):
    async def post(step, **kwargs):
        return await browser.http.post(
            browser.url + "/" + step, headers=HEADERS, **kwargs
        )

    started = await post("begin", content=json.dumps({"name": NAME, "size": len(DATA)}))
    assert started.status_code == 200, started.text
    assert started.json()["chunk_bytes"] == store.CHUNK_BYTES
    file = started.json()["file"]
    assert re.fullmatch(store.UPLOAD_PATTERN, file)
    for offset, chunk in ((0, DATA[:70]), (70, DATA[70:])):
        sent = await post(
            "chunk", params={"file": file, "offset": offset}, content=chunk
        )
        assert sent.json()["offset"] == offset + len(chunk)
    assert not store.list_files(store.owner(browser.ctx))["items"]
    done = await post("finish", params={"file": file})
    assert done.status_code == 200
    listed = await run_tool(browser.registry, "list_upload_files", {}, browser.ctx)
    assert listed.result["items"] == [done.json()]
    assert done.json()["sha256"] == SHA and done.json()["name"] == NAME
    with store.open_upload(store.owner(browser.ctx), file, SHA) as (_, stream):
        assert stream.read() == DATA
    assert (await post("discard", params={"file": file})).json() == {"discarded": True}
    assert not store.list_files(store.owner(browser.ctx))["items"]


async def test_picker_refuses_another_member_and_header_credentials(
    browser, regular_user
):
    url = browser.url
    browser.user = regular_user
    assert (await browser.http.get(url)).status_code == 403
    response = await browser.http.post(
        url + "/begin", headers=HEADERS, json={"name": NAME, "size": 1}
    )
    assert response.status_code == 403
    browser.user = browser.ctx.user
    assert (
        await browser.http.get(url, headers={"Authorization": "Bearer ignored"})
    ).status_code == 401
    browser.user = APITokenUser(
        org_id=browser.ctx.org.id, created_by_user_id=browser.ctx.user.id
    )
    assert (await browser.http.get(url)).status_code == 401
    result = await run_tool(
        browser.registry,
        "open_upload_page",
        {},
        replace(browser.ctx, user=browser.user),
    )
    assert result.denied_code == "not_for_api_tokens"
    with pytest.raises(HTTPException):
        pages.transfer_link(
            replace(store.owner(browser.ctx), scope_key="mcp:api_token:one")
        )


async def test_revocation_and_scope_change_stop_active_upload(browser):
    started = await browser.http.post(
        browser.url + "/begin", headers=HEADERS, json={"name": NAME, "size": 1}
    )
    assert started.status_code == 200
    browser.grant.scope = oauth.SCOPE_READ
    await browser.db.commit()
    assert (await browser.http.get(browser.url)).status_code == 403
    browser.grant.scope = " ".join(oauth.SUPPORTED_SCOPES)
    browser.grant.revoked_at = int(time.time())
    await browser.db.commit()
    assert (await browser.http.get(browser.url)).status_code == 403
    sent = await browser.http.post(
        browser.url + "/chunk",
        headers=HEADERS,
        params={"file": started.json()["file"], "offset": 0},
        content=b"x",
    )
    assert sent.status_code == 403


async def test_expired_and_unknown_picker_links_and_disabled_mcp(browser, monkeypatch):
    assert (await browser.http.get(pages.PREFIX + "/bad-key")).status_code == 404
    monkeypatch.setattr(server, "mcp_allowed", lambda config: False)
    assert (await browser.http.get(browser.url)).status_code == 403
    browser.redis.data.clear()
    assert (await browser.http.get(browser.url)).status_code == 410
    monkeypatch.setattr(pages, "get_redis_client", lambda: None)
    assert (await browser.http.get(browser.url)).status_code == 503


async def test_origin_and_explicit_request_header_required_before_staging(browser):
    for headers in (
        {},
        {"Origin": ORIGIN},
        {"X-Studytomy-Transfer": "1"},
        {**HEADERS, "Origin": "https://portal.test.invalid"},
        {**HEADERS, "X-Studytomy-Transfer": "0"},
    ):
        result = await browser.http.post(
            browser.url + "/begin", headers=headers, json={"name": NAME, "size": 1}
        )
        assert result.status_code == 403
    assert not store.ROOT.exists()


async def test_browser_validates_inputs_and_body_limit(browser, monkeypatch):
    monkeypatch.setattr(store, "CHUNK_BYTES", 4)
    for request in (
        {"name": "../notes.pdf", "size": 3},
        {"name": NAME, "size": 0},
        {"name": NAME, "size": True},
        {"name": NAME, "size": store.MAX_FILE_BYTES + 1},
        {"name": NAME, "size": 1, "org_id": 2},
        {"name": NAME, "size": 1, "sha256": "bad"},
    ):
        response = await browser.http.post(
            browser.url + "/begin", headers=HEADERS, json=request
        )
        assert response.status_code == 400
    for step, body in (("begin", b"x" * 4097), ("chunk", b"abcde")):
        response = await browser.http.post(
            browser.url + "/" + step, headers=HEADERS, content=body
        )
        assert response.status_code == 413
    for step in ("chunk", "discard", "finish", "invalid"):
        response = await browser.http.post(
            browser.url + "/" + step,
            headers=HEADERS,
            params={"file": "../bad.pdf"},
            content=b"x",
        )
        assert response.status_code == 404


async def test_private_receipt_rechecks_admin_grant_and_account(browser, regular_user):
    who = store.owner(browser.ctx)
    receipt = store.save_download(
        who, b"private-receipt", "setup receipt.json", sensitive=True
    )
    link = pages.transfer_link(who, receipt["file"], sensitive=True)
    assert link["expires_in"] == store.RECEIPT_TTL_SECONDS
    assert receipt["file"] not in link["url"] and "private-receipt" not in str(link)
    url = link["url"]
    response = await browser.http.get(url)
    assert response.status_code == 200 and response.content == b"private-receipt"
    assert "no-store" in response.headers["cache-control"]
    assert response.headers["content-type"] == "application/octet-stream"
    assert response.headers["content-disposition"].startswith("attachment;")
    assert (await browser.http.post(url + "/begin", headers=HEADERS)).status_code == 403
    browser.user = regular_user
    assert (await browser.http.get(url)).status_code == 403
    browser.user = browser.ctx.user
    browser.grant.scope = " ".join(oauth.DEFAULT_SCOPES)
    await browser.db.commit()
    assert (await browser.http.get(url)).status_code == 403
