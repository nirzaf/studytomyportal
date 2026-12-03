import asyncio
from types import SimpleNamespace

import pytest

from src.services.ai.llm import embeddings, provider


async def test_native_model_and_embeddings_share_only_the_active_credential_scope(monkeypatch):
    config = SimpleNamespace(ai_config=SimpleNamespace(
        provider="openai", api_key="synthetic-first", base_url="http://127.0.0.1:1/v1",
    ))
    monkeypatch.setattr(provider, "get_learnhouse_config", lambda: config)
    monkeypatch.setattr(embeddings, "get_learnhouse_config", lambda: config)
    provider.start_provider_pool()
    try:
        original = provider.build_model("synthetic").client
        assert provider.build_model("different-model").client is original
        assert embeddings.build_embedding_model()._provider.client is original

        config.ai_config.api_key = "synthetic-rotated"
        rotated = provider.build_model("synthetic").client
        assert rotated is not original
        monkeypatch.setenv("OPENAI_ORG_ID", "synthetic-other-org")
        different_org = provider.build_model("synthetic").client
        assert different_org is not rotated
        assert provider.build_model("synthetic").client is different_org

        config.ai_config.base_url = "http://127.0.0.1:2/v1"
        different_url = provider.build_model("synthetic").client
        assert different_url is not different_org
        assert str(different_url.base_url) == "http://127.0.0.1:2/v1/"
    finally:
        await provider.close_provider_pool()
    assert all(client.is_closed() for client in (original, rotated, different_org, different_url))


async def test_openai_pool_has_independent_event_loop_and_capacity(monkeypatch):
    monkeypatch.setattr(provider, "_PROVIDER_POOL_LIMIT", 1)
    provider.start_provider_pool()
    try:
        primary = provider.openai_provider("openai", api_key="synthetic-first", base_url="http://127.0.0.1:1/v1")

        async def on_another_loop():
            provider.start_provider_pool()
            try:
                return provider.openai_provider("openai", api_key="synthetic-first", base_url="http://127.0.0.1:1/v1")
            finally:
                await provider.close_provider_pool()

        detached = await asyncio.to_thread(asyncio.run, on_another_loop())
        assert detached is not primary
        assert detached.client.is_closed()
        assert not primary.client.is_closed()
        fallback = provider.openai_provider("openai", api_key="synthetic-second", base_url="http://127.0.0.1:1/v1")
        other_fallback = provider.openai_provider("openai", api_key="synthetic-second", base_url="http://127.0.0.1:1/v1")
        try:
            assert fallback is not other_fallback
            assert provider.openai_provider("openai", api_key="synthetic-first", base_url="http://127.0.0.1:1/v1") is primary
        finally:
            await fallback.client.close()
            await other_fallback.client.close()
    finally:
        await provider.close_provider_pool()
    assert primary.client.is_closed()


async def test_ollama_model_and_embeddings_share_only_the_active_credential_scope(monkeypatch):
    config = SimpleNamespace(ai_config=SimpleNamespace(
        provider="ollama", api_key=None, base_url="http://127.0.0.1:1/v1",
    ))
    monkeypatch.setattr(provider, "get_learnhouse_config", lambda: config)
    monkeypatch.setattr(embeddings, "get_learnhouse_config", lambda: config)
    monkeypatch.setenv("OLLAMA_API_KEY", "synthetic-ollama-first")
    clients = []
    provider.start_provider_pool()
    try:
        original = provider.build_model("qwen3").client
        clients.append(original)
        embedded = embeddings.build_embedding_model()._provider.client
        clients.append(embedded)
        assert embedded is original

        openai = provider.openai_provider(
            "openai", api_key="synthetic-ollama-first", base_url=config.ai_config.base_url
        ).client
        clients.append(openai)
        assert openai is not original

        monkeypatch.setenv("OLLAMA_API_KEY", "synthetic-ollama-second")
        rotated = provider.build_model("qwen3").client
        clients.append(rotated)
        assert rotated is not original
        assert embeddings.build_embedding_model()._provider.client is rotated

        config.ai_config.base_url = "http://127.0.0.1:2/v1"
        moved = provider.build_model("qwen3").client
        clients.append(moved)
        assert moved is not rotated
        assert str(moved.base_url) == "http://127.0.0.1:2/v1/"
        assert not original.is_closed()
    finally:
        await provider.close_provider_pool()
        leaked = [client for client in set(clients) if not client.is_closed()]
        for client in leaked:
            await client.close()

    assert not leaked



