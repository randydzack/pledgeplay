"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { GamePledges, LiveStats, TeamConfig } from "@/data/types";

const TOTAL_TICKS = 30;
const TICK_INTERVAL = 1000; // 1 second

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getPeriod(tick: number): string {
  if (tick <= 7) return "Q1";
  if (tick <= 14) return "Q2";
  if (tick === 15) return "Halftime";
  if (tick <= 22) return "Q3";
  if (tick < 30) return "Q4";
  return "Final";
}

function initStats(pledges: GamePledges): LiveStats {
  const stats: LiveStats = {};
  for (const playerName of Object.keys(pledges)) {
    stats[playerName] = {};
    for (const statKey of Object.keys(pledges[playerName])) {
      stats[playerName][statKey] = 0;
    }
  }
  return stats;
}

/**
 * Target final stat lines based on realistic game totals.
 * Over 30 ticks, each stat should reach roughly these totals:
 *   points: 15-30, rebounds: 3-8, assists: 2-6, blocks: 0-2, minutes: 25-35
 * So per tick: points ~0.7, rebounds ~0.2, assists ~0.15, blocks ~0.05
 */
const TICK_RATES: Record<string, { base: number; variance: number }> = {
  points: { base: 0.7, variance: 0.6 },
  rebounds: { base: 0.18, variance: 0.15 },
  assists: { base: 0.13, variance: 0.12 },
  blocks: { base: 0.04, variance: 0.04 },
  minutes: { base: 1.1, variance: 0.2 },
};

function advanceStats(
  current: LiveStats,
  pledges: GamePledges,
  teamConfig: TeamConfig,
  luck: number // 0-1, higher = luckier (stats grow faster)
): LiveStats {
  const next: LiveStats = {};

  for (const playerName of Object.keys(current)) {
    const player = teamConfig.players.find((p) => p.name === playerName);
    const cats = player
      ? teamConfig.getPlayerStatCategories(player)
      : teamConfig.statCategories;

    const playerStats = { ...current[playerName] };

    // 30% chance player "sits" this tick (on bench, between plays)
    if (Math.random() < 0.3) {
      next[playerName] = playerStats;
      continue;
    }

    for (const cat of cats) {
      const rate = TICK_RATES[cat.key] ?? { base: 0.3, variance: 0.2 };
      // Roll: base rate + variance * random + luck bonus
      const roll = rate.base + rate.variance * (Math.random() - 0.3) + luck * rate.variance * 0.5;

      if (roll > 0) {
        // Accumulate fractionally, only add whole numbers
        const accumulated = (playerStats[cat.key] ?? 0) + roll;
        const cap = teamConfig.statCaps[cat.key] ?? 100;
        playerStats[cat.key] = Math.min(Math.floor(accumulated * 100) / 100, cap);
      }
    }

    next[playerName] = playerStats;
  }

  return next;
}

function floorStats(stats: LiveStats): LiveStats {
  const floored: LiveStats = {};
  for (const [player, pStats] of Object.entries(stats)) {
    floored[player] = {};
    for (const [key, val] of Object.entries(pStats)) {
      floored[player][key] = Math.floor(val);
    }
  }
  return floored;
}

function computeEarned(pledges: GamePledges, stats: LiveStats): number {
  let earned = 0;
  for (const [playerName, playerPledges] of Object.entries(pledges)) {
    for (const [statKey, pledge] of Object.entries(playerPledges)) {
      if (pledge.enabled && pledge.target > 0) {
        const current = Math.floor(stats[playerName]?.[statKey] ?? 0);
        if (current >= pledge.target) {
          earned += pledge.pledgeAmount;
        }
      }
    }
  }
  return Math.round(earned * 100) / 100;
}

export interface SimulationResult {
  userStats: LiveStats;
  opponentStats: LiveStats;
  progress: number;
  tick: number;
  isComplete: boolean;
  period: string;
  userEarned: number;
  opponentEarned: number;
}

export function useSimulation(
  userPledges: GamePledges,
  opponentPledges: GamePledges,
  userTeamConfig: TeamConfig,
  opponentTeamConfig: TeamConfig,
  active: boolean
): SimulationResult {
  const [userStats, setUserStats] = useState<LiveStats>(() =>
    initStats(userPledges)
  );
  const [opponentStats, setOpponentStats] = useState<LiveStats>(() =>
    initStats(opponentPledges)
  );
  const [tick, setTick] = useState(0);
  const tickRef = useRef(0);

  const doTick = useCallback(() => {
    tickRef.current += 1;
    const currentTick = tickRef.current;

    if (currentTick > TOTAL_TICKS) return;

    // Skip halftime (just advance tick counter)
    if (currentTick !== 15) {
      // User gets slightly less luck (0.3) so they narrowly lose
      // Opponent gets more luck (0.7) for a competitive but losing game
      setUserStats((prev) => advanceStats(prev, userPledges, userTeamConfig, 0.3));
      setOpponentStats((prev) =>
        advanceStats(prev, opponentPledges, opponentTeamConfig, 0.7)
      );
    }

    setTick(currentTick);
  }, [userPledges, opponentPledges, userTeamConfig, opponentTeamConfig]);

  useEffect(() => {
    if (!active) return;

    // Reset
    tickRef.current = 0;
    setTick(0);
    setUserStats(initStats(userPledges));
    setOpponentStats(initStats(opponentPledges));

    const interval = setInterval(doTick, TICK_INTERVAL);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const progress = Math.min((tick / TOTAL_TICKS) * 100, 100);
  const isComplete = tick >= TOTAL_TICKS;
  const period = getPeriod(tick);

  // Floor all stats for display (real game stats are whole numbers)
  const flooredUser = floorStats(userStats);
  const flooredOpp = floorStats(opponentStats);

  return {
    userStats: flooredUser,
    opponentStats: flooredOpp,
    progress,
    tick,
    isComplete,
    period,
    userEarned: computeEarned(userPledges, flooredUser),
    opponentEarned: computeEarned(opponentPledges, flooredOpp),
  };
}
