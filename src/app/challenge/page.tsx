import Link from "next/link";
import { TEAMS } from "@/data/teams";

const TEAM_EMOJIS: Record<string, string> = {
  basketball: "🏀",
  baseball: "⚾",
};

// Defined matchups — only these game pairings are available
const MATCHUP_PAIRS: [string, string][] = [
  ["clippers", "warriors"],
  ["bucks", "sixers"],
  ["celtics", "magic"],
  // MLB
  ["giants", "yankees"],
];

function getAvailableMatchups() {
  const matchups: {
    id: string;
    teamA: (typeof TEAMS)[string];
    teamB: (typeof TEAMS)[string];
  }[] = [];

  for (const [slugA, slugB] of MATCHUP_PAIRS) {
    const teamA = TEAMS[slugA];
    const teamB = TEAMS[slugB];
    if (!teamA || !teamB) continue;
    const id = [slugA, slugB].sort().join("-vs-");
    matchups.push({ id, teamA, teamB });
  }
  return matchups;
}

export default function ChallengePage() {
  const matchups = getAvailableMatchups();

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white py-8 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold">Challenge an Opponent</h1>
          <p className="text-gray-400 mt-1">
            Pick a matchup to set up your challenge
          </p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link
          href="/"
          className="text-gray-500 text-sm hover:underline mb-6 block"
        >
          &larr; Back
        </Link>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-800">
            Available Matchups
          </h2>

          {matchups.map((matchup) => (
            <Link
              key={matchup.id}
              href={`/challenge/${matchup.id}`}
              className="block rounded-xl border-2 border-gray-200 bg-white overflow-hidden hover:shadow-lg hover:scale-[1.01] transition-all"
            >
              <div className="flex items-center p-5">
                <div className="text-center flex-1">
                  <span className="text-3xl block mb-1">
                    {TEAM_EMOJIS[matchup.teamA.sport] ?? "🏅"}
                  </span>
                  <p
                    className="text-lg font-bold"
                    style={{ color: matchup.teamA.colors.primary }}
                  >
                    {matchup.teamA.shortName}
                  </p>
                </div>
                <div className="px-4 shrink-0">
                  <span className="text-2xl font-black text-gray-300">VS</span>
                </div>
                <div className="text-center flex-1">
                  <span className="text-3xl block mb-1">
                    {TEAM_EMOJIS[matchup.teamB.sport] ?? "🏅"}
                  </span>
                  <p
                    className="text-lg font-bold"
                    style={{ color: matchup.teamB.colors.primary }}
                  >
                    {matchup.teamB.shortName}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
