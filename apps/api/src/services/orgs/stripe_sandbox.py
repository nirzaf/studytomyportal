"""Studytomy's test memberships. No real group, credit or course writes."""

import json
import os
import re
import time
from typing import Literal

from pydantic import BaseModel, Field, ValidationError, model_validator
from redis.exceptions import RedisError, WatchError
from starlette.concurrency import run_in_threadpool

from src.core.redis import get_redis_client

PREFIX = "studytomy:stripe:test:"
RETENTION = 100 * 86400
AMOUNTS = {"pro": 700000, "plus": 1200000}


class Offer(BaseModel):
    price: str = Field(pattern=r"^price_[A-Za-z0-9]+$")
    link: str = Field(pattern=r"^plink_[A-Za-z0-9]+$")
    url: str = Field(pattern=r"^https://buy\.stripe\.com/test_[A-Za-z0-9]+$")


class Settings(BaseModel):
    org_id: int = Field(gt=0)
    user_uuid: str = Field(min_length=8)
    reference: str = Field(pattern=r"^[a-f0-9]{48}$")
    pro: Offer
    plus: Offer

    @model_validator(mode="after")
    def distinct(self):
        if any(getattr(self.pro, k) == getattr(self.plus, k) for k in ("price", "link", "url")):
            raise ValueError("Separate sandbox offers required")
        return self

    def plan(self, price):
        return next((k for k in AMOUNTS if getattr(self, k).price == price), None)


class SandboxMembership(BaseModel):
    plan: Literal["free", "pro", "plus"]
    status: Literal["inactive", "active", "ending", "cancelled", "expired", "payment_required"]
    ends_at: int | None = None
    pro_url: str | None = None
    plus_url: str | None = None


def settings():
    if not os.getenv("STUDYTOMY_STRIPE_TEST_SECRET", "").startswith("whsec_"):
        return None
    try:
        return Settings.model_validate_json(os.getenv("STUDYTOMY_STRIPE_TEST_CONFIG", ""))
    except ValidationError:
        return None


def invoice_period(obj, config):
    lines = obj["lines"]
    if lines.get("has_more") or len(lines["data"]) != 1:
        return None
    line = lines["data"][0]
    plan = config.plan(line.get("pricing", {}).get("price_details", {}).get("price"))
    if not plan or line["quantity"] != 1 or obj["currency"] != "lkr":
        return None
    if obj["status"] != "paid" or obj["amount_paid"] != AMOUNTS[plan] or obj.get("paid_out_of_band"):
        return None
    return plan, int(line["period"]["end"])


def apply_event(redis, config, event):
    """Merge independently delivered checkout, invoice and subscription snapshots."""
    kind, obj = event["type"], event["data"]["object"]
    if event.get("livemode") is not False or obj.get("livemode") is not False or event.get("account"):
        return
    created = int(event["created"])
    update = {}
    if kind == "checkout.session.completed":
        ref = obj.get("client_reference_id")
        if ref != config.reference or obj.get("mode") != "subscription" or obj.get("payment_status") != "paid":
            return
        plan = next((k for k in AMOUNTS if getattr(config, k).link == obj.get("payment_link")), None)
        if not plan or obj.get("currency") != "lkr" or obj.get("amount_total") != AMOUNTS[plan]:
            return
        sub = obj["subscription"]
        update = {"owner": ref, "checkout": plan}
    elif kind == "invoice.paid":
        sub = (obj.get("parent") or {}).get("subscription_details", {}).get("subscription")
        if not sub:
            return
        period = invoice_period(obj, config)
        if not period:
            return
        update = {"paid_plan": period[0], "paid_until": period[1]}
    elif kind in ("customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"):
        sub = obj["id"]
        if kind == "customer.subscription.deleted" or obj["status"] == "canceled":
            update = {"deleted": True}
        else:
            items = obj["items"]
            item = items["data"][0]
            plan = config.plan(item["price"]["id"])
            valid = plan and len(items["data"]) == 1 and not items.get("has_more") and item["quantity"] == 1
            update = {
                "status": obj["status"] if valid and not obj.get("pause_collection") else "blocked",
                "plan": plan, "changed": created, "period_end": item["current_period_end"],
                "cancel_at": obj.get("cancel_at") or (item["current_period_end"] if obj.get("cancel_at_period_end") else None),
            }
            # CLI sandbox exercises use expiring, operator-issued synthetic identities.
            synthetic = obj.get("metadata", {}).get("studytomy_synthetic", "")
            if re.fullmatch("fixture_[a-f0-9]{32}", synthetic) and redis.exists(PREFIX + synthetic):
                update["owner"] = synthetic
    else:
        return
    if not isinstance(sub, str) or not re.fullmatch(r"sub_[A-Za-z0-9]+", sub):
        return

    key = PREFIX + sub
    # Mark an event only in the same transaction as the state change. In
    # particular, an older update can be redelivered within the same second.
    marker = PREFIX + "event:" + event["id"]
    with redis.pipeline() as pipe:
        for _ in range(5):
            try:
                pipe.watch(key, marker)
                if pipe.exists(marker):
                    return
                state = json.loads(pipe.get(key) or "{}")
                if state.get("deleted") or ("owner" in update and state.get("owner", update["owner"]) != update["owner"]):
                    return
                if update.get("paid_until", 0) and state.get("paid_until", 0) >= update["paid_until"]:
                    return
                if "changed" in update and (created < state.get("changed", 0) or (
                    created == state.get("changed") and kind == "customer.subscription.created"
                )):
                    return
                state.update(update)
                pipe.multi()
                pipe.set(marker, "1", ex=RETENTION)
                pipe.set(key, json.dumps(state), ex=RETENTION)
                if state.get("owner"):
                    index = PREFIX + "members:" + state["owner"]
                    pipe.zadd(index, {key: created}, gt=True)
                    pipe.zremrangebyscore(index, 0, int(time.time()) - RETENTION)
                    pipe.expire(index, RETENTION)
                pipe.execute()
                return
            except WatchError:
                continue
    raise RedisError("Concurrent subscription updates")


def membership(redis, owner):
    now = int(time.time())
    keys = redis.zrevrange(PREFIX + "members:" + owner, 0, -1)
    result = SandboxMembership(plan="free", status="inactive")
    for raw in redis.mget(keys) if keys else ():
        state = json.loads(raw or "{}")
        if state.get("owner") != owner:
            continue
        if state.get("deleted"):
            status = "cancelled"
        elif (state.get("status") != "active" or not state.get("paid_until")
              or state.get("paid_plan") != state.get("plan")
              or state.get("checkout", state.get("plan")) != state.get("plan")):
            status = "payment_required"
        else:
            end = min(state["paid_until"], state["period_end"], state.get("cancel_at") or state["paid_until"])
            if end > now:
                active = SandboxMembership(plan=state["plan"], status="ending" if state.get("cancel_at") else "active", ends_at=end)
                if active.plan == "plus":
                    return active
                result = active
                continue
            status = "expired"
        if result.status == "inactive":
            result.status = status
    return result


async def for_member(org_id, user_uuid):
    config = settings()
    if not config or (config.org_id, config.user_uuid) != (org_id, user_uuid):
        return None
    redis = get_redis_client()
    if redis is None:
        return None
    try:
        result = await run_in_threadpool(membership, redis, config.reference)
    except RedisError:
        return None
    if result.status in ("inactive", "expired", "cancelled"):
        suffix = "?client_reference_id=" + config.reference
        result.pro_url = config.pro.url + suffix
        result.plus_url = config.plus.url + suffix
    return result
