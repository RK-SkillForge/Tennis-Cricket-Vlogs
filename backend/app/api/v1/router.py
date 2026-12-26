from fastapi import APIRouter

from app.api.v1 import challenges, config, gameplay, matches

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(config.router)
api_router.include_router(challenges.router)
api_router.include_router(matches.router)
api_router.include_router(gameplay.router)
