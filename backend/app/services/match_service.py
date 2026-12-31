from datetime import datetime, timezone
import random
import secrets
from typing import Any
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.cache import challenges_cache, match_version_cache
from app.core.security import generate_host_token, hash_host_token, verify_host_token
from app.data.default_challenges import DEFAULT_CHALLENGES
from app.data.default_config import LIFELINE_RULES


def get_lifelines_count(player_count: int) -> int:
    """Return initial swap lifelines for a 1-15 player roster using LIFELINE_RULES."""
    for rule in LIFELINE_RULES:
        if rule["min_players"] <= player_count <= rule["max_players"]:
            return rule["lifelines"]
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=f"Invalid roster size: {player_count}. Must be 1-15.",
    )


def _build_team_doc(team_input: dict[str, Any], prefix: str) -> dict[str, Any]:
    """Normalize TeamSetup input into an embedded MongoDB team subdocument."""
    players: list[dict[str, Any]] = []
    unplayed_ids: list[str] = []
    impact_player_id: str | None = None

    for idx, raw in enumerate(team_input["players"], start=1):
        player_id = f"{prefix}{idx}"
        if isinstance(raw, str):
            name, is_impact = raw.strip(), False
        else:
            name, is_impact = raw["name"].strip(), bool(raw.get("is_impact", False))

        if is_impact and impact_player_id is None:
            impact_player_id = player_id

        players.append({
            "id": player_id,
            "name": name,
            "has_played": False,
            "is_impact": is_impact,
        })
        unplayed_ids.append(player_id)

    lifelines = get_lifelines_count(len(players))
    return {
        "name": team_input["name"].strip(),
        "icon_id": team_input["icon_id"],
        "players": players,
        "unplayed_ids": unplayed_ids,
        "lifelines_total": lifelines,
        "lifelines_remaining": lifelines,
        "impact_player_id": impact_player_id,
        "impact_used": False,
    }


async def create_match(db: AsyncIOMotorDatabase, payload: dict[str, Any]) -> dict[str, Any]:
    """Create a new match document with pre-shuffled challenge queue and host_token."""
    match_id = f"match_{secrets.token_hex(4)}"
    raw_host_token = generate_host_token()

    inline_customs = payload.get("custom_challenges") or []
    challenge_ids = payload.get("selected_challenge_ids")
    if not challenge_ids:
        challenge_ids = [] if inline_customs else [item["_id"] for item in DEFAULT_CHALLENGES]
    else:
        unique_ids = list(dict.fromkeys(challenge_ids))
        known_default_ids = {item["_id"] for item in DEFAULT_CHALLENGES}
        unknown_ids = [cid for cid in unique_ids if cid not in known_default_ids]
        if unknown_ids:
            found_docs = await db["challenges"].find(
                {"_id": {"$in": unknown_ids}},
                {"_id": 1},
            ).to_list(length=len(unknown_ids))
            found_ids = {str(d["_id"]) for d in found_docs}
            missing = [cid for cid in unknown_ids if cid not in found_ids]
            if missing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Unknown challenge ID(s): {', '.join(missing[:5])}",
                )
        challenge_ids = unique_ids

    if inline_customs:
        custom_docs = []
        custom_now = datetime.now(timezone.utc)
        for item in inline_customs[:20]:
            cid = f"c_custom_{secrets.token_hex(4)}"
            custom_docs.append({
                "_id": cid,
                "category": item["category"],
                "name": item["name"].strip(),
                "example": item["example"].strip(),
                "difficulty": item["difficulty"],
                "is_default": False,
                "type": "CUSTOM",
                "match_id": match_id,
                "created_at": custom_now,
            })
            challenge_ids.append(cid)
        await db["challenges"].insert_many(custom_docs)

    challenge_queue = list(challenge_ids)
    random.shuffle(challenge_queue)

    team_a_doc = _build_team_doc(payload["team_a"], prefix="a")
    team_b_doc = _build_team_doc(payload["team_b"], prefix="b")

    now = datetime.now(timezone.utc)
    match_doc: dict[str, Any] = {
        "_id": match_id,
        "status": payload.get("status", "SCHEDULED"),
        "scheduled_at": payload.get("scheduled_at"),
        "toss_winner": None,
        "team_a": team_a_doc,
        "team_b": team_b_doc,
        "selected_challenge_ids": list(challenge_ids),
        "challenge_queue": challenge_queue,
        "active_turn": None,
        "avoided_challenges": {},
        "event_logs": [],
        "version": 1,
        "host_token_hash": hash_host_token(raw_host_token),
        "created_at": now,
    }

    await db["matches"].insert_one(match_doc)
    match_version_cache[match_id] = {"version": 1, "event_logs": []}

    return {
        "match_id": match_id,
        "host_token": raw_host_token,
        "status": match_doc["status"],
        "team_a": {
            "name": team_a_doc["name"],
            "lifelines_remaining": team_a_doc["lifelines_remaining"],
            "player_count": len(team_a_doc["players"]),
        },
        "team_b": {
            "name": team_b_doc["name"],
            "lifelines_remaining": team_b_doc["lifelines_remaining"],
            "player_count": len(team_b_doc["players"]),
        },
        "challenge_count": len(challenge_ids),
        "version": 1,
    }


