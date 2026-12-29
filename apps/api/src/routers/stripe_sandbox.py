"""Stripe delivers signed snapshots here. No Portal session is used."""
import json
import os

import stripe
from fastapi import APIRouter, HTTPException, Request, Response
from redis.exceptions import RedisError
from starlette.concurrency import run_in_threadpool

from src.core.redis import get_redis_client
from src.services.orgs.stripe_sandbox import apply_event, settings

router = APIRouter()


@router.post("/studytomy/stripe/sandbox/webhook", status_code=204, include_in_schema=False)
async def stripe_sandbox_webhook(request: Request):
    config = settings()
    if not config:
        raise HTTPException(404)
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > 512 * 1024:
            raise HTTPException(413)
        body.extend(chunk)
    try:
        stripe.WebhookSignature.verify_header(
            bytes(body), request.headers.get("stripe-signature"),
            os.environ["STUDYTOMY_STRIPE_TEST_SECRET"], tolerance=300,
        )
        event = json.loads(body)
    except (ValueError, stripe.SignatureVerificationError):
        raise HTTPException(400, "Invalid Stripe delivery") from None
    redis = get_redis_client()
    if redis is None:
        raise HTTPException(503)
    try:
        await run_in_threadpool(apply_event, redis, config, event)
    except RedisError:
        raise HTTPException(503) from None
    except (KeyError, ValueError, TypeError, AttributeError, IndexError):
        raise HTTPException(400, "Invalid Stripe snapshot") from None
    return Response(status_code=204)
