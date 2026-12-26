from datetime import datetime, timezone
from typing import Any

DEFAULT_CHALLENGES: list[dict[str, Any]] = [
    {"_id": "c_dhurandhar_batsman", "category": "Batting", "name": "Dhurandhar Batsman", "example": "Score 50 runs in the fewest balls", "difficulty": "HARD", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_power_hitter", "category": "Batting", "name": "Power Hitter", "example": "Score maximum runs in 12 balls", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_six_machine", "category": "Batting", "name": "Six Machine", "example": "Hit the most sixes in 10 balls", "difficulty": "HARD", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_boundary_king", "category": "Batting", "name": "Boundary King", "example": "Hit the most 4s in 1 over", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_target_hunter", "category": "Batting", "name": "Target Hunter", "example": "Chase a set target in limited balls", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_chalak_batsman", "category": "Batting", "name": "Chalak Batsman", "example": "Score using placement rather than power", "difficulty": "EASY", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_chalak_bowler", "category": "Bowling", "name": "Chalak Bowler", "example": "Outsmart the batsman with pace variations", "difficulty": "EASY", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_yorker_king", "category": "Bowling", "name": "Yorker King", "example": "Hit the target zone with yorkers", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_bouncer_boss", "category": "Bowling", "name": "Bouncer Boss", "example": "Bowl the most accurate legal bouncers", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_wild_yorker", "category": "Bowling", "name": "Wild Yorker", "example": "Deliver a difficult creative yorker challenge", "difficulty": "HARD", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_swing_master", "category": "Bowling", "name": "Swing Master", "example": "In-swing vs out-swing accuracy challenge", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_death_over_king", "category": "Bowling", "name": "Death Over King", "example": "Best bowling economy in the final 6 balls", "difficulty": "HARD", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_beyond_strength", "category": "Power", "name": "Beyond Strength", "example": "Power challenge for batsmen & bowlers", "difficulty": "HARD", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_great_fielder", "category": "Fielding", "name": "Great Fielder", "example": "Catching, throwing & stopping runs", "difficulty": "EASY", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_rocket_arm", "category": "Fielding", "name": "Rocket Arm", "example": "Fastest and most accurate direct throw", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_super_catcher", "category": "Fielding", "name": "Super Catcher", "example": "Complete a difficult catching challenge", "difficulty": "HARD", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_funny_cricket", "category": "Fun", "name": "Funny Cricket Challenge", "example": "Play cricket with funny ground restrictions", "difficulty": "EASY", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_one_hand_cricket", "category": "Fun", "name": "One-Hand Cricket", "example": "Bat or bowl with one hand", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_reverse_challenge", "category": "Fun", "name": "Reverse Challenge", "example": "Play with unexpected batting/bowling rules", "difficulty": "MEDIUM", "is_default": True, "type": "PREDEFINED", "match_id": None},
    {"_id": "c_team_vs_team", "category": "Team", "name": "Team vs Team", "example": "Multiple challenges plus a final showdown", "difficulty": "HARD", "is_default": True, "type": "PREDEFINED", "match_id": None},
]


def get_seed_challenges() -> list[dict[str, Any]]:
    """Return copies of the 20 default challenges stamped with created_at."""
    now = datetime.now(timezone.utc)
    return [{**item, "created_at": now} for item in DEFAULT_CHALLENGES]
