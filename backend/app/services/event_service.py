from typing import Any
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.cache import match_version_cache


async def get_match_events(
    db: AsyncIOMotorDatabase,
    match_id: str,
    since_version: int = 0,
) -> dict[str, Any]:
    """Return match event logs using in-memory version cache for 0-DB-read polling."""
    cached = match_version_cache.get(match_id)
    if cached is not None:
        if cached["version"] == since_version:
            return {"changed": False, "version": since_version, "events": []}
        return {
            "changed": True,
            "version": cached["version"],
            "events": cached.get("event_logs", []),
        }

    doc = await db["matches"].find_one(
        {"_id": match_id},
        {"version": 1, "event_logs": 1},
    )
    if doc is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Match '{match_id}' not found.",
        )

    current_version = int(doc.get("version", 1))
    event_logs = doc.get("event_logs", [])
    match_version_cache[match_id] = {
        "version": current_version,
        "event_logs": event_logs,
    }

    if current_version == since_version:
        return {"changed": False, "version": since_version, "events": []}

    return {
        "changed": True,
        "version": current_version,
        "events": event_logs,
    }
