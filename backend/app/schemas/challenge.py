from typing import Literal
from pydantic import BaseModel, Field

ChallengeCategory = Literal["Batting", "Bowling", "Power", "Fielding", "Fun", "Team"]
ChallengeDifficulty = Literal["EASY", "MEDIUM", "HARD"]
ChallengeType = Literal["PREDEFINED", "CUSTOM"]


class ChallengeCreate(BaseModel):
    """Request payload for creating a custom match challenge."""

    category: ChallengeCategory
    name: str = Field(..., min_length=2, max_length=80)
    example: str = Field(..., min_length=2, max_length=200)
    difficulty: ChallengeDifficulty = "MEDIUM"
    match_id: str = Field(..., min_length=1, max_length=64)


class ChallengeResponse(BaseModel):
    """Serialized challenge item returned by the API."""

    id: str
    category: ChallengeCategory
    name: str
    example: str
    difficulty: ChallengeDifficulty
    is_default: bool
    type: ChallengeType
    match_id: str | None = None


class ChallengesListResponse(BaseModel):
    """List wrapper for GET /api/v1/challenges."""

    challenges: list[ChallengeResponse]