@pytest.mark.parametrize(
    ("configured", "sdk_name", "environment", "value"),
    [
        ("deepseek", "deepseek", "OPENAI_PROJECT_ID", "synthetic-project"),
        ("kimi", "moonshotai", "MOONSHOTAI_BASE_URL", "http://127.0.0.1:1/v1"),
        ("openrouter", "openrouter", "OPENROUTER_APP_URL", "http://127.0.0.1:1"),
    ],
)
async def test_gateway_pool_preserves_sdk_identity_and_configuration(
    monkeypatch, configured, sdk_name, environment, value
):
    monkeypatch.delenv(environment, raising=False)
    config = SimpleNamespace(
        ai_config=SimpleNamespace(provider=configured, api_key="synthetic-first"),
        site_name="Synthetic first title",
    )
    monkeypatch.setattr(provider, "get_learnhouse_config", lambda: config)
    clients = set()

    def model(name):
        result = provider.build_model(f"openai/{name}" if configured == "openrouter" else name)
        clients.add(result.client)
        assert result.system == sdk_name
        return result.client

    provider.start_provider_pool()
    try:
        original = model("synthetic-first-model")
        assert model("synthetic-other-model") is original

        monkeypatch.setenv(environment, value)
        changed_environment = model("synthetic-first-model")
        assert changed_environment is not original
        if configured == "openrouter":
            config.site_name = "Synthetic second title"
            changed_title = model("synthetic-first-model")
            assert changed_title is not changed_environment
            assert changed_title.default_headers["X-Title"] == config.site_name

        config.ai_config.api_key = "synthetic-rotated"
        rotated = model("synthetic-first-model")
        assert rotated not in (original, changed_environment)
        assert rotated.api_key == config.ai_config.api_key
    finally:
        await provider.close_provider_pool()
        unclosed = [client for client in clients if not client.is_closed()]
        for client in unclosed:
            await client.close()

    assert not unclosed


async def test_gemini_reuses_transport_for_matching_chat_and_embeddings_only(monkeypatch):
    from google.genai import _base_url

    config = SimpleNamespace(ai_config=SimpleNamespace(
        provider="gemini", api_key=None, gemini_api_key="synthetic-gemini-first",
    ))
    monkeypatch.setattr(provider, "get_learnhouse_config", lambda: config)
    monkeypatch.setattr(embeddings, "get_learnhouse_config", lambda: config)
    monkeypatch.setattr(_base_url, "_default_base_gemini_url", "http://127.0.0.1:1")
    clients = []
    provider.start_provider_pool()
    try:
        model = provider.build_model("gemini-2.5-flash")
        first = model.client
        clients.append(first)
        embedded = embeddings.build_embedding_model()._provider.client
        clients.append(embedded)
        assert embedded is first

        config.ai_config.gemini_api_key = "synthetic-gemini-rotated"
        rotated = provider.build_model("gemini-2.5-flash").client
        clients.append(rotated)
        assert rotated is not first
        assert embeddings.build_embedding_model()._provider.client is rotated

        monkeypatch.setattr(_base_url, "_default_base_gemini_url", "http://127.0.0.1:2")
        moved = provider.build_model("gemini-2.5-flash").client
        clients.append(moved)
        assert moved is not rotated
        assert str(moved._api_client._http_options.base_url) == "http://127.0.0.1:2"

        config.ai_config.provider = "anthropic"
        assert embeddings.build_embedding_model()._provider.client is moved
    finally:
        await provider.close_provider_pool()
        unclosed = [client for client in set(clients) if not client._api_client._async_httpx_client.is_closed]
        for client in unclosed:
            await client._api_client._async_httpx_client.aclose()
            await client.aio.aclose()
            client.close()

    assert not unclosed


@pytest.mark.parametrize(
    ("backend", "model_name", "transport"),
    [
        ("anthropic", "claude-sonnet-4-5", lambda client: client._client),
        ("mistral", "mistral-small-latest", lambda client: client.sdk_configuration.async_client),
    ],
)
async def test_native_http_provider_reuses_and_closes_transport(monkeypatch, backend, model_name, transport):
    config = SimpleNamespace(ai_config=SimpleNamespace(provider=backend, api_key="synthetic-first"))
    monkeypatch.setattr(provider, "get_learnhouse_config", lambda: config)
    opened = []

    def build():
        model = provider.build_model(model_name)
        opened.append(transport(model.client))
        return model

    provider.start_provider_pool()
    try:
        original = build()
        assert build().client is original.client
        assert original.system == backend
        config.ai_config.api_key = "synthetic-second"
        rotated = build()
        assert rotated.client is not original.client

        if backend == "anthropic":
            monkeypatch.setenv("ANTHROPIC_BASE_URL", "http://127.0.0.1:1")
            changed = build()
            assert changed.client is not rotated.client
            assert str(changed.client.base_url).rstrip("/") == "http://127.0.0.1:1"
    finally:
        await provider.close_provider_pool()
        unclosed = [client for client in set(opened) if not client.is_closed]
        for client in unclosed:
            await client.aclose()

    assert not unclosed


