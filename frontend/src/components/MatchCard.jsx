import { useNavigate } from "react-router-dom";

function FormationBadge({ formation }) {
  return (
    <span className="tag bg-emerald-950 text-emerald-400 border border-emerald-800">
      {formation}
    </span>
  );
}

function PlaystyleBadge({ text }) {
  return (
    <span className="tag bg-blue-950 text-blue-300 border border-blue-800 max-w-[160px] truncate">
      {text}
    </span>
  );
}

export default function MatchCard({ match }) {
  const navigate = useNavigate();
  const { home_team: home, away_team: away, match_time, match_playstyle } = match;

  const isHighTime = match_time >= 75;
  const timeColor = isHighTime ? "text-orange-400" : "text-emerald-400";

  return (
    <div
      onClick={() => navigate(`/guidance/${match.id}`)}
      className="glass-card p-5 cursor-pointer hover:border-emerald-700 hover:bg-pitch-hover transition-all duration-200 group relative overflow-hidden"
    >
      {/* Live indicator */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="live-dot" />
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Live</span>
        </div>
        <span className={`text-sm font-bold tabular-nums ${timeColor}`}>
          {match_time}&apos;
        </span>
      </div>

      {/* Teams + Score */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex-1 text-left">
          <p className="font-bold text-white text-sm leading-tight">{home.name}</p>
          <FormationBadge formation={home.formation} />
        </div>

        <div className="flex items-center gap-2 px-3">
          <span className="text-3xl font-extrabold text-white tabular-nums">
            {home.score}
          </span>
          <span className="text-gray-500 font-light text-xl">—</span>
          <span className="text-3xl font-extrabold text-white tabular-nums">
            {away.score}
          </span>
        </div>

        <div className="flex-1 text-right">
          <p className="font-bold text-white text-sm leading-tight">{away.name}</p>
          <div className="flex justify-end">
            <FormationBadge formation={away.formation} />
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between text-xs text-gray-500 mb-3 px-1">
        <span>{home.shots_on_target} shots</span>
        <span className="text-gray-600">Shots on Target</span>
        <span>{away.shots_on_target} shots</span>
      </div>

      {/* Playstyle tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <PlaystyleBadge text={home.playstyle} />
        <PlaystyleBadge text={away.playstyle} />
      </div>

      {/* Match description */}
      <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4">
        {match_playstyle}
      </p>

      {/* CTA */}
      <div className="flex items-center justify-center">
        <button className="w-full btn-primary text-sm py-2 group-hover:bg-emerald-500">
          Analyze Match →
        </button>
      </div>

      {/* Hover glow */}
      <div className="absolute inset-0 rounded-2xl ring-1 ring-emerald-500/0 group-hover:ring-emerald-500/20 transition-all duration-300 pointer-events-none" />
    </div>
  );
}
