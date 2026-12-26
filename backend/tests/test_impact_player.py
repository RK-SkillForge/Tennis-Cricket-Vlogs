import asyncio
from fastapi import HTTPException
import pytest

from app.core.security import hash_host_token
from app.services.gameplay_service import use_impact_player_atomic


class _FakeMatchesCollection:
    def __init__(self, doc):
        self.doc = doc

    async def find_one(self, query):
        if self.doc and self.doc["_id"] == query.get("_id"):
            return self.doc
        return None

    async def find_one_and_update(self, filter=None, update=None, return_document=True):
        if not self.doc or self.doc["_id"] != filter.get("_id"):
            return None
        if "team_a.impact_used" in filter and self.doc["team_a"]["impact_used"] != filter["team_a.impact_used"]:
            return None
        if "$set" in update and "team_a.impact_used" in update["$set"]:
            self.doc["team_a"]["impact_used"] = True
            self.doc["version"] += 1
        return self.doc


class _FakeDB:
    def __init__(self, doc):
        self._col = _FakeMatchesCollection(doc)

    def __getitem__(self, name):
        return self._col


def test_impact_player_allowed_once_then_409():
    token = "test-token"
    doc = {
        "_id": "m1",
        "host_token_hash": hash_host_token(token),
        "version": 1,
        "team_a": {"lifelines_remaining": 2, "impact_used": False, "unplayed_ids": ["a1", "a2"]},
    }
    db = _FakeDB(doc)

    first = asyncio.run(use_impact_player_atomic(db, "m1", "team_a", "a3", "a2", token))
    assert first["impact_used"] is True

    with pytest.raises(HTTPException) as exc:
        asyncio.run(use_impact_player_atomic(db, "m1", "team_a", "a4", "a1", token))
    assert exc.value.status_code == 409
