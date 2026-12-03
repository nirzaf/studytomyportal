"""Provider-agnostic model factory built on Pydantic AI.

`build_model()` reads the global AI config (provider + api_key + base_url) and returns a
configured Pydantic AI ``Model``. Switching providers is a config change only; no business
logic touches a vendor SDK. Embeddings are handled provider-agnostically in ``embeddings.py``.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from hashlib import sha256
import logging
import os
from pathlib import Path
from threading import Lock
from typing import TYPE_CHECKING, cast
from weakref import WeakKeyDictionary

if TYPE_CHECKING:
    from google.genai import Client
    from openai import AsyncOpenAI
    from pydantic_ai.providers import Provider

from pydantic_ai.models import Model

from config.config import get_learnhouse_config

logger = logging.getLogger(__name__)

# When no provider is configured we default to Google so existing Gemini-only
# deployments keep working with no config change.
DEFAULT_PROVIDER = "google"
DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434/v1"

_GOOGLE_ALIASES = {"google", "google-gla", "gemini"}
# Providers that speak the OpenAI Chat Completions API (incl. local/compatible servers).
# `openrouter` has its own branch (it auto-configures its base URL), so it's not listed here.
_OPENAI_ALIASES = {"openai", "openai-compatible", "azure", "together"}


@dataclass(frozen=True)
class _Connection[P]:
    provider: P
    is_closed: Callable[[], bool]
    close: Callable[[], Awaitable[None]]


_PROVIDER_POOL_LIMIT = 16
_PROVIDER_POOLS: WeakKeyDictionary[asyncio.AbstractEventLoop, dict[bytes, _Connection[object]]] = WeakKeyDictionary()
_POOL_LOCK = Lock()
_HTTP_ENV = {"http_proxy", "https_proxy", "all_proxy", "no_proxy", "ssl_cert_file", "ssl_cert_dir"}


def start_provider_pool() -> None:
    """Enable connection reuse for the application's current event loop."""
    loop = asyncio.get_running_loop()
    with _POOL_LOCK:
        _PROVIDER_POOLS.setdefault(loop, {})


async def close_provider_pool() -> None:
    """Release this loop's SDK connections after request and worker shutdown."""
    loop = asyncio.get_running_loop()
    with _POOL_LOCK:
        pool = _PROVIDER_POOLS.pop(loop, {})
    closed = await asyncio.gather(*(entry.close() for entry in pool.values()), return_exceptions=True)
    if any(isinstance(result, BaseException) for result in closed):
        logger.warning("One or more AI provider connections could not be closed.")


def _shared_provider[P](
    scope: tuple[str | None, ...],
    env_prefixes: tuple[str, ...],
    build: Callable[[], P],
    connect: Callable[[], _Connection[P]],
) -> P:
    """Reuse an SDK wrapper for one event loop and credential scope."""
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        return build()
    with _POOL_LOCK:
        pool = _PROVIDER_POOLS.get(loop)
    if pool is None:
        return build()

    # The SDK can also read base URL, organization, project and custom
    # headers from its environment. Hash the effective inputs because they
    # can include secrets that should not appear in a cache key.
    environment = sorted(
        (name, value) for name, value in os.environ.copy().items()
        if name.startswith(env_prefixes) or name.lower() in _HTTP_ENV
    )
    key = sha256(repr((scope, environment)).encode()).digest()
    existing = pool.get(key)
    if existing is not None and not existing.is_closed():
        return cast(P, existing.provider)

    # Keep existing connections available to in-flight requests. Leave
    # additional configurations uncached until this application loop ends.
    if existing is None and len(pool) >= _PROVIDER_POOL_LIMIT:
        return build()
    entry = connect()
    pool[key] = entry
    return entry.provider


def _shared_openai_sdk_provider(
    scope: tuple[str | None, ...],
    env_prefixes: tuple[str, ...],
    build: Callable[[], Provider[AsyncOpenAI]],
) -> Provider[AsyncOpenAI]:
    def connect() -> _Connection[Provider[AsyncOpenAI]]:
        provider = build()
        return _Connection(provider, provider.client.is_closed, provider.client.close)

    return _shared_provider(scope, env_prefixes, build, connect)


def openai_provider(provider_id: str, *, api_key: str, base_url: str | None) -> Provider[AsyncOpenAI]:
    from pydantic_ai.providers.openai import OpenAIProvider

    return _shared_openai_sdk_provider(
        ("openai", provider_id, api_key, base_url),
        ("OPENAI_",),
        lambda: OpenAIProvider(api_key=api_key, base_url=base_url),
    )


