# Tactical AI — Managerial Guidance Assistant

An AI-powered football tactics recommendation web app that analyzes live match situations and provides real-time tactical guidance to coaches using RAG + Gemini 2.5 Flash.

## Tech Stack

| Layer    | Technology                            |
|----------|---------------------------------------|
| Backend  | FastAPI (Python)                      |
| Frontend | React + Vite + Tailwind CSS           |
| LLM      | Gemini 2.5 Flash (`google-generativeai`) |
| RAG      | TF-IDF cosine similarity (scikit-learn) |
| Data     | Synthetic Premier League-style data   |

## Project Structure

```
.
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── models.py                # Pydantic request/response models
│   ├── requirements.txt
│   ├── .env.example
│   ├── data/
│   │   ├── mock_matches.py      # 9 live PL-style matches
│   │   └── past_matches.py      # 50 historical situations for RAG
│   ├── services/
│   │   ├── rag_service.py       # TF-IDF retrieval engine
│   │   ├── llm_service.py       # Gemini API calls (7→4 pipeline)
│   │   └── tactics_engine.py    # Orchestrates RAG + LLM
│   └── routes/
│       ├── matches.py           # GET/POST /api/matches
│       └── guidance.py          # POST /api/guidance/analyze|chat
└── frontend/
    └── src/
        ├── pages/
        │   ├── Dashboard.jsx    # 9 live match cards
        │   └── GuidanceFlow.jsx # Guidance + chat interface
        └── components/
            ├── MatchCard.jsx
            ├── TacticCard.jsx
            ├── ChatMessage.jsx
            ├── AddMatchForm.jsx
            └── LoadingSpinner.jsx
```

## Quick Start

### 1. Get a Gemini API Key

Visit [Google AI Studio](https://aistudio.google.com/) and create an API key.

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure API key
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here

# Start server
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs at: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend

npm install
npm run dev
```

Frontend runs at: http://localhost:5173

## Gemini Model Note

The app uses `gemini-2.5-flash`. If you get a model not found error, check available models at [Google AI Studio](https://aistudio.google.com/) and update `MODEL_NAME` in `backend/services/llm_service.py` to the correct identifier (e.g., `gemini-2.5-flash-preview-05-20`).

## How It Works

### Tactics Engine (Sprint 1 — RAG)

1. Current match state is converted to a rich text description
2. TF-IDF vectorizer finds the top 5 most similar past match situations from the 50-match dataset
3. If similarity is sufficient (≥2 results above threshold), RAG context is injected into the LLM prompt
4. Gemini generates **7 recommendations** grounded in historical outcomes
5. A second Gemini pass selects the **best 4** with tactical diversity

### Sprint 2 — LLM Fallback

If RAG retrieval returns poor results, the engine calls Gemini directly (no historical context) to self-generate 7 recommendations, then narrows to 4.

### Conversational Layer

- Each coach message is appended to a growing session history
- Every `/api/guidance/chat` call sends the full history + current match state + previous recommendations
- Gemini uses the context to generate 4 new tailored recommendations
- Session never resets mid-conversation

## API Endpoints

| Method | Endpoint                  | Description                        |
|--------|---------------------------|------------------------------------|
| GET    | `/api/matches`            | Get all live match cards           |
| GET    | `/api/matches/{id}`       | Get specific match                 |
| POST   | `/api/matches`            | Add a new match situation          |
| POST   | `/api/guidance/analyze`   | Start analysis session             |
| POST   | `/api/guidance/chat`      | Continue conversation              |
| GET    | `/health`                 | Health check                       |
