from datetime import datetime, timezone
import secrets
from typing import Any
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.cache import challenges_cache
from app.core.security import verify_host_token
from app.data.default_challenges import get_seed_challenges

_PREDEFINED_CACHE_KEY = "predefined_challenges"
_MAX_CUSTOM_CHALLENGES_PER_MATCH = 20


def _to_response_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Normalize MongoDB _id to id for ChallengeResponse."""
    return {
        "id": str(doc["_id"]),
        "category": doc["category"],
        "name": doc["name"],
        "example": doc["example"],
        "difficulty": doc["difficulty"],
        "is_default": doc["is_default"],
        "type": doc["type"],
        "match_id": doc.get("match_id"),
    }


async def seed_default_challenges(db: AsyncIOMotorDatabase) -> list[dict[str, Any]]:
    """Seed the 20 built-in challenges once on startup and warm the cache."""
    collection = db["challenges"]
    existing = await collection.find({"type": "PREDEFINED"}).to_list(length=50)
    if not existing:
        seed_docs = get_seed_challenges()
        await collection.insert_many(seed_docs)
        existing = seed_docs

    normalized = [_to_response_dict(doc) for doc in existing]
    challenges_cache[_PREDEFINED_CACHE_KEY] = normalized
    return normalized


async def list_challenges(
    db: AsyncIOMotorDatabase,
    match_id: str | None = None,
    category: str | None = None,
    difficulty: str | None = None,
) -> list[dict[str, Any]]:
    """Return predefined challenges (cached) plus optional match-specific custom challenges."""
    predefined = challenges_cache.get(_PREDEFINED_CACHE_KEY)
    if predefined is None:
        predefined = await seed_default_challenges(db)

    results = list(predefined)

    if match_id:
        query: dict[str, Any] = {"type": "CUSTOM", "match_id": match_id}
        if category:
            query["category"] = category
        if difficulty:
            query["difficulty"] = difficulty
        custom_docs = (
            await db["challenges"]
            .find(query)
            .sort("created_at", 1)
            .to_list(length=100)
        )
        results.extend(_to_response_dict(doc) for doc in custom_docs)

    if category:
        results = [item for item in results if item["category"] == category]
    if difficulty:
        results = [item for item in results if item["difficulty"] == difficulty]

    return results


async def create_custom_challenge(
    db: AsyncIOMotorDatabase,
    payload: dict[str, Any],
    host_token: str | None = None,
) -> dict[str, Any]:
    """Create a custom challenge scoped to a verified match_id (creator X-Host-Token required)."""
    match_id = payload["match_id"]
    match_doc = await db["matches"].find_one({"_id": match_id})
    if match_doc is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found.",
        )

    verify_host_token(match_doc, host_token)

    existing_count = await db["challenges"].count_documents(
        {"type": "CUSTOM", "match_id": match_id}
    )
    if existing_count >= _MAX_CUSTOM_CHALLENGES_PER_MATCH:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Maximum of {_MAX_CUSTOM_CHALLENGES_PER_MATCH} custom challenges reached for this match.",
        )

    challenge_id = f"c_custom_{secrets.token_hex(4)}"
    doc = {
        "_id": challenge_id,
        "category": payload["category"],
        "name": payload["name"].strip(),
        "example": payload["example"].strip(),
        "difficulty": payload["difficulty"],
        "is_default": False,
        "type": "CUSTOM",
        "match_id": match_id,
        "created_at": datetime.now(timezone.utc),
    }
    await db["challenges"].insert_one(doc)
    return _to_response_dict(doc)
