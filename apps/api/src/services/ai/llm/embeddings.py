"""Provider-agnostic embeddings (Pydantic AI).

Embeddings follow the configured AI provider wherever that provider exposes an embeddings API:
Google and the OpenAI family (OpenAI, Azure, Together, and local Ollama). Providers without
an embeddings API (Anthropic, DeepSeek, Moonshot, Mistral, OpenRouter, Bedrock) transparently fall back to
Google embeddings when ``gemini_api_key`` is set, otherwise a clear error is raised.

The output dimensionality is pinned (default 768) to match the ``Vector(768)`` pgvector column
in ``CourseEmbedding``. Changing ``embedding_dimensions`` requires migrating that column and
re-indexing existing courses.
"""

from __future__ import annotations

import asyncio
from functools import lru_cache
from importlib.metadata import PackageNotFoundError, version
import logging
import hashlib
import json
import os
from pathlib import Path

from pydantic_ai.embeddings import Embedder, EmbeddingModel, EmbeddingSettings

from config.config import get_learnhouse_config
from src.services.ai.llm.provider import (
    DEFAULT_OLLAMA_BASE_URL,
    DEFAULT_PROVIDER,
    AINotConfiguredError,
    _GOOGLE_ALIASES,
    _OPENAI_ALIASES,
)

logger = logging.getLogger(__name__)

# Default dimensionality; matches Vector(768) in src/db/course_embeddings.py.
DEFAULT_EMBEDDING_DIMENSIONS = 768
LOCAL_EMBEDDING_PROVIDER = "fastembed"
LOCAL_EMBEDDING_MODEL = "BAAI/bge-base-en-v1.5"
_LOCAL_MODELS = {
    LOCAL_EMBEDDING_MODEL: (768, "model_optimized.onnx"),
    "BAAI/bge-small-en-v1.5": (384, "model_optimized.onnx"),
    "sentence-transformers/all-MiniLM-L6-v2": (384, "model.onnx"),
}

# Per-provider default embedding model. All chosen to produce 768-dim vectors so the existing
# vector store keeps working out of the box.
_DEFAULT_EMBEDDING_MODEL = {
    "google": "gemini-embedding-001",
    "openai": "text-embedding-3-small",
    "ollama": "nomic-embed-text",
}


def embedding_dimensions() -> int:
    cfg = get_learnhouse_config().ai_config
    return getattr(cfg, "embedding_dimensions", None) or DEFAULT_EMBEDDING_DIMENSIONS


def _resolve_embedding_provider(cfg) -> str:
    """Embeddings follow `embedding_provider`, else the main `provider`, else the default."""
    explicit = (getattr(cfg, "embedding_provider", None) or "").strip().lower()
    if explicit:
        return explicit
    return (getattr(cfg, "provider", None) or "").strip().lower() or DEFAULT_PROVIDER


def _embedding_target(cfg) -> tuple[str, str]:
    provider = _resolve_embedding_provider(cfg)
    if provider == LOCAL_EMBEDDING_PROVIDER:
        return provider, getattr(cfg, "embedding_model", None) or LOCAL_EMBEDDING_MODEL
    if provider in _GOOGLE_ALIASES or (provider != "ollama" and provider not in _OPENAI_ALIASES):
        provider, family = "google", "google"
    elif provider == "ollama":
        family = "ollama"
    else:
        family = "openai"
    return provider, getattr(cfg, "embedding_model", None) or _DEFAULT_EMBEDDING_MODEL[family]


def _local_model_path() -> Path:
    path = Path(os.environ.get("LEARNHOUSE_AI_EMBEDDING_LOCAL_MODEL_PATH", ""))
    if not path.is_absolute() or not path.is_dir():
        raise AINotConfiguredError("Configure an absolute local FastEmbed model snapshot directory.")
    return path.resolve()


