"""Session-authenticated checkout for explicitly approved pilot offers."""

from typing import Annotated, Any, Literal
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File,
    Header,
    HTTPException,
    Path,
    Query,
    Request,
    Response,
    UploadFile,
)
from fastapi.responses import StreamingResponse
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StrictBool
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from starlette.types import Receive, Scope, Send

from src.core.events.database import get_db_session
from src.db.organizations import Organization
from src.db.studytomy.collections import (
    StudyCollectionRemedy,
    StudyCollectionResolution,
)
from src.db.users import PublicUser
from src.routers.studytomy.private_route import PrivateStudytomyRoute
from src.security.api_token_utils import get_authenticated_non_api_token_user
from src.security.org_auth import require_org_membership
from src.services.studytomy.access_policy import (
    ManagedAccessHistory,
    ManagedActivityMedia,
    ManagedCompletionReceipt,
    ManagedLessonIndex,
    ManagedLinkedAssignment,
    ManagedReleaseCatalog,
    ManagedReleaseOverview,
    ManagedTaskFileUploadReceipt,
    ManagedTextLesson,
    ManagedVirtualLabLesson,
    acknowledge_managed_lesson_completion,
    list_managed_text_lessons,
    list_managed_lesson_syllabus_citations,
    list_my_managed_access_history,
    list_my_managed_releases,
    read_managed_access_history,
    read_managed_activity_media,
    read_managed_linked_assignment,
    read_managed_release_overview,
    read_managed_submission_file_download,
    read_managed_text_lesson,
    read_managed_lesson_syllabus_page,
    read_managed_lesson_syllabus_pdf,
    read_managed_virtual_lab,
    retry_managed_linked_assignment,
    save_managed_assignment_task_draft,
    start_managed_exam,
    submit_managed_linked_assignment,
    upload_managed_assignment_task_file,
)
from src.services.studytomy.learning_paths import ManagedPathRead, list_my_managed_paths
from src.services.studytomy.syllabus_library import LearnerSyllabusCitation
from src.services.utils.upload_content import open_content_stream
from src.services.studytomy.allocations import (
    AllocationCorrectionCommand,
    AllocationCorrectionReceipt,
    AllocationCorrectionReview,
    correct_unstarted_allocation,
    read_allocation_correction_review,
)
from src.services.studytomy.awards import ManagedCertificatePage, list_my_managed_certificates
from src.services.studytomy.collections import (
    FinanceReviewPage,
    ManualBankEvidence,
    ManualCollectionStatus,
    ManualRemedyResolution,
    PendingAllocationPage,
    PendingCollectionPage,
    allocate_approved_free_order,
    allocate_confirmed_order,
    attest_manual_bank_evidence,
    confirm_manual_collection,
    list_manual_collection_reviews,
    list_pending_manual_allocations,
    list_pending_manual_collections,
    read_manual_collection_status,
    record_manual_collection_attempt,
    resolve_manual_collection_remedy,
)
from src.services.studytomy.metrics import (
    PilotCashOffer,
    PilotCashReport,
    list_pilot_cash_offers,
    read_pilot_cash_report,
)
from src.services.studytomy.orders import (
    CheckoutLearnerChoice,
    CheckoutOfferChoice,
    NamedOrderQuote,
    accept_named_order,
    list_checkout_offers,
    list_purchasable_learners,
    preview_named_order,
    record_named_order_draft,
    require_pilot_checkout,
)
from src.services.studytomy.policies import lock_organization
from src.services.studytomy.receipts import (
    OrderReceiptView,
    PurchasePage,
    list_my_purchases,
    read_my_order_receipt,
)
from src.services.studytomy.refunds import (
    ChargebackEvidence,
    ChargebackReceipt,
    ChargebackReversalEvidence,
    ChargebackReversalReceipt,
    CollectionOverlapAcknowledgement,
    CollectionOverlapReview,
    PurchaserRefundPage,
    RefundRequestOptions,
    RefundRequestReceipt,
    RefundRequestReview,
    RefundReservationReceipt,
    RefundReservationRequest,
    RefundSettlementEvidence,
    RefundSettlementReceipt,
    attest_chargeback_reversal,
    attest_confirmed_chargeback,
    attest_refund_settlement,
    list_purchaser_refund_status,
    read_purchaser_refund_options,
    read_refund_request_review,
    record_purchaser_refund_request,
    reserve_manual_refund,
    review_collection_overlap,
)

