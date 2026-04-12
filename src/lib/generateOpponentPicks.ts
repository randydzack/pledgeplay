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
 * Respects the salary cap — total bets = cap / BET_COST.
 * Prioritizes players with personal charities.
 */
export function generateOpponentPicks(
  teamConfig: TeamConfig,
  teamSlug: string,
  cap: number,
  pool: number
): GamePledges {
  const maxBets = Math.floor(cap / BET_COST);
  const pledges: GamePledges = {};
  let betsUsed = 0;

  const allPlayers = teamConfig.players.filter((p) => p.hasCharity);
  // Prioritize players with personal charities
  const withOwnCharity = allPlayers.filter(
    (p) => p.charity !== teamConfig.defaultCharity.name
  );
  const withDefault = allPlayers.filter(
    (p) => p.charity === teamConfig.defaultCharity.name
  );
  const orderedPlayers = [...shuffle(withOwnCharity), ...shuffle(withDefault)];

  for (const player of orderedPlayers) {
    if (betsUsed >= maxBets) break;

    const dists = getPlayerStatDistributions(teamSlug, player.name);
    const cats = teamConfig.getPlayerStatCategories(player);
    const availableStats = shuffle(cats.filter((c) => dists?.[c.key]));

    if (availableStats.length === 0) continue;

    // How many stats for this player (1-3, but don't exceed remaining budget)
    const remaining = maxBets - betsUsed;
    const numStats = Math.min(randomInt(1, Math.min(3, remaining)), availableStats.length);
    if (numStats === 0) continue;

    const playerPledges: Record<string, { enabled: boolean; target: number; pledgeAmount: number }> = {};

    // Initialize all stats as disabled
    for (const cat of cats) {
      playerPledges[cat.key] = { enabled: false, target: 0, pledgeAmount: 0 };
    }

    // Enable selected stats with random targets
    for (let i = 0; i < numStats; i++) {
      const stat = availableStats[i];
      const dist = dists![stat.key];
      // Pick a target between -0.5 SD and +0.5 SD of mean
      const minTarget = Math.round(dist.mean - dist.stdDev * 0.5);
      const maxTarget = Math.round(dist.mean + dist.stdDev * 0.5);
      const target = Math.max(1, randomInt(minTarget, maxTarget));

      playerPledges[stat.key] = {
        enabled: true,
        target,
        pledgeAmount: interpolatePayout(target, dist.tiers),
      };
      betsUsed++;
    }

    pledges[player.name] = playerPledges;
  }

  return pledges;
}
