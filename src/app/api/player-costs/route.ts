import { NextResponse } from "next/server";

/**
 * GET /api/player-costs?season=2025-26
 *
 * Fetches per-game averages from NBA.com's public stats API and computes
 * a fantasy salary cost for each player based on:
 *   cost = round((PTS + 1.2*REB + 1.5*AST + 3*BLK + 0.5*MIN) * 0.6)
 *   clamped to [5, 35]
 *
 * Returns: { costs: Record<playerName, number>, source: "nba.com" }
 */
export async function GET() {
  try {
    const res = await fetch(
      "https://stats.nba.com/stats/leagueLeaders?LeagueID=00&PerMode=PerGame&Scope=S&Season=2025-26&SeasonType=Regular+Season&StatCategory=PTS",
      {
        headers: {
          "User-Agent": "Mozilla/5.0",
          Referer: "https://www.nba.com/",
          Accept: "application/json",
        },
        next: { revalidate: 3600 }, // cache for 1 hour
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { costs: null, error: `NBA API returned ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const headers: string[] = data.resultSet.headers;
    const rows: (string | number)[][] = data.resultSet.rowSet;

    const nameIdx = headers.indexOf("PLAYER");
    const ptsIdx = headers.indexOf("PTS");
    const rebIdx = headers.indexOf("REB");
    const astIdx = headers.indexOf("AST");
    const blkIdx = headers.indexOf("BLK");
    const minIdx = headers.indexOf("MIN");

    const costs: Record<string, number> = {};

    for (const row of rows) {
      const name = row[nameIdx] as string;
      const pts = row[ptsIdx] as number;
      const reb = row[rebIdx] as number;
      const ast = row[astIdx] as number;
      const blk = row[blkIdx] as number;
      const min = row[minIdx] as number;

      // Fantasy score formula
      const score = pts + 1.2 * reb + 1.5 * ast + 3 * blk + 0.5 * min;
      const cost = Math.max(5, Math.min(35, Math.round(score * 0.6)));
      costs[name] = cost;
    }

    return NextResponse.json({ costs, source: "nba.com", playerCount: Object.keys(costs).length });
  } catch (err) {
    console.error("Player costs API error:", err);
    return NextResponse.json(
      { costs: null, error: "Failed to fetch player stats" },
      { status: 500 }
    );
  }
}
