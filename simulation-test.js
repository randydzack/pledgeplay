/**
 * PledgePlay – 100-game simulation test
 *
 * Strategy A (50 games): "Easy-target farming"
 *   • Pick 3-4 stats with targets set at the -1 SD tier (~6x payout)
 *   • Distribute $100 pool evenly across those bets
 *   • Logic: high hit-rate but low score per dollar
 *
 * Strategy B (50 games): "AI-style picks" (mirrors generateOpponentPicks)
 *   • Pick 3-6 stats with targets between -0.5 SD and +0.5 SD of mean
 *   • Distribute $100 pool weighted by payout (harder = more $)
 *
 * The AI opponent is identical in both sets of 50 games.
 *
 * Outputs:
 *   • Win rate, avg points earned, avg dollars locked, avg opponent locked
 */

const path = require("path");
const statsData = require(path.join(__dirname, "src/data/stats-cache/nba-2025.json"));

// ── Constants ──────────────────────────────────────────────────────────────
const BET_COST = 5;
const POOL = 100;
const TOTAL_TICKS = 30;

// ── Warriors roster (names must match stats cache keys) ──────────────────
const WARRIORS_SLUG = "warriors";
const WARRIORS_STATS = ["points", "rebounds", "assists", "blocks"];
const STAT_CAPS = { points: 50, rebounds: 20, assists: 15, blocks: 5, minutes: 48 };
const TICK_RATES = {
  points:   { base: 0.7,  variance: 0.6  },
  rebounds: { base: 0.18, variance: 0.15 },
  assists:  { base: 0.13, variance: 0.12 },
  blocks:   { base: 0.04, variance: 0.04 },
};

// ── Helpers ────────────────────────────────────────────────────────────────
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function interpolatePayout(value, tiers) {
  if (!tiers || tiers.length === 0) return 10;
  const sorted = [...tiers].sort((a, b) => a.threshold - b.threshold);
  if (value <= sorted[0].threshold) return sorted[0].payout ?? 6;
  if (value >= sorted[sorted.length - 1].threshold) return sorted[sorted.length - 1].payout ?? 75;
  for (let i = 0; i < sorted.length - 1; i++) {
    const lo = sorted[i], hi = sorted[i + 1];
    if (value >= lo.threshold && value <= hi.threshold) {
      const range = hi.threshold - lo.threshold;
      if (range === 0) return lo.payout ?? 10;
      const t = (value - lo.threshold) / range;
      return Math.round((lo.payout ?? 6) + t * ((hi.payout ?? 10) - (lo.payout ?? 6)));
    }
  }
  return 10;
}

function getPlayerDists(teamSlug, playerName) {
  return statsData.teams[teamSlug]?.[playerName]?.statDistributions ?? null;
}

// ── Pledge Generation ──────────────────────────────────────────────────────

/**
 * Strategy A: easy targets (-1 SD tier), dollars split evenly.
 */
function generateEasyPicks(teamSlug, pool) {
  const teamPlayers = Object.keys(statsData.teams[teamSlug] || {});
  const shuffled = shuffle(teamPlayers);
  const betChoices = [];

  for (const playerName of shuffled) {
    if (betChoices.length >= 4) break;
    const dists = getPlayerDists(teamSlug, playerName);
    if (!dists) continue;
    const availStats = shuffle(WARRIORS_STATS.filter((s) => dists[s]));
    if (availStats.length === 0) continue;

    const stat = availStats[0];
    const dist = dists[stat];
    // Easy target = -1 SD tier threshold (or slightly below mean if no -1 SD tier)
    const easyTier = dist.tiers?.find((t) => t.label === "-1 SD");
    const target = Math.max(1, easyTier ? easyTier.threshold : Math.round(dist.mean - dist.stdDev));
    const payout = interpolatePayout(target, dist.tiers);
    betChoices.push({ playerName, statKey: stat, target, payout });
  }

  if (betChoices.length === 0) return {};

  // Evenly split dollars
  const perBet = Math.floor(pool / betChoices.length);
  const remainder = pool - perBet * betChoices.length;
  const dollars = betChoices.map((_, i) => perBet + (i === 0 ? remainder : 0));

  return assemblePledges(betChoices, dollars);
}

