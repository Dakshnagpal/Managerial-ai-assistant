import os
import json
import re
import logging
from typing import List, Dict, Any, Optional

import google.generativeai as genai

logger = logging.getLogger(__name__)

FALLBACK_RECOMMENDATIONS = [
    {
        "formation": "4-3-3",
        "tactic_style": "High Press",
        "reasoning": "A high-pressing 4-3-3 disrupts opponent build-up and creates turnovers in dangerous positions. Effective when your team has the energy and pace to execute it consistently.",
    },
    {
        "formation": "4-2-3-1",
        "tactic_style": "Possession Based",
        "reasoning": "A 4-2-3-1 with double pivot provides midfield stability while controlling the tempo. Ideal for managing leads or building pressure gradually without overcommitting.",
    },
    {
        "formation": "3-5-2",
        "tactic_style": "Wing Play",
        "reasoning": "The 3-5-2 with attacking wing-backs overloads wide areas and creates crossing opportunities. The two strikers provide aerial presence and combination play centrally.",
    },
    {
        "formation": "4-4-2",
        "tactic_style": "Counter Attack",
        "reasoning": "A compact 4-4-2 mid-block invites pressure and then exploits space on the transition. Effective against possession-heavy opponents when deployed with pacey forwards.",
    },
]


class LLMService:
    MODEL_NAME = "gemini-2.5-flash"

    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is not set")
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(self.MODEL_NAME)

    def _extract_json(self, text: str) -> Any:
        text = re.sub(r"```json\s*", "", text)
        text = re.sub(r"```\s*", "", text)
        text = text.strip()
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            json_match = re.search(r"[\[{].*[\]}]", text, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
            raise

    def generate_7_recommendations(
        self, situation_text: str, rag_context: str
    ) -> List[Dict[str, Any]]:
        rag_section = f"\n{rag_context}\n" if rag_context else ""
        prompt = f"""You are an elite football tactics analyst with deep expertise in modern football systems.

CURRENT MATCH SITUATION:
{situation_text}
{rag_section}
Based on the current match situation{' and the historical context provided' if rag_context else ''}, generate exactly 7 tactical formation recommendations.

For each recommendation provide:
1. formation: A football formation string (e.g. "4-3-3", "4-2-3-1", "3-5-2", "4-4-2", "5-3-2", "3-4-3", "4-1-4-1", "4-5-1")
2. tactic_style: The tactical approach (e.g. "High Press", "Defensive Block", "Wing Play", "Counter Attack", "Possession Based", "Direct Play", "Park the Bus", "Gegenpress", "False Nine", "Tiki-Taka")
3. reasoning: 2-3 sentences explaining specifically why this suits the current situation considering the score, time, formations, playstyles, and any historical context

Return ONLY a valid JSON array with exactly 7 objects. No markdown, no explanation outside the JSON:
[
  {{"formation": "...", "tactic_style": "...", "reasoning": "..."}},
  ...
]"""

        try:
            response = self.model.generate_content(prompt)
            return self._extract_json(response.text)
        except Exception as e:
            logger.error(f"generate_7_recommendations failed: {e}")
            return self.fallback_generate(situation_text)

    def fallback_generate(self, situation_text: str) -> List[Dict[str, Any]]:
        prompt = f"""You are an elite football tactics analyst.

CURRENT MATCH SITUATION:
{situation_text}

Generate exactly 7 diverse tactical recommendations as a JSON array. Each entry must have:
- formation (string like "4-3-3")
- tactic_style (string like "High Press")
- reasoning (2 sentences why it fits this situation)

Return ONLY the JSON array, no other text."""

        try:
            response = self.model.generate_content(prompt)
            return self._extract_json(response.text)
        except Exception as e:
            logger.error(f"fallback_generate failed: {e}")
            return FALLBACK_RECOMMENDATIONS + [
                {
                    "formation": "5-4-1",
                    "tactic_style": "Defensive Block",
                    "reasoning": "A 5-4-1 provides maximum defensive cover with five defenders and a compact midfield four. Ideal for protecting a lead or frustrating an attacking opponent.",
                },
                {
                    "formation": "3-4-3",
                    "tactic_style": "Attacking Width",
                    "reasoning": "The 3-4-3 floods the final third with three forwards and advancing midfielders. Creates numerical advantages in wide areas and central overloads for combination play.",
                },
                {
                    "formation": "4-1-4-1",
                    "tactic_style": "Midfield Control",
                    "reasoning": "The 4-1-4-1 with a single pivot shields the defense while four midfielders press and circulate. Provides excellent balance between attack and defense for a disciplined mid-block.",
                },
            ]

    def narrow_to_4(
        self, situation_text: str, recommendations_7: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        prompt = f"""You are an elite football tactics analyst.

CURRENT MATCH SITUATION:
{situation_text}

From the 7 recommendations below, select the best 4 that:
1. Are most applicable to the current situation (score, time remaining, playstyles)
2. Offer genuine tactical diversity — do NOT pick 4 similar approaches
3. Balance risk vs reward appropriately given the context

The 7 recommendations:
{json.dumps(recommendations_7, indent=2)}

Return ONLY a valid JSON array of exactly 4 objects taken verbatim from the input list. No markdown, no explanation:
[...]"""

        try:
            response = self.model.generate_content(prompt)
            result = self._extract_json(response.text)
            if isinstance(result, list) and len(result) >= 4:
                return result[:4]
            return recommendations_7[:4]
        except Exception as e:
            logger.error(f"narrow_to_4 failed: {e}")
            return recommendations_7[:4]

    def conversational_update(
        self,
        situation_text: str,
        history: List[Dict[str, str]],
        message: str,
        prev_recommendations: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        history_text = ""
        for entry in history:
            role = "Coach" if entry["role"] == "coach" else "Assistant"
            history_text += f"{role}: {entry['message']}\n"

        prompt = f"""You are an elite football tactics analyst in an ongoing conversation with a head coach.

CURRENT MATCH SITUATION:
{situation_text}

CONVERSATION HISTORY:
{history_text}
PREVIOUS RECOMMENDATIONS:
{json.dumps(prev_recommendations, indent=2)}

COACH'S NEW REQUEST: {message}

Based on the coach's specific request, generate 4 NEW tactical recommendations that:
1. Directly address the coach's request (e.g. if they want "more defensive", prioritise defensive formations and styles)
2. Build on the conversation context and previous recommendations
3. Remain grounded in the current match situation

Also write a brief response_text (1-2 sentences) acknowledging the request and explaining your tactical approach.

Return ONLY valid JSON in this exact format, no markdown:
{{
  "response_text": "...",
  "recommendations": [
    {{"formation": "...", "tactic_style": "...", "reasoning": "..."}},
    {{"formation": "...", "tactic_style": "...", "reasoning": "..."}},
    {{"formation": "...", "tactic_style": "...", "reasoning": "..."}},
    {{"formation": "...", "tactic_style": "...", "reasoning": "..."}}
  ]
}}"""

        try:
            response = self.model.generate_content(prompt)
            result = self._extract_json(response.text)
            return {
                "recommendations": result.get("recommendations", prev_recommendations),
                "response_text": result.get(
                    "response_text", "Here are updated tactical recommendations."
                ),
            }
        except Exception as e:
            logger.error(f"conversational_update failed: {e}")
            return {
                "recommendations": prev_recommendations,
                "response_text": "I've adjusted the recommendations based on your request.",
            }
