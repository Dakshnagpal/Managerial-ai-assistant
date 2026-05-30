import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TacticCard from "../components/TacticCard";
import ChatMessage from "../components/ChatMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import { analyzeMatch, sendChatMessage, getMatch } from "../services/api";

function ScoreBadge({ home, away }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-2xl font-extrabold text-white">{home.name}</span>
      <div className="flex items-center gap-2 px-4 py-1 bg-pitch-dark rounded-xl border border-pitch-border">
        <span className="text-3xl font-black text-white tabular-nums">{home.score}</span>
        <span className="text-gray-600">–</span>
        <span className="text-3xl font-black text-white tabular-nums">{away.score}</span>
      </div>
      <span className="text-2xl font-extrabold text-white">{away.name}</span>
    </div>
  );
}

function MatchSummaryBar({ match, ragUsed }) {
  const { home_team: home, away_team: away, match_time } = match;
  return (
    <div className="glass-card p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ScoreBadge home={home} away={away} />

        <div className="flex items-center gap-4 text-sm flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="live-dot" />
            <span className="text-emerald-400 font-bold">{match_time}&apos;</span>
          </div>
          <div className="flex gap-2">
            <span className="tag bg-gray-800 text-gray-300 border border-gray-700">
              {home.formation}
            </span>
            <span className="text-gray-600 text-xs self-center">vs</span>
            <span className="tag bg-gray-800 text-gray-300 border border-gray-700">
              {away.formation}
            </span>
          </div>
          <span className="tag bg-blue-950 text-blue-300 border border-blue-800 text-xs">
            🎯 {home.shots_on_target} – {away.shots_on_target} shots
          </span>
          {ragUsed !== null && (
            <span
              className={`tag border text-xs ${
                ragUsed
                  ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                  : "bg-gray-800 text-gray-400 border-gray-700"
              }`}
            >
              {ragUsed ? "✓ RAG Grounded" : "↺ LLM Generated"}
            </span>
          )}
        </div>
      </div>

      <p className="text-gray-500 text-xs mt-3 leading-relaxed">
        {match.match_playstyle}
      </p>
    </div>
  );
}

const QUICK_PROMPTS = [
  "Make it more defensive",
  "I want to maintain width",
  "Go more aggressive",
  "Counter-attack focus",
  "Protect the lead",
  "We need a goal",
];

