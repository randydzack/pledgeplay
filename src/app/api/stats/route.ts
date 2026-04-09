import { NextRequest, NextResponse } from "next/server";
import { getGameStats } from "@/services/balldontlie";
import { TEAMS } from "@/data/teams";

/**
 * GET /api/stats?sport=mlb&gameId=123&teamSlug=giants
 * Returns mapped player stats for a game.
 * Returns { stats: null } if stats endpoint unavailable (free tier).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sport = searchParams.get("sport");
  const gameId = searchParams.get("gameId");
  const teamSlug = searchParams.get("teamSlug");

  if (!sport || !gameId || !teamSlug) {
    return NextResponse.json(
      { error: "sport, gameId, and teamSlug required" },
      { status: 400 }
    );
  }

  const teamConfig = TEAMS[teamSlug];
  if (!teamConfig) {
    return NextResponse.json({ error: "Unknown team" }, { status: 404 });
  }

  try {
    const rawStats = await getGameStats(sport, parseInt(gameId));

    if (!rawStats) {
      // Stats endpoint unavailable — caller should use fake simulation
      return NextResponse.json({ stats: null, fallback: true });
    }

    // Map BDL stats to our stat keys, keyed by player name
    const bdlStatMap = teamConfig.bdlStatMap;
    const teamPlayers = new Set(teamConfig.players.map((p) => p.name));
    const mappedStats: Record<string, Record<string, number>> = {};

    for (const line of rawStats) {
      const playerName = line.player.full_name;

      // Only include players on our roster
      if (!teamPlayers.has(playerName)) continue;

      const playerStats: Record<string, number> = {};
      for (const [bdlField, ourKey] of Object.entries(bdlStatMap)) {
        const raw = (line as unknown as Record<string, unknown>)[bdlField];
        playerStats[ourKey] = typeof raw === "number" ? raw : 0;
      }

      mappedStats[playerName] = playerStats;
    }

    return NextResponse.json({ stats: mappedStats, fallback: false });
  } catch (err) {
    console.error("Stats API error:", err);
    return NextResponse.json({ stats: null, fallback: true, error: "API error" });
  }
}
