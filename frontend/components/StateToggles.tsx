import React from "react";
import { Player } from "./PlayerCard";

interface StateTogglesProps {
  players: Player[];
}

export function StateToggles({ players }: StateTogglesProps) {
  const monarch = players.find((p) => p.monarch);
  const initiative = players.find((p) => p.initiative);

  return (
    <div className="flex items-center justify-center gap-4 px-4">
      <div className="flex items-center gap-1.5">
        <span
          className={`w-2.5 h-2.5 rounded-full bg-yellow-400 ${monarch ? "animate-pulse" : ""}`}
        ></span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          monarch:{monarch ? monarch.name : "—"}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`w-2.5 h-2.5 rounded-full bg-blue-400 ${initiative ? "animate-pulse" : ""}`}
        ></span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          initiative:{initiative ? initiative.name : "—"}
        </span>
      </div>
    </div>
  );
}
