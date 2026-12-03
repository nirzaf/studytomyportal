"""Project approved native path drafts through the managed learner access boundary."""

from datetime import UTC, datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, model_validator
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.paths import Path
from src.db.studytomy.education import StudyCourseRelease
from src.db.studytomy.governance import StudyBusinessEvent, StudyPolicyBody
from src.db.users import PublicUser
from src.services.studytomy.access_policy import ManagedReleaseOverview, _authorized_learner, _available_learner_releases
from src.services.studytomy.errors import studytomy_http_error
from src.services.studytomy.idempotency import canonical_request_hash
from src.services.studytomy.prerequisites import ResourceUUID


class _CourseSlot(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    course_uuid: ResourceUUID
    required: bool


class _PathApproval(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    path_uuid: ResourceUUID
    title: Annotated[str, Field(min_length=1, max_length=200)]
    sequential: bool
    electives_required: Annotated[int, Field(ge=0, le=40)]
    courses: Annotated[list[_CourseSlot], Field(min_length=1, max_length=40)]

    @model_validator(mode="after")
    def check_course_requirements(self):
        if len({course.course_uuid for course in self.courses}) != len(self.courses):
            raise ValueError("A course can only appear once.")
        electives = sum(not course.required for course in self.courses)
        if self.electives_required > electives or (electives == len(self.courses) and self.electives_required == 0):
            raise ValueError("A path requires a valid completion goal.")
        return self


_PATHS = TypeAdapter(Annotated[list[_PathApproval], Field(max_length=20)])


def _approved_paths(body: StudyPolicyBody) -> list[_PathApproval]:
    schedule = body.specified_value("release_schedule")
    if not isinstance(schedule, dict) or "managed_learning_paths" not in schedule:
        return []
    paths = _PATHS.validate_python(schedule["managed_learning_paths"])
    if len({path.path_uuid for path in paths}) != len(paths):
        raise ValueError("Each path requires one approved course order.")
    return paths


def _matches_shell(path: _PathApproval, shell: Path) -> bool:
    return (shell.name, shell.sequential, shell.electives_required) == (
        path.title, path.sequential, path.electives_required,
    )


async def _private_path_shells(
    db: AsyncSession, org_id: int, paths: list[_PathApproval],
) -> dict[str, Path]:
    return {row.path_uuid: row for row in (await db.exec(select(Path).where(
        Path.org_id == org_id, Path.public.is_(False), Path.published.is_(False),
        Path.path_uuid.in_({path.path_uuid for path in paths}),
    ))).all()}


async def validate_managed_path_approval(db: AsyncSession, org_id: int, body: StudyPolicyBody) -> None:
    try:
        paths = _approved_paths(body)
    except ValueError as error:
        raise studytomy_http_error(
            422, "MANAGED_PATH_CONFIGURATION_INVALID",
            "Learning paths need unique course entries and a valid completion goal.",
        ) from error
    if not paths:
        return
    shells = await _private_path_shells(db, org_id, paths)
    if any(path.path_uuid not in shells or not _matches_shell(path, shells[path.path_uuid]) for path in paths):
        raise studytomy_http_error(
            422, "MANAGED_PATH_DRAFT_MISMATCH",
            "Review the saved private path draft, including its title and progression rules.",
        )
    course_ids = {slot.course_uuid for path in paths for slot in path.courses}
    courses = (await db.exec(select(Course.course_uuid).where(
        Course.org_id == org_id, Course.studytomy_managed.is_(True), Course.course_uuid.in_(course_ids),
    ))).all()
    if set(courses) != course_ids:
        raise studytomy_http_error(
            422, "MANAGED_PATH_COURSE_UNAVAILABLE",
            "Every course must be a managed course in this organization.",
        )


class ManagedPathSlot(BaseModel):
    required: bool
    completed: bool
    locked: bool
    release: ManagedReleaseOverview | None


class ManagedPathRead(BaseModel):
    path_uuid: str
    title: str
    courses: list[ManagedPathSlot]
    required_done: int
    required_total: int
    electives_done: int
    electives_required: int
    completed: bool


def _project_path(
    path: _PathApproval, releases: dict[str, ManagedReleaseOverview], completed: set[str],
) -> ManagedPathRead:
    courses = []
    behind_required = False
    for slot in path.courses:
        release = releases.get(slot.course_uuid)
        done = release is not None and release.release_uuid in completed
        courses.append(ManagedPathSlot(
            required=slot.required, completed=done, locked=path.sequential and behind_required and not done,
            release=release,
        ))
        behind_required |= slot.required and not done
    required_done = sum(slot.required and slot.completed for slot in courses)
    required_total = sum(slot.required for slot in courses)
    electives_done = sum(not slot.required and slot.completed for slot in courses)
    return ManagedPathRead(
        path_uuid=path.path_uuid, title=path.title, courses=courses, required_done=required_done,
        required_total=required_total, electives_done=electives_done, electives_required=path.electives_required,
        completed=required_done == required_total and electives_done >= path.electives_required,
    )


async def list_my_managed_paths(
    db: AsyncSession, org: Organization, actor: PublicUser,
) -> list[ManagedPathRead]:
    now = datetime.now(UTC)
    profile, progression, _ = await _authorized_learner(db, org, actor, now)
    try:
        approved = _approved_paths(StudyPolicyBody.model_validate(progression.body))
    except ValueError as error:
        raise studytomy_http_error(409, "MANAGED_PATH_CONFIGURATION_INVALID", "Learning path settings need review.") from error
    if not approved:
        return []
    shells = await _private_path_shells(db, org.id, approved)
    paths = [
        path for path in approved
        if (shell := shells.get(path.path_uuid)) is not None and _matches_shell(path, shell)
    ]
    if not paths:
        return []
    planned_courses = {slot.course_uuid for path in paths for slot in path.courses}
    rows = (await db.execute(_available_learner_releases(org.id, profile.id, now).where(
        StudyCourseRelease.course_uuid.in_(planned_courses), StudyCourseRelease.progression_policy_id == progression.id,
    ).order_by(StudyCourseRelease.id.desc()))).scalars()
    releases: dict[str, ManagedReleaseOverview] = {}
    digests: dict[str, str] = {}
    for row in rows:
        if row.course_uuid in releases or canonical_request_hash(row.snapshot) != row.snapshot_sha256:
            continue
        course = row.snapshot.get("course")
        name = course.get("name") if isinstance(course, dict) else None
        if isinstance(name, str) and name.strip():
            releases[row.course_uuid] = ManagedReleaseOverview(course_uuid=row.course_uuid, release_uuid=row.uuid, name=name)
            digests[row.uuid] = row.snapshot_sha256
    if not releases:
        return []
    events = (await db.exec(select(StudyBusinessEvent).where(
        StudyBusinessEvent.org_id == org.id, StudyBusinessEvent.actor_user_id == actor.id,
        StudyBusinessEvent.action == "studytomy.course.completion_recorded",
        StudyBusinessEvent.resource_kind == "course_release", StudyBusinessEvent.resource_uuid.in_(digests),
    ))).all()
    completed = {
        event.resource_uuid for event in events if event.policy_refs == [progression.id]
        and (event.after_state or {}).get("source_snapshot_digest") == digests[event.resource_uuid]
    }
    return [_project_path(path, releases, completed) for path in paths
            if any(slot.course_uuid in releases for slot in path.courses)]
