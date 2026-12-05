"""Authenticated intake for managed-course draft source files."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, Request, Response, UploadFile
from pydantic import Field, ValidationError
from sqlmodel.ext.asyncio.session import AsyncSession

from src.core.events.database import get_db_session
from src.db.courses.activities import ActivitySubTypeEnum
from src.db.users import PublicUser
from src.routers.studytomy.private_route import PRIVATE_HEADERS, PrivateStudytomyRoute
from src.security.api_token_utils import get_authenticated_non_api_token_user
from src.services.studytomy.grounding import (
    DraftMaterialPage, DraftMaterialReceipt, GroundedLessonPreview, GroundedLessonRequest, GroundedQuizPreview,
    GroundedLessonSave, GroundedLessonSources, GroundedQuizSave, GroundedQuizSources,
    SaveGroundedLessonRequest, SaveGroundedQuizRequest, SourceProvenance,
    authorize_draft_material_lesson, preview_grounded_lesson,
    preview_grounded_quiz, read_grounded_lesson_sources, read_grounded_quiz_sources, revoke_draft_material, save_grounded_lesson,
    list_draft_materials, save_grounded_quiz, upload_draft_material,
)

from src.services.studytomy.media_templates import (
    EquivalentFractionsParameters,
    TriangleAreaParameters,
    build_equivalent_fractions_project,
    build_media_template_project,
    media_templates_enabled,
    media_template_definition,
)

from src.services.studytomy.media_templates.attachment import (
    FractionVideoAttachment,
    RenderedVideoDraft,
    TriangleAreaVideoAttachment,
    attach_fraction_video,
    attach_triangle_area_video,
)
from src.services.studytomy.media_templates.render import render_fraction_project, render_triangle_area_project

router = APIRouter(route_class=PrivateStudytomyRoute)
_LESSON = "/orgs/{org_uuid}/courses/{course_uuid}/lessons/{lesson_uuid}"


class EquivalentFractionsDownload(EquivalentFractionsParameters):
    expected_current_version: Annotated[int, Field(strict=True, ge=1)] | None = None


class TriangleAreaDownload(TriangleAreaParameters):
    expected_current_version: Annotated[int, Field(strict=True, ge=1)] | None = None


@router.post(
    _LESSON + "/media-templates/equivalent-fractions",
    summary="Download or render an equivalent-fractions animation project for a private draft",
    response_class=Response,
    responses={200: {"content": {"application/zip": {}}}},
)
async def download_equivalent_fractions_project(
    org_uuid: str, course_uuid: str, lesson_uuid: str, request: Request,
    command: EquivalentFractionsDownload,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    render: bool = False,
    narrate: bool = False,
) -> Response:
    if not media_templates_enabled():
        raise HTTPException(404, "Educational media templates are unavailable.")
    if narrate and not render:
        raise HTTPException(422, "Narration is available when rendering a video.")
    _, lesson = await authorize_draft_material_lesson(db, request, actor, org_uuid, course_uuid, lesson_uuid)
    if lesson.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE:
        raise HTTPException(404, "Animation templates are available for draft pages.")
    activity_uuid, activity_version = lesson.activity_uuid, lesson.current_version
    if command.expected_current_version is not None and command.expected_current_version != activity_version:
        raise HTTPException(409, "This lesson changed. Reload the editor before downloading the project.")
    parameters = EquivalentFractionsParameters(
        numerator=command.numerator, denominator=command.denominator, scale=command.scale,
    )
    await db.rollback()
    project = build_equivalent_fractions_project(
        parameters, activity_uuid=activity_uuid, activity_version=activity_version,
    )
    filename = "equivalent-fractions.zip"
    if render:
        project = await render_fraction_project(project, narrate=narrate)
        # Membership roles are memoized per session, including across rollbacks.
        # Start a new session so revocation during rendering is observed.
        async with AsyncSession(bind=db.bind) as fresh_db:
            _, current = await authorize_draft_material_lesson(
                fresh_db, request, actor, org_uuid, course_uuid, lesson_uuid, fresh_permissions=True,
            )
            if (
                current.current_version != activity_version
                or current.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE
            ):
                raise HTTPException(409, "This lesson changed during rendering. Reload the editor and try again.")
        filename = "equivalent-fractions-render.zip"
    return Response(
        project, media_type="application/zip",
        headers={
            **PRIVATE_HEADERS,
            "Content-Disposition": f'attachment; filename="{filename}"',
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.post(
    _LESSON + "/media-templates/equivalent-fractions/attach",
    status_code=201,
    summary="Create a hosted video draft in the same chapter from a rendered template",
)
async def attach_equivalent_fractions_video(
    org_uuid: str, course_uuid: str, lesson_uuid: str, request: Request, response: Response,
    command: FractionVideoAttachment,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    key: Annotated[str, Header(alias="Idempotency-Key", min_length=1, max_length=255)],
) -> RenderedVideoDraft:
    if not media_templates_enabled():
        raise HTTPException(404, "Educational media templates are unavailable.")
    result = await attach_fraction_video(db, request, actor, org_uuid, course_uuid, lesson_uuid, command, key)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post(
    _LESSON + "/media-templates/triangle-area",
    summary="Download or render a triangle-area animation project for a private draft",
    response_class=Response,
    responses={200: {"content": {"application/zip": {}}}},
)
async def download_triangle_area_project(
    org_uuid: str, course_uuid: str, lesson_uuid: str, request: Request,
    command: TriangleAreaDownload,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    render: bool = False,
    narrate: bool = False,
) -> Response:
    if not media_templates_enabled():
        raise HTTPException(404, "Educational media templates are unavailable.")
    if narrate and not render:
        raise HTTPException(422, "Narration is available when rendering a video.")
    _, lesson = await authorize_draft_material_lesson(db, request, actor, org_uuid, course_uuid, lesson_uuid)
    if lesson.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE:
        raise HTTPException(404, "Animation templates are available for draft pages.")
    activity_uuid, activity_version = lesson.activity_uuid, lesson.current_version
    if command.expected_current_version is not None and command.expected_current_version != activity_version:
        raise HTTPException(409, "This lesson changed. Reload the editor before downloading the project.")
    parameters = TriangleAreaParameters(
        base=command.base, perpendicular_height=command.perpendicular_height,
    )
    await db.rollback()
    project = build_media_template_project(
        {"template": "triangle-area", "parameters": parameters.model_dump()},
        activity_uuid=activity_uuid,
        activity_version=activity_version,
    )
    definition = media_template_definition("triangle-area")
    filename = definition.download_filename
    if render:
        project = await render_triangle_area_project(project, narrate=narrate)
        async with AsyncSession(bind=db.bind) as fresh_db:
            _, current = await authorize_draft_material_lesson(
                fresh_db, request, actor, org_uuid, course_uuid, lesson_uuid, fresh_permissions=True,
            )
            if (
                current.current_version != activity_version
                or current.activity_sub_type != ActivitySubTypeEnum.SUBTYPE_DYNAMIC_PAGE
            ):
                raise HTTPException(409, "This lesson changed during rendering. Reload the editor and try again.")
        filename = definition.rendered_filename
    return Response(
        project, media_type="application/zip",
        headers={
            **PRIVATE_HEADERS,
            "Content-Disposition": f'attachment; filename="{filename}"',
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.post(
    _LESSON + "/media-templates/triangle-area/attach",
    status_code=201,
    summary="Create a hosted triangle-area video draft in the same chapter",
)
async def attach_triangle_area_video_draft(
    org_uuid: str, course_uuid: str, lesson_uuid: str, request: Request, response: Response,
    command: TriangleAreaVideoAttachment,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    key: Annotated[str, Header(alias="Idempotency-Key", min_length=1, max_length=255)],
) -> RenderedVideoDraft:
    if not media_templates_enabled():
        raise HTTPException(404, "Educational media templates are unavailable.")
    result = await attach_triangle_area_video(db, request, actor, org_uuid, course_uuid, lesson_uuid, command, key)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get(_LESSON + "/draft-sources")
async def list_sources(
    org_uuid: str, course_uuid: str, lesson_uuid: str, request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    after: UUID | None = None,
) -> DraftMaterialPage:
    materials = await list_draft_materials(db, request, actor, org_uuid, course_uuid, lesson_uuid, after)
    response.headers.update(PRIVATE_HEADERS)
    return materials


@router.post(_LESSON + "/draft-sources", status_code=201)
async def upload_source(
    org_uuid: str, course_uuid: str, lesson_uuid: str, request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    file: Annotated[UploadFile, File()],
    parent_book_title: Annotated[str | None, Form()] = None,
    publisher_authority: Annotated[str | None, Form()] = None,
    syllabus_edition: Annotated[str | None, Form()] = None,
    source_revision: Annotated[str | None, Form()] = None,
    resource_type: Annotated[str | None, Form()] = None,
    source_language: Annotated[str | None, Form()] = None,
    printed_page_range: Annotated[str | None, Form()] = None,
    physical_page_offset: Annotated[int | None, Form()] = None,
    rights_status: Annotated[str | None, Form()] = None,
) -> DraftMaterialReceipt:
    raw_provenance = {
        "parent_book_title": parent_book_title,
        "publisher_authority": publisher_authority,
        "syllabus_edition": syllabus_edition,
        "source_revision": source_revision,
        "resource_type": resource_type,
        "source_language": source_language,
        "printed_page_range": printed_page_range,
        "physical_page_offset": physical_page_offset,
        "rights_status": rights_status,
    }
    provided = {
        key: value
        for key, value in raw_provenance.items()
        if value is not None and (not isinstance(value, str) or value.strip() != "")
    }
    source_provenance: SourceProvenance | None = None
    if provided:
        try:
            source_provenance = SourceProvenance.model_validate(provided)
        except ValidationError as exc:
            raise HTTPException(
                422,
                f"Invalid source provenance metadata: {exc.errors()[0].get('msg', 'validation failed')}",
            ) from None
    receipt = await upload_draft_material(
        db,
        request,
        actor,
        org_uuid,
        course_uuid,
        lesson_uuid,
        file,
        source_provenance=source_provenance,
    )
    await db.commit()
    response.headers.update(PRIVATE_HEADERS)
    return receipt


@router.post(_LESSON + "/grounded-lesson-preview")
async def preview_lesson(
    org_uuid: str, course_uuid: str, lesson_uuid: str,
    command: GroundedLessonRequest, request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> GroundedLessonPreview:
    draft = await preview_grounded_lesson(db, request, actor, org_uuid, course_uuid, lesson_uuid, command)
    response.headers.update(PRIVATE_HEADERS)
    return draft


@router.post(_LESSON + "/grounded-quiz-preview")
async def preview_quiz(
    org_uuid: str, course_uuid: str, lesson_uuid: str,
    command: GroundedLessonRequest, request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> GroundedQuizPreview:
    draft = await preview_grounded_quiz(db, request, actor, org_uuid, course_uuid, lesson_uuid, command)
    response.headers.update(PRIVATE_HEADERS)
    return draft


@router.post(_LESSON + "/grounded-lesson-draft")
async def save_lesson(
    org_uuid: str, course_uuid: str, lesson_uuid: str,
    command: SaveGroundedLessonRequest, request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> GroundedLessonSave:
    saved = await save_grounded_lesson(db, request, actor, org_uuid, course_uuid, lesson_uuid, command)
    response.headers.update(PRIVATE_HEADERS)
    return saved


@router.get(_LESSON + "/grounded-lesson-sources")
async def lesson_sources(
    org_uuid: str, course_uuid: str, lesson_uuid: str, request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> GroundedLessonSources:
    sources = await read_grounded_lesson_sources(db, request, actor, org_uuid, course_uuid, lesson_uuid)
    response.headers.update(PRIVATE_HEADERS)
    return sources


@router.post(_LESSON + "/grounded-quiz-draft", status_code=201)
async def save_quiz(
    org_uuid: str, course_uuid: str, lesson_uuid: str,
    command: SaveGroundedQuizRequest, request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> GroundedQuizSave:
    saved = await save_grounded_quiz(db, request, actor, org_uuid, course_uuid, lesson_uuid, command)
    response.headers.update(PRIVATE_HEADERS)
    return saved


@router.post(_LESSON + "/draft-sources/{source_uuid}/revoke", status_code=204)
async def revoke_source(
    org_uuid: str, course_uuid: str, lesson_uuid: str, source_uuid: UUID, request: Request,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> Response:
    await revoke_draft_material(db, request, actor, org_uuid, course_uuid, lesson_uuid, source_uuid)
    await db.commit()
    return Response(status_code=204, headers=PRIVATE_HEADERS)


@router.get(_LESSON + "/assignments/{assignment_uuid}/tasks/{task_uuid}/grounded-quiz-sources")
async def quiz_sources(
    org_uuid: str, course_uuid: str, lesson_uuid: str, assignment_uuid: str, task_uuid: str,
    request: Request, response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> GroundedQuizSources:
    sources = await read_grounded_quiz_sources(
        db, request, actor, org_uuid, course_uuid, lesson_uuid, assignment_uuid, task_uuid,
    )
    response.headers.update(PRIVATE_HEADERS)
    return sources
