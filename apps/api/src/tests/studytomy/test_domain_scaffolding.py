"""Use temporary modules only. The scaffold must not register a live endpoint."""

import runpy
import sys
from types import ModuleType

import pytest
from fastapi import FastAPI, HTTPException

from scripts.new_studytomy_domain import create_domain


@pytest.fixture
def source(tmp_path):
    for folder in ("routers", "services", "tests"):
        (tmp_path / folder / "studytomy").mkdir(parents=True)
    return tmp_path


@pytest.mark.parametrize("name", ["../existing", "class", "bad-name", "a.b", ""])
def test_rejects_non_module_names(source, name):
    with pytest.raises(ValueError):
        create_domain(name, source)
    assert not list(source.rglob("*.py"))


def test_existing_service_is_never_replaced(source):
    service = source / "services" / "studytomy" / "lesson_notes.py"
    service.write_text("existing")
    with pytest.raises(FileExistsError):
        create_domain("lesson_notes", source)
    assert service.read_text() == "existing"
    assert list(source.rglob("*.py")) == [service]


async def test_scaffold_is_typed_and_denies_access_by_default(
    source, monkeypatch, db, org, other_org, regular_user
):
    router, service, test = create_domain("lesson_notes", source)
    name = "src.services.studytomy.lesson_notes"
    module = ModuleType(name)
    monkeypatch.setitem(sys.modules, name, module)
    module.__dict__.update(runpy.run_path(str(service), run_name=name))
    app = FastAPI()
    app.include_router(runpy.run_path(str(router))["router"])
    route = app.openapi()["paths"]["/orgs/{org_uuid}/lesson-notes"]["get"]
    assert route["responses"]["200"]["content"]["application/json"]["schema"] == {
        "$ref": "#/components/schemas/LessonNotesRead"
    }
    await runpy.run_path(str(test))["test_lesson_notes_rejects_other_organization"](
        db, other_org, regular_user
    )
    with pytest.raises(HTTPException) as error:
        await module.read_lesson_notes(db, org, regular_user)
    assert error.value.status_code == 403
