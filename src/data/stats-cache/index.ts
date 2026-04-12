import cachedStats from "./nba-2025.json";

// ── Distribution Types ──

export interface StatTier {
  threshold: number;
  cost: number; // flat cost per bet (5)
  payout?: number; // 6 (easy), 10 (medium), 30 (hard), 75 (heroic)
  label: string; // "-1 SD", "Avg", "+1 SD", "+2 SD"
}

export const BET_COST = 5; // flat cost per bet

export interface HistogramBin {
  rangeStart: number;
  rangeEnd: number;
  count: number;
  frequency: number;
}

export interface StatDistribution {
  mean: number;
  stdDev: number;
  min: number;
  max: number;
  tiers: StatTier[];
  histogram: HistogramBin[];
}

// ── Player Data Types ──

export interface PlayerStatCosts {
  seasonAverages: {
    points: number;
    rebounds: number;
    assists: number;
    blocks: number;
    minutes: number;
    games_played: number;
  };
  statCosts: Record<string, number>;
  statDistributions?: Record<string, StatDistribution>;
  gameLogs: Array<{
    date: string;
    points: number;
    rebounds: number;
    assists: number;
    blocks: number;
    minutes: number;
  }>;
}

export interface CachedStatsData {
  generated: string;
  season: string;
  distributions: Record<
    string,
    { p50: number; p75: number; p90: number; p95: number; max: number }
  >;
  teams: Record<string, Record<string, PlayerStatCosts>>;
}

export const statsCache = cachedStats as CachedStatsData;

// ── Accessors ──

export function getPlayerStatCosts(
  teamSlug: string,
  playerName: string
): Record<string, number> {
  const player = statsCache.teams[teamSlug]?.[playerName];
  return player?.statCosts ?? {};
}

export function getPlayerSeasonAverages(
  teamSlug: string,
  playerName: string
): PlayerStatCosts["seasonAverages"] | null {
  return statsCache.teams[teamSlug]?.[playerName]?.seasonAverages ?? null;
}

export function getPlayerStatDistributions(
  teamSlug: string,
  playerName: string
): Record<string, StatDistribution> | null {
  return statsCache.teams[teamSlug]?.[playerName]?.statDistributions ?? null;
}

// ── Cost Interpolation ──

/**
 * Linearly interpolate the cost for a target value based on tier thresholds.
 * With the new flat-cost model, this always returns BET_COST (5).
 * Kept for backward compatibility.
 */
export function interpolateCost(value: number, tiers: StatTier[]): number {
  if (!tiers || tiers.length === 0) return BET_COST;
  return tiers[0]?.cost ?? BET_COST;
}

/**
 * Linearly interpolate the PAYOUT for a target value.
 * Easy targets pay less, hard targets pay more.
 * This is the key strategic function.
 */
export function interpolatePayout(value: number, tiers: StatTier[]): number {
  if (!tiers || tiers.length === 0) return 10;

  const sorted = [...tiers].sort((a, b) => a.threshold - b.threshold);

  // Below lowest tier
  if (value <= sorted[0].threshold) return sorted[0].payout ?? 6;

  // Above highest tier
  if (value >= sorted[sorted.length - 1].threshold)
    return sorted[sorted.length - 1].payout ?? 75;

  // Find surrounding tiers and interpolate
  for (let i = 0; i < sorted.length - 1; i++) {
    const lo = sorted[i];
    const hi = sorted[i + 1];
    if (value >= lo.threshold && value <= hi.threshold) {
      const range = hi.threshold - lo.threshold;
      if (range === 0) return lo.payout ?? 10;
      const t = (value - lo.threshold) / range;
      const loPayout = lo.payout ?? 6;
      const hiPayout = hi.payout ?? 10;
      return Math.round(loPayout + t * (hiPayout - loPayout));
    }
  }

  return 10;
}
