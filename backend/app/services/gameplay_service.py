from datetime import datetime, timezone
import random
import secrets
from typing import Any, Awaitable, Callable
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from pymongo.errors import OperationFailure

from app.core.cache import match_version_cache
from app.core.security import verify_host_token

_MAX_EVENT_LOGS = 200


async def _run_with_optional_session(
    db: AsyncIOMotorDatabase,
    operation: Callable[[Any], Awaitable[dict[str, Any]]],
) -> dict[str, Any]:
    """Run multi-step updates in a MongoDB transaction on replica sets (Atlas M0), falling back on standalone/mocks."""
    client = getattr(db, "client", None)
    start_session = getattr(client, "start_session", None)
    if not callable(start_session):
        return await operation(None)

    try:
        async with await start_session() as session:
            try:
                async with session.start_transaction():
                    return await operation(session)
            except OperationFailure as exc:
                # Code 20 / IllegalOperation: standalone mongod without replica set
                if exc.code in (20, 263):
                    return await operation(None)
                raise
    except AttributeError:
        return await operation(None)


def toss_first_player(team_a_player: dict[str, Any], team_b_player: dict[str, Any]) -> dict[str, Any]:
    """Cryptographically unbiased 50/50 toss deciding which challenger plays first."""
    winner_team = secrets.choice(["team_a", "team_b"])
    winner_player = team_a_player if winner_team == "team_a" else team_b_player
    return {"first_team": winner_team, "first_player": winner_player}


def _pick_challenge_for_players(
    challenge_queue: list[str],
    selected_challenge_ids: list[str],
    avoided_set: set[str],
) -> tuple[str, list[str]]:
    """Pop next challenge from queue, reshuffling if empty and avoiding skipped ones when possible."""
    queue = list(challenge_queue)
    if not queue:
        queue = list(selected_challenge_ids)
        random.shuffle(queue)

    chosen_idx = len(queue) - 1
    for idx in range(len(queue) - 1, -1, -1):
        if queue[idx] not in avoided_set:
            chosen_idx = idx
            break

    challenge_id = queue.pop(chosen_idx)
    return challenge_id, queue


