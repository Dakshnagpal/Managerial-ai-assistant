const STYLE_COLORS = {
  "High Press": "bg-red-950 text-red-400 border-red-800",
  "Gegenpress": "bg-red-950 text-red-400 border-red-800",
  "Defensive Block": "bg-blue-950 text-blue-400 border-blue-800",
  "Park the Bus": "bg-blue-950 text-blue-400 border-blue-800",
  "Wing Play": "bg-purple-950 text-purple-400 border-purple-800",
  "Counter Attack": "bg-yellow-950 text-yellow-400 border-yellow-800",
  "Possession Based": "bg-emerald-950 text-emerald-400 border-emerald-800",
  "Tiki-Taka": "bg-emerald-950 text-emerald-400 border-emerald-800",
  "Direct Play": "bg-orange-950 text-orange-400 border-orange-800",
  "Midfield Control": "bg-indigo-950 text-indigo-400 border-indigo-800",
  "Attacking Width": "bg-pink-950 text-pink-400 border-pink-800",
};

function getTacticColor(style) {
  for (const key of Object.keys(STYLE_COLORS)) {
    if (style.toLowerCase().includes(key.toLowerCase())) {
      return STYLE_COLORS[key];
    }
  }
  return "bg-gray-800 text-gray-300 border-gray-600";
}

function FormationDots({ formation }) {
  const lines = formation.split("-").map(Number);
  return (
    <div className="flex flex-col items-center gap-1 py-2">
      {[...lines].reverse().map((count, i) => (
        <div key={i} className="flex gap-1.5 justify-center">
          {Array.from({ length: count }).map((_, j) => (
            <div key={j} className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function TacticCard({ tactic, index, onSelect, selected }) {
  const colorClass = getTacticColor(tactic.tactic_style);
  const stagger = `stagger-${Math.min(index + 1, 4)}`;

  return (
    <div
      className={`glass-card p-5 flex flex-col gap-3 animate-fade-in-up ${stagger} transition-all duration-200 ${
        selected
          ? "border-emerald-500 ring-1 ring-emerald-500/30"
          : "hover:border-gray-600"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-2xl font-extrabold text-white tracking-tight">
            {tactic.formation}
          </span>
          <div className="mt-1">
            <span className={`tag border text-xs font-semibold ${colorClass}`}>
              {tactic.tactic_style}
            </span>
          </div>
        </div>
        <FormationDots formation={tactic.formation} />
      </div>

      {/* Reasoning */}
      <p className="text-sm text-gray-400 leading-relaxed flex-1">
        {tactic.reasoning}
      </p>

      {/* Action */}
      <button
        onClick={() => onSelect(tactic)}
        className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95 ${
          selected
            ? "bg-emerald-600 text-white"
            : "bg-pitch-hover border border-pitch-border text-gray-300 hover:border-emerald-600 hover:text-emerald-400"
        }`}
      >
        {selected ? "✓ Selected" : "Apply This Tactic"}
      </button>
    </div>
  );
}
