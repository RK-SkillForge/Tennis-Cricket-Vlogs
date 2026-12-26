import asyncio
from types import SimpleNamespace
from fastapi import HTTPException
from fastapi.testclient import TestClient
import pytest

from app import main
from app.core.config import Settings
from app.core.database import get_database
from app.core.rate_limit import get_client_ip
from app.core.security import hash_host_token
from app.services.challenge_service import create_custom_challenge
from app.services.gameplay_service import use_impact_player_atomic
from app.services.match_service import create_match, get_match


def test_production_rejects_default_host_token_secret():
    with pytest.raises(ValueError, match="HOST_TOKEN_SECRET"):
        Settings(environment="production", host_token_secret="dev-only-change-in-production")

    with pytest.raises(ValueError, match="HOST_TOKEN_SECRET"):
        Settings(environment="production", host_token_secret="too-short")

    ok = Settings(environment="production", host_token_secret="a" * 32)
    assert ok.environment == "production"


class _FakeCollection:
    def __init__(self, docs=None):
        self.docs = list(docs or [])

    async def find_one(self, query, projection=None):
        for doc in self.docs:
            if doc.get("_id") == query.get("_id"):
                result = dict(doc)
                if projection and projection.get("host_token_hash") == 0:
                    result.pop("host_token_hash", None)
                return result
        return None

    async def count_documents(self, query):
        return sum(
            1
            for d in self.docs
            if all(d.get(k) == v for k, v in query.items())
        )

    async def insert_one(self, doc):
        self.docs.append(doc)

    async def insert_many(self, docs):
        self.docs.extend(docs)

    def find(self, query, projection=None):
        ids = query.get("_id", {}).get("$in", [])
        matched = [d for d in self.docs if d.get("_id") in ids]

        class _Cursor:
            async def to_list(self, length=100):
                return matched[:length]

        return _Cursor()


class _FakeDB:
    def __init__(self, matches=None, challenges=None):
        self._cols = {
            "matches": _FakeCollection(matches),
            "challenges": _FakeCollection(challenges),
        }

    def __getitem__(self, name):
        return self._cols[name]


def test_custom_challenge_requires_valid_match_and_host_token():
    token = "valid-secret-token"
    match_doc = {"_id": "m1", "host_token_hash": hash_host_token(token)}
    db = _FakeDB(matches=[match_doc], challenges=[])

    payload = {
        "category": "Fun",
        "name": "One Hand",
        "example": "Bat with one hand",
        "difficulty": "MEDIUM",
        "match_id": "missing_match",
    }
    with pytest.raises(HTTPException) as exc:
        asyncio.run(create_custom_challenge(db, payload, host_token=token))
    assert exc.value.status_code == 404

    payload["match_id"] = "m1"
    with pytest.raises(HTTPException) as exc2:
        asyncio.run(create_custom_challenge(db, payload, host_token=None))
    assert exc2.value.status_code == 401

    created = asyncio.run(create_custom_challenge(db, payload, host_token=token))
    assert created["type"] == "CUSTOM"
    assert created["match_id"] == "m1"


def test_create_match_rejects_unknown_challenge_ids():
    db = _FakeDB(matches=[], challenges=[])
    payload = {
        "status": "LIVE",
        "team_a": {"name": "A", "icon_id": "icon_fire", "players": ["P1"]},
        "team_b": {"name": "B", "icon_id": "icon_thunder", "players": ["P2"]},
        "selected_challenge_ids": ["non_existent_challenge"],
    }
    with pytest.raises(HTTPException) as exc:
        asyncio.run(create_match(db, payload))
    assert exc.value.status_code == 400


def test_get_match_hydrates_active_turn():
    match_doc = {
        "_id": "m_hydrate",
        "host_token_hash": "hidden",
        "status": "LIVE",
        "team_a": {"players": [{"id": "a1", "name": "Rahul"}]},
        "team_b": {"players": [{"id": "b1", "name": "Sagar"}]},
        "active_turn": {
            "team_a_player_id": "a1",
            "team_b_player_id": "b1",
            "challenge_id": "c_yorker",
            "first_to_play": "team_b",
            "started_at": "2026-12-26T10:00:00Z",
        },
    }
    challenge_doc = {
        "_id": "c_yorker",
        "category": "Bowling",
        "name": "Yorker King",
        "example": "Hit the yorker zone",
    }
    db = _FakeDB(matches=[match_doc], challenges=[challenge_doc])

    result = asyncio.run(get_match(db, "m_hydrate"))
    assert "host_token_hash" not in result
    assert result["active_turn"]["team_a_player"] == {"id": "a1", "name": "Rahul"}
    assert result["active_turn"]["team_b_player"] == {"id": "b1", "name": "Sagar"}
    assert result["active_turn"]["first_player"] == {"id": "b1", "name": "Sagar"}
    assert result["active_turn"]["challenge"]["name"] == "Yorker King"


