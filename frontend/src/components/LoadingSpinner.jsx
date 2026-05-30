export default function LoadingSpinner({ text = "Analyzing..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-emerald-500 animate-spin" />
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-emerald-300/50 animate-spin" style={{ animationDuration: "0.7s" }} />
      </div>
      <div className="text-center">
        <p className="text-emerald-400 font-semibold text-sm">{text}</p>
        <p className="text-gray-600 text-xs mt-1">Running RAG + LLM analysis</p>
      </div>
    </div>
  );
}
