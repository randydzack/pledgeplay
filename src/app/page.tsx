import Link from "next/link";
import { TEAMS } from "@/data/teams";

const TEAM_EMOJIS: Record<string, string> = {
  basketball: "🏀",
  baseball: "⚾",
};

export default function Home() {
  const teamList = Object.values(TEAMS);

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Fantasy For Good
          </h1>
          <p className="text-gray-300 mt-2 text-lg">
            Pledge to charity based on player performance
          </p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-12">
        <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Choose a team
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {teamList.map((team) => (
            <Link
              key={team.slug}
              href={`/${team.slug}`}
              className="block rounded-xl border-2 border-gray-200 bg-white p-6 hover:shadow-lg hover:scale-[1.02] transition-all text-center"
              style={{
                borderColor: team.colors.primary,
              }}
            >
              <span className="text-4xl block mb-3">
                {TEAM_EMOJIS[team.sport] ?? "🏅"}
              </span>
              <h3
                className="text-xl font-bold"
                style={{ color: team.colors.primary }}
              >
                {team.name}
              </h3>
              <p className="text-gray-500 text-sm mt-1">
                {team.sport.charAt(0).toUpperCase() + team.sport.slice(1)} —{" "}
                {team.players.length} players
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
