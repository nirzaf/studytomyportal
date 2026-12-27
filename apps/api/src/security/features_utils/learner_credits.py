"""Per-learner monthly AI allowance, in addition to the organization pool."""

from contextvars import ContextVar
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException

from src.services.orgs.course_access import CREDITS, learner_plan

# Keep the original billing month on refunds, including streams crossing midnight.
_reservation: ContextVar[tuple[int, str, int] | None] = ContextVar("learner_reservation", default=None)
_COLOMBO = timezone(timedelta(hours=5, minutes=30))


def credit_key(org_id: int, user_id: int, now: datetime | None = None) -> str:
    month = (now or datetime.now(_COLOMBO)).astimezone(_COLOMBO).strftime("%Y%m")
    return f"studytomy:ai:{org_id}:{user_id}:{month}"


def used_credits(org_id: int, user_id: int) -> int | None:
    from src.security.features_utils.usage import _get_redis_client

    try:
        return int(_get_redis_client().get(credit_key(org_id, user_id)) or 0)
    except Exception:
        return None


_RESERVE = """
local used = tonumber(redis.call("GET", KEYS[1]) or "0")
if used + tonumber(ARGV[1]) > tonumber(ARGV[2]) then return -1 end
local total = redis.call("INCRBY", KEYS[1], ARGV[1])
redis.call("EXPIRE", KEYS[1], 35 * 86400)
return total
"""

_REFUND = """
if KEYS[2] ~= KEYS[1] and not redis.call("SET", KEYS[2], "1", "NX", "EX", 35 * 86400) then return 0 end
local used = tonumber(redis.call("GET", KEYS[1]) or "0")
if used > 0 then redis.call("DECRBY", KEYS[1], math.min(used, tonumber(ARGV[1]))) end
return 1
"""


async def reserve_learner(org_id, db, amount, config):
    from src.security.features_utils.usage import _get_redis_client
    from src.services.security.rate_limiting import ai_acting_user

    _reservation.set(None)
    acting = ai_acting_user.get()
    if not isinstance(config, dict) or not config.get("course_access") or not acting:
        return  # Non-interactive background work still uses the organization pool.
    if acting[1] != org_id or amount <= 0:
        raise HTTPException(403, "Invalid AI credit request")
    plan = await learner_plan(db, org_id, acting[0])
    if plan == "free":
        raise HTTPException(403, "Upgrade to use AI")
    if plan not in CREDITS:
        return
    key = credit_key(org_id, acting[0])
    try:
        total = int(_get_redis_client().eval(_RESERVE, 1, key, amount, CREDITS[plan]))
    except Exception as exc:
        raise HTTPException(503, "AI credit store temporarily unavailable") from exc
    if total < 0:
        raise HTTPException(403, "Monthly AI credit limit reached")
    _reservation.set((org_id, key, amount))


def refund_learner(redis, org_id, amount, idempotency_key=None):
    reservation = _reservation.get()
    if not reservation or reservation[0] != org_id:
        return
    _, key, remaining = reservation
    marker = f"{key}:refund:{idempotency_key}" if idempotency_key else key
    count = min(amount, remaining)
    redis.eval(_REFUND, 2, key, marker, count)
    _reservation.set((org_id, key, remaining - count) if remaining > count else None)