async def run_match_toss(
    db: AsyncIOMotorDatabase,
    match_id: str,
    host_token: str | None,
) -> dict[str, Any]:
    """Run a match-start coin toss and record TOSS_COMPLETED in event_logs."""
    doc = await db["matches"].find_one({"_id": match_id})
    if doc is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found.")

    verify_host_token(doc, host_token)

    toss_winner = secrets.choice(["team_a", "team_b"])
    now_iso = datetime.now(timezone.utc).isoformat()
    event_entry = {
        "event": "TOSS_COMPLETED",
        "team": toss_winner,
        "first_to_play": toss_winner,
        "swapped_out": None,
        "swapped_in": None,
        "challenge_id": None,
        "lifelines_left": doc[toss_winner]["lifelines_remaining"],
        "timestamp": now_iso,
    }

    updated = await db["matches"].find_one_and_update(
        {"_id": match_id},
        {
            "$set": {"toss_winner": toss_winner, "status": "LIVE"},
            "$push": {"event_logs": {"$each": [event_entry], "$slice": -_MAX_EVENT_LOGS}},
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
        "toss_winner": toss_winner,
        "event": "TOSS_COMPLETED",
        "version": new_version,
        "timestamp": now_iso,
    }


async def select_next_turn(
    db: AsyncIOMotorDatabase,
    match_id: str,
    host_token: str | None,
) -> dict[str, Any]:
    """Pick 1 unplayed player per team, 1 challenge, and run an unbiased first-turn toss."""
    doc = await db["matches"].find_one({"_id": match_id})
    if doc is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found.")

    verify_host_token(doc, host_token)

    unplayed_a: list[str] = list(doc["team_a"].get("unplayed_ids", []))
    unplayed_b: list[str] = list(doc["team_b"].get("unplayed_ids", []))
    if not unplayed_a or not unplayed_b:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No unplayed players remaining on one or both teams.",
        )

    player_a_id = secrets.choice(unplayed_a)
    player_b_id = secrets.choice(unplayed_b)

    player_a = next(p for p in doc["team_a"]["players"] if p["id"] == player_a_id)
    player_b = next(p for p in doc["team_b"]["players"] if p["id"] == player_b_id)

    avoided_map = doc.get("avoided_challenges", {})
    avoided_set = set(avoided_map.get(player_a_id, [])) | set(avoided_map.get(player_b_id, []))
    challenge_id, next_challenge_queue = _pick_challenge_for_players(
        doc.get("challenge_queue", []),
        doc.get("selected_challenge_ids", []),
        avoided_set,
    )

    challenge_doc = await db["challenges"].find_one({"_id": challenge_id})
    challenge_info = {
        "id": challenge_id,
        "category": challenge_doc["category"] if challenge_doc else "General",
        "name": challenge_doc["name"] if challenge_doc else challenge_id,
        "example": challenge_doc.get("example", "") if challenge_doc else "",
    }

    toss = toss_first_player(
        {"id": player_a["id"], "name": player_a["name"]},
        {"id": player_b["id"], "name": player_b["name"]},
    )
    now_iso = datetime.now(timezone.utc).isoformat()
    first_team = toss["first_team"]

    active_turn = {
        "team_a_player_id": player_a["id"],
        "team_b_player_id": player_b["id"],
        "challenge_id": challenge_id,
        "first_to_play": first_team,
        "started_at": now_iso,
    }

    event_entry = {
        "event": "TURN_SELECTED",
        "team": first_team,
        "first_to_play": first_team,
        "swapped_out": None,
        "swapped_in": toss["first_player"]["id"],
        "challenge_id": challenge_id,
        "lifelines_left": doc[first_team]["lifelines_remaining"],
        "timestamp": now_iso,
    }

    updated = await db["matches"].find_one_and_update(
        {
            "_id": match_id,
            "team_a.unplayed_ids": player_a_id,
            "team_b.unplayed_ids": player_b_id,
        },
        {
            "$set": {
                "status": "LIVE",
                "active_turn": active_turn,
                "challenge_queue": next_challenge_queue,
                "team_a.players.$[pa].has_played": True,
                "team_b.players.$[pb].has_played": True,
            },
            "$pull": {
                "team_a.unplayed_ids": player_a_id,
                "team_b.unplayed_ids": player_b_id,
            },
            "$push": {"event_logs": {"$each": [event_entry], "$slice": -_MAX_EVENT_LOGS}},
            "$inc": {"version": 1},
        },
        array_filters=[
            {"pa.id": player_a_id},
            {"pb.id": player_b_id},
        ],
        return_document=True,
    )

    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Turn selection conflicted with another update. Please retry.",
        )

    match_version_cache[match_id] = {
        "version": updated["version"],
        "event_logs": updated.get("event_logs", []),
    }

    return {
        "active_turn": {
            "team_a_player": {"id": player_a["id"], "name": player_a["name"]},
            "team_b_player": {"id": player_b["id"], "name": player_b["name"]},
            "challenge": challenge_info,
            "first_to_play": first_team,
            "first_player": toss["first_player"],
            "started_at": now_iso,
        },
        "version": updated["version"],
    }


