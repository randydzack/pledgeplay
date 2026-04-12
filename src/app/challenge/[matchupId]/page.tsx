"use client";

import { useState, use } from "react";
import { notFound, useRouter } from "next/navigation";
import Link from "next/link";
import { TEAMS } from "@/data/teams";

export default function ChallengeSetupPage({
  params,
}: {
  params: Promise<{ matchupId: string }>;
}) {
  const { matchupId } = use(params);
  const router = useRouter();

  const slugs = matchupId.split("-vs-");
  if (slugs.length !== 2) notFound();
  const teamA = TEAMS[slugs[0]];
  const teamB = TEAMS[slugs[1]];
  if (!teamA || !teamB) notFound();

  const [opponentName, setOpponentName] = useState("");
  const [opponentEmail, setOpponentEmail] = useState("");
  const [pool, setPool] = useState(100);
  const [cap, setCap] = useState(25);
  const [sent, setSent] = useState(false);

  const handleSendChallenge = () => {
    if (!opponentEmail || !opponentName) return;

    // Save to localStorage
    const challenge = {
      id: crypto.randomUUID(),
      matchupId,
      opponentName,
      opponentEmail,
      pool,
      cap,
      createdAt: new Date().toISOString(),
      status: "pending" as const,
      homeTeam: teamB.slug,
      awayTeam: teamA.slug,
    };

    const existing = JSON.parse(
      localStorage.getItem("pledgeplay_challenges") || "[]"
    );
    existing.push(challenge);
    localStorage.setItem("pledgeplay_challenges", JSON.stringify(existing));

    setSent(true);
  };

  if (sent) {
    return (
      <main className="min-h-screen bg-gray-50">
        <header className="bg-gray-900 text-white py-8 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl font-bold">Challenge Sent!</h1>
          </div>
        </header>
        <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-6">
          <div className="text-6xl">✅</div>
          <h2 className="text-2xl font-bold text-gray-900">
            Challenge sent to {opponentName}!
          </h2>
          <p className="text-gray-500">
            {teamA.shortName} vs {teamB.shortName} — ${pool} on the line,{" "}
            {cap} cap points each
          </p>

          <div className="flex flex-col gap-3 max-w-sm mx-auto">
            <button
              onClick={() =>
                router.push(
                  `/vs/${matchupId}?pool=${pool}&cap=${cap}&opponent=${encodeURIComponent(opponentName)}`
                )
              }
              className="bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all text-lg"
            >
              Build Your Lineup
            </button>
            <Link
              href="/challenges"
              className="text-gray-500 hover:underline text-sm"
            >
              View all challenges
            </Link>
            <Link
              href="/"
              className="text-gray-400 hover:underline text-sm"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white py-8 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold">Set Up Challenge</h1>
          <p className="text-gray-400 mt-1">
            {teamA.shortName} vs {teamB.shortName}
          </p>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
        <Link
          href="/challenge"
          className="text-gray-500 text-sm hover:underline block"
        >
          &larr; Pick a different game
        </Link>

        {/* Game card */}
        <div className="rounded-xl border-2 border-gray-200 bg-white p-5">
          <div className="flex items-center justify-center gap-6">
            <div className="text-center">
              <p
                className="text-xl font-bold"
                style={{ color: teamA.colors.primary }}
              >
                {teamA.shortName}
              </p>
            </div>
            <span className="text-xl font-black text-gray-300">VS</span>
            <div className="text-center">
              <p
                className="text-xl font-bold"
                style={{ color: teamB.colors.primary }}
              >
                {teamB.shortName}
              </p>
            </div>
          </div>
        </div>

        {/* Stakes form */}
        <div className="bg-white rounded-xl border-2 border-gray-200 p-6 space-y-5">
          <h2 className="text-lg font-bold text-gray-800">
            Challenge Details
          </h2>

          {/* Opponent name */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              Opponent&apos;s Name
            </label>
            <input
              type="text"
              value={opponentName}
              onChange={(e) => setOpponentName(e.target.value)}
              placeholder="Their name"
              className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Opponent email */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              Opponent&apos;s Email
            </label>
            <input
              type="email"
              value={opponentEmail}
              onChange={(e) => setOpponentEmail(e.target.value)}
              placeholder="friend@example.com"
              className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Pool amount */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              {opponentName ? `Total ${opponentName} will give to charity when you own their ass` : "Total $ on the Line"}
            </label>
            <p className="text-xs text-gray-400 mb-2">
              This amount gets split across all stat bets proportionally
            </p>
            <div className="relative">
              <span className="absolute left-4 top-3 text-gray-400 font-semibold">
                $
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={pool || ""}
                onChange={(e) => setPool(parseInt(e.target.value) || 0)}
                placeholder="100"
                className="w-full border-2 border-gray-200 rounded-lg pl-8 pr-4 py-3 text-gray-900 text-lg font-semibold focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Cap points */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              Point Cap
            </label>
            <p className="text-xs text-gray-400 mb-2">
              Each player gets this many points to allocate across stat bets.
              Higher = more stats per player.
            </p>
            <input
              type="text"
              inputMode="numeric"
              value={cap || ""}
              onChange={(e) => setCap(parseInt(e.target.value) || 0)}
              placeholder="100"
              className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-gray-900 text-lg font-semibold focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gray-100 rounded-xl p-4 text-center text-sm text-gray-600">
          <p>
            <strong>${pool}</strong> total pool •{" "}
            <strong>{cap}</strong> cap points each •{" "}
            Each cap point = <strong>${pool > 0 && cap > 0 ? (pool / cap).toFixed(2) : "—"}</strong>
          </p>
        </div>

        {/* Send */}
        <button
          onClick={handleSendChallenge}
          disabled={!opponentEmail || !opponentName}
          className={`w-full font-bold text-lg py-4 rounded-xl shadow-lg transition-all ${
            opponentEmail && opponentName
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          Send Challenge
        </button>
      </div>
    </main>
  );
}
