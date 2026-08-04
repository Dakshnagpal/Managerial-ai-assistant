import uuid
import json
import os
from fastapi import APIRouter, HTTPException
from models import AddMatchRequest

router = APIRouter()

DATA_FILE = os.getenv("MATCHES_FILE", "/app/data/matches.json")


def _load():
    if not os.path.exists(DATA_FILE):
        from data.mock_matches import MOCK_MATCHES
        _save(list(MOCK_MATCHES))
    with open(DATA_FILE, "r") as f:
        return json.load(f)


def _save(matches):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    with open(DATA_FILE, "w") as f:
        json.dump(matches, f, indent=2)


@router.get("/matches")
def get_matches():
    return _load()


@router.get("/matches/{match_id}")
def get_match(match_id: str):
    matches = _load()
    match = next((m for m in matches if m["id"] == match_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return match


@router.post("/matches", status_code=201)
def add_match(req: AddMatchRequest):
    matches = _load()
    match_id = f"match_{uuid.uuid4().hex[:8]}"
    new_match = {
        "id": match_id,
        "home_team": {
            "name": req.home_team_name,
            "formation": req.home_formation,
            "score": req.home_score,
            "shots_on_target": req.home_shots_on_target,
            "players": [],
            "playstyle": req.home_playstyle,
        },
        "away_team": {
            "name": req.away_team_name,
            "formation": req.away_formation,
            "score": req.away_score,
            "shots_on_target": req.away_shots_on_target,
            "players": [],
            "playstyle": req.away_playstyle,
        },
        "match_time": req.match_time,
        "match_playstyle": req.match_playstyle,
    }
    matches.append(new_match)
    _save(matches)
    return new_match
