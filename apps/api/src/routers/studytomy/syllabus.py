"""Session-only educator source library and student topic exploration routes."""

from contextlib import asynccontextmanager
import json
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, Response, UploadFile
from pydantic import BaseModel, ConfigDict, StringConstraints, ValidationError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from starlette.datastructures import UploadFile as FormUpload
from starlette.formparsers import MultiPartException, MultiPartParser
from starlette.requests import ClientDisconnect

from src.core.events.database import get_db_session
from src.db.organizations import Organization
from src.db.users import PublicUser
from src.routers.studytomy.private_route import PRIVATE_HEADERS, PrivateStudyTomyRoute
from src.security.api_token_utils import get_authenticated_non_api_token_user
from src.security.org_auth import require_org_membership
from src.services.studytomy.syllabus_library import (
    ExploreTopicRequest,
    ExploreTopicResponse,
    SyllabusMappingCreate,
    SyllabusMappingRead,
    SyllabusMappingRevocation,
    SyllabusMappingReview,
    SyllabusSourceList,
    SyllabusSourcePages,
    SyllabusSourceReview,
    SyllabusSourceUpload,
    SyllabusSourceVersionRead,
    SyllabusLibraryAccess,
    ActivitySyllabusSourceRead,
    SyllabusCurriculumOption,
    SyllabusConceptOption,
    create_syllabus_mapping,
    explore_topic,
    list_published_curricula,
    list_published_curriculum_concepts,
    list_activity_syllabus_sources,
    list_source_versions,
    list_syllabus_mappings,
    read_source_pages,
    read_syllabus_pdf,
    require_source_manager,
    retry_syllabus_index,
    review_syllabus_mapping,
    review_syllabus_source,
    revoke_syllabus_mapping,
    revoke_syllabus_source,
    syllabus_library_access,
    upload_syllabus_source,
)
from src.services.studytomy.syllabus_package_import import (
    PackageMappingCandidates, PackageReviewPages, PrivatePackageSearch, SyllabusPackagePreflight,
    import_package, package_preflight, read_package_figure,
    read_package_mapping_candidates,
    read_package_review_pages, search_private_packages,
)
from src.services.studytomy.syllabus_packages import MAX_PACKAGE_BYTES, MAX_PAGES, Digest

router = APIRouter(route_class=PrivateStudyTomyRoute)


class SyllabusRevocation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    evidence: Annotated[str, StringConstraints(strip_whitespace=True, min_length=8, max_length=500)]


async def _organization(org_uuid: str, actor: PublicUser, db: AsyncSession) -> Organization:
    org = (await db.execute(select(Organization).where(Organization.org_uuid == org_uuid))).scalar_one_or_none()
    if org is None:
        raise HTTPException(404, "Organization not found.")
    await require_org_membership(actor.id, org.id, db)
    return org