router = APIRouter(prefix="/orgs/{org_uuid}", route_class=PrivateStudytomyRoute)

Session = Annotated[AsyncSession, Depends(get_db_session)]
Purchaser = Annotated[PublicUser, Depends(get_authenticated_non_api_token_user)]


class CheckoutSelection(BaseModel):
    model_config = ConfigDict(extra="forbid")
    offer_uuid: UUID
    offer_version_uuid: UUID
    learner_uuids: list[UUID] = Field(min_length=1, max_length=100)


class CheckoutConfirmation(CheckoutSelection):
    confirmation_sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    acknowledged_overlap: StrictBool


class CheckoutReceipt(BaseModel):
    customer_ref: str


class CollectionReceipt(BaseModel):
    attempt_reference: UUID
    status: Literal["pending", "evidence_attested", "confirmed", "remedy_review", "resolved"]


class AllocationReceipt(BaseModel):
    attempt_reference: UUID
    grant_count: int


async def _member_org(org_uuid: str, actor: PublicUser, db: AsyncSession) -> Organization:
    org = (await db.execute(select(Organization).where(
        Organization.org_uuid == org_uuid,
    ))).scalar_one_or_none()
    if org is None:
        raise HTTPException(404, "Organization not found")
    await require_org_membership(actor.id, org.id, db)
    return org


@router.get("/pilot/cash-report-offers")
async def get_pilot_cash_offers(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
) -> list[PilotCashOffer]:
    org = await _member_org(org_uuid, actor, db)
    options = await list_pilot_cash_offers(db, org, actor)
    response.headers["Cache-Control"] = "private, no-store"
    return options


@router.get("/pilot/offers/{offer_uuid}/versions/{offer_version_uuid}/confirmed-cash")
async def get_pilot_cash_report(
    org_uuid: str, offer_uuid: UUID, offer_version_uuid: UUID,
    start: AwareDatetime, end: AwareDatetime, response: Response, actor: Purchaser, db: Session,
) -> PilotCashReport:
    org = await _member_org(org_uuid, actor, db)
    report = await read_pilot_cash_report(
        db, org, actor, offer_uuid=str(offer_uuid), offer_version_uuid=str(offer_version_uuid),
        start=start, end=end,
    )
    response.headers["Cache-Control"] = "private, no-store"
    return report


@router.get("/checkout/offers", response_model=list[CheckoutOfferChoice])
async def get_checkout_offers(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
) -> list[CheckoutOfferChoice]:
    org = await _member_org(org_uuid, actor, db)
    offers = await list_checkout_offers(db, org)
    response.headers["Cache-Control"] = "private, no-store"
    return offers


@router.get("/checkout/learners", response_model=list[CheckoutLearnerChoice])
async def get_checkout_learners(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
) -> list[CheckoutLearnerChoice]:
    org = await _member_org(org_uuid, actor, db)
    learners = await list_purchasable_learners(
        db, org, purchaser_id=actor.id, limit=limit,
    )
    response.headers["Cache-Control"] = "private, no-store"
    return learners


@router.post("/checkout/quote")
async def quote_order(
    org_uuid: str, selection: CheckoutSelection, response: Response, actor: Purchaser, db: Session,
) -> NamedOrderQuote:
    org = await _member_org(org_uuid, actor, db)
    request = selection.model_dump(mode="json")
    await require_pilot_checkout(db, org, offer_uuid=request["offer_uuid"], offer_version_uuid=request["offer_version_uuid"])
    quote = await preview_named_order(db, org, purchaser_id=actor.id, **request)
    response.headers["Cache-Control"] = "private, no-store"
    return quote