/**
 * Strategy B: AI-style (mirrors generateOpponentPicks).
 * Targets near mean, dollars weighted by payout.
 */
function generateAIPicks(teamSlug, pool) {
  const teamPlayers = Object.keys(statsData.teams[teamSlug] || {});
  const shuffled = shuffle(teamPlayers);
  const betChoices = [];
  const targetBets = randomInt(3, 6);

  for (const playerName of shuffled) {
    if (betChoices.length >= targetBets) break;
    const dists = getPlayerDists(teamSlug, playerName);
    if (!dists) continue;
    const availStats = shuffle(WARRIORS_STATS.filter((s) => dists[s]));
    if (availStats.length === 0) continue;

    const remaining = targetBets - betChoices.length;
    const numStats = Math.min(randomInt(1, Math.min(3, remaining)), availStats.length);

    for (let i = 0; i < numStats; i++) {
      const stat = availStats[i];
      const dist = dists[stat];
      const minTarget = Math.round(dist.mean - dist.stdDev * 0.5);
      const maxTarget = Math.round(dist.mean + dist.stdDev * 0.5);
      const target = Math.max(1, randomInt(minTarget, maxTarget));
      const payout = interpolatePayout(target, dist.tiers);
      betChoices.push({ playerName, statKey: stat, target, payout });
    }
  }

  if (betChoices.length === 0) return {};

  // Dollars weighted by payout
  const totalPayout = betChoices.reduce((s, b) => s + b.payout, 0);
  const rawDollars = betChoices.map((b) => Math.max(1, Math.round((b.payout / totalPayout) * pool)));
  let allocated = rawDollars.reduce((s, d) => s + d, 0);
  for (let i = 0; allocated > pool && i < rawDollars.length; i++) {
    if (rawDollars[i] > 1) { rawDollars[i]--; allocated--; }
  }
  for (let i = 0; allocated < pool && i < rawDollars.length; i++) {
    rawDollars[i]++; allocated++;
  }

  return assemblePledges(betChoices, rawDollars);
}

function assemblePledges(betChoices, dollars) {
  const pledges = {};
  for (let i = 0; i < betChoices.length; i++) {
    const { playerName, statKey, target, payout } = betChoices[i];
    const dollarBet = dollars[i];
    if (!pledges[playerName]) {
      pledges[playerName] = {};
      for (const s of WARRIORS_STATS) {
        pledges[playerName][s] = { enabled: false, target: 0, pledgeAmount: 0, dollarBet: 0 };
      }
    }
    pledges[playerName][statKey] = {
      enabled: true,
      target,
      dollarBet,
      pledgeAmount: (dollarBet * payout) / BET_COST,
    };
  }
  return pledges;
}

// ── Simulation Engine ──────────────────────────────────────────────────────

function initStats(pledges) {
  const stats = {};
  for (const playerName of Object.keys(pledges)) {
    stats[playerName] = {};
    for (const statKey of Object.keys(pledges[playerName])) {
      stats[playerName][statKey] = 0;
    }
  }
  return stats;
}

function advanceStats(current, pledges, luck) {
  const next = {};
  for (const playerName of Object.keys(current)) {
    const playerStats = { ...current[playerName] };
    if (Math.random() < 0.3) { next[playerName] = playerStats; continue; }
    for (const statKey of Object.keys(playerStats)) {
      const rate = TICK_RATES[statKey] ?? { base: 0.3, variance: 0.2 };
      const roll = rate.base + rate.variance * (Math.random() - 0.3) + luck * rate.variance * 0.5;
      if (roll > 0) {
        const accumulated = (playerStats[statKey] ?? 0) + roll;
        const cap = STAT_CAPS[statKey] ?? 100;
        playerStats[statKey] = Math.min(Math.floor(accumulated * 100) / 100, cap);
      }
    }
    next[playerName] = playerStats;
  }
  return next;
}