@router.get(
    "/orgs/{org_uuid}/syllabus-library/access",
    response_model=SyllabusLibraryAccess,
)
async def api_syllabus_library_access(
    org_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusLibraryAccess:
    org = await _organization(org_uuid, actor, db)
    result = await syllabus_library_access(db, org, actor)
    response.headers.update(PRIVATE_HEADERS)
    return result


def _form_metadata(raw: str) -> SyllabusSourceUpload:
    try:
        value = json.loads(raw)
        return SyllabusSourceUpload.model_validate(value)
    except (ValueError, ValidationError) as exc:
        detail = "Invalid source metadata."
        if isinstance(exc, ValidationError) and exc.errors():
            detail = f"Invalid source metadata: {exc.errors()[0].get('msg', 'validation failed')}"
        raise HTTPException(422, detail) from None


@router.get("/orgs/{org_uuid}/syllabus-sources", response_model=SyllabusSourceList)
async def api_list_syllabus_sources(
    org_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
    offset: Annotated[int, Query(ge=0)] = 0,
    flagged_packages_only: Annotated[bool, Query()] = False,
    pending_packages_only: Annotated[bool, Query()] = False,
    search: Annotated[str, Query(max_length=180)] = "",
) -> SyllabusSourceList:
    org = await _organization(org_uuid, actor, db)
    result = await list_source_versions(
        db, org, actor, limit=limit, offset=offset,
        flagged_packages_only=flagged_packages_only, pending_packages_only=pending_packages_only, search=search,
    )
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post("/orgs/{org_uuid}/syllabus-sources", response_model=SyllabusSourceVersionRead, status_code=201)
async def api_upload_syllabus_source(
    org_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    file: Annotated[UploadFile, File()],
    metadata: Annotated[str, Form(description="JSON metadata for this immutable PDF version")],
) -> SyllabusSourceVersionRead:
    org = await _organization(org_uuid, actor, db)
    receipt = await upload_syllabus_source(db, org, actor, file, _form_metadata(metadata))
    try:
        await db.commit()
    except Exception:
        await db.rollback()
        if not receipt.duplicate:
            from src.services.courses.transfer.storage_utils import delete_storage_file
            import asyncio

            await asyncio.to_thread(delete_storage_file, f"content/orgs/{org.org_uuid}/studytomy/syllabus-library/{receipt.source_uuid}/{receipt.version_uuid}.pdf")
        raise
    response.headers.update(PRIVATE_HEADERS)
    return receipt


@router.get(
    "/orgs/{org_uuid}/syllabus-sources/{version_uuid}/pages",
    response_model=SyllabusSourcePages,
)
async def api_read_syllabus_pages(
    org_uuid: str,
    version_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page: Annotated[int | None, Query(ge=1, le=MAX_PAGES)] = None,
) -> SyllabusSourcePages:
    org = await _organization(org_uuid, actor, db)
    result = await read_source_pages(db, org, actor, version_uuid, page_number=page)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get("/orgs/{org_uuid}/syllabus-sources/{version_uuid}/review-pages")
async def api_read_package_review_pages(
    org_uuid: str,
    version_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    needs_review: bool = False,
    offset: Annotated[int, Query(ge=0, le=MAX_PAGES)] = 0,
    limit: Annotated[int, Query(ge=1, le=20)] = 8,
) -> PackageReviewPages:
    org = await _organization(org_uuid, actor, db)
    result = await read_package_review_pages(
        db, org, actor, version_uuid, needs_review=needs_review, offset=offset, limit=limit,
    )
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get("/orgs/{org_uuid}/syllabus-sources/{version_uuid}/mapping-candidates")
async def api_read_package_mapping_candidates(
    org_uuid: str,
    version_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=20)] = 8,
) -> PackageMappingCandidates:
    org = await _organization(org_uuid, actor, db)
    result = await read_package_mapping_candidates(db, org, actor, version_uuid, offset=offset, limit=limit)
    response.headers.update(PRIVATE_HEADERS)
    return result


class PackageTooLarge(MultiPartException):
    pass


@asynccontextmanager
async def _package_upload(request: Request):
    # Authorize before parsing the upload. Bound file spooling separately from
    # archive expansion, including when a client uses chunked transfer.
    envelope_limit = MAX_PACKAGE_BYTES + 64 * 1024
    try:
        content_length = int(request.headers.get("content-length", "0"))
    except ValueError:
        raise HTTPException(400, "Invalid package upload length.") from None
    if content_length < 0 or content_length > envelope_limit:
        raise HTTPException(413, "Package upload exceeds the byte limit.")
    content_type = request.headers.get("content-type", "").partition(";")[0].strip().lower()
    if content_type != "multipart/form-data":
        raise HTTPException(415, "Upload a syllabus ZIP in the file form field.")

    async def bounded_stream():
        received = 0
        try:
            async for chunk in request.stream():
                received += len(chunk)
                if received > envelope_limit:
                    raise PackageTooLarge("Package upload exceeds the byte limit.")
                yield chunk
        except ClientDisconnect:
            raise MultiPartException("Package upload was interrupted.") from None

    try:
        form = await MultiPartParser(request.headers, bounded_stream(), max_files=1, max_fields=0).parse()
    except PackageTooLarge:
        raise HTTPException(413, "Package upload exceeds the byte limit.") from None
    except MultiPartException:
        raise HTTPException(422, "Send exactly one syllabus ZIP in the file form field.") from None
    try:
        file = form.get("file")
        if not isinstance(file, FormUpload) or not file.filename or not file.filename.lower().endswith(".zip"):
            raise HTTPException(422, "Send exactly one syllabus ZIP in the file form field.")
        if file.size is not None and file.size > MAX_PACKAGE_BYTES:
            raise HTTPException(413, "Package upload exceeds the byte limit.")
        yield file.file
    finally:
        await form.close()


