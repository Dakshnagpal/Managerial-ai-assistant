import { useState } from "react";
import { addMatch } from "../services/api";

const FORMATIONS = [
  "4-3-3", "4-2-3-1", "4-4-2", "3-5-2", "3-4-3",
  "4-5-1", "5-3-2", "5-4-1", "4-1-4-1", "4-4-2 Diamond",
];

const PLAYSTYLES = [
  "High Press", "Possession-Based", "Counter-Attack", "Direct Play",
  "Low Block", "Gegenpress", "Wing Play", "Physical, Long Ball",
  "Tiki-Taka", "Mid-Block",
];

const defaultForm = {
  home_team_name: "",
  away_team_name: "",
  home_score: 0,
  away_score: 0,
  match_time: 45,
  home_formation: "4-3-3",
  away_formation: "4-3-3",
  home_playstyle: "Possession-Based",
  away_playstyle: "Counter-Attack",
  match_playstyle: "",
  home_shots_on_target: 0,
  away_shots_on_target: 0,
};

export default function AddMatchForm({ onClose, onAdded }) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.home_team_name || !form.away_team_name) {
      setError("Team names are required.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const match = await addMatch({
        ...form,
        home_score: Number(form.home_score),
        away_score: Number(form.away_score),
        match_time: Number(form.match_time),
        home_shots_on_target: Number(form.home_shots_on_target),
        away_shots_on_target: Number(form.away_shots_on_target),
      });
      onAdded(match);
      onClose();
    } catch (err) {
      setError("Failed to add match. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Add Match Situation</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white text-2xl leading-none transition-colors"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Teams row */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Home Team">
              <input
                className="input-field"
                placeholder="e.g. Arsenal"
                value={form.home_team_name}
                onChange={(e) => set("home_team_name", e.target.value)}
              />
            </Field>
            <Field label="Away Team">
              <input
                className="input-field"
                placeholder="e.g. Chelsea"
                value={form.away_team_name}
                onChange={(e) => set("away_team_name", e.target.value)}
              />
            </Field>
          </div>

          {/* Score & Time */}
          <div className="grid grid-cols-3 gap-4">
            <Field label="Home Score">
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.home_score}
                onChange={(e) => set("home_score", e.target.value)}
              />
            </Field>
            <Field label="Away Score">
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.away_score}
                onChange={(e) => set("away_score", e.target.value)}
              />
            </Field>
            <Field label="Match Time (min)">
              <input
                type="number"
                min="1"
                max="120"
                className="input-field"
                value={form.match_time}
                onChange={(e) => set("match_time", e.target.value)}
              />
            </Field>
          </div>

          {/* Formations */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Home Formation">
              <select
                className="input-field"
                value={form.home_formation}
                onChange={(e) => set("home_formation", e.target.value)}
              >
                {FORMATIONS.map((f) => <option key={f}>{f}</option>)}
              </select>
            </Field>
            <Field label="Away Formation">
              <select
                className="input-field"
                value={form.away_formation}
                onChange={(e) => set("away_formation", e.target.value)}
              >
                {FORMATIONS.map((f) => <option key={f}>{f}</option>)}
              </select>
            </Field>
          </div>

          {/* Playstyles */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Home Playstyle">
              <select
                className="input-field"
                value={form.home_playstyle}
                onChange={(e) => set("home_playstyle", e.target.value)}
              >
                {PLAYSTYLES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Away Playstyle">
              <select
                className="input-field"
                value={form.away_playstyle}
                onChange={(e) => set("away_playstyle", e.target.value)}
              >
                {PLAYSTYLES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
          </div>

          {/* Shots on target */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Home Shots on Target">
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.home_shots_on_target}
                onChange={(e) => set("home_shots_on_target", e.target.value)}
              />
            </Field>
            <Field label="Away Shots on Target">
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.away_shots_on_target}
                onChange={(e) => set("away_shots_on_target", e.target.value)}
              />
            </Field>
          </div>

          {/* Match description */}
          <Field label="Overall Match Situation (optional)">
            <textarea
              className="input-field resize-none"
              rows={2}
              placeholder="e.g. High-intensity match with both teams pressing hard..."
              value={form.match_playstyle}
              onChange={(e) => set("match_playstyle", e.target.value)}
            />
          </Field>

          {error && (
            <p className="text-red-400 text-sm bg-red-950/40 border border-red-800 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Adding..." : "Add Match"}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .input-field {
          width: 100%;
          background: #0a0e1a;
          border: 1px solid #1f2d3d;
          border-radius: 0.75rem;
          color: white;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.15s;
        }
        .input-field:focus {
          border-color: #10b981;
        }
        .input-field option {
          background: #111827;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {label}
      </label>
      {children}
    </div>
  );
}