@router.post("/checkout/orders", status_code=201)
async def draft_order(
    org_uuid: str, confirmation: CheckoutConfirmation, response: Response, actor: Purchaser, db: Session,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", min_length=1, max_length=255)],
) -> CheckoutReceipt:
    org = await _member_org(org_uuid, actor, db)
    await lock_organization(db, org.id)
    request = confirmation.model_dump(mode="json")
    await require_pilot_checkout(db, org, offer_uuid=request["offer_uuid"], offer_version_uuid=request["offer_version_uuid"])
    reference = await record_named_order_draft(
        db, org, purchaser_id=actor.id, idempotency_key=idempotency_key, **request,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return CheckoutReceipt(customer_ref=reference)


@router.post("/checkout/orders/{customer_ref}/accept")
async def accept_order(
    org_uuid: str, customer_ref: UUID, confirmation: CheckoutConfirmation,
    response: Response, actor: Purchaser, db: Session,
) -> CheckoutReceipt:
    org = await _member_org(org_uuid, actor, db)
    acceptance = await accept_named_order(
        db, org, purchaser_id=actor.id, customer_ref=str(customer_ref),
        **confirmation.model_dump(mode="json"),
    )
    await allocate_approved_free_order(db, org, acceptance)
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return CheckoutReceipt(customer_ref=str(customer_ref))


@router.get("/checkout/orders/{customer_ref}/receipt")
async def get_order_receipt(
    org_uuid: str, customer_ref: UUID, response: Response, actor: Purchaser, db: Session,
) -> OrderReceiptView:
    org = await _member_org(org_uuid, actor, db)
    receipt = await read_my_order_receipt(db, org, actor.id, customer_ref)
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.get("/purchases")
async def get_my_purchases(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
    after: UUID | None = None, limit: Annotated[int, Query(ge=1, le=50)] = 25,
) -> PurchasePage:
    org = await _member_org(org_uuid, actor, db)
    purchases = await list_my_purchases(db, org, actor.id, after=after, limit=limit)
    response.headers["Cache-Control"] = "private, no-store"
    return purchases


_COLLECTION_PATH = "/collections/{customer_ref}/manual-attempts/{attempt_reference}"


@router.get("/learners/{learner_uuid}/allocations/{customer_ref}/correction-review")
async def get_allocation_correction_review(
    org_uuid: str, learner_uuid: Annotated[str, Path(min_length=1, max_length=100)],
    customer_ref: UUID, response: Response, actor: Purchaser, db: Session,
) -> AllocationCorrectionReview:
    org = await _member_org(org_uuid, actor, db)
    review = await read_allocation_correction_review(db, org, actor, learner_uuid, customer_ref)
    response.headers["Cache-Control"] = "private, no-store"
    return review


@router.put("/learners/{learner_uuid}/allocations/{customer_ref}/correction")
async def put_allocation_correction(
    org_uuid: str, learner_uuid: Annotated[str, Path(min_length=1, max_length=100)],
    customer_ref: UUID, command: AllocationCorrectionCommand, response: Response, actor: Purchaser, db: Session,
) -> AllocationCorrectionReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await correct_unstarted_allocation(db, org, actor, learner_uuid, customer_ref, command)
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.get("/collections/reviews")
async def get_manual_reviews(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
    after: UUID | None = None, limit: Annotated[int, Query(ge=1, le=50)] = 25,
) -> FinanceReviewPage:
    org = await _member_org(org_uuid, actor, db)
    result = await list_manual_collection_reviews(db, org, actor, after=after, limit=limit)
    response.headers["Cache-Control"] = "private, no-store"
    return result


@router.get("/collections/pending-collections")
async def get_pending_manual_collections(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
    after: UUID | None = None, limit: Annotated[int, Query(ge=1, le=50)] = 25,
) -> PendingCollectionPage:
    org = await _member_org(org_uuid, actor, db)
    result = await list_pending_manual_collections(db, org, actor, after=after, limit=limit)
    response.headers["Cache-Control"] = "private, no-store"
    return result


@router.get("/collections/pending-allocations")
async def get_pending_manual_allocations(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
    after: UUID | None = None, limit: Annotated[int, Query(ge=1, le=50)] = 25,
) -> PendingAllocationPage:
    org = await _member_org(org_uuid, actor, db)
    page = await list_pending_manual_allocations(db, org, actor, after=after, limit=limit)
    response.headers["Cache-Control"] = "private, no-store"
    return page


@router.get("/learning/access-history")
async def get_my_managed_access_history(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
    after: Annotated[str | None, Query(max_length=64)] = None,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
) -> ManagedReleaseCatalog:
    org = await _member_org(org_uuid, actor, db)
    history = await list_my_managed_access_history(db, org, actor, after=after, limit=limit)
    response.headers["Cache-Control"] = "private, no-store"
    return history


@router.get("/learning/releases")
async def get_my_managed_releases(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
    after: Annotated[str | None, Query(min_length=1, max_length=64)] = None,
    limit: Annotated[int, Query(ge=1, le=50)] = 25,
) -> ManagedReleaseCatalog:
    org = await _member_org(org_uuid, actor, db)
    catalog = await list_my_managed_releases(db, org, actor, after=after, limit=limit)
    response.headers["Cache-Control"] = "private, no-store"
    return catalog


@router.get("/learning/paths")
async def get_my_managed_paths(
    org_uuid: str, response: Response, actor: Purchaser, db: Session,
) -> list[ManagedPathRead]:
    org = await _member_org(org_uuid, actor, db)
    paths = await list_my_managed_paths(db, org, actor)
    response.headers["Cache-Control"] = "private, no-store"
    return paths


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}")
async def get_managed_release_overview(
    org_uuid: str, course_uuid: str, release_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedReleaseOverview:
    org = await _member_org(org_uuid, actor, db)
    overview = await read_managed_release_overview(db, org, actor, course_uuid, release_uuid)
    response.headers["Cache-Control"] = "private, no-store"
    return overview


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/access-history")
async def get_managed_access_history(
    org_uuid: str, course_uuid: str, release_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedAccessHistory:
    org = await _member_org(org_uuid, actor, db)
    history = await read_managed_access_history(db, org, actor, course_uuid, release_uuid)
    response.headers["Cache-Control"] = "private, no-store"
    return history


@router.get("/learning/awards")
async def get_my_managed_certificates(
    org_uuid: str, response: Response, actor: Purchaser, db: Session, after: UUID | None = None,
) -> ManagedCertificatePage:
    org = await _member_org(org_uuid, actor, db)
    response.headers["Cache-Control"] = "private, no-store"
    return await list_my_managed_certificates(db, org, actor, after)


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/lessons")
async def get_managed_lesson_index(
    org_uuid: str, course_uuid: str, release_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedLessonIndex:
    org = await _member_org(org_uuid, actor, db)
    index = await list_managed_text_lessons(db, org, actor, course_uuid, release_uuid, include_learning_goals=True)
    response.headers["Cache-Control"] = "private, no-store"
    return index


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/lessons/{activity_uuid}")
async def get_managed_text_lesson(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedTextLesson:
    org = await _member_org(org_uuid, actor, db)
    lesson = await read_managed_text_lesson(db, org, actor, course_uuid, release_uuid, activity_uuid)
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return lesson


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/lessons/{activity_uuid}/open")
async def open_managed_text_lesson(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedTextLesson:
    org = await _member_org(org_uuid, actor, db)
    lesson = await read_managed_text_lesson(
        db, org, actor, course_uuid, release_uuid, activity_uuid, start_first_use=True,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return lesson


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/lessons/{activity_uuid}/syllabus-citations")
async def get_managed_lesson_syllabus_citations(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> list[LearnerSyllabusCitation]:
    org = await _member_org(org_uuid, actor, db)
    result = await list_managed_lesson_syllabus_citations(db, org, actor, course_uuid, release_uuid, activity_uuid)
    response.headers["Cache-Control"] = "private, no-store"
    return result


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/lessons/{activity_uuid}/syllabus-citations/{mapping_uuid}/page")
async def get_managed_lesson_syllabus_page(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str, mapping_uuid: str,
    actor: Purchaser, db: Session,
) -> Response:
    org = await _member_org(org_uuid, actor, db)
    content = await read_managed_lesson_syllabus_page(db, org, actor, course_uuid, release_uuid, activity_uuid, mapping_uuid)
    return Response(content, media_type="image/jpeg", headers={
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
    })


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/lessons/{activity_uuid}/syllabus-citations/{mapping_uuid}/pdf")
async def get_managed_lesson_syllabus_pdf(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str, mapping_uuid: str,
    actor: Purchaser, db: Session,
) -> Response:
    org = await _member_org(org_uuid, actor, db)
    content, filename = await read_managed_lesson_syllabus_pdf(db, org, actor, course_uuid, release_uuid, activity_uuid, mapping_uuid)
    return Response(content, media_type="application/pdf", headers={
        "Cache-Control": "private, no-store",
        "Content-Disposition": f'inline; filename="{filename}"',
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "sandbox",
    })


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/lessons/{activity_uuid}/completion")
async def complete_managed_lesson(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedCompletionReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await acknowledge_managed_lesson_completion(
        db, org, actor, course_uuid, release_uuid, activity_uuid,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/labs/{activity_uuid}")
async def get_managed_virtual_lab(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedVirtualLabLesson:
    org = await _member_org(org_uuid, actor, db)
    lab = await read_managed_virtual_lab(db, org, actor, course_uuid, release_uuid, activity_uuid)
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return lab


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/labs/{activity_uuid}/open")
async def open_managed_virtual_lab(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedVirtualLabLesson:
    org = await _member_org(org_uuid, actor, db)
    lab = await read_managed_virtual_lab(
        db, org, actor, course_uuid, release_uuid, activity_uuid, start_first_use=True,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return lab


class ManagedTaskDraftRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    task_submission: dict[str, Any]


@router.get("/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}")
async def get_managed_linked_assignment(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedLinkedAssignment:
    org = await _member_org(org_uuid, actor, db)
    assignment = await read_managed_linked_assignment(
        db, org, actor, course_uuid, release_uuid, activity_uuid,
    )
    response.headers["Cache-Control"] = "private, no-store"
    return assignment


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}/open")
async def open_managed_scheduled_assignment(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedLinkedAssignment:
    org = await _member_org(org_uuid, actor, db)
    assignment = await read_managed_linked_assignment(
        db, org, actor, course_uuid, release_uuid, activity_uuid, start_first_use=True,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return assignment


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}/start")
async def start_managed_timed_exam(
    org_uuid: str, course_uuid: str, release_uuid: str, activity_uuid: str,
    response: Response, actor: Purchaser, db: Session,
) -> ManagedLinkedAssignment:
    org = await _member_org(org_uuid, actor, db)
    assignment = await start_managed_exam(db, org, actor, course_uuid, release_uuid, activity_uuid)
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return assignment


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}/tasks/{task_uuid}/files")
async def upload_managed_assignment_file(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    task_uuid: str,
    response: Response,
    actor: Purchaser,
    db: Session,
    sub_file: UploadFile = File(...),
    idempotency_key: Annotated[str | None, Header(alias="Idempotency-Key")] = None,
) -> ManagedTaskFileUploadReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await upload_managed_assignment_task_file(
        db, org, actor, course_uuid, release_uuid, activity_uuid, task_uuid, sub_file,
        idempotency_key=idempotency_key,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.get(
    "/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}/tasks/{task_uuid}/files/{filename}",
    response_class=StreamingResponse,
)
async def download_managed_assignment_file(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    task_uuid: str,
    filename: str,
    actor: Purchaser,
    db: Session,
) -> StreamingResponse:
    org = await _member_org(org_uuid, actor, db)
    download = await read_managed_submission_file_download(
        db, org, actor, course_uuid, release_uuid, activity_uuid, task_uuid, filename,
    )
    # The authorized download descriptor is immutable request-local data; do
    # not retain a database connection while opening or streaming the file.
    await db.close()
    stream = await open_content_stream(
        download.directory, "orgs", download.org_uuid, download.filename
    )
    return StreamingResponse(
        stream,
        media_type=download.media_type,
        headers={
            "Cache-Control": "private, no-store",
            "Content-Disposition": f'attachment; filename="{download.filename}"',
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.put("/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}/tasks/{task_uuid}/draft")
async def put_managed_assignment_task_draft(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    task_uuid: str,
    body: ManagedTaskDraftRequest,
    response: Response,
    actor: Purchaser,
    db: Session,
    idempotency_key: Annotated[str | None, Header(alias="Idempotency-Key")] = None,
) -> ManagedLinkedAssignment:
    org = await _member_org(org_uuid, actor, db)
    assignment = await save_managed_assignment_task_draft(
        db, org, actor, course_uuid, release_uuid, activity_uuid, task_uuid,
        body.task_submission, idempotency_key=idempotency_key,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return assignment


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}/submit")
async def post_managed_linked_assignment_submit(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    response: Response,
    actor: Purchaser,
    db: Session,
    idempotency_key: Annotated[str | None, Header(alias="Idempotency-Key")] = None,
) -> ManagedLinkedAssignment:
    org = await _member_org(org_uuid, actor, db)
    assignment = await submit_managed_linked_assignment(
        db, org, actor, course_uuid, release_uuid, activity_uuid,
        idempotency_key=idempotency_key,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return assignment


@router.post("/learning/courses/{course_uuid}/releases/{release_uuid}/assignments/{activity_uuid}/retry")
async def post_managed_linked_assignment_retry(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    response: Response,
    actor: Purchaser,
    db: Session,
) -> ManagedLinkedAssignment:
    org = await _member_org(org_uuid, actor, db)
    assignment = await retry_managed_linked_assignment(
        db, org, actor, course_uuid, release_uuid, activity_uuid,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return assignment


class _ManagedMediaResponse(StreamingResponse):
    def __init__(self, media: ManagedActivityMedia, headers: dict[str, str]):
        self.media = media
        super().__init__(
            media.stream(), status_code=media.status_code,
            media_type=media.media_type, headers=headers,
        )

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        try:
            await super().__call__(scope, receive, send)
        finally:
            self.media.file.close()


async def _managed_activity_media_response(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    request: Request,
    actor: Purchaser,
    db: Session,
    *,
    start_first_use: bool,
    caption_code: str | None = None,
    poster: bool = False,
) -> StreamingResponse:
    org = await _member_org(org_uuid, actor, db)
    media = await read_managed_activity_media(
        db,
        org,
        actor,
        course_uuid,
        release_uuid,
        activity_uuid,
        range_header=request.headers.get("range"),
        start_first_use=start_first_use,
        caption_code=caption_code,
        poster=poster,
    )
    try:
        await db.commit()
    except BaseException:
        # The response has not taken ownership yet. Close even on cancellation.
        media.file.close()
        raise
    headers = {
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, no-store",
        "Content-Disposition": f'inline; filename="{media.filename}"',
        "Content-Length": str(media.end - media.start + 1),
        "X-Content-Type-Options": "nosniff",
    }
    if media.status_code == 206:
        headers["Content-Range"] = (
            f"bytes {media.start}-{media.end}/{media.size_bytes}"
        )
    return _ManagedMediaResponse(media, headers)


@router.get(
    "/learning/courses/{course_uuid}/releases/{release_uuid}/activities/{activity_uuid}/media",
    response_class=StreamingResponse,
)
async def get_managed_activity_media(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    request: Request,
    actor: Purchaser,
    db: Session,
) -> StreamingResponse:
    return await _managed_activity_media_response(
        org_uuid,
        course_uuid,
        release_uuid,
        activity_uuid,
        request,
        actor,
        db,
        start_first_use=False,
    )


@router.post(
    "/learning/courses/{course_uuid}/releases/{release_uuid}/activities/{activity_uuid}/media/open",
    response_class=StreamingResponse,
)
async def open_managed_activity_media(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    request: Request,
    actor: Purchaser,
    db: Session,
) -> StreamingResponse:
    return await _managed_activity_media_response(
        org_uuid,
        course_uuid,
        release_uuid,
        activity_uuid,
        request,
        actor,
        db,
        start_first_use=True,
    )


@router.get(
    "/learning/courses/{course_uuid}/releases/{release_uuid}/activities/{activity_uuid}/media/captions/{caption_code}",
    response_class=StreamingResponse,
)
async def get_managed_activity_caption(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    caption_code: str,
    request: Request,
    actor: Purchaser,
    db: Session,
) -> StreamingResponse:
    return await _managed_activity_media_response(
        org_uuid, course_uuid, release_uuid, activity_uuid, request, actor, db,
        start_first_use=False, caption_code=caption_code,
    )


@router.get(
    "/learning/courses/{course_uuid}/releases/{release_uuid}/activities/{activity_uuid}/media/poster",
    response_class=StreamingResponse,
)
async def get_managed_activity_poster(
    org_uuid: str,
    course_uuid: str,
    release_uuid: str,
    activity_uuid: str,
    request: Request,
    actor: Purchaser,
    db: Session,
) -> StreamingResponse:
    return await _managed_activity_media_response(
        org_uuid, course_uuid, release_uuid, activity_uuid, request, actor, db,
        start_first_use=False, poster=True,
    )


@router.get(_COLLECTION_PATH)
async def get_manual_attempt(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    response: Response, actor: Purchaser, db: Session,
) -> ManualCollectionStatus:
    org = await _member_org(org_uuid, actor, db)
    result = await read_manual_collection_status(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
    )
    response.headers["Cache-Control"] = "private, no-store"
    return result


@router.put(_COLLECTION_PATH)
async def put_manual_attempt(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    response: Response, actor: Purchaser, db: Session,
) -> CollectionReceipt:
    org = await _member_org(org_uuid, actor, db)
    await record_manual_collection_attempt(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return CollectionReceipt(attempt_reference=attempt_reference, status="pending")


@router.put(_COLLECTION_PATH + "/bank-evidence")
async def put_manual_evidence(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID, command: ManualBankEvidence,
    response: Response, actor: Purchaser, db: Session,
) -> CollectionReceipt:
    org = await _member_org(org_uuid, actor, db)
    await attest_manual_bank_evidence(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference, command=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return CollectionReceipt(attempt_reference=attempt_reference, status="evidence_attested")


@router.put(_COLLECTION_PATH + "/confirmation")
async def put_manual_confirmation(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    response: Response, actor: Purchaser, db: Session,
) -> CollectionReceipt:
    org = await _member_org(org_uuid, actor, db)
    result = await confirm_manual_collection(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
    )
    resolved = isinstance(result, StudyCollectionRemedy) and (
        await db.get(StudyCollectionResolution, result.attempt_id) is not None
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    if resolved:
        return CollectionReceipt(attempt_reference=attempt_reference, status="resolved")
    if isinstance(result, StudyCollectionRemedy):
        response.status_code = 202
        return CollectionReceipt(attempt_reference=attempt_reference, status="remedy_review")
    return CollectionReceipt(attempt_reference=attempt_reference, status="confirmed")


@router.put(_COLLECTION_PATH + "/resolution")
async def put_manual_resolution(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID, command: ManualRemedyResolution,
    response: Response, actor: Purchaser, db: Session,
) -> CollectionReceipt:
    org = await _member_org(org_uuid, actor, db)
    await resolve_manual_collection_remedy(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference, command=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return CollectionReceipt(attempt_reference=attempt_reference, status="resolved")


@router.put(_COLLECTION_PATH + "/allocation")
async def put_manual_allocation(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    response: Response, actor: Purchaser, db: Session,
) -> AllocationReceipt:
    org = await _member_org(org_uuid, actor, db)
    grants = await allocate_confirmed_order(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return AllocationReceipt(attempt_reference=attempt_reference, grant_count=len(grants))


@router.get("/collections/{customer_ref}/refund-requests/{refund_reference}")
async def get_refund_request_review(
    org_uuid: str, customer_ref: UUID, refund_reference: UUID,
    response: Response, actor: Purchaser, db: Session,
) -> RefundRequestReview:
    org = await _member_org(org_uuid, actor, db)
    review = await read_refund_request_review(db, org, actor, customer_ref=customer_ref, refund_reference=refund_reference)
    response.headers["Cache-Control"] = "private, no-store"
    return review


@router.get("/checkout/orders/{customer_ref}/refund-options")
async def get_purchaser_refund_options(
    org_uuid: str, customer_ref: UUID, response: Response, actor: Purchaser, db: Session,
) -> RefundRequestOptions:
    org = await _member_org(org_uuid, actor, db)
    options = await read_purchaser_refund_options(db, org, actor, customer_ref)
    response.headers["Cache-Control"] = "private, no-store"
    return options


@router.get("/checkout/orders/{customer_ref}/refund-requests")
async def get_purchaser_refund_status(
    org_uuid: str, customer_ref: UUID, response: Response, actor: Purchaser, db: Session,
    after: UUID | None = None, limit: Annotated[int, Query(ge=1, le=50)] = 20,
) -> PurchaserRefundPage:
    org = await _member_org(org_uuid, actor, db)
    status = await list_purchaser_refund_status(db, org, actor, customer_ref, after=after, limit=limit)
    response.headers["Cache-Control"] = "private, no-store"
    return status


@router.put("/checkout/orders/{customer_ref}/refund-requests/{refund_reference}")
async def put_purchaser_refund_request(
    org_uuid: str, customer_ref: UUID, refund_reference: UUID, command: RefundReservationRequest,
    response: Response, actor: Purchaser, db: Session,
) -> RefundRequestReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await record_purchaser_refund_request(
        db, org, actor, customer_ref=customer_ref, refund_reference=refund_reference, command=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.put(_COLLECTION_PATH + "/refund-reservations/{refund_reference}")
async def put_refund_reservation(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID, refund_reference: UUID,
    command: RefundReservationRequest, response: Response, actor: Purchaser, db: Session,
) -> RefundReservationReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await reserve_manual_refund(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
        refund_reference=refund_reference, command=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.put(_COLLECTION_PATH + "/refund-reservations/{refund_reference}/settlement")
async def put_refund_settlement(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID, refund_reference: UUID,
    command: RefundSettlementEvidence, response: Response, actor: Purchaser, db: Session,
) -> RefundSettlementReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await attest_refund_settlement(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
        refund_reference=refund_reference, command=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.put(_COLLECTION_PATH + "/chargeback")
async def put_chargeback(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    command: ChargebackEvidence, response: Response, actor: Purchaser, db: Session,
) -> ChargebackReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await attest_confirmed_chargeback(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference, command=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.get(_COLLECTION_PATH + "/overlap-review")
async def get_overlap_review(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    response: Response, actor: Purchaser, db: Session,
) -> CollectionOverlapReview:
    org = await _member_org(org_uuid, actor, db)
    review = await review_collection_overlap(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
    )
    response.headers["Cache-Control"] = "private, no-store"
    return review


@router.put(_COLLECTION_PATH + "/chargeback-reversal")
async def put_chargeback_reversal(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    command: ChargebackReversalEvidence, response: Response, actor: Purchaser, db: Session,
) -> ChargebackReversalReceipt:
    org = await _member_org(org_uuid, actor, db)
    receipt = await attest_chargeback_reversal(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference, command=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return receipt


@router.put(_COLLECTION_PATH + "/overlap-review")
async def put_overlap_review(
    org_uuid: str, customer_ref: UUID, attempt_reference: UUID,
    command: CollectionOverlapAcknowledgement, response: Response, actor: Purchaser, db: Session,
) -> CollectionOverlapReview:
    org = await _member_org(org_uuid, actor, db)
    review = await review_collection_overlap(
        db, org, actor, customer_ref=customer_ref, attempt_reference=attempt_reference,
        acknowledgement=command,
    )
    await db.commit()
    response.headers["Cache-Control"] = "private, no-store"
    return review
