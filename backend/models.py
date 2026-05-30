from pydantic import BaseModel
from typing import List, Optional


class Player(BaseModel):
    name: str
    position: str
    playstyle: str


class TeamState(BaseModel):
    name: str
    formation: str
    score: int
    shots_on_target: int
    players: List[Player]
    playstyle: str


class MatchCard(BaseModel):
    id: str
    home_team: TeamState
    away_team: TeamState
    match_time: int
    match_playstyle: str


class TacticRecommendation(BaseModel):
    formation: str
    tactic_style: str
    reasoning: str


class AnalysisRequest(BaseModel):
    match_id: str
    session_id: Optional[str] = None


class AnalysisResponse(BaseModel):
    session_id: str
    recommendations: List[TacticRecommendation]
    situation_summary: str
    rag_context_used: bool


class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    recommendations: List[TacticRecommendation]
    response_text: str


class AddMatchRequest(BaseModel):
    home_team_name: str
    away_team_name: str
    home_score: int
    away_score: int
    match_time: int
    home_formation: str
    away_formation: str
    home_playstyle: str
    away_playstyle: str
    match_playstyle: str
    home_shots_on_target: int
    away_shots_on_target: int
