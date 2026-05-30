import uuid
from fastapi import APIRouter, HTTPException
from models import AddMatchRequest

router = APIRouter()

from data.mock_matches import MOCK_MATCHES

_matches = list(MOCK_MATCHES)


@router.get("/matches")
def get_matches():
    return _matches


@router.get("/matches/{match_id}")
def get_match(match_id: str):
    match = next((m for m in _matches if m["id"] == match_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return match


@router.post("/matches", status_code=201)
def add_match(req: AddMatchRequest):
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
    _matches.append(new_match)
    return new_match
