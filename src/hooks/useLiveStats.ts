"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  GamePledges,
  LiveStats,
  TeamConfig,
  GameInfo,
  emptyLiveStats,
} from "@/data/types";
import { useFakeLiveStats } from "./useFakeLiveStats";

const POLL_INTERVAL = 15_000; // 15 seconds for real stats
const GAME_POLL_INTERVAL = 60_000; // 60 seconds for game status

/**
 * Fetches live game info + stats from our API routes.
 * Falls back to fake simulation when:
 * - No game today
 * - API key doesn't cover stats (free tier)
 * - Any API error
 */
export function useLiveStats(
  gamePledges: GamePledges,
  active: boolean,
  teamConfig: TeamConfig
): {
  liveStats: LiveStats;
  gameInfo: GameInfo | null;
  usingRealStats: boolean;
  loading: boolean;
} {
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null);
  const [realStats, setRealStats] = useState<LiveStats | null>(null);
  const [usingRealStats, setUsingRealStats] = useState(false);
  const [loading, setLoading] = useState(true);
  const gameIdRef = useRef<number | null>(null);

  // Fake stats run as fallback (only active when we need them)
  const fakeActive = active && !usingRealStats;
  const fakeStats = useFakeLiveStats(gamePledges, fakeActive, teamConfig);

  // Fetch today's game info
  const fetchGameInfo = useCallback(async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const res = await fetch(
        `/api/games?sport=${teamConfig.bdlSport}&teamId=${teamConfig.bdlTeamId}&date=${today}`
      );
      const json = await res.json();
      if (json.game) {
        setGameInfo(json.game);
        gameIdRef.current = json.game.id;
      } else {
        setGameInfo(null);
        gameIdRef.current = null;
      }
    } catch (err) {
      console.error("Failed to fetch game info:", err);
      setGameInfo(null);
      gameIdRef.current = null;
    } finally {
      setLoading(false);
    }
  }, [teamConfig.bdlSport, teamConfig.bdlTeamId]);

  // Fetch live stats for the current game
  const fetchStats = useCallback(async () => {
    if (!gameIdRef.current) return;

    try {
      const res = await fetch(
        `/api/stats?sport=${teamConfig.bdlSport}&gameId=${gameIdRef.current}&teamSlug=${teamConfig.slug}`
      );
      const json = await res.json();

      if (json.stats && !json.fallback) {
        // Real stats available — merge with empty stats for any missing players
        const empty = emptyLiveStats(gamePledges, teamConfig.statCategories);
        const merged = { ...empty, ...json.stats };
        setRealStats(merged);
        setUsingRealStats(true);
      } else {
        // Stats unavailable — will use fake
        setUsingRealStats(false);
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err);
      setUsingRealStats(false);
    }
  }, [teamConfig.bdlSport, teamConfig.slug, teamConfig.statCategories, gamePledges]);

  // Poll game info
  useEffect(() => {
    if (!active) return;

    fetchGameInfo();
    const interval = setInterval(fetchGameInfo, GAME_POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [active, fetchGameInfo]);

  // Poll stats when game is live
  useEffect(() => {
    if (!active || !gameInfo?.isLive) return;

    fetchStats();
    const interval = setInterval(fetchStats, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [active, gameInfo?.isLive, fetchStats]);

  // Return real stats if available, otherwise fake
  const liveStats = usingRealStats && realStats ? realStats : fakeStats;

  return { liveStats, gameInfo, usingRealStats, loading };
}
