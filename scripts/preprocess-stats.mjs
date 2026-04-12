#!/usr/bin/env node
/**
 * Preprocess NBA player stats into per-stat salary cap costs.
 *
 * 1. Fetches league-wide per-game averages from NBA.com (free, ~238 players)
 * 2. For each player on our rosters, looks up their BDL ID and season averages
 * 3. Fetches game logs for each player
 * 4. Computes per-stat costs based on league percentile
 * 5. Saves as src/data/stats-cache/nba-2025.json
 *
 * Usage:
 *   BALLDONTLIE_API_KEY=your_key node scripts/preprocess-stats.mjs
 */

import { writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const API_KEY = process.env.BALLDONTLIE_API_KEY;
if (!API_KEY) {
  console.error("Set BALLDONTLIE_API_KEY env var");
  process.exit(1);
}

const BDL_BASE = "https://api.balldontlie.io";
const NBA_STATS_URL =
  "https://stats.nba.com/stats/leagueLeaders?LeagueID=00&PerMode=PerGame&Scope=S&Season=2025-26&SeasonType=Regular+Season&StatCategory=PTS";

const STAT_KEYS = ["pts", "reb", "ast", "blk", "min"];
const STAT_LABELS = { pts: "points", reb: "rebounds", ast: "assists", blk: "blocks", min: "minutes" };

// Our NBA rosters — only fetch these players (not all BDL history)
const OUR_PLAYERS = {
  warriors: [
    "Stephen Curry", "Jimmy Butler", "Draymond Green", "Kristaps Porzingis",
    "Gary Payton II", "Al Horford", "Moses Moody", "Pat Spencer",
    "Omer Yurtseven", "Brandin Podziemski", "Seth Curry", "De'Anthony Melton",
    "Gui Santos", "Charles Bassey", "Quinten Post", "Koby Brea",
    "LJ Cryer", "Malevy Leons", "Will Richard", "Nate Williams",
  ],
  clippers: [
    "Kawhi Leonard", "Bradley Beal", "Darius Garland", "Bogdan Bogdanovic",
    "Bennedict Mathurin", "John Collins", "Brook Lopez", "Derrick Jones Jr.",
    "Kris Dunn", "Nicolas Batum", "Isaiah Jackson", "TyTy Washington Jr.",
    "Jordan Miller", "Cam Christie", "Kobe Sanders", "Norchad Omier",
  ],
  magic: [
    "Paolo Banchero", "Franz Wagner", "Desmond Bane", "Jalen Suggs",
    "Wendell Carter Jr.", "Jonathan Isaac", "Goga Bitadze", "Anthony Black",
    "Tristan da Silva", "Moritz Wagner", "Jevon Carter", "Jett Howard",
    "Jamal Cain", "Colin Castleton", "Jase Richardson",
  ],
  celtics: [
    "Jayson Tatum", "Jaylen Brown", "Nikola Vucevic", "Derrick White",
    "Payton Pritchard", "Sam Hauser", "Neemias Queta", "Baylor Scheierman",
    "Dalano Banton", "Jordan Walsh", "Ron Harper Jr.", "Luka Garza",
    "John Tonje", "Hugo Gonzalez", "Amari Williams",
  ],
  bucks: [
    "Giannis Antetokounmpo", "Kyle Kuzma", "Myles Turner", "Bobby Portis",
    "Gary Trent Jr.", "Kevin Porter Jr.", "Taurean Prince", "Gary Harris",
    "AJ Green", "Andre Jackson Jr.", "Ousmane Dieng", "Pete Nance",
    "Jericho Sims", "Ryan Rollins", "Thanasis Antetokounmpo",
  ],
  sixers: [
    "Joel Embiid", "Tyrese Maxey", "Paul George", "Kyle Lowry",
    "Kelly Oubre Jr.", "Andre Drummond", "Quentin Grimes", "VJ Edgecombe",
    "Johni Broome", "Adem Bona", "Jabari Walker", "Dominick Barlow",
    "Justin Edwards", "Trendon Watford", "Dalen Terry",
  ],
};

// Rate limiter: wait between BDL requests
async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function bdlFetch(path) {
  await sleep(1200); // ~50 req/min to stay safe
  const res = await fetch(`${BDL_BASE}${path}`, {
    headers: { Authorization: API_KEY },
  });
  if (res.status === 429) {
    console.log("    Rate limited, waiting 30s...");
    await sleep(30000);
    return bdlFetch(path); // retry
  }
  if (!res.ok) throw new Error(`BDL ${res.status}: ${path}`);
  return res.json();
}

// ── Fetch league averages from NBA.com (free) ──
async function fetchLeagueAverages() {
  console.log("Fetching league-wide averages from NBA.com...");
  const res = await fetch(NBA_STATS_URL, {
    headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.nba.com/", Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`NBA.com returned ${res.status}`);
  const data = await res.json();
  const h = data.resultSet.headers;
  const rows = data.resultSet.rowSet;

  const players = rows.map((r) => ({
    name: r[h.indexOf("PLAYER")],
    pts: r[h.indexOf("PTS")],
    reb: r[h.indexOf("REB")],
    ast: r[h.indexOf("AST")],
    blk: r[h.indexOf("BLK")],
    min: r[h.indexOf("MIN")],
  }));

  console.log(`  Found ${players.length} players`);
  return players;
}

// ── Build distributions ──
function buildDistributions(leaguePlayers) {
  console.log("Building stat distributions...");
  const distributions = {};
  for (const stat of STAT_KEYS) {
    const values = leaguePlayers.map((p) => p[stat]).sort((a, b) => a - b);
    const pct = (p) => values[Math.floor(values.length * p)];
    distributions[stat] = { values, p50: pct(0.5), p75: pct(0.75), p90: pct(0.9), p95: pct(0.95), max: values[values.length - 1] };
    console.log(`  ${stat}: p50=${distributions[stat].p50} p90=${distributions[stat].p90} max=${distributions[stat].max}`);
  }
  return distributions;
}

// ── Per-player distribution helpers ──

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

function computeStatDistribution(gameLogs, statKey) {
  // Filter out DNPs (0 minutes = didn't play)
  const playedGames = gameLogs.filter((g) => g.minutes > 0);
  const values = playedGames.map((g) => g[statKey]).filter((v) => v !== undefined && v !== null);
  if (values.length < 5) return null;

  const mean = computeMean(values);
  const stdDev = computeStdDev(values, mean);
  const min = Math.min(...values);
  const max = Math.max(...values);

  // Skip stats where mean is essentially 0 (player doesn't produce this stat)
  if (mean < 0.5) return null;

  // Tiers: -1SD = 1pt, mean = 2pt, +1SD = 4pt, +2SD = 5pt
  // -1SD threshold must be at least 1 (no points for 0)
  const tier1 = Math.max(1, Math.round((mean - stdDev) * 10) / 10);
  const tiers = [
    { threshold: tier1, cost: 1, label: "-1 SD" },
    { threshold: Math.round(mean * 10) / 10, cost: 2, label: "Avg" },
    { threshold: Math.round((mean + stdDev) * 10) / 10, cost: 4, label: "+1 SD" },
    { threshold: Math.round((mean + 2 * stdDev) * 10) / 10, cost: 5, label: "+2 SD" },
  ];

  const histogram = computeHistogram(values, 12);

  return {
    mean: Math.round(mean * 10) / 10,
    stdDev: Math.round(stdDev * 10) / 10,
    min,
    max,
    tiers,
    histogram,
  };
}

// ── Look up BDL player ID by name ──
async function findBdlId(name) {
  const lastName = name.split(" ").pop();
  const data = await bdlFetch(`/nba/v1/players?search=${encodeURIComponent(lastName)}&per_page=25`);
  const match = data.data.find((p) => `${p.first_name} ${p.last_name}` === name);
  return match?.id ?? null;
}

// ── Fetch season averages ──
async function fetchSeasonAverages(playerId) {
  const data = await bdlFetch(`/nba/v1/season_averages?season=2025&player_id=${playerId}`);
  if (!data.data?.length) return null;
  const avg = data.data[0];
  let minVal = 0;
  if (typeof avg.min === "string" && avg.min.includes(":")) {
    const [m, s] = avg.min.split(":");
    minVal = parseInt(m) + parseInt(s) / 60;
  } else if (typeof avg.min === "number") {
    minVal = avg.min;
  }
  return { pts: avg.pts || 0, reb: avg.reb || 0, ast: avg.ast || 0, blk: avg.blk || 0, min: Math.round(minVal * 10) / 10, games_played: avg.games_played || 0 };
}

// ── Fetch game logs ──
async function fetchGameLogs(playerId) {
  const allGames = [];
  let cursor = null;
  let page = 0;
  do {
    const c = cursor ? `&cursor=${cursor}` : "";
    const data = await bdlFetch(`/nba/v1/stats?player_ids[]=${playerId}&seasons[]=2025&per_page=100${c}`);
    allGames.push(...data.data);
    cursor = data.meta?.next_cursor;
    page++;
    if (page > 3) break;
  } while (cursor);

  return allGames.map((g) => ({
    date: g.game?.date,
    points: g.pts || 0,
    rebounds: g.reb || 0,
    assists: g.ast || 0,
    blocks: g.blk || 0,
    minutes: typeof g.min === "string" ? parseInt(g.min) || 0 : g.min || 0,
  }));
}

// ── Main ──
async function main() {
  console.log("=== PropUp Stats Preprocessor ===\n");

  const leaguePlayers = await fetchLeagueAverages();
  const distributions = buildDistributions(leaguePlayers);

  // Also build a lookup from NBA.com data for players we can't find in BDL
  const nbaComLookup = {};
  for (const p of leaguePlayers) {
    nbaComLookup[p.name] = p;
  }

  const output = {
    generated: new Date().toISOString(),
    season: "2025-26",
    distributions: {},
    teams: {},
  };

  for (const stat of STAT_KEYS) {
    const d = distributions[stat];
    output.distributions[STAT_LABELS[stat]] = { p50: d.p50, p75: d.p75, p90: d.p90, p95: d.p95, max: d.max };
  }

  for (const [teamSlug, playerNames] of Object.entries(OUR_PLAYERS)) {
    console.log(`\n--- ${teamSlug} (${playerNames.length} players) ---`);
    const teamData = {};

    for (const name of playerNames) {
      process.stdout.write(`  ${name}...`);

      // Try BDL first
      let bdlId = null;
      let avg = null;
      let gameLogs = [];

      try {
        bdlId = await findBdlId(name);
        if (bdlId) {
          avg = await fetchSeasonAverages(bdlId);
          if (avg && avg.games_played >= 5) {
            gameLogs = await fetchGameLogs(bdlId);
          }
        }
      } catch (e) {
        console.log(` BDL error: ${e.message}`);
      }

      // Fall back to NBA.com averages if BDL didn't work
      if (!avg || avg.games_played < 5) {
        const nba = nbaComLookup[name];
        if (nba) {
          avg = { pts: nba.pts, reb: nba.reb, ast: nba.ast, blk: nba.blk, min: nba.min, games_played: 0 };
          console.log(` (NBA.com fallback)`);
        } else {
          console.log(` not found — using defaults`);
          teamData[name] = {
            seasonAverages: { points: 0, rebounds: 0, assists: 0, blocks: 0, minutes: 0, games_played: 0 },
            statCosts: { points: 5, rebounds: 5, assists: 5, blocks: 5, minutes: 5 },
            gameLogs: [],
          };
          continue;
        }
      }

      // Compute per-stat distributions from game logs
      const statDistributions = {};
      const statCosts = {};
      const GAME_LOG_STAT_KEYS = { pts: "points", reb: "rebounds", ast: "assists", blk: "blocks" };

      for (const [bdlKey, ourKey] of Object.entries(GAME_LOG_STAT_KEYS)) {
        const dist = computeStatDistribution(gameLogs, ourKey);
        if (dist) {
          statDistributions[ourKey] = dist;
          statCosts[ourKey] = 2; // default to mean tier cost
        } else {
          statCosts[ourKey] = 5; // fallback
        }
      }

      teamData[name] = {
        bdlId,
        seasonAverages: {
          points: avg.pts, rebounds: avg.reb, assists: avg.ast, blocks: avg.blk, minutes: avg.min,
          games_played: avg.games_played,
        },
        statCosts,
        statDistributions: Object.keys(statDistributions).length > 0 ? statDistributions : undefined,
        gameLogs,
      };

      const pd = statDistributions.points;
      const rd = statDistributions.rebounds;
      console.log(
        pd
          ? ` PTS: mean=${pd.mean} sd=${pd.stdDev} | REB: mean=${rd?.mean ?? "?"} sd=${rd?.stdDev ?? "?"}`
          : ` (no game logs for distributions)`
      );
    }

    output.teams[teamSlug] = teamData;
  }

  const outPath = resolve(__dirname, "../src/data/stats-cache/nba-2025.json");
  writeFileSync(outPath, JSON.stringify(output, null, 2));
  console.log(`\n✓ Wrote ${outPath}`);
  for (const [slug, data] of Object.entries(output.teams)) {
    console.log(`  ${slug}: ${Object.keys(data).length} players`);
  }
}

main().catch((e) => { console.error("Fatal:", e); process.exit(1); });
