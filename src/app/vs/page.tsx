"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TEAMS } from "@/data/teams";
import { GameInfo, TeamConfig } from "@/data/types";

interface Matchup {
  id: string;
  homeTeam: TeamConfig;
  awayTeam: TeamConfig;
  gameInfo: GameInfo;
}

export default function VsLanding() {
  const [matchups, setMatchups] = useState<Matchup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMatchups() {
      const today = new Date().toISOString().split("T")[0];
      const teamList = Object.values(TEAMS);
      const found: Matchup[] = [];

      // For each team, check if they have a game today
      for (const team of teamList) {
        try {
          const res = await fetch(
            `/api/games?sport=${team.bdlSport}&teamId=${team.bdlTeamId}&date=${today}`
          );
          const json = await res.json();
          if (!json.game) continue;

          const gameInfo: GameInfo = json.game;

          // Find the opponent team in our registry
          const opponentTeam = teamList.find(
            (t) =>
              t.slug !== team.slug &&
              t.shortName === gameInfo.opponent.split(" ").pop()
          );

          // Also try full name match
          const opponentTeamFull = teamList.find(
            (t) => t.slug !== team.slug && gameInfo.opponent.includes(t.shortName)
          );

          const opponent = opponentTeam ?? opponentTeamFull;

          if (opponent) {
            // Check we haven't already added this matchup (from the other team's perspective)
            const matchupId = [team.slug, opponent.slug].sort().join("-vs-");
            if (!found.some((m) => m.id === matchupId)) {
              const isHome = gameInfo.isHome;
              found.push({
                id: matchupId,
                homeTeam: isHome ? team : opponent,
                awayTeam: isHome ? opponent : team,
                gameInfo,
              });
            }
          }
        } catch {
          // Skip teams with API errors
        }
      }

      setMatchups(found);
      setLoading(false);
    }

    fetchMatchups();
  }, []);

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold tracking-tight">VS Mode</h1>
          <p className="text-gray-300 mt-2 text-lg">
            Pick a game. Pick a side. Draft your roster.
          </p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-12">
        <Link
          href="/"
          className="text-gray-500 text-sm hover:underline mb-6 block"
        >
          &larr; Back to home
        </Link>

        {loading ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg">Searching for today&apos;s matchups...</p>
          </div>
        ) : matchups.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-gray-500 font-semibold">
              No VS matchups available today
            </p>
            <p className="text-gray-400 text-sm mt-2">
              VS mode requires both teams in a matchup to be configured in
              PledgePlay. Check back on game day!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800 text-center mb-6">
              Today&apos;s Matchups
            </h2>
            {matchups.map((matchup) => (
              <Link
                key={matchup.id}
                href={`/vs/${matchup.id}`}
                className="block rounded-xl border-2 border-gray-200 bg-white p-6 hover:shadow-lg hover:scale-[1.01] transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="text-center flex-1">
                    <p
                      className="text-xl font-bold"
                      style={{ color: matchup.awayTeam.colors.primary }}
                    >
                      {matchup.awayTeam.shortName}
                    </p>
                    <p className="text-xs text-gray-400">Away</p>
                  </div>
                  <div className="px-4">
                    <span className="text-2xl font-black text-gray-300">
                      VS
                    </span>
                    <p className="text-xs text-gray-400 text-center mt-1">
                      {new Date(matchup.gameInfo.startTime).toLocaleTimeString(
                        [],
                        { hour: "numeric", minute: "2-digit" }
                      )}
                    </p>
                  </div>
                  <div className="text-center flex-1">
                    <p
                      className="text-xl font-bold"
                      style={{ color: matchup.homeTeam.colors.primary }}
                    >
                      {matchup.homeTeam.shortName}
                    </p>
                    <p className="text-xs text-gray-400">Home</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