def ollama_provider(base_url: str | None) -> Provider[AsyncOpenAI]:
    from pydantic_ai.providers.ollama import OllamaProvider

    url = base_url or DEFAULT_OLLAMA_BASE_URL
    return _shared_openai_sdk_provider(
        ("ollama", url),
        ("OLLAMA_", "OPENAI_"),
        lambda: OllamaProvider(base_url=url),
    )


def google_provider(api_key: str) -> Provider[Client]:
    from google.genai._base_url import get_base_url
    from pydantic_ai.providers.google import GoogleProvider, _create_google_httpx2_client

    base_url = get_base_url(vertexai=False)

    def connect() -> _Connection[Provider[Client]]:
        # Passing our transport makes ownership explicit. Gemini's SDK will
        # not close an injected transport on its own.
        transport = _create_google_httpx2_client()
        provider = GoogleProvider(api_key=api_key, base_url=base_url, http_client=transport)

        async def close() -> None:
            try:
                await provider.client.aio.aclose()
            finally:
                try:
                    await transport.aclose()
                finally:
                    provider.client.close()

        return _Connection(provider, lambda: transport.is_closed, close)

    return _shared_provider(
        ("google", api_key, base_url),
        ("GOOGLE_", "GEMINI_"),
        lambda: GoogleProvider(api_key=api_key),
        connect,
    )


def _bedrock_config_fingerprint() -> tuple[str, ...] | None:
    """Watch the SDK's region and endpoint configuration even for explicit credentials."""
    files = (
        os.getenv("AWS_CONFIG_FILE") or "~/.aws/config",
        os.getenv("AWS_SHARED_CREDENTIALS_FILE") or "~/.aws/credentials",
    )
    fingerprint = []
    for filename in files:
        try:
            path = Path(os.path.expandvars(filename)).expanduser().absolute()
            metadata = path.stat()
            fingerprint.append(repr((path, metadata.st_dev, metadata.st_ino, metadata.st_ctime_ns)))
        except FileNotFoundError:
            fingerprint.append(str(path))
        except (OSError, RuntimeError):
            return None
    return tuple(fingerprint)


class AINotConfiguredError(Exception):
    """Raised when the configured AI provider is missing its API key."""


