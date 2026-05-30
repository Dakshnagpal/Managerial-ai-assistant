import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  timeout: 60000,
});

export const getMatches = () => api.get("/matches").then((r) => r.data);
export const getMatch = (id) => api.get(`/matches/${id}`).then((r) => r.data);
export const addMatch = (data) => api.post("/matches", data).then((r) => r.data);

export const analyzeMatch = (matchId, sessionId = null) =>
  api
    .post("/guidance/analyze", { match_id: matchId, session_id: sessionId })
    .then((r) => r.data);

export const sendChatMessage = (sessionId, message) =>
  api
    .post("/guidance/chat", { session_id: sessionId, message })
    .then((r) => r.data);
