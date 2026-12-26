from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field, field_validator

from app.schemas.challenge import ChallengeCategory, ChallengeDifficulty

MatchStatus = Literal["SCHEDULED", "LIVE", "COMPLETED"]
TeamKey = Literal["team_a", "team_b"]


class CustomChallengeInline(BaseModel):
    """Inline custom challenge created atomically alongside a new match."""

    category: ChallengeCategory
    name: str = Field(..., min_length=2, max_length=80)
    example: str = Field(..., min_length=2, max_length=200)
    difficulty: ChallengeDifficulty = "MEDIUM"


class PlayerSetup(BaseModel):
    """Player input item during match creation."""

    name: str = Field(..., min_length=1, max_length=50)
    is_impact: bool = False


class TeamSetup(BaseModel):
    """Team configuration for Team A or Team B (1 to 11 players)."""

    name: str = Field(..., min_length=1, max_length=60)
    icon_id: str = Field(..., min_length=1, max_length=40)
    players: list[PlayerSetup | str] = Field(..., min_length=1, max_length=11)

    @field_validator("players")
    @classmethod
    def validate_player_count(cls, value: list[PlayerSetup | str]) -> list[PlayerSetup | str]:
        if not (1 <= len(value) <= 11):
            raise ValueError("Each team must have between 1 and 11 players.")
        return value


class MatchCreate(BaseModel):
    """Request payload for POST /api/v1/matches."""

    status: Literal["SCHEDULED", "LIVE"] = "SCHEDULED"
    scheduled_at: datetime | None = None
    team_a: TeamSetup
    team_b: TeamSetup
    selected_challenge_ids: list[str] | None = Field(default=None, max_length=100)
    custom_challenges: list[CustomChallengeInline] | None = Field(default=None, max_length=20)


class PlayerAdd(BaseModel):
    """Request payload for adding a player to an existing team."""

    name: str = Field(..., min_length=1, max_length=50)
    is_impact: bool = False


class TeamSummary(BaseModel):
    """Compact team summary returned after match creation."""

    name: str
    lifelines_remaining: int
    player_count: int


class MatchCreatedResponse(BaseModel):
    """Response for POST /api/v1/matches including one-time host_token."""

    match_id: str
    host_token: str
    status: MatchStatus
    team_a: TeamSummary
    team_b: TeamSummary
    challenge_count: int
    version: int


class PlayerAddResponse(BaseModel):
    """Response after adding a player to a team."""

    player: dict
    lifelines_total: int
    lifelines_remaining: int
    version: int


class TossResponse(BaseModel):
    """Response for POST /api/v1/matches/{match_id}/toss."""

    toss_winner: TeamKey
    event: str = "TOSS_COMPLETED"
    version: int
    timestamp: str


class TurnPlayerInfo(BaseModel):
    """Minimal player info inside active_turn response."""

    id: str
    name: str


class TurnChallengeInfo(BaseModel):
    """Minimal challenge info inside active_turn response."""

    id: str
    category: str
    name: str
    example: str = ""


class TurnDetail(BaseModel):
    """Active head-to-head matchup and first-turn toss result."""

    team_a_player: TurnPlayerInfo
    team_b_player: TurnPlayerInfo
    challenge: TurnChallengeInfo
    first_to_play: TeamKey
    first_player: TurnPlayerInfo
    started_at: str


class TurnResponse(BaseModel):
    """Response for POST /api/v1/matches/{match_id}/turns/random."""

    active_turn: TurnDetail
    version: int


class SwapRequest(BaseModel):
    """Request payload for POST /api/v1/matches/{match_id}/lifelines/swap."""

    team: TeamKey
    old_player_id: str = Field(..., min_length=1)
    new_player_id: str = Field(..., min_length=1)


class SwapResponse(BaseModel):
    """Response after spending 1 lifeline to swap the active player."""

    status: str = "SWAPPED"
    team: TeamKey
    swapped_out: str
    swapped_in: str
    challenge_id: str
    lifelines_remaining: int
    version: int
    timestamp: str


class ImpactRequest(BaseModel):
    """Request payload for POST /api/v1/matches/{match_id}/impact-player."""

    team: TeamKey
    impact_player_id: str = Field(..., min_length=1)
    replaced_player_id: str = Field(..., min_length=1)


class ImpactResponse(BaseModel):
    """Response after using a team's single Impact Player substitution."""

    status: str = "IMPACT_PLAYER_USED"
    impact_used: bool = True
    version: int


class EventLogItem(BaseModel):
    """Single chronological match event entry."""

    event: str
    team: str
    first_to_play: str | None = None
    swapped_out: str | None = None
    swapped_in: str | None = None
    challenge_id: str | None = None
    lifelines_left: int | None = None
    timestamp: str


class EventsResponse(BaseModel):
    """Response for GET /api/v1/matches/{match_id}/events?since_version=N."""

    changed: bool
    version: int
    events: list[EventLogItem] = []
