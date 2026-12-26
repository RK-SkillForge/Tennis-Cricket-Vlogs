from app.services.gameplay_service import _pick_challenge_for_players, toss_first_player


def test_toss_first_player_returns_valid_team():
    player_a = {"id": "a1", "name": "Rahul"}
    player_b = {"id": "b1", "name": "Sagar"}
    result = toss_first_player(player_a, player_b)
    assert result["first_team"] in {"team_a", "team_b"}
    if result["first_team"] == "team_a":
        assert result["first_player"] == player_a
    else:
        assert result["first_player"] == player_b


def test_pick_challenge_reshuffles_when_empty_and_avoids_skipped():
    selected = ["c1", "c2", "c3"]
    chosen, remaining = _pick_challenge_for_players([], selected, {"c1", "c2"})
    assert chosen == "c3"
    assert len(remaining) == 2
