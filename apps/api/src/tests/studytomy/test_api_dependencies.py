"""Regression coverage for shared FastAPI request boundaries."""

from contextlib import aclosing, asynccontextmanager

import pytest
from fastapi import HTTPException

from src.core.events import database
from src.routers.studytomy.dependencies import resolve_organization
from src.services.studytomy.errors import studytomy_http_error


async def test_organization_resolution_retains_missing_org_error(db, org):
    assert await resolve_organization(org.org_uuid, db) is org
    with pytest.raises(HTTPException) as error:
        await resolve_organization("missing", db)
    assert (error.value.status_code, error.value.detail) == (
        404,
        "Organization not found",
    )


async def test_request_session_closes_on_early_exit(monkeypatch):
    closed = []

    @asynccontextmanager
    async def session_factory():
        marker = object()
        try:
            yield marker
        finally:
            closed.append(marker)

    monkeypatch.setattr(database, "_async_session_factory", session_factory)
    async with aclosing(database.get_db_session()) as dependency:
        marker = await anext(dependency)
        assert not closed
    assert closed == [marker]


def test_studytomy_error_detail_keeps_optional_fields_and_copies_input():
    fields = {"name": "missing"}
    error = studytomy_http_error(422, "INVALID", "Check the name", field_errors=fields)
    fields.clear()
    assert error.status_code == 422
    assert error.detail == {
        "code": "INVALID",
        "message": "Check the name",
        "field_errors": {"name": "missing"},
    }
