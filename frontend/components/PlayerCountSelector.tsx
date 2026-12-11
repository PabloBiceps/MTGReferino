import React from "react";

type PlayerCount = 2 | 3 | 4;

interface PlayerCountSelectorProps {
  count: PlayerCount;
  onChange: (count: PlayerCount) => void;
}

export function PlayerCountSelector({ count, onChange }: PlayerCountSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
        players
      </span>
      {([2, 3, 4] as const).map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`w-8 h-8 rounded-full font-bold text-[11px] transition-all ${
            count === n
              ? "bg-blue-600 text-white ring-2 ring-blue-400 shadow-md"
              : "bg-slate-900 border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white"
          }`}
          aria-pressed={count === n}
          aria-label={`Set player count to ${n}`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
