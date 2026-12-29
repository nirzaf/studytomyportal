"""Optional Studytomy membership requirement for private catalog courses."""

from datetime import datetime
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, StrictBool, field_validator, model_validator
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.organization_config import OrganizationConfig
from src.db.organizations import Organization
from src.db.user_organizations import UserOrganization
from src.db.usergroup_user import UserGroupUser
from src.db.usergroups import UserGroup
from src.services.orgs.stripe_sandbox import SandboxMembership
from src.services.orgs.org_config_lookup import get_session_org_config


class CourseAccessConfig(BaseModel):
    model_config = ConfigDict(extra="forbid")
    enabled: StrictBool
    pricing_url: str = Field(default="", max_length=2048)
    pro_group: str = Field(default="", max_length=128)
    plus_group: str = Field(default="", max_length=128)

    @field_validator("pricing_url")
    @classmethod
    def validate_pricing_url(cls, value: str) -> str:
        value = value.strip()
        if not value:
            return ""
        if not value.lower().startswith("https://") or "\\" in value or any(c.isspace() for c in value):
            raise ValueError("Use an absolute HTTPS pricing URL")
        url = HttpUrl(value)
        if url.username or url.password or not url.host:
            raise ValueError("Use a public pricing URL without credentials")
        return str(url)

    @model_validator(mode="after")
    def check_enabled(self):
        if self.enabled and not (self.pro_group and self.plus_group):
            raise ValueError("Select a group for each paid plan")
        if self.pro_group and self.pro_group == self.plus_group:
            raise ValueError("Select different groups for Pro and Pro Plus")
        return self


async def save_course_access(org_id: int, settings: CourseAccessConfig, db: AsyncSession):
    from src.services.orgs.cache import invalidate_org_cache, invalidate_org_config_cache

    result = (await db.execute(
        select(OrganizationConfig, Organization.slug)
        .join(Organization, Organization.id == OrganizationConfig.org_id)
        .where(OrganizationConfig.org_id == org_id)
        .with_for_update()
    )).first()
    if result is None:
        raise HTTPException(404, "Organization configuration not found")
    row, slug = result
    for group_uuid in {settings.pro_group, settings.plus_group} - {""}:
        group = (await db.execute(select(UserGroup.id).where(
            UserGroup.org_id == org_id, UserGroup.usergroup_uuid == group_uuid,
        ))).first()
        if group is None:
            raise HTTPException(400, "Select a user group from this organization")
    row.config = {**(row.config or {}), "course_access": settings.model_dump()}
    row.update_date = str(datetime.now())
    await db.commit()
    invalidate_org_config_cache(org_id)
    invalidate_org_cache(slug)
    return settings


Plan = Literal["free", "pro", "plus", "staff", "disabled"]
CREDITS = {"free": 0, "pro": 1000, "plus": 3000}


class LearnerPlan(BaseModel):
    plan: Plan
    monthly_credits: int | None
    credits_used: int | None
    pricing_url: str
    sandbox: SandboxMembership | None = None


async def learner_plan(db: AsyncSession, org_id: int, user_id: int) -> Plan:
    """Restrict existing grants only. Missing/deleted paid groups grant nothing."""
    from src.security.org_auth import is_org_admin

    row = await get_session_org_config(db, org_id)
    policy = (row.config or {}).get("course_access") if row else None
    if not policy or policy.get("enabled") is False:
        return "disabled"
    if not user_id:
        return "free"
    if await is_org_admin(user_id, org_id, db):
        return "staff"
    groups = {policy.get("plus_group"), policy.get("pro_group")} - {None, ""}
    if groups:
        joined = set((await db.execute(
            select(UserGroup.usergroup_uuid)
            .join(UserGroupUser, UserGroup.id == UserGroupUser.usergroup_id)
            .join(UserOrganization, UserOrganization.user_id == UserGroupUser.user_id)
            .where(
                UserGroup.org_id == org_id,
                UserGroup.usergroup_uuid.in_(groups),
                UserGroupUser.org_id == org_id,
                UserGroupUser.user_id == user_id,
                UserOrganization.org_id == org_id,
            )
        )).scalars().all())
        if policy.get("plus_group") in joined:
            return "plus"
        if policy.get("pro_group") in joined:
            return "pro"
    return "free"


async def my_plan(db: AsyncSession, org_id: int, user_id: int) -> LearnerPlan:
    from src.security.org_auth import require_org_membership
    from src.security.features_utils.learner_credits import used_credits

    await require_org_membership(user_id, org_id, db)
    plan = await learner_plan(db, org_id, user_id)
    row = await get_session_org_config(db, org_id)
    policy = (row.config or {}).get("course_access") if row else None
    return LearnerPlan(
        plan=plan, monthly_credits=CREDITS.get(plan),
        credits_used=used_credits(org_id, user_id) if plan in ("pro", "plus") else None,
        pricing_url=(policy or {}).get("pricing_url") or "",
    )