function floorStats(stats) {
  const floored = {};
  for (const [player, pStats] of Object.entries(stats)) {
    floored[player] = {};
    for (const [key, val] of Object.entries(pStats)) {
      floored[player][key] = Math.floor(val);
    }
  }
  return floored;
}

function computeEarned(pledges, stats) {
  let earned = 0;
  for (const [playerName, playerPledges] of Object.entries(pledges)) {
    for (const [statKey, pledge] of Object.entries(playerPledges)) {
      if (pledge.enabled && pledge.target > 0) {
        const current = Math.floor(stats[playerName]?.[statKey] ?? 0);
        if (current >= pledge.target) earned += pledge.pledgeAmount;
      }
    }
  }
  return Math.round(earned * 100) / 100;
}

function computeLockedDollars(pledges, stats) {
  let locked = 0;
  for (const [playerName, playerPledges] of Object.entries(pledges)) {
    for (const [statKey, pledge] of Object.entries(playerPledges)) {
      if (pledge.enabled && pledge.target > 0) {
        const current = Math.floor(stats[playerName]?.[statKey] ?? 0);
        if (current >= pledge.target) locked += pledge.dollarBet ?? 0;
      }
    }
  }
  return locked;
}

/**
 * Run one full 30-tick game. Returns { userEarned, oppEarned, userLocked, oppLocked }.
 * userLuck / oppLuck: 0-1, higher = more stats accumulate.
 */
function runGame(userPledges, oppPledges, userLuck = 0.5, oppLuck = 0.5) {
  let userStats = initStats(userPledges);
  let oppStats = initStats(oppPledges);

  for (let tick = 1; tick <= TOTAL_TICKS; tick++) {
    if (tick === 15) continue; // halftime skip
    userStats = advanceStats(userStats, userPledges, userLuck);
    oppStats = advanceStats(oppStats, oppPledges, oppLuck);
  }

  const fu = floorStats(userStats);
  const fo = floorStats(oppStats);
  return {
    userEarned: computeEarned(userPledges, fu),
    oppEarned: computeEarned(oppPledges, fo),
    userLocked: computeLockedDollars(userPledges, fu),
    oppLocked: computeLockedDollars(oppPledges, fo),
  };
}

// ── Run Simulations ────────────────────────────────────────────────────────

function runBatch(strategyFn, label, n = 50) {
  let wins = 0, ties = 0;
  let totalUserEarned = 0, totalOppEarned = 0;
  let totalUserLocked = 0, totalOppLocked = 0;

  const betStats = { totalBets: 0, totalTarget: 0, totalPayout: 0, totalDollarBet: 0 };

  for (let i = 0; i < n; i++) {
    const userPledges = strategyFn(WARRIORS_SLUG, POOL);
    const oppPledges = generateAIPicks(WARRIORS_SLUG, POOL);

    // Count user bet details
    for (const pmap of Object.values(userPledges)) {
      for (const pledge of Object.values(pmap)) {
        if (pledge.enabled && pledge.target > 0) {
          betStats.totalBets++;
          betStats.totalTarget += pledge.target;
          betStats.totalPayout += (pledge.pledgeAmount * BET_COST) / (pledge.dollarBet || 1);
          betStats.totalDollarBet += pledge.dollarBet || 0;
        }
      }
    }

    // Equal luck for a fair comparison
    const result = runGame(userPledges, oppPledges, 0.5, 0.5);
    totalUserEarned += result.userEarned;
    totalOppEarned += result.oppEarned;
    totalUserLocked += result.userLocked;
    totalOppLocked += result.oppLocked;

    if (result.userEarned === 0 && result.oppEarned === 0) ties++;
    else if (result.userEarned >= result.oppEarned) wins++;
  }

  const avgBets = betStats.totalBets / n;
  const avgPayout = betStats.totalBets > 0 ? betStats.totalPayout / betStats.totalBets : 0;
  const avgDollarBet = betStats.totalBets > 0 ? betStats.totalDollarBet / betStats.totalBets : 0;
  const avgTarget = betStats.totalBets > 0 ? betStats.totalTarget / betStats.totalBets : 0;

  console.log(`\n── ${label} (${n} games) ──`);
  console.log(`  Win rate:           ${((wins / n) * 100).toFixed(1)}%  (wins: ${wins}, ties: ${ties})`);
  console.log(`  Avg pts earned:     ${(totalUserEarned / n).toFixed(1)}  (opp: ${(totalOppEarned / n).toFixed(1)})`);
  console.log(`  Avg $ locked (won): ${(totalUserLocked / n).toFixed(2)}  (opp locked: ${(totalOppLocked / n).toFixed(2)})`);
  console.log(`  Avg bets per game:  ${avgBets.toFixed(1)}`);
  console.log(`  Avg $ per bet:      $${avgDollarBet.toFixed(2)}`);
  console.log(`  Avg target value:   ${avgTarget.toFixed(1)}`);
  console.log(`  Avg payout (odds):  ${avgPayout.toFixed(1)}x`);

  return { wins, ties, n, totalUserEarned, totalOppEarned, totalUserLocked, totalOppLocked };
}

