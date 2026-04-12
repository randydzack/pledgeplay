#!/usr/bin/env node
/**
 * Recompute tiers from EXISTING game logs — no API calls.
 * Reads nba-2025.json, recalculates distributions and tiers, writes it back.
 *
 * New payout model:
 *   Every bet costs 5 points to place (flat cost).
 *   Payouts scale with difficulty:
 *     -1 SD (easy, ~84% hit rate):   payout = 6
 *     Mean (medium, ~50% hit rate):  payout = 10
 *     +1 SD (hard, ~16% hit rate):   payout = 30
 *     +2 SD (heroic, ~2% hit rate):  payout = 75
 *
 *   Players get a budget of N bets (cap / 5), max 4 bets per player.
 *
 * Usage: node scripts/recompute-tiers.mjs
 */

import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const jsonPath = resolve(__dirname, "../src/data/stats-cache/nba-2025.json");

function computeMean(values) {
  if (values.length === 0) return 0;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function computeStdDev(values, mean) {
  if (values.length < 2) return 0;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function computeHistogram(values, binCount = 12) {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  if (range === 0) {
    return [{ rangeStart: min - 0.5, rangeEnd: max + 0.5, count: values.length, frequency: 1 }];
  }
  const binWidth = range / binCount;
  const bins = [];
  for (let i = 0; i < binCount; i++) {
    const rangeStart = min + i * binWidth;
    const rangeEnd = min + (i + 1) * binWidth;
    const count = values.filter(
      (v) => (i === binCount - 1 ? v >= rangeStart && v <= rangeEnd : v >= rangeStart && v < rangeEnd)
    ).length;
    bins.push({
      rangeStart: Math.round(rangeStart * 10) / 10,
      rangeEnd: Math.round(rangeEnd * 10) / 10,
      count,
      frequency: Math.round((count / values.length) * 1000) / 1000,
    });
  }
  return bins;
}

// ── Main ──
const data = JSON.parse(readFileSync(jsonPath, "utf-8"));
console.log(`Loaded ${jsonPath}`);
console.log(`Teams: ${Object.keys(data.teams).join(", ")}\n`);

const STAT_KEYS = ["points", "rebounds", "assists", "blocks"];
const BET_COST = 5; // flat cost per bet

for (const [teamSlug, teamPlayers] of Object.entries(data.teams)) {
  console.log(`--- ${teamSlug} ---`);

  for (const [playerName, playerData] of Object.entries(teamPlayers)) {
    const gameLogs = playerData.gameLogs ?? [];
    // Filter out DNPs
    const playedGames = gameLogs.filter((g) => g.minutes > 0);

    if (playedGames.length < 5) {
      playerData.statDistributions = undefined;
      playerData.statCosts = { points: BET_COST, rebounds: BET_COST, assists: BET_COST, blocks: BET_COST };
      continue;
    }

    const statDistributions = {};
    const statCosts = {};

    for (const statKey of STAT_KEYS) {
      const values = playedGames.map((g) => g[statKey]).filter((v) => v !== undefined && v !== null);
      if (values.length < 5) continue;

      const mean = computeMean(values);
      const stdDev = computeStdDev(values, mean);

      // Skip stats where player barely produces
      if (mean < 0.5) continue;

      const min = Math.min(...values);
      const max = Math.max(...values);

      // Tiers: flat cost (5), payouts scale with difficulty
      const tier1Threshold = Math.max(1, Math.round((mean - stdDev) * 10) / 10);
      const tiers = [
        { threshold: tier1Threshold, cost: BET_COST, payout: 6, label: "-1 SD" },
        { threshold: Math.round(mean * 10) / 10, cost: BET_COST, payout: 10, label: "Avg" },
        { threshold: Math.round((mean + stdDev) * 10) / 10, cost: BET_COST, payout: 30, label: "+1 SD" },
        { threshold: Math.round((mean + 2 * stdDev) * 10) / 10, cost: BET_COST, payout: 75, label: "+2 SD" },
      ];

      const histogram = computeHistogram(values, 12);

      statDistributions[statKey] = {
        mean: Math.round(mean * 10) / 10,
        stdDev: Math.round(stdDev * 10) / 10,
        min,
        max,
        tiers,
        histogram,
      };

      statCosts[statKey] = BET_COST;
    }

    playerData.statDistributions = Object.keys(statDistributions).length > 0 ? statDistributions : undefined;
    playerData.statCosts = statCosts;

    const dists = playerData.statDistributions;
    if (dists?.points) {
      const t = dists.points.tiers;
      process.stdout.write(`  ${playerName}: PTS `);
      process.stdout.write(t.map((x) => `${x.threshold}(pay ${x.payout})`).join(" → "));
      console.log();
    } else {
      console.log(`  ${playerName}: no distributions`);
    }
  }
}

data.generated = new Date().toISOString();
data.betCost = BET_COST;
writeFileSync(jsonPath, JSON.stringify(data, null, 2));
console.log(`\n✓ Wrote ${jsonPath}`);
