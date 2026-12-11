import React from "react";

interface GameControlsProps {
  startingLife: number;
  onStartingLifeChange: (life: number) => void;
  onRandomStart: () => void;
  playerCount: number;
}

export function GameControls({
  startingLife,
  onStartingLifeChange,
  onRandomStart,
  playerCount,
}: GameControlsProps) {
  return (
    <div className="flex items-center justify-between gap-3 px-4">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          start life
        </span>
        <input
          type="number"
          min="0"
          value={startingLife}
          onChange={(e) => {
            const v = Math.max(0, parseInt(e.target.value, 10) || 0);
            onStartingLifeChange(v);
          }}
          className="w-14 text-center text-sm font-bold text-white bg-transparent border-0 focus:ring-0 placeholder-slate-500/50"
        />
      </div>

      <button
        onClick={onRandomStart}
        disabled={playerCount === 0}
        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-full text-[10px] font-bold text-white tracking-tight shadow-lg active:scale-95 transition-transform whitespace-nowrap"
      >
        🎲 random start
      </button>

    </div>
  );
}
