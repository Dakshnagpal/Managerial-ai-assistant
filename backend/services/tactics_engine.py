from typing import Dict, Any, List

from data.past_matches import PAST_MATCHES
from services.rag_service import RAGService
from services.llm_service import LLMService


class TacticsEngine:
    RAG_QUALITY_THRESHOLD = 2

    def __init__(self):
        self.rag_service = RAGService(PAST_MATCHES)
        self.llm_service = LLMService()

    def match_to_text(self, match: Dict[str, Any]) -> str:
        home = match["home_team"]
        away = match["away_team"]
        home_players = ", ".join(
            f"{p['name']} ({p['position']}, {p['playstyle']})"
            for p in home["players"][:5]
        )
        away_players = ", ".join(
            f"{p['name']} ({p['position']}, {p['playstyle']})"
            for p in away["players"][:5]
        )
        return (
            f"Match: {home['name']} vs {away['name']}\n"
            f"Score: {home['score']}-{away['score']} (Minute {match['match_time']})\n"
            f"Home Formation: {home['formation']} | Away Formation: {away['formation']}\n"
            f"Home Playstyle: {home['playstyle']} | Away Playstyle: {away['playstyle']}\n"
            f"Shots on Target — Home: {home['shots_on_target']}, Away: {away['shots_on_target']}\n"
            f"Key Home Players: {home_players}\n"
            f"Key Away Players: {away_players}\n"
            f"Overall Match Playstyle: {match['match_playstyle']}"
        )

    def analyze(self, match: Dict[str, Any]) -> Dict[str, Any]:
        situation_text = self.match_to_text(match)

        rag_results = self.rag_service.retrieve(situation_text, k=5)
        rag_context_used = len(rag_results) >= self.RAG_QUALITY_THRESHOLD

        if rag_context_used:
            rag_context = self.rag_service.format_context(rag_results)
            recommendations_7 = self.llm_service.generate_7_recommendations(
                situation_text, rag_context
            )
        else:
            recommendations_7 = self.llm_service.fallback_generate(situation_text)

        recommendations_4 = self.llm_service.narrow_to_4(
            situation_text, recommendations_7
        )

        return {
            "recommendations": recommendations_4,
            "situation_summary": situation_text,
            "rag_context_used": rag_context_used,
        }

    def conversational_update(
        self,
        match: Dict[str, Any],
        history: List[Dict[str, str]],
        message: str,
        prev_recommendations: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        situation_text = self.match_to_text(match)
        return self.llm_service.conversational_update(
            situation_text, history, message, prev_recommendations
        )
