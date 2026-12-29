"""Signed sandbox snapshots cannot grant real learning privileges."""

import json
import secrets
import time

import pytest
import stripe
from fakeredis import FakeRedis
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from src.routers import stripe_sandbox as hooks
from src.services.orgs import stripe_sandbox as sb

NOW = int(time.time())


@pytest.fixture
def sandbox(monkeypatch):
    redis = FakeRedis()
    config = sb.Settings(
        org_id=1, user_uuid="user_testonly", reference="a" * 48,
        **{plan: dict(price="price_" + plan, link="plink_" + plan,
                      url="https://buy.stripe.com/test_" + plan) for plan in sb.AMOUNTS},
    )
    monkeypatch.setenv("STUDYTOMY_STRIPE_TEST_CONFIG", config.model_dump_json())
    monkeypatch.setenv("STUDYTOMY_STRIPE_TEST_SECRET", "whsec_" + secrets.token_hex(20))
    monkeypatch.setattr(sb, "get_redis_client", lambda: redis)
    monkeypatch.setattr(hooks, "get_redis_client", lambda: redis)
    return redis, config


def snapshot(kind, obj, at=NOW):
    return dict(id="evt_" + secrets.token_hex(8), type=kind, livemode=False, data=dict(object=dict(livemode=False, **obj)), created=at)


def events(plan, sub="sub_demo"):
    amount = sb.AMOUNTS[plan]
    price = "price_" + plan
    checkout = snapshot("checkout.session.completed", dict(
        subscription=sub, mode="subscription", payment_status="paid", client_reference_id="a" * 48,
        payment_link="plink_" + plan, amount_total=amount, currency="lkr",
    ))
    paid = snapshot("invoice.paid", dict(
        parent=dict(subscription_details=dict(subscription=sub)), currency="lkr", amount_paid=amount,
        status="paid", lines=dict(data=[dict(pricing=dict(price_details=dict(price=price)),
                                            quantity=1, period=dict(end=NOW + 3600))]),
    ))
    active = snapshot("customer.subscription.created", dict(
        id=sub, status="active", items=dict(data=[dict(price=dict(id=price), quantity=1,
                                                     current_period_end=NOW + 3600)]),
    ))
    return checkout, paid, active


@pytest.mark.asyncio
@pytest.mark.parametrize("plan", ["pro", "plus"])
async def test_signed_membership_and_cancellation(sandbox, plan, monkeypatch):
    import os
    app = FastAPI()
    app.include_router(hooks.router)
    url = "/studytomy/stripe/sandbox/webhook"
    secret = os.environ["STUDYTOMY_STRIPE_TEST_SECRET"]

    async def view():
        return await sb.for_member(1, "user_testonly")

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        async def send(event, timestamp=None, expected=204):
            raw = json.dumps(event)
            sig = stripe.WebhookSignature.generate_signature_header(raw, secret, timestamp)
            res = await client.post(url, content=raw, headers={"stripe-signature": sig})
            assert res.status_code == expected

        checkout, paid, active = events(plan)
        assert (await client.post(url, content=b"{}")).status_code == 400
        await send(checkout, NOW - 600, 400)
        assert await sb.for_member(2, "user_testonly") is None
        assert await sb.for_member(1, "user_other") is None
        await send(paid)
        await send(checkout)
        assert (await view()).plan == "free"
        await send(active)
        await send(active)
        await send(paid)
        assert (await view()).plan == plan
        assert (await view()).pro_url is None
        attrs = active["data"]["object"].copy()
        attrs.pop("livemode")
        await send(snapshot("customer.subscription.updated", dict(attrs, cancel_at_period_end=True), NOW + 2))
        await send(active)
        assert (await view()).status == "ending"
        assert (await view()).ends_at == NOW + 3600
        await send(snapshot("customer.subscription.deleted", dict(id="sub_demo")))
        for event in [active, paid, checkout]:
            await send(event)
        assert (await view()).status == "cancelled"
        assert (await view()).plan == "free"
        monkeypatch.delenv("STUDYTOMY_STRIPE_TEST_SECRET")
        assert (await client.post(url)).status_code == 404


@pytest.mark.parametrize("field,value", [("livemode", True), ("currency", "usd"), ("amount_paid", 1)])
def test_invalid_invoice_never_activates(sandbox, field, value):
    redis, config = sandbox
    checkout, paid, active = events("plus")
    paid["data"]["object"][field] = value
    for event in (active, checkout, paid):
        sb.apply_event(redis, config, event)
    assert sb.membership(redis, config.reference).plan == "free"


def test_independent_subscriptions_and_expiry(sandbox, monkeypatch):
    redis, config = sandbox
    for plan in sb.AMOUNTS:
        for event in events(plan, "sub_" + plan):
            sb.apply_event(redis, config, event)
    assert sb.membership(redis, config.reference).plan == "plus"
    sb.apply_event(redis, config, snapshot("customer.subscription.deleted", dict(id="sub_plus")))
    assert sb.membership(redis, config.reference).plan == "pro"
    monkeypatch.setattr(sb, "time", type("Clock", (), {"time": lambda: NOW + 3601}))
    assert sb.membership(redis, config.reference).plan == "free"