// ── Detailed bet breakdown for each strategy ──────────────────────────────

function showExamplePicks(strategyFn, label) {
  const picks = strategyFn(WARRIORS_SLUG, POOL);
  console.log(`\n  Example ${label} picks:`);
  let totalDollars = 0;
  for (const [player, pmap] of Object.entries(picks)) {
    for (const [stat, pledge] of Object.entries(pmap)) {
      if (!pledge.enabled) continue;
      const payout = Math.round((pledge.pledgeAmount * BET_COST) / pledge.dollarBet);
      console.log(`    ${player.split(" ").pop()} ${stat}: target=${pledge.target}+, $${pledge.dollarBet} @ ${payout}x → ${Math.round(pledge.pledgeAmount)} pts`);
      totalDollars += pledge.dollarBet;
    }
  }
  console.log(`    Total allocated: $${totalDollars}`);
}

// ── Main ──────────────────────────────────────────────────────────────────
console.log("=== PledgePlay Strategy Simulation ===");
console.log(`Pool: $${POOL} | Ticks: ${TOTAL_TICKS} | BET_COST: ${BET_COST}`);
console.log(`Stats cache teams: ${Object.keys(statsData.teams).join(", ")}`);

// Show example picks for each strategy
console.log("\n── Example Picks ──");
showExamplePicks(generateEasyPicks, "Strategy A (Easy)");
showExamplePicks(generateAIPicks, "Strategy B (AI)");

// Run both batches
const aResult = runBatch(generateEasyPicks, "Strategy A — Easy Targets (low odds, even $ split)");
const bResult = runBatch(generateAIPicks, "Strategy B — AI-Style (near-mean targets, payout-weighted $)");

// Summary comparison
console.log("\n══ SUMMARY ══════════════════════════════');");
console.log(`  Strategy A win rate: ${((aResult.wins / aResult.n) * 100).toFixed(1)}%  |  avg pts: ${(aResult.totalUserEarned / aResult.n).toFixed(1)}`);
console.log(`  Strategy B win rate: ${((bResult.wins / bResult.n) * 100).toFixed(1)}%  |  avg pts: ${(bResult.totalUserEarned / bResult.n).toFixed(1)}`);
console.log("\n  Interpretation:");
console.log("  Strategy A bets on easy, low-payout stats — higher hit rate but fewer points per dollar.");
console.log("  Strategy B mirrors the AI: targets near the mean, higher payout odds, dollars scaled by difficulty.");
console.log("  If A wins more: easy farming is a viable strategy.");
console.log("  If B wins more: aiming near the mean is rewarded by the scoring formula.");
