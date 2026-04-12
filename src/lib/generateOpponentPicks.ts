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
 * Picks 3-5 players, 1-3 stats each, with targets based on their distributions.
 */
export function generateOpponentPicks(
  teamConfig: TeamConfig,
  teamSlug: string,
  cap: number,
  pool: number
): GamePledges {
  const pledges: GamePledges = {};
  const allPlayers = teamConfig.players.filter((p) => p.hasCharity);
  // Prioritize players with personal charities (not the team default)
  const withOwnCharity = allPlayers.filter(
    (p) => p.charity !== teamConfig.defaultCharity.name
  );
  const withDefault = allPlayers.filter(
    (p) => p.charity === teamConfig.defaultCharity.name
  );
  // Pick from personal-charity players first, fill remaining with defaults
  const numPlayers = Math.min(randomInt(3, 5), allPlayers.length);
  const shuffledOwn = shuffle(withOwnCharity);
  const shuffledDefault = shuffle(withDefault);
  const selectedPlayers = [
    ...shuffledOwn.slice(0, Math.min(shuffledOwn.length, numPlayers)),
    ...shuffledDefault.slice(0, Math.max(0, numPlayers - shuffledOwn.length)),
  ].slice(0, numPlayers);

  let totalCapCost = 0;

  for (const player of selectedPlayers) {
    const dists = getPlayerStatDistributions(teamSlug, player.name);
    const cats = teamConfig.getPlayerStatCategories(player);
    const availableStats = cats.filter((c) => dists?.[c.key]);

    if (availableStats.length === 0) continue;

    const numStats = Math.min(randomInt(1, 3), availableStats.length);
    const selectedStats = shuffle(availableStats).slice(0, numStats);

    const playerPledges: Record<string, { enabled: boolean; target: number; pledgeAmount: number }> = {};

    // Initialize all stats as disabled
    for (const cat of cats) {
      playerPledges[cat.key] = { enabled: false, target: 0, pledgeAmount: 0 };
    }

    // Enable selected stats with random targets
    for (const stat of selectedStats) {
      const dist = dists![stat.key];
      // Pick a target between -0.5 SD and +0.5 SD of mean (realistic range)
      const minTarget = Math.round(dist.mean - dist.stdDev * 0.5);
      const maxTarget = Math.round(dist.mean + dist.stdDev * 0.5);
      const target = Math.max(1, randomInt(minTarget, maxTarget));

      totalCapCost += BET_COST;

      playerPledges[stat.key] = {
        enabled: true,
        target,
        pledgeAmount: 0, // computed below
      };
    }

    pledges[player.name] = playerPledges;
  }

  // pledgeAmount = payout value (what you score when the target hits)
  for (const [playerName, playerPledges] of Object.entries(pledges)) {
    const dists = getPlayerStatDistributions(teamSlug, playerName);
    for (const [statKey, pledge] of Object.entries(playerPledges)) {
      if (pledge.enabled && dists?.[statKey]) {
        pledge.pledgeAmount = interpolatePayout(pledge.target, dists[statKey].tiers);
      }
    }
  }

  return pledges;
}
