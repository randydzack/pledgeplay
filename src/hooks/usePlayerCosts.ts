"use client";

import { useState, useEffect } from "react";
import { Player } from "@/data/types";

/**
 * Fetches real stat-based salary costs from NBA.com via our API route.
 * Returns players with updated costs, falling back to placeholder costs if API unavailable.
 */
export function usePlayerCosts(players: Player[]): {
  players: Player[];
  loading: boolean;
  source: string;
} {
  const [costs, setCosts] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("placeholder");

  useEffect(() => {
    async function fetchCosts() {
      try {
        const res = await fetch("/api/player-costs");
        const json = await res.json();
        if (json.costs) {
          setCosts(json.costs);
          setSource(json.source ?? "api");
        }
      } catch {
        // Fall back to placeholder costs
      } finally {
        setLoading(false);
      }
    }
    fetchCosts();
  }, []);

  // Merge real costs into player data
  const updatedPlayers = players.map((p) => {
    if (costs && costs[p.name] !== undefined) {
      return { ...p, cost: costs[p.name] };
    }
    // Keep placeholder cost if no real data
    return p;
  });

  return { players: updatedPlayers, loading, source };
}
