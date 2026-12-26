"""Shared pytest configuration and test isolation helpers for backend tests."""

import pytest

from app.core.cache import challenges_cache, config_cache, match_version_cache


@pytest.fixture(autouse=True)
def clear_in_memory_caches():
    """Ensure in-memory TTL caches start clean for every test."""
    config_cache.clear()
    challenges_cache.clear()
    match_version_cache.clear()
    yield
    config_cache.clear()
    challenges_cache.clear()
    match_version_cache.clear()
