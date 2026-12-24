"""Create an unregistered, session-only domain. Never edit an existing module."""

import argparse
import keyword
import re
from pathlib import Path

ROUTER = '''"""Session-only routes for {name}."""

from fastapi import APIRouter, Response

from src.routers.studytomy.dependencies import Session, SessionUser, resolve_organization
from src.routers.studytomy.private_route import PRIVATE_HEADERS, PrivateStudytomyRoute
from src.services.studytomy.{name} import {model}Read, read_{name}

router = APIRouter(route_class=PrivateStudytomyRoute)


@router.get("/orgs/{{org_uuid}}/{slug}", response_model={model}Read)
async def api_read_{name}(
    org_uuid: str, response: Response, actor: SessionUser, db: Session
) -> {model}Read:
    response.headers.update(PRIVATE_HEADERS)
    organization = await resolve_organization(org_uuid, db)
    return await read_{name}(db, organization, actor)
'''

SERVICE = '''"""Replace the denial only after defining and testing resource permissions."""

from pydantic import BaseModel, ConfigDict
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.organizations import Organization
from src.db.users import PublicUser
from src.security.org_auth import require_org_membership
from src.services.studytomy.errors import studytomy_http_error


class {model}Read(BaseModel):
    model_config = ConfigDict(extra="forbid")


async def read_{name}(
    db: AsyncSession, organization: Organization, actor: PublicUser
) -> {model}Read:
    if organization.id is None:
        raise studytomy_http_error(404, "ORG_NOT_FOUND", "Organization not found")
    await require_org_membership(actor.id, organization.id, db)
    raise studytomy_http_error(403, "ACCESS_DENIED", "Access denied")
'''

TEST = """import pytest
from fastapi import HTTPException

from src.services.studytomy.{name} import read_{name}


async def test_{name}_rejects_other_organization(db, other_org, regular_user):
    with pytest.raises(HTTPException) as error:
        await read_{name}(db, other_org, regular_user)
    assert error.value.status_code == 403
"""


def create_domain(name: str, root: Path) -> list[Path]:
    if not re.fullmatch(r"[a-z][a-z0-9]*(?:_[a-z0-9]+)*", name) or keyword.iskeyword(
        name
    ):
        raise ValueError("Use a lowercase Python module name such as lesson_notes.")
    modules = {
        root / "routers" / "studytomy" / f"{name}.py": ROUTER,
        root / "services" / "studytomy" / f"{name}.py": SERVICE,
        root / "tests" / "studytomy" / f"test_{name}.py": TEST,
    }
    for path in modules:
        if path.exists() or path.is_symlink():
            raise FileExistsError(f"Domain already exists at {path}")
    model = "".join(word.title() for word in name.split("_"))
    for path, template in modules.items():
        with path.open("x", encoding="utf-8") as output:
            output.write(
                template.format(name=name, slug=name.replace("_", "-"), model=model)
            )
    return list(modules)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("name")
    args = parser.parse_args()
    try:
        paths = create_domain(args.name, Path(__file__).resolve().parents[1] / "src")
    except (ValueError, OSError) as error:
        parser.error(str(error))
    for path in paths:
        print(path)
    print(
        "Define the permissions and response, test, register, then run bun run sdk:generate."
    )


if __name__ == "__main__":
    main()
