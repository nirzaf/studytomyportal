"""Subprocess smoke tests for the API's optional Sentry initialization."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

API_ROOT = Path(__file__).resolve().parents[2]
REPO_ROOT = API_ROOT.parents[1]


@pytest.mark.parametrize(
    "dsn",
    [None, "https://public@example.invalid/1"],
    ids=["disabled", "configured"],
)
def test_api_app_starts_with_sentry_disabled_or_configured(dsn):
    env = os.environ.copy()
    env["PYTHONPATH"] = os.pathsep.join(
        [str(API_ROOT), env.get("PYTHONPATH", "")]
    ).rstrip(os.pathsep)
    env["LEARNHOUSE_SQL_CONNECTION_STRING"] = (
        "postgresql+asyncpg://test:test@127.0.0.1:5432/sentry_smoke_test"
    )
    if dsn is None:
        env.pop("STUDYTOMY_TEST_SENTRY_DSN", None)
    else:
        env["STUDYTOMY_TEST_SENTRY_DSN"] = dsn

    script = r"""
import os
from fastapi.testclient import TestClient
import config.config as config_module

config = config_module.get_learnhouse_config()
config.general_config.sentry_config.dsn = os.environ.get("STUDYTOMY_TEST_SENTRY_DSN")
config_module.get_learnhouse_config = lambda: config

import app
import sentry_sdk

async def no_op():
    return None

app.startup_app = lambda application: no_op
app.shutdown_app = lambda application: no_op

with TestClient(app.app) as client:
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"Message": "Welcome to Studytomy ✨"}

active = sentry_sdk.get_client().is_active()
expected_active = os.environ.get("STUDYTOMY_TEST_SENTRY_DSN") is not None
assert active is expected_active
if expected_active:
    assert sentry_sdk.get_client().options["send_default_pii"] is False
"""
    result = subprocess.run(
        [sys.executable, "-c", script],
        cwd=API_ROOT,
        env=env,
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )
    assert result.returncode == 0, result.stderr or result.stdout


def test_renovate_caps_sentry_sdk_without_changing_the_working_pin():
    renovate = json.loads((REPO_ROOT / "renovate.json").read_text(encoding="utf-8"))
    sentry_rules = [
        rule
        for rule in renovate["packageRules"]
        if "sentry-sdk" in rule.get("matchPackageNames", [])
    ]
    assert any(rule.get("allowedVersions") == "<3" for rule in sentry_rules)

    pyproject = (API_ROOT / "pyproject.toml").read_text(encoding="utf-8")
    assert '"sentry-sdk[fastapi]==2.74.0"' in pyproject
