from typing import Annotated
from fastapi import APIRouter, Depends, Header, Query, Request, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.core.rate_limit import limiter
from app.schemas.challenge import (
    ChallengeCategory,
    ChallengeCreate,
    ChallengeDifficulty,
    ChallengeResponse,
    ChallengesListResponse,
)
from app.services.challenge_service import create_custom_challenge, list_challenges

router = APIRouter(tags=["Challenges"])


@router.get("/challenges", response_model=ChallengesListResponse)
async def get_challenges(
    request: Request,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    match_id: str | None = Query(default=None),
    category: ChallengeCategory | None = Query(default=None),
    difficulty: ChallengeDifficulty | None = Query(default=None),
) -> ChallengesListResponse:
    """List the 20 default challenges (optionally filtered) plus match custom challenges."""
    items = await list_challenges(
        db,
        match_id=match_id,
        category=category,
        difficulty=difficulty,
    )
    return ChallengesListResponse(challenges=[ChallengeResponse(**item) for item in items])


@router.post(
    "/challenges",
    response_model=ChallengeResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("10/minute")
async def post_custom_challenge(
    request: Request,
    payload: ChallengeCreate,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    x_host_token: Annotated[str | None, Header()] = None,
) -> ChallengeResponse:
    """Create a custom challenge for a match (creator X-Host-Token required)."""
    created = await create_custom_challenge(
        db,
        payload.model_dump(),
        host_token=x_host_token,
    )
    return ChallengeResponse(**created)
