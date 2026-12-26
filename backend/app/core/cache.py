from typing import Any
from cachetools import TTLCache

from app.core.config import get_settings

_settings = get_settings()

# In-memory caches to keep MongoDB Atlas M0 reads near zero on free tier
config_cache: TTLCache[str, dict[str, Any]] = TTLCache(
    maxsize=4,
    ttl=_settings.config_cache_ttl_seconds,
)
challenges_cache: TTLCache[str, list[dict[str, Any]]] = TTLCache(
    maxsize=32,
    ttl=_settings.config_cache_ttl_seconds,
)
match_version_cache: TTLCache[str, dict[str, Any]] = TTLCache(
    maxsize=512,
    ttl=_settings.poll_cache_ttl_seconds,
)


def get_cached_config() -> dict[str, Any] | None:
    """Return cached global platform config if present."""
    return config_cache.get("global_config")


def set_cached_config(config_doc: dict[str, Any]) -> None:
    """Store global platform config in memory."""
    config_cache["global_config"] = config_doc
