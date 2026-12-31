import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from app.schemas.match import TeamSetup
from app.services.match_service import get_lifelines_count


def test_lifeline_buckets_cover_1_to_15():
    assert get_lifelines_count(1) == 0
    assert get_lifelines_count(2) == 0
    assert get_lifelines_count(3) == 1
    assert get_lifelines_count(4) == 2
    assert get_lifelines_count(5) == 2
    assert get_lifelines_count(6) == 3
    assert get_lifelines_count(11) == 3
    assert get_lifelines_count(15) == 3


def test_lifeline_rejects_out_of_range():
    with pytest.raises(HTTPException) as exc:
        get_lifelines_count(16)
    assert exc.value.status_code == 400


def test_team_setup_allows_up_to_15_players():
    team = TeamSetup(
        name="Street Kings",
        icon_id="icon_fire",
        players=[f"Player {i}" for i in range(1, 16)],
    )
    assert len(team.players) == 15

    with pytest.raises(ValidationError):
        TeamSetup(
            name="Street Kings",
            icon_id="icon_fire",
            players=[f"Player {i}" for i in range(1, 17)],
        )
