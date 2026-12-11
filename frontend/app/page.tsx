"use client";

import { useCallback, useState } from "react";
import { PlayerCard, Player } from "@/components/PlayerCard";
import { PlayerCountSelector } from "@/components/PlayerCountSelector";
import { GameControls } from "@/components/GameControls";
import { StateToggles } from "@/components/StateToggles";
import { getRotationAngle } from "@/utils/rotation";

const DEFAULT_PLAYER_COUNT: 2 | 3 | 4 = 2;
const DEFAULT_STARTING_LIFE = 40;

function createPlayer(id: number): Player {
  return {
    id,
    name: `Player ${id + 1}`,
    life: DEFAULT_STARTING_LIFE,
    poison: 0,
    monarch: false,
    initiative: false,
  };
}

export default function HomePage() {
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(DEFAULT_PLAYER_COUNT);
  const [startingLife, setStartingLife] = useState(DEFAULT_STARTING_LIFE);
  const [players, setPlayers] = useState<Player[]>(() => {
    const newPlayers = [];
    for (let i = DEFAULT_PLAYER_COUNT - 1; i >= 0; i--) {
      newPlayers.push(createPlayer(i));
    }
    return newPlayers;

  });


  const handleStartingLifeChange = (life: number) => {
    setStartingLife(life);
    setPlayers((prev) => prev.map((p) => ({ ...p, life })));
  };

  const handlePlayerCountChange = (count: 2 | 3 | 4) => {
    setPlayerCount(count);
    setPlayers(() => {
      const newPlayers = [];
      for (let i = count - 1; i >= 0; i--) {
        newPlayers.push(createPlayer(i));
      }
      return newPlayers;
    })
  };

  const handleNameChange = (id: number, name: string) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name } : p))
    );
  };

  const handleLifeDelta = (id: number, delta: number) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, life: Math.max(0, p.life + delta) } : p
      )
    );
  };

  const handlePoisonDelta = (id: number, delta: number) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, poison: Math.max(0, p.poison + delta) } : p
      )
    );
  };

  // Only one monarch at a time (MTG rule).
  const handleToggleMonarch = (id: number) => {
    setPlayers((prev) =>
      prev.map((p) => ({ ...p, monarch: p.id === id && !p.monarch }))
    );
  };

  // Only one initiative at a time (MTG rule).
  const handleToggleInitiative = (id: number) => {
    setPlayers((prev) =>
      prev.map((p) => ({ ...p, initiative: p.id === id && !p.initiative }))
    );
  };

  const handleRandomStart = () => {
    const index = Math.floor(Math.random() * playerCount);
  };

  // Grid columns: always 2; 3 players spans the last card across both columns.
  return (
    <div className="min-h-screen bg-slate-950 text-white p-2 sm:p-3 flex flex-col items-center gap-3">
      <GameControls
        startingLife={startingLife}
        onStartingLifeChange={handleStartingLifeChange}
        onRandomStart={handleRandomStart}
        playerCount={playerCount}
      />

      <PlayerCountSelector count={playerCount} onChange={handlePlayerCountChange} />

      <div
        className="w-full max-w-md flex-1 items-center justify-center"
        style={{
          display: "grid",
          gridTemplateColumns: playerCount == 2 ? "repeat(1, 1fr)" : "repeat(2, 1fr)",
          gap: "1px",
        }}
      >
        {players.map((player) => (
          <div
            key={player.id}
            className={
              playerCount === 3 && player.id === 0 ? "col-span-2" : ""
            }
          >
            <PlayerCard
              player={player}
              onNameChange={(name) => handleNameChange(player.id, name)}
              onLifeDelta={(delta) => handleLifeDelta(player.id, delta)}
              onPoisonDelta={(delta) => handlePoisonDelta(player.id, delta)}
              onToggleMonarch={() => handleToggleMonarch(player.id)}
              onToggleInitiative={() => handleToggleInitiative(player.id)}
              rotationAngle={getRotationAngle(player.id, playerCount)}
            />
          </div>
        ))}
      </div>

    </div>
  );
}