async def test_bedrock_pool_tracks_credential_and_endpoint_scope(monkeypatch, tmp_path):
    from botocore.client import BaseClient

    config_file = tmp_path / "config"
    config_file.write_text("[default]\nregion = us-east-1\n")
    monkeypatch.setenv("SYNTHETIC_AWS_CONFIG", str(config_file))
    monkeypatch.setenv("AWS_CONFIG_FILE", "$SYNTHETIC_AWS_CONFIG")
    monkeypatch.setenv("AWS_SHARED_CREDENTIALS_FILE", str(tmp_path / "missing-credentials"))
    monkeypatch.setenv("AWS_DEFAULT_REGION", "us-east-1")
    monkeypatch.setenv("AWS_PROFILE", "default")
    monkeypatch.setenv("AWS_DEFAULT_PROFILE", "default")
    monkeypatch.setenv("AWS_EC2_METADATA_DISABLED", "true")
    monkeypatch.setenv("AWS_ENDPOINT_URL_BEDROCK_RUNTIME", "http://127.0.0.1:4011")
    monkeypatch.setenv("AWS_ACCESS_KEY_ID", "synthetic-access")
    monkeypatch.setenv("AWS_SECRET_ACCESS_KEY", "synthetic-secret")
    monkeypatch.setenv("AWS_SESSION_TOKEN", "synthetic-first-token")
    monkeypatch.delenv("AWS_BEARER_TOKEN_BEDROCK", raising=False)
    config = SimpleNamespace(ai_config=SimpleNamespace(provider="bedrock", api_key=None))
    monkeypatch.setattr(provider, "get_learnhouse_config", lambda: config)
    closed = []
    original_close = BaseClient.close

    def close(client):
        closed.append(client)
        original_close(client)

    monkeypatch.setattr(BaseClient, "close", close)
    clients = set()

    def build(name="synthetic-bedrock-model"):
        client = provider.build_model(name).client
        clients.add(client)
        return client

    provider.start_provider_pool()
    try:
        first = build()
        assert build("different-model") is first
        monkeypatch.setenv("AWS_SESSION_TOKEN", "synthetic-rotated-token")
        rotated = build()
        assert rotated is not first
        assert build() is rotated

        monkeypatch.setenv("AWS_ENDPOINT_URL_BEDROCK_RUNTIME", "http://127.0.0.1:4012")
        moved = build()
        assert moved is not rotated
        assert moved.meta.endpoint_url == "http://127.0.0.1:4012"

        config_file.write_text("[default]\nregion = us-east-1\noutput = json\n")
        refreshed = build()
        assert refreshed is not moved
        assert build() is refreshed

        config.ai_config.api_key = "synthetic-bearer"
        bearer = build()
        assert bearer is not refreshed
        assert build() is bearer
        config.ai_config.api_key = "synthetic-other-bearer"
        rotated_bearer = build()
        assert rotated_bearer is not bearer
        assert build() is rotated_bearer
    finally:
        await provider.close_provider_pool()
        owned = set(closed)
        for client in clients - owned:
            client.close()

    assert owned == clients


async def test_bedrock_keeps_profile_credentials_under_sdk_discovery(monkeypatch, tmp_path):
    credentials = tmp_path / "credentials"
    credentials.write_text(
        "[synthetic-profile]\naws_access_key_id = synthetic-id\naws_secret_access_key = synthetic-secret\n"
    )
    monkeypatch.setenv("AWS_PROFILE", "synthetic-profile")
    monkeypatch.setenv("AWS_DEFAULT_PROFILE", "synthetic-profile")
    monkeypatch.setenv("AWS_CONFIG_FILE", str(tmp_path / "missing-config"))
    monkeypatch.setenv("AWS_SHARED_CREDENTIALS_FILE", str(credentials))
    monkeypatch.setenv("AWS_DEFAULT_REGION", "us-east-1")
    monkeypatch.setenv("AWS_EC2_METADATA_DISABLED", "true")
    for key in ("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN", "AWS_BEARER_TOKEN_BEDROCK"):
        monkeypatch.delenv(key, raising=False)
    config = SimpleNamespace(ai_config=SimpleNamespace(provider="bedrock", api_key=None))
    monkeypatch.setattr(provider, "get_learnhouse_config", lambda: config)

    clients = []
    provider.start_provider_pool()
    try:
        for _ in range(2):
            clients.append(provider.build_model("synthetic-bedrock-model").client)
        assert clients[0] is not clients[1]
    finally:
        await provider.close_provider_pool()
        for client in clients:
            client.close()