async def swap_player_atomic(
    db: AsyncIOMotorDatabase,
    match_id: str,
    team_key: str,
    old_player_id: str,
    new_player_id: str,
    host_token: str | None,
) -> dict[str, Any]:
    """Atomically spend 1 lifeline to swap active player with an unplayed teammate."""
    if old_player_id == new_player_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot swap a player with themselves.",
        )

    doc = await db["matches"].find_one({"_id": match_id})
    if doc is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found.")

    verify_host_token(doc, host_token)

    active_turn = doc.get("active_turn") or {}
    challenge_id = active_turn.get("challenge_id") or ""
    slot_field = f"active_turn.{team_key}_player_id"
    now_iso = datetime.now(timezone.utc).isoformat()
    next_lifelines = max(0, doc[team_key]["lifelines_remaining"] - 1)

    event_entry = {
        "event": "LIFELINE_SWAP",
        "team": team_key,
        "first_to_play": None,
        "swapped_out": old_player_id,
        "swapped_in": new_player_id,
        "challenge_id": challenge_id,
        "lifelines_left": next_lifelines,
        "timestamp": now_iso,
    }

    async def _do_swap(session: Any) -> dict[str, Any]:
        kwargs = {"session": session} if session is not None else {}
        updated = await db["matches"].find_one_and_update(
            filter={
                "_id": match_id,
                f"{team_key}.lifelines_remaining": {"$gt": 0},
                f"{team_key}.unplayed_ids": new_player_id,
                slot_field: old_player_id,
            },
            update={
                "$inc": {f"{team_key}.lifelines_remaining": -1, "version": 1},
                "$pull": {f"{team_key}.unplayed_ids": new_player_id},
                "$set": {
                    slot_field: new_player_id,
                    f"{team_key}.players.$[newp].has_played": True,
                    f"{team_key}.players.$[oldp].has_played": False,
                },
                "$addToSet": {f"avoided_challenges.{old_player_id}": challenge_id},
                "$push": {"event_logs": {"$each": [event_entry], "$slice": -_MAX_EVENT_LOGS}},
            },
            array_filters=[
                {"newp.id": new_player_id},
                {"oldp.id": old_player_id},
            ],
            return_document=True,
            **kwargs,
        )

        if updated is None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Invalid swap: no lifelines left, player already played, or turn already changed.",
            )

        # Re-queue swapped-out player in a separate update to avoid MongoDB pull+push path conflict
        updated_after_requeue = await db["matches"].find_one_and_update(
            {"_id": match_id},
            {"$addToSet": {f"{team_key}.unplayed_ids": old_player_id}},
            return_document=True,
            **kwargs,
        )
        return updated_after_requeue or updated

    final_doc = await _run_with_optional_session(db, _do_swap)

    match_version_cache[match_id] = {
        "version": final_doc["version"],
        "event_logs": final_doc.get("event_logs", []),
    }

    return {
        "status": "SWAPPED",
        "team": team_key,
        "swapped_out": old_player_id,
        "swapped_in": new_player_id,
        "challenge_id": challenge_id,
        "lifelines_remaining": final_doc[team_key]["lifelines_remaining"],
        "version": final_doc["version"],
        "timestamp": now_iso,
    }


async def use_impact_player_atomic(
    db: AsyncIOMotorDatabase,
    match_id: str,
    team_key: str,
    impact_player_id: str,
    replaced_player_id: str,
    host_token: str | None,
) -> dict[str, Any]:
    """Atomically apply a team's single Impact Player substitution (1 per team per match)."""
    if impact_player_id == replaced_player_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Impact player and replaced player must be different.",
        )

    doc = await db["matches"].find_one({"_id": match_id})
    if doc is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found.")

    verify_host_token(doc, host_token)

    team = doc[team_key]
    players_by_id = {p["id"]: p for p in team.get("players", [])}
    if players_by_id:
        if impact_player_id not in players_by_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Impact player not found on this team.",
            )
        if replaced_player_id not in players_by_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Replaced player not found on this team.",
            )
        if players_by_id[impact_player_id].get("has_played"):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Impact player has already played in this match.",
            )
    if replaced_player_id not in team.get("unplayed_ids", []):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Replaced player is no longer in the unplayed roster.",
        )

    now_iso = datetime.now(timezone.utc).isoformat()
    event_entry = {
        "event": "IMPACT_PLAYER_USED",
        "team": team_key,
        "first_to_play": None,
        "swapped_out": replaced_player_id,
        "swapped_in": impact_player_id,
        "challenge_id": None,
        "lifelines_left": team["lifelines_remaining"],
        "timestamp": now_iso,
    }

    async def _do_impact(session: Any) -> dict[str, Any]:
        kwargs = {"session": session} if session is not None else {}
        updated = await db["matches"].find_one_and_update(
            filter={
                "_id": match_id,
                f"{team_key}.impact_used": False,
                f"{team_key}.unplayed_ids": replaced_player_id,
            },
            update={
                "$set": {
                    f"{team_key}.impact_used": True,
                    f"{team_key}.impact_player_id": impact_player_id,
                },
                "$inc": {"version": 1},
                "$pull": {f"{team_key}.unplayed_ids": replaced_player_id},
                "$push": {"event_logs": {"$each": [event_entry], "$slice": -_MAX_EVENT_LOGS}},
            },
            return_document=True,
            **kwargs,
        )

        if updated is None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Impact player has already been used or replaced player already played.",
            )

        updated_after_add = await db["matches"].find_one_and_update(
            {"_id": match_id},
            {"$addToSet": {f"{team_key}.unplayed_ids": impact_player_id}},
            return_document=True,
            **kwargs,
        )
        return updated_after_add or updated

    final_doc = await _run_with_optional_session(db, _do_impact)

    match_version_cache[match_id] = {
        "version": final_doc["version"],
        "event_logs": final_doc.get("event_logs", []),
    }

    return {
        "status": "IMPACT_PLAYER_USED",
        "impact_used": True,
        "version": final_doc["version"],
    }
