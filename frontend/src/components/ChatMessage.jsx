export default function ChatMessage({ message }) {
  const isCoach = message.role === "coach";

  return (
    <div className={`flex ${isCoach ? "justify-end" : "justify-start"} mb-3`}>
      {!isCoach && (
        <div className="w-7 h-7 rounded-full bg-emerald-800 flex items-center justify-center text-xs font-bold text-emerald-300 mr-2 flex-shrink-0 mt-0.5">
          AI
        </div>
      )}
      <div
        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isCoach
            ? "bg-emerald-700 text-white rounded-br-sm"
            : "bg-pitch-hover border border-pitch-border text-gray-300 rounded-bl-sm"
        }`}
      >
        {message.message}
      </div>
      {isCoach && (
        <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-300 ml-2 flex-shrink-0 mt-0.5">
          C
        </div>
      )}
    </div>
  );
}
