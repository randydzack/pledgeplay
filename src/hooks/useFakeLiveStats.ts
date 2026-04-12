"use client";

import { useState, useEffect, useCallback } from "react";
import {
  GamePledges,
  LiveStats,
  TeamConfig,
  emptyLiveStats,
} from "@/data/types";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function useFakeLiveStats(
  gamePledges: GamePledges,
  active: boolean,
  teamConfig: TeamConfig
): LiveStats {
  const [stats, setStats] = useState<LiveStats>(() =>
    emptyLiveStats(gamePledges, teamConfig.statCategories)
  );

  const tick = useCallback(() => {
    setStats((prev) => {
      const playerNames = Object.keys(prev);
      if (playerNames.length === 0) return prev;

      const next = { ...prev };

      // Pick 1–2 random players to update
      const playersToUpdate = randomInt(1, Math.min(2, playerNames.length));
      const shuffled = [...playerNames].sort(() => Math.random() - 0.5);

      for (let i = 0; i < playersToUpdate; i++) {
        const playerName = shuffled[i];
        const playerStats = { ...next[playerName] };

        // Get stat keys for this player
        const player = teamConfig.players.find((p) => p.name === playerName);
        const statCats = player
          ? teamConfig.getPlayerStatCategories(player)
          : teamConfig.statCategories;
        const statKeys = statCats.map((c) => c.key);

        // Pick 1–3 random stats to increment
        const statsToUpdate = randomInt(1, Math.min(3, statKeys.length));
        const shuffledStats = [...statKeys].sort(() => Math.random() - 0.5);

        for (let j = 0; j < statsToUpdate; j++) {
          const stat = shuffledStats[j];
          const [min, max] = teamConfig.statIncrements[stat] ?? [0, 1];
          const cap = teamConfig.statCaps[stat] ?? 100;
          const increment = randomInt(min, max);
          playerStats[stat] = Math.min(
            (playerStats[stat] ?? 0) + increment,
            cap
          );
        }

        next[playerName] = playerStats;
      }

      return next;
    });
  }, [teamConfig]);

  // Use stringified keys to avoid infinite re-render from object reference changes
  const pledgeKeys = JSON.stringify(Object.keys(gamePledges).sort());

  useEffect(() => {
    if (!active) return;

    setStats(emptyLiveStats(gamePledges, teamConfig.statCategories));

    const interval = setInterval(tick, 3000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, pledgeKeys, tick]);

  return stats;
}