@lru_cache(maxsize=2)
def _local_space(path: Path, model: str) -> dict:
    try:
        fastembed_version = version("fastembed")
    except PackageNotFoundError:
        raise AINotConfiguredError("Install the optional local syllabus tools to use FastEmbed.") from None
    native_dimensions, graph_filename = _LOCAL_MODELS[model]
    artifacts = {}
    for name in (graph_filename, "config.json", "tokenizer.json", "tokenizer_config.json", "special_tokens_map.json"):
        with (path / name).open("rb") as stream:
            artifacts[name] = hashlib.file_digest(stream, "sha256").hexdigest()
    provenance = {
        "artifacts_sha256": hashlib.sha256(json.dumps(artifacts, sort_keys=True).encode()).hexdigest(),
        "fastembed_version": fastembed_version,
    }
    if native_dimensions != DEFAULT_EMBEDDING_DIMENSIONS:
        provenance.update(native_dimensions=native_dimensions, representation="zero_extended_v1")
    return provenance


@lru_cache(maxsize=2)
def _local_embedder(path: Path, model: str):
    from fastembed import TextEmbedding

    threads = max(1, min(4, int(os.getenv("LEARNHOUSE_AI_EMBEDDING_LOCAL_THREADS", "2"))))
    return TextEmbedding(
        model_name=model, specific_model_path=str(path), local_files_only=True, threads=threads,
    )


def _local_vectors(path: Path, model: str, texts: list[str], *, query: bool = False) -> list[list[float]]:
    embedder = _local_embedder(path, model)
    order = sorted(range(len(texts)), key=lambda index: len(texts[index]))
    vectors = (embedder.query_embed(texts[0]) if query
               else embedder.embed([texts[index] for index in order], batch_size=12))
    native_dimensions, _ = _LOCAL_MODELS[model]
    result = [[] for _ in texts]
    for index, vector in zip(order, vectors, strict=True):
        if len(vector) != native_dimensions:
            raise ValueError("The local model returned an unexpected native dimension.")
        # Zero extension retains inner products and cosine distances in the
        # shared 768-column. The model and transform identify a separate space.
        result[index] = vector.tolist() + [0.0] * (DEFAULT_EMBEDDING_DIMENSIONS - native_dimensions)
    return result


def _require_local_space(model: str):
    if model not in _LOCAL_MODELS or embedding_dimensions() != DEFAULT_EMBEDDING_DIMENSIONS:
        raise AINotConfiguredError("Local FastEmbed requires a supported model and the existing 768-dimensional index.")
    return _local_model_path()


@lru_cache(maxsize=2)
def _document_tokenizer(path: Path):
    from tokenizers import Tokenizer

    tokenizer = Tokenizer.from_file(str(path / "tokenizer.json"))
    tokenizer.no_padding()
    tokenizer.no_truncation()
    return tokenizer


def local_syllabus_document_windows(text: str) -> list[str]:
    """Preserve the whole excerpt when the pinned model's tokenizer exceeds its input limit."""
    provider, model = _embedding_target(get_learnhouse_config().ai_config)
    if provider != LOCAL_EMBEDDING_PROVIDER:
        return [text]
    tokenizer = _document_tokenizer(_require_local_space(model))
    offsets = tokenizer.encode(text, add_special_tokens=False).offsets
    if len(offsets) <= 510:
        return [text]
    # Leave headroom for special tokens and subwords that tokenize differently
    # at a new document boundary. Keep the original text and overlap intact.
    parts = []
    start = 0
    while start < len(offsets):
        end = min(len(offsets), start + 464)
        left = 0 if start == 0 else offsets[start][0]
        right = len(text) if end == len(offsets) else offsets[end][0]
        parts.append(text[left:right])
        if end == len(offsets):
            break
        start = end - 32
    return parts


def embedding_provenance() -> tuple[str, dict]:
    """Identify a configured vector space without retaining endpoint credentials."""
    cfg = get_learnhouse_config().ai_config
    provider, model = _embedding_target(cfg)
    provenance = {
        "provider": provider, "model": model, "dimensions": embedding_dimensions(),
        "model_revision": os.getenv("LEARNHOUSE_AI_EMBEDDING_MODEL_REVISION", "").strip()[:100] or None,
    }
    if provider == LOCAL_EMBEDDING_PROVIDER:
        provenance.update(_local_space(_require_local_space(model), model))
    endpoint = None if provider in {"google", LOCAL_EMBEDDING_PROVIDER} else getattr(cfg, "base_url", None)
    if provider == "ollama" and not endpoint:
        endpoint = DEFAULT_OLLAMA_BASE_URL
    provenance["endpoint_sha256"] = hashlib.sha256(endpoint.encode()).hexdigest() if endpoint else None
    signature = hashlib.sha256(json.dumps(provenance, sort_keys=True).encode()).hexdigest()
    return signature, provenance


