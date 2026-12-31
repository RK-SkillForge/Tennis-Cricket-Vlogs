from typing import Annotated, Any
from fastapi import APIRouter, Depends, Header, Request, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.core.rate_limit import limiter
from app.schemas.match import (
    MatchCreate,
    MatchCreatedResponse,
    PlayerAdd,
    PlayerAddResponse,
    TeamKey,
)
from app.services.match_service import add_player_to_team, create_match, get_match

router = APIRouter(tags=["Matches"])


@router.post(
    "/matches",
    response_model=MatchCreatedResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("10/minute")
async def post_create_match(
    request: Request,
    payload: MatchCreate,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
) -> MatchCreatedResponse:
    """Create or pre-schedule a match with two teams (1-15 players each)."""
    result = await create_match(db, payload.model_dump())
    return MatchCreatedResponse(**result)


@router.get("/matches/{match_id}")
async def get_match_state(
    request: Request,
    match_id: str,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
) -> dict[str, Any]:
    """Fetch the full current match state for players and spectators."""
    return await get_match(db, match_id)


@router.post(
    "/matches/{match_id}/teams/{team_key}/players",
    response_model=PlayerAddResponse,
    status_code=status.HTTP_201_CREATED,
)
async def post_add_player(
    request: Request,
    match_id: str,
    team_key: TeamKey,
    payload: PlayerAdd,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    x_host_token: Annotated[str | None, Header()] = None,
) -> PlayerAddResponse:
    """Add a player to team_a or team_b (creator X-Host-Token required)."""
    result = await add_player_to_team(
        db,
        match_id=match_id,
        team_key=team_key,
        payload=payload.model_dump(),
        host_token=x_host_token,
    )
    return PlayerAddResponse(**result)