export default function GuidanceFlow() {
  const { matchId } = useParams();
  const navigate = useNavigate();

  const [match, setMatch] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedTactic, setSelectedTactic] = useState(null);
  const [noChange, setNoChange] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ragUsed, setRagUsed] = useState(null);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([getMatch(matchId), analyzeMatch(matchId)])
      .then(([matchData, analysis]) => {
        setMatch(matchData);
        setSessionId(analysis.session_id);
        setRecommendations(analysis.recommendations);
        setRagUsed(analysis.rag_context_used);
      })
      .catch(() => setError("Failed to load match analysis. Please try again."))
      .finally(() => setLoading(false));
  }, [matchId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, chatLoading]);

  const handleSend = async (message) => {
    const msg = (message || inputMessage).trim();
    if (!msg || !sessionId || chatLoading) return;

    const coachMessage = { role: "coach", message: msg };
    setChatHistory((prev) => [...prev, coachMessage]);
    setInputMessage("");
    setChatLoading(true);
    setSelectedTactic(null);
    setNoChange(false);

    try {
      const result = await sendChatMessage(sessionId, msg);
      setRecommendations(result.recommendations);
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", message: result.response_text },
      ]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", message: "Sorry, I encountered an error. Please try again." },
      ]);
    } finally {
      setChatLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectTactic = (tactic) => {
    setSelectedTactic(tactic);
    setNoChange(false);
    const msg = `I've selected the ${tactic.formation} ${tactic.tactic_style} approach.`;
    setChatHistory((prev) => [
      ...prev,
      { role: "coach", message: msg },
      {
        role: "assistant",
        message: `Excellent choice. The ${tactic.formation} ${tactic.tactic_style} is well-suited for this situation. ${tactic.reasoning} Feel free to ask for any further adjustments.`,
      },
    ]);
  };

  const handleNoChange = () => {
    setNoChange(true);
    setSelectedTactic(null);
    setChatHistory((prev) => [
      ...prev,
      { role: "coach", message: "No change — we continue with the current setup." },
      {
        role: "assistant",
        message:
          "Understood. Maintaining the current formation and tactics. Monitor the match and let me know if the situation changes.",
      },
    ]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-pitch-dark flex items-center justify-center">
        <LoadingSpinner text="Analyzing match situation..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-pitch-dark flex flex-col items-center justify-center gap-4">
        <p className="text-red-400 font-semibold">{error}</p>
        <button onClick={() => navigate("/")} className="btn-ghost">
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pitch-dark flex flex-col">
      {/* Header */}
      <header className="border-b border-pitch-border bg-pitch-card/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="text-gray-500 hover:text-white transition-colors text-sm flex items-center gap-1.5"
          >
            ← Dashboard
          </button>
          <div className="w-px h-5 bg-gray-700" />
          <div className="flex items-center gap-2">
            <span className="live-dot" />
            <span className="text-white font-semibold text-sm">
              {match?.home_team.name} vs {match?.away_team.name}
            </span>
          </div>
          <span className="text-gray-600 text-xs ml-auto">
            AI Guidance Session Active
          </span>
        </div>
      </header>

      <div className="max-w-7xl mx-auto w-full px-6 py-6 flex-1 flex flex-col gap-6">
        {/* Match summary */}
        {match && <MatchSummaryBar match={match} ragUsed={ragUsed} />}

        <div className="flex flex-col lg:flex-row gap-6 flex-1">
          {/* Left: recommendations */}
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Tactical Recommendations
                </h2>
                <p className="text-gray-500 text-xs mt-0.5">
                  Top 4 formations selected from 7 AI-generated options
                </p>
              </div>
              {(selectedTactic || noChange) && (
                <span className="tag bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs">
                  ✓ Decision Made
                </span>
              )}
            </div>

            {/* Tactic cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recommendations.map((tactic, i) => (
                <TacticCard
                  key={`${tactic.formation}-${i}`}
                  tactic={tactic}
                  index={i}
                  onSelect={handleSelectTactic}
                  selected={selectedTactic?.formation === tactic.formation && selectedTactic?.tactic_style === tactic.tactic_style}
                />
              ))}
            </div>

            {/* No change button */}
            <button
              onClick={handleNoChange}
              className={`mt-1 py-3 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                noChange
                  ? "bg-gray-800 border-gray-500 text-white"
                  : "border-pitch-border text-gray-500 hover:text-gray-300 hover:border-gray-500"
              }`}
            >
              {noChange ? "✓ No Change — Continuing Current Setup" : "No Change"}
            </button>
          </div>

          {/* Right: Chat panel */}
          <div className="lg:w-[380px] flex flex-col glass-card overflow-hidden">
            <div className="px-4 py-3 border-b border-pitch-border flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-sm font-semibold text-white">Tactical Assistant</span>
              <span className="text-xs text-gray-600 ml-auto">Full session context</span>
            </div>

            {/* Chat messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 min-h-[240px] max-h-[400px]">
              {chatHistory.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-2 py-8">
                  <div className="text-3xl opacity-30">💬</div>
                  <p className="text-gray-600 text-xs text-center">
                    Select a tactic or ask for adjustments below
                  </p>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <ChatMessage key={i} message={msg} />
              ))}
              {chatLoading && (
                <div className="flex items-center gap-2 px-3 py-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-800 flex items-center justify-center text-xs text-emerald-300">
                    AI
                  </div>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick prompts */}
            <div className="px-4 py-2 border-t border-pitch-border">
              <p className="text-xs text-gray-600 mb-2">Quick requests:</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => handleSend(p)}
                    disabled={chatLoading}
                    className="text-xs px-2.5 py-1 rounded-lg bg-pitch-hover border border-pitch-border text-gray-400 hover:text-white hover:border-emerald-700 transition-all disabled:opacity-40"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-pitch-border">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. more width, protect the lead..."
                  disabled={chatLoading}
                  className="flex-1 bg-pitch-dark border border-pitch-border rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-emerald-600 transition-colors disabled:opacity-50"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!inputMessage.trim() || chatLoading}
                  className="btn-primary px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
