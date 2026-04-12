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
      <header className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-5xl font-black tracking-tight">PledgePlay</h1>
          <p className="text-gray-400 mt-3 text-lg">
            Challenge your friends. Pick your players. Play for charity.
          </p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Primary CTAs */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Challenge */}
          <Link
            href="/challenge"
            className="block rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-8 text-white hover:shadow-xl hover:scale-[1.02] transition-all"
          >
            <span className="text-4xl block mb-3">⚔️</span>
            <h2 className="text-2xl font-bold">Challenge</h2>
            <p className="text-blue-200 text-sm mt-2">
              Pick a game, set the stakes, and send a challenge to a friend
            </p>
          </Link>

          {/* View Challenges */}
          <Link
            href="/challenges"
            className="block rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 text-white hover:shadow-xl hover:scale-[1.02] transition-all"
          >
            <span className="text-4xl block mb-3">📬</span>
            <h2 className="text-2xl font-bold">My Challenges</h2>
            <p className="text-emerald-200 text-sm mt-2">
              View active challenges, accept invites, and track live games
            </p>
          </Link>
        </div>

        {/* Practice Mode */}
        <section className="mt-12">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 text-center">
            Practice Mode
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {teamList.map((team) => (
              <Link
                key={team.slug}
                href={`/${team.slug}`}
                className="block rounded-xl border border-gray-200 bg-white p-3 hover:shadow-md hover:scale-[1.01] transition-all text-center"
              >
                <span className="text-lg mr-1">
                  {TEAM_EMOJIS[team.sport] ?? "🏅"}
                </span>
                <span
                  className="font-semibold text-sm"
                  style={{ color: team.colors.primary }}
                >
                  {team.shortName}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
