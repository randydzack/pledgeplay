import { GamePledges, TeamConfig } from "@/data/types";
import {
  getPlayerStatDistributions,
  interpolatePayout,
  BET_COST,
} from "@/data/stats-cache";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

/**
 * Auto-generate plausible opponent picks from the other team's roster.
 * Distributes the pool dollars across 3–6 stat bets. Harder targets get
 * proportionally more dollars (reflects the difficulty-reward mechanic).
 */
export function generateOpponentPicks(
  teamConfig: TeamConfig,
  teamSlug: string,
  _cap: number, // kept for API compatibility, no longer used
  pool: number
): GamePledges {
  // Phase 1: collect (player, stat, target) choices
  type BetChoice = {
    playerName: string;
    statKey: string;
    target: number;
    payout: number;
  };
  const betChoices: BetChoice[] = [];

  const allPlayers = teamConfig.players.filter((p) => p.hasCharity);
  const withOwnCharity = allPlayers.filter(
    (p) => p.charity !== teamConfig.defaultCharity.name
  );
  const withDefault = allPlayers.filter(
    (p) => p.charity === teamConfig.defaultCharity.name
  );
  const orderedPlayers = [...shuffle(withOwnCharity), ...shuffle(withDefault)];

  const targetBets = randomInt(3, 6);

  for (const player of orderedPlayers) {
    if (betChoices.length >= targetBets) break;

    const dists = getPlayerStatDistributions(teamSlug, player.name);
    const cats = teamConfig.getPlayerStatCategories(player);
    const availableStats = shuffle(cats.filter((c) => dists?.[c.key]));
    if (availableStats.length === 0) continue;

    const remaining = targetBets - betChoices.length;
    const numStats = Math.min(randomInt(1, Math.min(3, remaining)), availableStats.length);

    for (let i = 0; i < numStats; i++) {
      const stat = availableStats[i];
      const dist = dists![stat.key];
      const minTarget = Math.round(dist.mean - dist.stdDev * 0.5);
      const maxTarget = Math.round(dist.mean + dist.stdDev * 0.5);
      const floor = Math.max(1, Math.ceil(dist.min ?? 1));
      const target = Math.max(floor, randomInt(minTarget, maxTarget));
      const payout = interpolatePayout(target, dist.tiers);
      betChoices.push({ playerName: player.name, statKey: stat.key, target, payout });
    }
  }

  if (betChoices.length === 0) return {};

  // Phase 2: distribute pool dollars across bets.
  // Weight allocation by payout (harder = opponent bets more on it).
  const totalPayout = betChoices.reduce((s, b) => s + b.payout, 0);
  const rawDollars = betChoices.map((b) =>
    Math.max(1, Math.round((b.payout / totalPayout) * pool))
  );
  // Clamp total to pool by redistributing rounding error
  let allocated = rawDollars.reduce((s, d) => s + d, 0);
  for (let i = 0; allocated > pool && i < rawDollars.length; i++) {
    if (rawDollars[i] > 1) { rawDollars[i]--; allocated--; }
  }
  for (let i = 0; allocated < pool && i < rawDollars.length; i++) {
    rawDollars[i]++; allocated++;
  }

  // Phase 3: assemble GamePledges
  const pledges: GamePledges = {};

  for (let i = 0; i < betChoices.length; i++) {
    const { playerName, statKey, target, payout } = betChoices[i];
    const dollarBet = rawDollars[i];

    if (!pledges[playerName]) {
      const player = teamConfig.players.find((p) => p.name === playerName)!;
      const cats = teamConfig.getPlayerStatCategories(player);
      pledges[playerName] = Object.fromEntries(
        cats.map((c) => [c.key, { enabled: false, target: 0, pledgeAmount: 0, dollarBet: 0 }])
      );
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
