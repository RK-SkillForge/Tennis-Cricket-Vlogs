from pydantic import BaseModel, Field


class TeamIcon(BaseModel):
    """Built-in team badge icon metadata."""

    id: str = Field(..., min_length=1)
    label: str = Field(..., min_length=1)
    url: str = Field(..., min_length=1)


class SocialLink(BaseModel):
    """Community/social link entry."""

    platform: str = Field(..., min_length=1)
    url: str = Field(..., min_length=1)


class LifelineRule(BaseModel):
    """Conditional swap lifeline rule based on squad size."""

    min_players: int = Field(..., ge=1, le=15)
    max_players: int = Field(..., ge=1, le=15)
    lifelines: int = Field(..., ge=0, le=3)


class ConfigResponse(BaseModel):
    """Public platform configuration returned by GET /api/v1/config."""

    platform_name: str = "Tennis Cricket Vlogs"
    team_icons: list[TeamIcon]
    upi_id: str
    whatsapp_url: str
    social_links: list[SocialLink]
    lifeline_rules: list[LifelineRule]