def test_impact_player_rejects_same_player_or_already_played():
    token = "test-token"
    doc = {
        "_id": "m2",
        "host_token_hash": hash_host_token(token),
        "version": 1,
        "team_a": {
            "lifelines_remaining": 2,
            "impact_used": False,
            "players": [
                {"id": "a1", "name": "Played", "has_played": True},
                {"id": "a2", "name": "Unplayed", "has_played": False},
                {"id": "a3", "name": "Impact", "has_played": False},
            ],
            "unplayed_ids": ["a2", "a3"],
        },
    }
    db = _FakeDB(matches=[doc])

    with pytest.raises(HTTPException) as same_exc:
        asyncio.run(use_impact_player_atomic(db, "m2", "team_a", "a2", "a2", token))
    assert same_exc.value.status_code == 400

    with pytest.raises(HTTPException) as played_exc:
        asyncio.run(use_impact_player_atomic(db, "m2", "team_a", "a1", "a2", token))
    assert played_exc.value.status_code == 409


def test_create_match_custom_only_does_not_add_defaults():
    db = _FakeDB(matches=[], challenges=[])
    payload = {
        "status": "LIVE",
        "team_a": {"name": "A", "icon_id": "icon_fire", "players": ["P1"]},
        "team_b": {"name": "B", "icon_id": "icon_thunder", "players": ["P2"]},
        "selected_challenge_ids": [],
        "custom_challenges": [
            {
                "category": "Fun",
                "name": "Left-Hand Batting",
                "example": "Play 6 balls left-handed",
                "difficulty": "MEDIUM",
            }
        ],
    }
    res = asyncio.run(create_match(db, payload))
    assert res["challenge_count"] == 1
    assert len(db["challenges"].docs) == 1


def test_get_client_ip_prefers_cf_or_rightmost_forwarded():
    req_cf = SimpleNamespace(
        headers={"cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4, 198.51.100.2"},
        client=SimpleNamespace(host="127.0.0.1"),
    )
    assert get_client_ip(req_cf) == "203.0.113.9"

    req_xff = SimpleNamespace(
        headers={"x-forwarded-for": "spoofed.ip, 198.51.100.5"},
        client=SimpleNamespace(host="127.0.0.1"),
    )
    assert get_client_ip(req_xff) == "198.51.100.5"


def test_http_create_match_and_custom_challenge_auth(monkeypatch):
    fake_db = _FakeDB(matches=[], challenges=[])

    async def no_op(*args):
        return None

    async def connect_db():
        return fake_db

    monkeypatch.setattr(main, "connect_db", connect_db)
    monkeypatch.setattr(main, "seed_default_config", no_op)
    monkeypatch.setattr(main, "seed_default_challenges", no_op)
    monkeypatch.setattr(main, "close_db", no_op)

    app = main.create_app()
    app.dependency_overrides[get_database] = lambda: fake_db

    with TestClient(app) as client:
        match_resp = client.post(
            "/api/v1/matches",
            json={
                "status": "LIVE",
                "team_a": {"name": "Kings", "icon_id": "icon_fire", "players": ["Rahul"]},
                "team_b": {"name": "Warriors", "icon_id": "icon_thunder", "players": ["Vikram"]},
                "selected_challenge_ids": [],
                "custom_challenges": [
                    {
                        "category": "Fun",
                        "name": "No Sixes",
                        "example": "Only boundaries along the ground",
                        "difficulty": "EASY",
                    }
                ],
            },
        )
        assert match_resp.status_code == 201
        created = match_resp.json()
        assert created["challenge_count"] == 1

        unauth_resp = client.post(
            "/api/v1/challenges",
            json={
                "category": "Fun",
                "name": "Sneaky",
                "example": "Should fail without token",
                "difficulty": "EASY",
                "match_id": created["match_id"],
            },
        )
        assert unauth_resp.status_code == 401

        auth_resp = client.post(
            "/api/v1/challenges",
            headers={"X-Host-Token": created["host_token"]},
            json={
                "category": "Fun",
                "name": "Authorized",
                "example": "Works with host token",
                "difficulty": "EASY",
                "match_id": created["match_id"],
            },
        )
        assert auth_resp.status_code == 201

