"""Dispatch reviewed operations through the mounted Portal API and its dependencies.

No loopback sockets, credentials or API client supplied URLs. Only the isolated
native request receives the identity authenticated by MCP. Stream uploads from
locked snapshots and spool responses to bound memory use even for media.
"""

from pathlib import Path
from tempfile import TemporaryDirectory, TemporaryFile

import anyio
import httpx
from fastapi import HTTPException, Request
from fastapi.routing import iter_route_contexts
from starlette.routing import Match

from scripts import studytomy_admin_secrets as admin
from scripts.studytomy_course_import import ImportProblem, require
from scripts.studytomy_mcp_output import MAX_JSON, result
from src.db.users import APITokenUser
from src.security.auth import _RESOLVED_USER_STATE_KEY, _verify_api_token_org_boundary
from src.services.mcp import transfer_store as store
from src.services.mcp.oauth import frontend_base
from src.services.mcp.transfer_pages import transfer_link


class _Upload(httpx.AsyncByteStream):
    def __init__(self, stream):
        self.parts = iter(stream)

    async def __aiter__(self):
        while (
            chunk := await anyio.to_thread.run_sync(next, self.parts, None)
        ) is not None:
            yield chunk


class _Response(httpx.SyncByteStream):
    def __init__(self, file):
        self.file = file

    def __iter__(self):
        self.file.seek(0)
        yield from iter(lambda: self.file.read(1024**2), b"")


async def _bind(app, scope, ctx, expected):
    # Match the first actual route, including hidden/static endpoints that
    # might otherwise shadow a dynamic path parameter in the SDK snapshot.
    for route in iter_route_contexts(app.routes):
        match, child = route.matches(scope)
        if match != Match.FULL:
            continue
        require(
            route.path_format == expected, "Route differs from the reviewed operation."
        )
        token = isinstance(ctx.user, APITokenUser)
        if token:
            await _verify_api_token_org_boundary(
                Request({**scope, **child}), ctx.user, ctx.db_session
            )
        scope["state"] = {
            _RESOLVED_USER_STATE_KEY: ctx.user,
            "user": ctx.user,
            "is_api_token": token,
        }
        return
    raise ImportProblem("The selected operation is unavailable on this installation.")


def _project(who, raw, response, op, folder, schema, token):
    require(
        response.is_success,
        f"Portal returned HTTP {response.status_code}. Check access, fields and current state.",
    )
    mime = response.headers.get("content-type", "").partition(";")[0].lower()
    if op is None:
        require(
            response.status_code == 200 and mime != "text/html",
            "Expected a downloadable file.",
        )
        if schema:
            require(mime == "application/json", "Expected the API Access schema.")
    reply = httpx.Response(
        response.status_code,
        headers=response.headers,
        stream=_Response(raw),
        request=response.request,
    )
    if op and op.name in admin.ADMIN_ACTIONS:
        value = admin.result(op.name, reply, folder)
    else:
        value = result(
            reply,
            folder,
            download=op is None,
            editor_variables=bool(op and op.group == "editor-variables"),
        )
    receipt = value.pop("private_file", None)
    download = value.pop("download", None)
    if receipt or download:
        require(not token, "Use a member connection for browser downloads.")
        with (folder / (receipt or download["file"])).open("rb") as stream:
            staged = store.save_download(
                who, stream, Path(stream.name).name, bool(receipt)
            )
        link = transfer_link(who, staged["file"], bool(receipt))
        value["private_receipt" if receipt else "download"] = {
            **link,
            "bytes": staged["bytes"],
            "name": staged["name"],
            **({} if receipt else {"sha256": staged["sha256"]}),
        }
    return value


async def dispatch(ctx, who, path, *, op=None, kwargs=None, schema=False):
    app = ctx.request.scope.get("app")
    require(app is not None, "Portal transport is unavailable.")
    if op:
        expected = "/api/v1/" + op.path
    elif schema:
        expected = "/api/v1/orgs/{org_id}/api-tokens/openapi.json"
    else:
        expected = "/content/{file_path}"
    request = httpx.Request(
        op.method if op else "GET", frontend_base() + path, **(kwargs or {})
    )
    request.headers["Accept-Encoding"] = "identity"
    request.stream = _Upload(request.stream)
    with TemporaryFile() as raw, TemporaryDirectory(prefix="studytomy-mcp-") as temp:
        folder = Path(temp).resolve()
        if op and op.private_receipt:
            await anyio.to_thread.run_sync(admin.preflight, op.name, folder)
        size, limit = 0, store.MAX_FILE_BYTES

        async def native(scope, receive, send):
            await _bind(app, scope, ctx, expected)
            # Native endpoints own a separate session. Release the read-only
            # preflight transaction before waiting for that connection.
            await ctx.db_session.commit()

            async def spool(message):
                nonlocal size, limit
                if message["type"] == "http.response.start" and op:
                    mime = (
                        httpx.Headers(message["headers"])
                        .get("content-type", "")
                        .partition(";")[0]
                    )
                    if mime.endswith("json") or mime == "text/event-stream":
                        limit = MAX_JSON
                if message["type"] == "http.response.body":
                    chunk = message.get("body", b"")
                    size += len(chunk)
                    require(
                        size <= limit, "Response exceeds the hosted transfer limit."
                    )
                    if chunk:
                        await anyio.to_thread.run_sync(raw.write, chunk)
                    # ASGITransport would otherwise buffer a second copy.
                    message = {**message, "body": b""}
                await send(message)

            await app(scope, receive, spool)

        try:
            async with httpx.ASGITransport(app=native) as transport:
                response = await transport.handle_async_request(request)
                response.request = request
            return await anyio.to_thread.run_sync(
                _project,
                who,
                raw,
                response,
                op,
                folder,
                schema,
                isinstance(ctx.user, APITokenUser),
            )
        except ImportProblem, HTTPException:
            raise
        except Exception:
            # Nested validation errors and traces can include private values.
            raise HTTPException(
                502, "Portal response unconfirmed. Check the target before retrying."
            ) from None
