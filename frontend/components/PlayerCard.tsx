import React from "react";

export interface Player {
  id: number;
  name: string;
  life: number;
  poison: number;
  monarch: boolean;
  initiative: boolean;
}

interface PlayerCardProps {
  player: Player;
  onNameChange: (name: string) => void;
  onLifeDelta: (delta: number) => void;
  onPoisonDelta: (delta: number) => void;
  onToggleMonarch: () => void;
  onToggleInitiative: () => void;
  rotationAngle: number;
}

export function PlayerCard({
  player,
  onNameChange,
  onLifeDelta,
  onPoisonDelta,
  onToggleMonarch,
  onToggleInitiative,
  rotationAngle
}: PlayerCardProps) {
  return (
    <div
      className="relative flex flex-col items-center justify-center rounded-3xl p-4 shadow-2xl border min-w-[200px] min-h-[260px] "
      style={{
        backgroundColor: "#111827",
        borderColor: "#374151",
        transform: `rotate(${rotationAngle}deg)`,
      }}

    >

      {/* Name input */}
      <input
        value={player.name}
        onChange={(e) => onNameChange(e.target.value)}
        className={`text-center text-sm font-bold text-slate-300" bg-transparent border-0 focus:ring-0 w-full px-2 placeholder-slate-500/50`}
        placeholder={`Player ${player.id + 1}`}
      />

      {/* Life total */}
      <span
        className="text-7xl font-black text-white tabular-nums select-none mt-1 mb-2 leading-none"
      >
        {player.life}
      </span>

      {/* +/- life buttons */}
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={() => onLifeDelta(1)}
          aria-label={`Add life to ${player.name}`}
          className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-2xl font-bold flex items-center justify-center shadow-lg active:scale-95 transition-transform"
        >
          +
        </button>
        <button
          onClick={() => onLifeDelta(-1)}
          aria-label={`Remove life from ${player.name}`}
          className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-500 text-white text-2xl font-bold flex items-center justify-center shadow-lg active:scale-95 transition-transform"
        >
          −
        </button>
      </div>

      {/* Poison counters */}
      <div
        className="flex items-center gap-2"
      >
        <button
          onClick={() => onPoisonDelta(1)}
          aria-label="Add poison counter"
          className="w-7 h-7 rounded-full bg-green-600 hover:bg-green-500 text-white text-[10px] font-bold flex items-center justify-center shadow active:scale-95 transition-transform"
        >
          +
        </button>
        <span
          className="text-xs font-mono text-green-400 tabular-nums min-w-[12px] text-center"
        >
          {player.poison}
        </span>
        <button
          onClick={() => onPoisonDelta(-1)}
          aria-label="Remove poison counter"
          className="w-7 h-7 rounded-full bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow active:scale-95 transition-transform"
        >
          −
        </button>
      </div>

      {/* Monarch / Initiative badges */}
      <div
        className="flex items-center gap-1.5 mt-2"
      >
        <button
          onClick={onToggleMonarch}
          className={`px-2 py-0.5 rounded text-[10px] font-bold shadow transition-all ${player.monarch
            ? "bg-yellow-500 text-slate-900 ring-1 ring-yellow-300"
            : "bg-slate-800 border border-slate-600 text-slate-500 hover:text-white hover:bg-slate-700"
            }`}
          aria-pressed={player.monarch}
          aria-label={player.monarch ? "Remove monarch" : "Set monarch"}
        >
          {player.monarch ? "✦" : "M"}
        </button>
        <button
          onClick={onToggleInitiative}
          className={`px-2 py-0.5 rounded text-[10px] font-bold shadow transition-all ${player.initiative
            ? "bg-blue-500 text-white ring-1 ring-blue-300"
            : "bg-slate-800 border border-slate-600 text-slate-500 hover:text-white hover:bg-slate-700"
            }`}
          aria-pressed={player.initiative}
          aria-label={player.initiative ? "Remove initiative" : "Set initiative"}
        >
          {player.initiative ? "⚡" : "I"}
        </button>
      </div>
    </div>
  );
}
