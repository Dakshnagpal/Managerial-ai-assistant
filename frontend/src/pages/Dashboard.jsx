import { useEffect, useState } from "react";
import MatchCard from "../components/MatchCard";
import AddMatchForm from "../components/AddMatchForm";
import { getMatches } from "../services/api";

export default function Dashboard() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    getMatches()
      .then(setMatches)
      .catch(() => setError("Could not connect to the backend. Is the server running?"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-pitch-dark">
      {/* Header */}
      <header className="border-b border-pitch-border bg-pitch-card/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.5" fill="none"/>
                <path d="M12 2C12 2 8 6 8 12C8 18 12 22 12 22" stroke="white" strokeWidth="1.5" fill="none"/>
                <path d="M12 2C12 2 16 6 16 12C16 18 12 22 12 22" stroke="white" strokeWidth="1.5" fill="none"/>
                <path d="M2 12H22" stroke="white" strokeWidth="1.5"/>
                <path d="M3.5 7H20.5" stroke="white" strokeWidth="1"/>
                <path d="M3.5 17H20.5" stroke="white" strokeWidth="1"/>
              </svg>
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">Tactical AI</h1>
              <p className="text-gray-500 text-xs">Managerial Guidance Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="live-dot" />
              <span>{matches.length} Live Matches</span>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-primary text-sm"
            >
              + Add Match
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Section header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white">Live Matches</h2>
          <p className="text-gray-500 text-sm mt-1">
            Select a match to receive AI-powered tactical recommendations
          </p>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-emerald-500/30 border-t-emerald-500 animate-spin" />
            <p className="text-gray-500 text-sm">Loading matches...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
            <div className="w-14 h-14 rounded-full bg-red-950 flex items-center justify-center text-2xl">
              ⚠
            </div>
            <p className="text-red-400 font-semibold">{error}</p>
            <p className="text-gray-600 text-sm max-w-sm">
              Make sure the FastAPI backend is running on{" "}
              <code className="text-gray-400">localhost:8000</code>
            </p>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {matches.map((match, i) => (
              <div
                key={match.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <MatchCard match={match} />
              </div>
            ))}
          </div>
        )}
      </main>

      {showAddForm && (
        <AddMatchForm
          onClose={() => setShowAddForm(false)}
          onAdded={(match) => setMatches((prev) => [...prev, match])}
        />
      )}
    </div>
  );
}
