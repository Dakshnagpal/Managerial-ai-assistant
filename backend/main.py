import logging
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.matches import router as matches_router
from routes.guidance import router as guidance_router

logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title="Managerial AI Guidance Assistant",
    description="AI-powered football tactics recommendation system",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(matches_router, prefix="/api")
app.include_router(guidance_router, prefix="/api")


@app.get("/")
def root():
    return {"status": "ok", "message": "Managerial AI Guidance Assistant API"}


@app.get("/health")
def health():
    return {"status": "healthy"}
