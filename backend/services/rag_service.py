import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List, Dict, Any


class RAGService:
    MIN_SIMILARITY = 0.05

    def __init__(self, past_matches: List[Dict[str, Any]]):
        self.past_matches = past_matches
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=5000,
            stop_words="english",
        )
        texts = [m["situation"]["description"] for m in past_matches]
        self.vectors = self.vectorizer.fit_transform(texts)

    def retrieve(self, query_text: str, k: int = 5) -> List[Dict[str, Any]]:
        query_vec = self.vectorizer.transform([query_text])
        similarities = cosine_similarity(query_vec, self.vectors)[0]
        top_k_indices = np.argsort(similarities)[-k:][::-1]

        results = []
        for idx in top_k_indices:
            if similarities[idx] >= self.MIN_SIMILARITY:
                results.append(
                    {
                        "match": self.past_matches[idx],
                        "similarity": float(similarities[idx]),
                    }
                )
        return results

    def format_context(self, results: List[Dict[str, Any]]) -> str:
        if not results:
            return ""
        lines = ["Similar historical match situations:"]
        for i, result in enumerate(results, 1):
            m = result["match"]
            lines.append(
                f"\n{i}. {m['club']} vs {m['opponent']} ({m['season']})"
                f"\n   Situation: {m['situation']['description']}"
                f"\n   Tactic Applied: {m['tactic_applied']}"
                f"\n   Outcome ({m['result']}): {m['outcome_description']}"
            )
        return "\n".join(lines)
