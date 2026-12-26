from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo import ASCENDING

from app.core.config import get_settings

_client: AsyncIOMotorClient | None = None


async def connect_db() -> AsyncIOMotorDatabase:
    """Initialize the Motor MongoDB client and ensure required indexes exist."""
    global _client
    settings = get_settings()
    _client = AsyncIOMotorClient(
        settings.mongodb_uri,
        serverSelectionTimeoutMS=5000,
    )
    db = _client[settings.database_name]
    await ensure_indexes(db, settings.match_ttl_days)
    return db


async def close_db() -> None:
    """Close the MongoDB client cleanly on application shutdown."""
    global _client
    if _client is not None:
        _client.close()
        _client = None


def get_database() -> AsyncIOMotorDatabase:
    """Return the active MongoDB database handle."""
    if _client is None:
        raise RuntimeError("Database client is not initialized.")
    settings = get_settings()
    return _client[settings.database_name]


async def ensure_indexes(db: AsyncIOMotorDatabase, match_ttl_days: int) -> None:
    """Create query and TTL indexes to keep queries fast and Atlas M0 under 512 MB."""
    matches = db["matches"]
    await matches.create_index([("status", ASCENDING), ("scheduled_at", ASCENDING)])
    await matches.create_index(
        [("created_at", ASCENDING)],
        expireAfterSeconds=match_ttl_days * 24 * 60 * 60,
    )

    challenges = db["challenges"]
    await challenges.create_index(
        [
            ("type", ASCENDING),
            ("category", ASCENDING),
            ("difficulty", ASCENDING),
            ("match_id", ASCENDING),
        ]
    )
    await challenges.create_index(
        [("created_at", ASCENDING)],
        expireAfterSeconds=match_ttl_days * 24 * 60 * 60,
        partialFilterExpression={"type": "CUSTOM"},
    )
