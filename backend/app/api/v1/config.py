from typing import Annotated
from fastapi import APIRouter, Depends, Request
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.core.rate_limit import limiter
from app.schemas.config import ConfigResponse
from app.services.config_service import get_platform_config

router = APIRouter(tags=["Platform Config"])


@router.get("/config", response_model=ConfigResponse)
@limiter.limit("120/minute")
async def read_platform_config(
    request: Request,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
) -> ConfigResponse:
    """Fetch built-in team icons, UPI ID, WhatsApp/social links, and lifeline rules."""
    config_doc = await get_platform_config(db)
    return ConfigResponse(**config_doc)
