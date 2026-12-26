from typing import Annotated
from fastapi import APIRouter, Depends, Header, Query, Request
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.core.rate_limit import limiter
from app.schemas.match import (
    EventsResponse,
    ImpactRequest,
    ImpactResponse,
    SwapRequest,
    SwapResponse,
    TossResponse,
    TurnResponse,
)
from app.services.event_service import get_match_events
from app.services.gameplay_service import (
    run_match_toss,
    select_next_turn,
    swap_player_atomic,
    use_impact_player_atomic,
)

router = APIRouter(tags=["Gameplay"])


@router.post("/matches/{match_id}/toss", response_model=TossResponse)
async def post_match_toss(
    request: Request,
    match_id: str,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    x_host_token: Annotated[str | None, Header()] = None,
) -> TossResponse:
    """Run an unbiased match-start coin toss (creator X-Host-Token required)."""
    result = await run_match_toss(db, match_id=match_id, host_token=x_host_token)
    return TossResponse(**result)


@router.post("/matches/{match_id}/turns/random", response_model=TurnResponse)
async def post_random_turn(
    request: Request,
    match_id: str,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    x_host_token: Annotated[str | None, Header()] = None,
) -> TurnResponse:
    """Pair 1 unplayed player from each team with a challenge and toss who plays first."""
    result = await select_next_turn(db, match_id=match_id, host_token=x_host_token)
    return TurnResponse(**result)


@router.post("/matches/{match_id}/lifelines/swap", response_model=SwapResponse)
async def post_lifeline_swap(
    request: Request,
    match_id: str,
    payload: SwapRequest,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    x_host_token: Annotated[str | None, Header()] = None,
) -> SwapResponse:
    """Spend 1 lifeline to swap the active player with an unplayed teammate."""
    result = await swap_player_atomic(
        db,
        match_id=match_id,
        team_key=payload.team,
        old_player_id=payload.old_player_id,
        new_player_id=payload.new_player_id,
        host_token=x_host_token,
    )
    return SwapResponse(**result)


@router.post("/matches/{match_id}/impact-player", response_model=ImpactResponse)
async def post_impact_player(
    request: Request,
    match_id: str,
    payload: ImpactRequest,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    x_host_token: Annotated[str | None, Header()] = None,
) -> ImpactResponse:
    """Use a team's single Impact Player substitution (1 per team per match)."""
    result = await use_impact_player_atomic(
        db,
        match_id=match_id,
        team_key=payload.team,
        impact_player_id=payload.impact_player_id,
        replaced_player_id=payload.replaced_player_id,
        host_token=x_host_token,
    )
    return ImpactResponse(**result)


@router.get("/matches/{match_id}/events", response_model=EventsResponse)
@limiter.limit("180/minute")
async def get_live_match_events(
    request: Request,
    match_id: str,
    db: Annotated[AsyncIOMotorDatabase, Depends(get_database)],
    since_version: int = Query(default=0, ge=0),
) -> EventsResponse:
    """Lightweight versioned polling endpoint for live match event logs."""
    result = await get_match_events(db, match_id=match_id, since_version=since_version)
    return EventsResponse(**result)
