"""Shared request dependencies for authenticated Studytomy routes."""

from typing import Annotated

from fastapi import Depends, HTTPException
from sqlmodel import col, select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.core.events.database import get_db_session
from src.db.organizations import Organization
from src.db.users import PublicUser
from src.security.api_token_utils import get_authenticated_non_api_token_user

Session = Annotated[AsyncSession, Depends(get_db_session)]
SessionUser = Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)]


async def resolve_organization(org_uuid: str, db_session: Session) -> Organization:
    """Look up the tenant. Each use case must still check authorization."""
    result = await db_session.execute(
        select(Organization).where(col(Organization.org_uuid) == org_uuid)
    )
    organization = result.scalars().first()
    if organization is None:
        raise HTTPException(status_code=404, detail="Organization not found")
    return organization