def build_embedding_model() -> EmbeddingModel:
    """Build a Pydantic AI ``EmbeddingModel`` for the configured (embedding) provider."""
    cfg = get_learnhouse_config().ai_config
    prov = _resolve_embedding_provider(cfg)
    main_provider = (getattr(cfg, "provider", None) or "").strip().lower() or DEFAULT_PROVIDER
    api_key = getattr(cfg, "api_key", None)
    base_url = getattr(cfg, "base_url", None) or None
    _, model_name = _embedding_target(cfg)
    settings = EmbeddingSettings(dimensions=embedding_dimensions())

    if prov in _GOOGLE_ALIASES:
        from pydantic_ai.embeddings.google import GoogleEmbeddingModel
        from pydantic_ai.providers.google import GoogleProvider

        # Use the main api_key only when the main provider is also Google; otherwise the
        # dedicated gemini_api_key carries the Google credentials.
        key = getattr(cfg, "gemini_api_key", None) or (api_key if main_provider in _GOOGLE_ALIASES else None)
        if not key:
            raise AINotConfiguredError(
                "Google embeddings require an API key (set LEARNHOUSE_GEMINI_API_KEY)."
            )
        return GoogleEmbeddingModel(
            model_name,
            provider=GoogleProvider(api_key=key),
            settings=settings,
        )

    if prov == "ollama":
        from pydantic_ai.embeddings.openai import OpenAIEmbeddingModel
        from pydantic_ai.providers.ollama import OllamaProvider

        return OpenAIEmbeddingModel(
            model_name,
            provider=OllamaProvider(base_url=base_url or DEFAULT_OLLAMA_BASE_URL),
            settings=settings,
        )

    if prov in _OPENAI_ALIASES:
        from pydantic_ai.embeddings.openai import OpenAIEmbeddingModel
        from pydantic_ai.providers.openai import OpenAIProvider

        if not api_key:
            raise AINotConfiguredError(
                "OpenAI embeddings require an API key (set LEARNHOUSE_AI_API_KEY)."
            )
        return OpenAIEmbeddingModel(
            model_name,
            provider=OpenAIProvider(api_key=api_key, base_url=base_url),
            settings=settings,
        )

    # Providers without an embeddings API (anthropic, deepseek, moonshot, mistral, openrouter, bedrock):
    # fall back to Google embeddings when a Gemini key is available.
    gemini_key = getattr(cfg, "gemini_api_key", None)
    if gemini_key:
        from pydantic_ai.embeddings.google import GoogleEmbeddingModel
        from pydantic_ai.providers.google import GoogleProvider

        logger.info(
            "Provider '%s' has no embeddings API; using Google embeddings for RAG.", prov
        )
        return GoogleEmbeddingModel(
            model_name,
            provider=GoogleProvider(api_key=gemini_key),
            settings=settings,
        )

    raise AINotConfiguredError(
        f"Provider '{prov}' has no embeddings API. Set LEARNHOUSE_AI_EMBEDDING_PROVIDER to "
        "'google', 'openai', or 'ollama' (with its credentials), or set LEARNHOUSE_GEMINI_API_KEY "
        "to use Google embeddings for RAG."
    )


def _embedder() -> Embedder:
    return Embedder(build_embedding_model())


async def embed_documents(texts: list[str]) -> list[list[float]]:
    """Embed a batch of documents; returns one vector per input."""
    provider, model = _embedding_target(get_learnhouse_config().ai_config)
    if provider == LOCAL_EMBEDDING_PROVIDER:
        return await asyncio.to_thread(_local_vectors, _require_local_space(model), model, texts)
    result = await _embedder().embed(texts, input_type="document")
    return [list(v) for v in result.embeddings]


async def embed_query(text: str) -> list[float]:
    """Embed a single query string."""
    provider, model = _embedding_target(get_learnhouse_config().ai_config)
    if provider == LOCAL_EMBEDDING_PROVIDER:
        vectors = await asyncio.to_thread(_local_vectors, _require_local_space(model), model, [text], query=True)
        return vectors[0]
    result = await _embedder().embed(text, input_type="query")
    return list(result.embeddings[0])
