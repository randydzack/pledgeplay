import { NextRequest, NextResponse } from "next/server";
import { getGames } from "@/services/balldontlie";
import type { GameInfo } from "@/data/types";

/**
 * GET /api/games?sport=mlb&teamId=24&date=2026-04-09
 * Returns today's game info for a team.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sport = searchParams.get("sport");
  const teamId = searchParams.get("teamId");
  const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];

  if (!sport || !teamId) {
    return NextResponse.json({ error: "sport and teamId required" }, { status: 400 });
  }

  try {
    const games = await getGames(sport, parseInt(teamId), date);

    if (games.length === 0) {
      return NextResponse.json({ game: null });
    }

    // Take the first game for this team on this date
    const g = games[0];
    const isHome = g.home_team.id === parseInt(teamId);
    const opponent = isHome ? g.away_team.display_name : g.home_team.display_name;
    const isLive = g.status === "STATUS_IN_PROGRESS" || g.status.includes("Progress");
    const isFinal = g.status === "STATUS_FINAL" || g.status.includes("Final");

    const gameInfo: GameInfo = {
      id: g.id,
      status: g.status,
      startTime: g.date,
      opponent,
      isHome,
      homeScore: g.home_team_data?.runs ?? 0,
      awayScore: g.away_team_data?.runs ?? 0,
      isLive,
      isFinal,
    };

    return NextResponse.json({ game: gameInfo });
  } catch (err) {
    console.error("Games API error:", err);
    return NextResponse.json({ game: null, error: "API error" });
  }
}
