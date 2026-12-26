from typing import Any
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.cache import get_cached_config, set_cached_config
from app.core.config import get_settings
from app.data.default_config import DEFAULT_APP_CONFIG


def _apply_env_overrides(config_doc: dict[str, Any]) -> dict[str, Any]:
    """Overlay optional environment variable overrides onto platform config."""
    settings = get_settings()
    merged = dict(config_doc)
    if settings.upi_id:
        merged["upi_id"] = settings.upi_id
    if settings.whatsapp_url:
        merged["whatsapp_url"] = settings.whatsapp_url
    if settings.youtube_url or settings.instagram_url:
        links = []
        for link in merged.get("social_links", []):
            platform = link.get("platform")
            if platform == "youtube" and settings.youtube_url:
                links.append({"platform": "youtube", "url": settings.youtube_url})
            elif platform == "instagram" and settings.instagram_url:
                links.append({"platform": "instagram", "url": settings.instagram_url})
            else:
                links.append(link)
        merged["social_links"] = links
    return merged


async def seed_default_config(db: AsyncIOMotorDatabase) -> dict[str, Any]:
    """Sync the global_config document in app_config with DEFAULT_APP_CONFIG and warm the cache."""
    collection = db["app_config"]
    await collection.update_one(
        {"_id": "global_config"},
        {"$set": {k: v for k, v in DEFAULT_APP_CONFIG.items() if k != "_id"}},
        upsert=True,
    )
    merged = _apply_env_overrides(DEFAULT_APP_CONFIG)
    set_cached_config(merged)
    return merged


async def get_platform_config(db: AsyncIOMotorDatabase) -> dict[str, Any]:
    """Return platform config from in-memory cache, falling back to MongoDB."""
    cached = get_cached_config()
    if cached is not None:
        return cached

    collection = db["app_config"]
    doc = await collection.find_one({"_id": "global_config"})
    if doc is None:
        doc = await seed_default_config(db)
    else:
        doc = _apply_env_overrides(doc)
        set_cached_config(doc)
    return doc
