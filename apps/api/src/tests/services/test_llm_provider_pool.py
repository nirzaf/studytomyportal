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