_PACKAGE_UPLOAD_SCHEMA = {"requestBody": {"required": True, "content": {"multipart/form-data": {"schema": {
    "type": "object", "required": ["file"], "properties": {"file": {"type": "string", "format": "binary"}},
}}}}}


@router.post("/orgs/{org_uuid}/syllabus-packages/preflight", openapi_extra=_PACKAGE_UPLOAD_SCHEMA)
async def api_syllabus_package_preflight(
    org_uuid: str,
    request: Request,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusPackagePreflight:
    org = await _organization(org_uuid, actor, db)
    await require_source_manager(db, org, actor)
    async with _package_upload(request) as handle:
        result = await package_preflight(db, org, actor, handle)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post("/orgs/{org_uuid}/syllabus-packages", response_model=SyllabusSourceVersionRead, status_code=201,
             openapi_extra=_PACKAGE_UPLOAD_SCHEMA)
async def api_import_syllabus_package(
    org_uuid: str,
    request: Request,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    expected_fingerprint: Annotated[Digest | None, Query()] = None,
) -> SyllabusSourceVersionRead:
    org = await _organization(org_uuid, actor, db)
    await require_source_manager(db, org, actor)
    async with _package_upload(request) as handle:
        receipt = await import_package(db, org, actor, handle, expected_fingerprint=expected_fingerprint)
    response.headers.update(PRIVATE_HEADERS)
    return receipt


@router.get("/orgs/{org_uuid}/syllabus-sources/{version_uuid}/figures/{figure_id}")
async def api_read_syllabus_package_figure(
    org_uuid: str,
    version_uuid: str,
    figure_id: str,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    curriculum_uuid: Annotated[str | None, Query(min_length=1, max_length=64)] = None,
) -> Response:
    org = await _organization(org_uuid, actor, db)
    data = await read_package_figure(db, org, actor, version_uuid, figure_id, curriculum_uuid=curriculum_uuid)
    return Response(data, media_type="image/jpeg", headers=PRIVATE_HEADERS)


@router.post("/orgs/{org_uuid}/syllabus-packages/search")
async def api_search_private_syllabus_packages(
    org_uuid: str,
    body: PrivatePackageSearch,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> list[dict]:
    org = await _organization(org_uuid, actor, db)
    matches = await search_private_packages(db, org, actor, body)
    response.headers.update(PRIVATE_HEADERS)
    return matches


@router.post(
    "/orgs/{org_uuid}/syllabus-sources/{version_uuid}/review",
    response_model=SyllabusSourceVersionRead,
)
async def api_review_syllabus_source(
    org_uuid: str,
    version_uuid: str,
    command: SyllabusSourceReview,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusSourceVersionRead:
    org = await _organization(org_uuid, actor, db)
    result = await review_syllabus_source(db, org, actor, version_uuid, command)
    await db.commit()
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post(
    "/orgs/{org_uuid}/syllabus-sources/{version_uuid}/retry-index",
    response_model=SyllabusSourceVersionRead,
)
async def api_retry_syllabus_index(
    org_uuid: str,
    version_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusSourceVersionRead:
    org = await _organization(org_uuid, actor, db)
    result = await retry_syllabus_index(db, org, actor, version_uuid)
    await db.commit()
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post(
    "/orgs/{org_uuid}/syllabus-sources/{version_uuid}/revoke",
    response_model=SyllabusSourceVersionRead,
)
async def api_revoke_syllabus_source(
    org_uuid: str,
    version_uuid: str,
    command: SyllabusRevocation,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusSourceVersionRead:
    org = await _organization(org_uuid, actor, db)
    result = await revoke_syllabus_source(db, org, actor, version_uuid, command.evidence)
    await db.commit()
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get("/orgs/{org_uuid}/syllabus-mappings", response_model=list[SyllabusMappingRead])
async def api_list_syllabus_mappings(
    org_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> list[SyllabusMappingRead]:
    org = await _organization(org_uuid, actor, db)
    result, next_offset = await list_syllabus_mappings(db, org, actor, limit=limit, offset=offset)
    if next_offset is not None:
        response.headers["X-Next-Offset"] = str(next_offset)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post("/orgs/{org_uuid}/syllabus-mappings", response_model=SyllabusMappingRead, status_code=201)
async def api_create_syllabus_mapping(
    org_uuid: str,
    command: SyllabusMappingCreate,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusMappingRead:
    org = await _organization(org_uuid, actor, db)
    result = await create_syllabus_mapping(db, org, actor, command)
    await db.commit()
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post(
    "/orgs/{org_uuid}/syllabus-mappings/{mapping_uuid}/review",
    response_model=SyllabusMappingRead,
)
async def api_review_syllabus_mapping(
    org_uuid: str,
    mapping_uuid: str,
    command: SyllabusMappingReview,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusMappingRead:
    org = await _organization(org_uuid, actor, db)
    result = await review_syllabus_mapping(db, org, actor, mapping_uuid, command)
    await db.commit()
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post(
    "/orgs/{org_uuid}/syllabus-mappings/{mapping_uuid}/revoke",
    response_model=SyllabusMappingRead,
)
async def api_revoke_syllabus_mapping(
    org_uuid: str,
    mapping_uuid: str,
    command: SyllabusMappingRevocation,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> SyllabusMappingRead:
    org = await _organization(org_uuid, actor, db)
    result = await revoke_syllabus_mapping(db, org, actor, mapping_uuid, command.evidence)
    await db.commit()
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get("/orgs/{org_uuid}/explore/curricula", response_model=list[SyllabusCurriculumOption])
async def api_explore_curricula(
    org_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> list[SyllabusCurriculumOption]:
    org = await _organization(org_uuid, actor, db)
    result = await list_published_curricula(db, org)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get(
    "/orgs/{org_uuid}/syllabus-curricula/{curriculum_uuid}/concepts",
    response_model=list[SyllabusConceptOption],
)
async def api_list_syllabus_curriculum_concepts(
    org_uuid: str,
    curriculum_uuid: str,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> list[SyllabusConceptOption]:
    org = await _organization(org_uuid, actor, db)
    result = await list_published_curriculum_concepts(db, org, actor, curriculum_uuid)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.post("/orgs/{org_uuid}/explore/topics", response_model=ExploreTopicResponse)
async def api_explore_topic(
    org_uuid: str,
    command: ExploreTopicRequest,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ExploreTopicResponse:
    org = await _organization(org_uuid, actor, db)
    result = await explore_topic(db, org, actor, command)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get(
    "/orgs/{org_uuid}/course-activities/{activity_uuid}/syllabus-sources",
    response_model=list[ActivitySyllabusSourceRead],
)
async def api_list_activity_syllabus_sources(
    org_uuid: str,
    activity_uuid: str,
    request: Request,
    response: Response,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    activity_version: Annotated[int | None, Query(ge=1)] = None,
) -> list[ActivitySyllabusSourceRead]:
    org = await _organization(org_uuid, actor, db)
    result = await list_activity_syllabus_sources(request, db, org, actor, activity_uuid, activity_version=activity_version)
    response.headers.update(PRIVATE_HEADERS)
    return result


@router.get("/orgs/{org_uuid}/syllabus-sources/{version_uuid}/pdf")
async def api_read_syllabus_pdf(
    org_uuid: str,
    version_uuid: str,
    actor: Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> Response:
    org = await _organization(org_uuid, actor, db)
    content, filename = await read_syllabus_pdf(db, org, actor, version_uuid)
    return Response(
        content=content,
        media_type="application/pdf",
        headers={
            **PRIVATE_HEADERS,
            "Content-Disposition": f'inline; filename="{filename}"',
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "sandbox",
        },
    )
