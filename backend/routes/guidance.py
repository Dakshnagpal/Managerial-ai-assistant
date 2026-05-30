import uuid
from fastapi import APIRouter, HTTPException
from models import AnalysisRequest, AnalysisResponse, ChatRequest, ChatResponse, TacticRecommendation
from services.tactics_engine import TacticsEngine

router = APIRouter()

_engine = TacticsEngine()
_sessions: dict = {}


@router.post("/guidance/analyze", response_model=AnalysisResponse)
def analyze_match(request: AnalysisRequest):
    from routes.matches import _matches
    match = next((m for m in _matches if m["id"] == request.match_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    session_id = request.session_id or str(uuid.uuid4())

    result = _engine.analyze(match)

    _sessions[session_id] = {
        "match": match,
        "history": [],
        "recommendations": result["recommendations"],
    }

    return AnalysisResponse(
        session_id=session_id,
        recommendations=[TacticRecommendation(**r) for r in result["recommendations"]],
        situation_summary=result["situation_summary"],
        rag_context_used=result["rag_context_used"],
    )


@router.post("/guidance/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    session = _sessions.get(request.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found. Please start a new analysis.")

    session["history"].append({"role": "coach", "message": request.message})

    result = _engine.conversational_update(
        session["match"],
        session["history"],
        request.message,
        session["recommendations"],
    )

    session["recommendations"] = result["recommendations"]
    session["history"].append({"role": "assistant", "message": result["response_text"]})

    return ChatResponse(
        recommendations=[TacticRecommendation(**r) for r in result["recommendations"]],
        response_text=result["response_text"],
    )