def build_model(model_name: str) -> Model:
    """Build a Pydantic AI ``Model`` for ``model_name`` using the global AI config.

    Provider SDKs are imported lazily so an unused/uninstalled provider never breaks import.
    """
    lh_config = get_learnhouse_config()
    cfg = lh_config.ai_config
    # Treat None / empty / whitespace-only as "unset" and fall back to the default provider.
    provider_id = (getattr(cfg, "provider", None) or "").strip().lower() or DEFAULT_PROVIDER
    api_key = getattr(cfg, "api_key", None)
    base_url = getattr(cfg, "base_url", None) or None  # treat "" as unset

    # Ollama (and other local OpenAI-compatible servers) need no real key.
    if provider_id == "ollama":
        from pydantic_ai.models.openai import OpenAIChatModel
        return OpenAIChatModel(model_name, provider=ollama_provider(base_url))

    # AWS Bedrock: credentials come from the standard AWS chain (env vars, IAM role, or
    # `~/.aws` profile) + AWS_REGION, so no LEARNHOUSE_AI_API_KEY is required. If one is set
    # it is passed through as a Bedrock API key. Model names are Bedrock model IDs, e.g.
    # "anthropic.claude-sonnet-4-5-20250929-v1:0" or "us.anthropic.claude-...".
    if provider_id == "bedrock":
        from pydantic_ai.models.bedrock import BedrockConverseModel
        from pydantic_ai.providers.bedrock import BedrockProvider

        def build_bedrock() -> BedrockProvider:
            return BedrockProvider(api_key=api_key) if api_key else BedrockProvider()

        # Keep SDK profile/role discovery per construction. Explicit bearer or
        # environment credentials can be scoped without looking up a principal.
        explicit = (
            api_key or os.getenv("AWS_BEARER_TOKEN_BEDROCK")
            or (os.getenv("AWS_ACCESS_KEY_ID") and os.getenv("AWS_SECRET_ACCESS_KEY"))
        )
        fingerprint = _bedrock_config_fingerprint() if explicit and not os.getenv("AWS_DATA_PATH") else None
        if fingerprint is None:
            return BedrockConverseModel(model_name, provider=build_bedrock())

        def connect_bedrock() -> _Connection[BedrockProvider]:
            gateway = build_bedrock()

            async def close() -> None:
                await asyncio.to_thread(gateway.client.close)

            return _Connection(gateway, lambda: False, close)

        gateway = _shared_provider(
            ("bedrock", api_key, *fingerprint), ("AWS_",), build_bedrock, connect_bedrock,
        )
        return BedrockConverseModel(model_name, provider=gateway)

    # The google provider falls back to the legacy gemini_api_key so upgrades are seamless.
    if provider_id in _GOOGLE_ALIASES and not api_key:
        api_key = getattr(cfg, "gemini_api_key", None)

    if not api_key:
        raise AINotConfiguredError(
            "AI provider API key not configured (set LEARNHOUSE_AI_API_KEY)"
        )

    if provider_id in _GOOGLE_ALIASES:
        from pydantic_ai.models.google import GoogleModel
        return GoogleModel(model_name, provider=google_provider(api_key))

    # OpenRouter: an OpenAI-compatible gateway to many models. Its provider auto-configures
    # the base URL, so users only set provider + api_key + a model slug (e.g.
    # "anthropic/claude-sonnet-4-5", "openai/gpt-4o-mini"). app_title gives dashboard attribution.
    if provider_id == "openrouter":
        from pydantic_ai.models.openai import OpenAIChatModel
        from pydantic_ai.providers.openrouter import OpenRouterProvider

        app_title = getattr(lh_config, "site_name", None) or "Studytomy Portal"
        gateway = _shared_openai_sdk_provider(
            ("openrouter", api_key, app_title),
            ("OPENROUTER_", "OPENAI_"),
            lambda: OpenRouterProvider(api_key=api_key, app_title=app_title),
        )
        return OpenAIChatModel(model_name, provider=gateway)

    if provider_id in _OPENAI_ALIASES:
        from pydantic_ai.models.openai import OpenAIChatModel
        return OpenAIChatModel(
            model_name, provider=openai_provider(provider_id, api_key=api_key, base_url=base_url)
        )

    if provider_id == "anthropic":
        from pydantic_ai.models.anthropic import AnthropicModel
        from pydantic_ai.providers.anthropic import AnthropicProvider

        def build_anthropic() -> AnthropicProvider:
            return AnthropicProvider(api_key=api_key)

        def connect_anthropic() -> _Connection[AnthropicProvider]:
            gateway = build_anthropic()
            return _Connection(gateway, gateway.client.is_closed, gateway.client.close)

        gateway = _shared_provider(
            ("anthropic", api_key), ("ANTHROPIC_",), build_anthropic, connect_anthropic
        )
        return AnthropicModel(model_name, provider=gateway)

    # DeepSeek (Chinese): OpenAI-compatible; provider auto-configures api.deepseek.com.
    if provider_id == "deepseek":
        from pydantic_ai.models.openai import OpenAIChatModel
        from pydantic_ai.providers.deepseek import DeepSeekProvider

        gateway = _shared_openai_sdk_provider(
            ("deepseek", api_key),
            ("DEEPSEEK_", "OPENAI_"),
            lambda: DeepSeekProvider(api_key=api_key),
        )
        return OpenAIChatModel(model_name, provider=gateway)

    # Moonshot AI / Kimi (Chinese): OpenAI-compatible; auto-configures api.moonshot.ai.
    if provider_id in ("moonshot", "moonshotai", "kimi"):
        from pydantic_ai.models.openai import OpenAIChatModel
        from pydantic_ai.providers.moonshotai import MoonshotAIProvider

        gateway = _shared_openai_sdk_provider(
            ("moonshotai", api_key),
            ("MOONSHOTAI_", "OPENAI_"),
            lambda: MoonshotAIProvider(api_key=api_key),
        )
        return OpenAIChatModel(model_name, provider=gateway)

    if provider_id == "mistral":
        from pydantic_ai._http import create_async_httpx2_client
        from pydantic_ai.models.mistral import MistralModel
        from pydantic_ai.providers.mistral import MistralProvider

        def connect_mistral() -> _Connection[MistralProvider]:
            transport = create_async_httpx2_client()
            gateway = MistralProvider(api_key=api_key, http_client=transport)
            gateway.client.__enter__()

            async def close() -> None:
                try:
                    await transport.aclose()
                finally:
                    gateway.client.__exit__(None, None, None)

            return _Connection(gateway, lambda: transport.is_closed, close)

        gateway = _shared_provider(
            ("mistral", api_key),
            ("MISTRAL_",),
            lambda: MistralProvider(api_key=api_key),
            connect_mistral,
        )
        return MistralModel(model_name, provider=gateway)

    raise AINotConfiguredError(f"Unsupported AI provider '{provider_id}'")