async def _hydrate_active_turn(
    db: AsyncIOMotorDatabase,
    doc: dict[str, Any],
) -> dict[str, Any] | None:
    """Resolve raw active_turn player/challenge IDs into full UI-ready TurnDetail."""
    raw = doc.get("active_turn")
    if not raw:
        return None
    if "team_a_player" in raw and "challenge" in raw:
        return raw

    pa_id = raw.get("team_a_player_id")
    pb_id = raw.get("team_b_player_id")
    challenge_id = raw.get("challenge_id")
    first_team = raw.get("first_to_play", "team_a")

    pa = next(
        (p for p in doc.get("team_a", {}).get("players", []) if p["id"] == pa_id),
        {"id": pa_id or "", "name": pa_id or "Unknown"},
    )
    pb = next(
        (p for p in doc.get("team_b", {}).get("players", []) if p["id"] == pb_id),
        {"id": pb_id or "", "name": pb_id or "Unknown"},
    )

    challenge_doc = None
    if challenge_id:
        cached_predefined = challenges_cache.get("predefined_challenges") or []
        challenge_doc = next((c for c in cached_predefined if c["id"] == challenge_id), None)
        if challenge_doc is None:
            challenge_doc = await db["challenges"].find_one({"_id": challenge_id})
    challenge_info = {
        "id": challenge_id or "",
        "category": challenge_doc["category"] if challenge_doc else "General",
        "name": challenge_doc["name"] if challenge_doc else (challenge_id or "Challenge"),
        "example": challenge_doc.get("example", "") if challenge_doc else "",
    }
    first_player = pa if first_team == "team_a" else pb

    return {
        "team_a_player": {"id": pa["id"], "name": pa["name"]},
        "team_b_player": {"id": pb["id"], "name": pb["name"]},
        "challenge": challenge_info,
        "first_to_play": first_team,
        "first_player": {"id": first_player["id"], "name": first_player["name"]},
        "started_at": raw.get("started_at", ""),
    }


async def get_match(db: AsyncIOMotorDatabase, match_id: str) -> dict[str, Any]:
    """Fetch a match document by ID without exposing host_token_hash."""
    doc = await db["matches"].find_one({"_id": match_id}, {"host_token_hash": 0})
    if doc is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Match '{match_id}' not found.",
        )
    doc["match_id"] = str(doc.pop("_id"))
    doc["active_turn"] = await _hydrate_active_turn(db, doc)
    return doc


async def add_player_to_team(
    db: AsyncIOMotorDatabase,
    match_id: str,
    team_key: str,
    payload: dict[str, Any],
    host_token: str | None,
) -> dict[str, Any]:
    """Append a player to team_a or team_b (max 15) and recalculate lifelines if SCHEDULED."""
    doc = await db["matches"].find_one({"_id": match_id})
    if doc is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found.")

    verify_host_token(doc, host_token)

    team = doc[team_key]
    current_count = len(team["players"])
    if current_count >= 15:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Team already has the maximum of 15 players.",
        )

    prefix = "a" if team_key == "team_a" else "b"
    new_player = {
        "id": f"{prefix}{current_count + 1}",
        "name": payload["name"].strip(),
        "has_played": False,
        "is_impact": bool(payload.get("is_impact", False)),
    }

    new_total_players = current_count + 1
    lifelines_total = team["lifelines_total"]
    lifelines_remaining = team["lifelines_remaining"]
    if doc["status"] == "SCHEDULED":
        lifelines_total = get_lifelines_count(new_total_players)
        lifelines_remaining = lifelines_total

    updated = await db["matches"].find_one_and_update(
        {"_id": match_id},
        {
            "$push": {
                f"{team_key}.players": new_player,
                f"{team_key}.unplayed_ids": new_player["id"],
            },
            "$set": {
                f"{team_key}.lifelines_total": lifelines_total,
                f"{team_key}.lifelines_remaining": lifelines_remaining,
            },
            "$inc": {"version": 1},
        },
        return_document=True,
    )

    new_version = updated["version"] if updated else doc["version"] + 1
    match_version_cache[match_id] = {
        "version": new_version,
        "event_logs": updated.get("event_logs", []) if updated else doc.get("event_logs", []),
    }

    return {
        "player": new_player,
        "lifelines_total": lifelines_total,
        "lifelines_remaining": lifelines_remaining,
        "version": new_version,
    }
