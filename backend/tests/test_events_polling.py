import asyncio

from app.core.cache import match_version_cache
from app.services.event_service import get_match_events


class _ExplodingDB:
    """Raises if DB is touched—proves cache hit performs 0 MongoDB reads."""

    def __getitem__(self, name):
        raise AssertionError("Database should not be queried on version cache hit!")


def test_events_polling_cache_hit_skips_db():
    match_version_cache["m_poll"] = {
        "version": 3,
        "event_logs": [{"event": "TOSS_COMPLETED", "team": "team_a", "timestamp": "2026-12-25T10:00:00Z"}],
    }

    no_change = asyncio.run(get_match_events(_ExplodingDB(), "m_poll", since_version=3))
    assert no_change == {"changed": False, "version": 3, "events": []}

    changed = asyncio.run(get_match_events(_ExplodingDB(), "m_poll", since_version=2))
    assert changed["changed"] is True
    assert changed["version"] == 3
    assert len(changed["events"]) == 1
