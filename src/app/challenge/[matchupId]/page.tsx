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
  // Challenger picks their side; opponent gets the other
  const [challengerTeam, setChallengerTeam] = useState<"A" | "B" | null>(null);
  const challengerTeamConfig = challengerTeam === "A" ? teamA : challengerTeam === "B" ? teamB : null;
  const opponentTeamConfig = challengerTeam === "A" ? teamB : challengerTeam === "B" ? teamA : null;

  const handleSendChallenge = () => {
    if (!opponentEmail || !opponentName || !challengerTeam) return;

    // Save to localStorage
    const challenge = {
      id: crypto.randomUUID(),
      matchupId,
      opponentName,
      opponentEmail,
      pool,
      challengerTeamSlug: challengerTeamConfig!.slug,
      opponentTeamSlug: opponentTeamConfig!.slug,
      createdAt: new Date().toISOString(),
      status: "pending" as const,
      homeTeam: teamB.slug,
      awayTeam: teamA.slug,
    };

    const existing = JSON.parse(
      localStorage.getItem("propup_challenges") || "[]"
    );
    existing.push(challenge);
    localStorage.setItem("propup_challenges", JSON.stringify(existing));

    // Go straight to the lineup builder — it will show the "challenge sent" banner
    router.push(
      `/vs/${matchupId}?pool=${pool}&opponent=${encodeURIComponent(opponentName)}&myTeam=${challengerTeamConfig!.slug}&sent=1`
    );
  };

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

        {/* Pick your side */}
        <div className="bg-white rounded-xl border-2 border-gray-200 p-5">
          <p className="text-sm font-semibold text-gray-700 mb-3 text-center">
            Which team are you rooting for?
          </p>
          <div className="grid grid-cols-3 gap-2 items-center">
            {/* Team A */}
            <button
              onClick={() => setChallengerTeam("A")}
              className={`rounded-xl p-4 text-center border-2 transition-all ${
                challengerTeam === "A"
                  ? "border-current shadow-md scale-105"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              style={challengerTeam === "A" ? { borderColor: teamA.colors.primary } : {}}
            >
              <p className="text-lg font-black" style={{ color: teamA.colors.primary }}>
                {teamA.shortName}
              </p>
              {challengerTeam === "A" && (
                <p className="text-[10px] font-semibold mt-0.5" style={{ color: teamA.colors.primary }}>
                  Your pick ✓
                </p>
              )}
            </button>

            {/* VS */}
            <div className="text-center">
              <span className="text-xl font-black text-gray-300">VS</span>
            </div>

            {/* Team B */}
            <button
              onClick={() => setChallengerTeam("B")}
              className={`rounded-xl p-4 text-center border-2 transition-all ${
                challengerTeam === "B"
                  ? "border-current shadow-md scale-105"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              style={challengerTeam === "B" ? { borderColor: teamB.colors.primary } : {}}
            >
              <p className="text-lg font-black" style={{ color: teamB.colors.primary }}>
                {teamB.shortName}
              </p>
              {challengerTeam === "B" && (
                <p className="text-[10px] font-semibold mt-0.5" style={{ color: teamB.colors.primary }}>
                  Your pick ✓
                </p>
              )}
            </button>
          </div>
          {challengerTeam && (
            <p className="text-xs text-gray-400 text-center mt-3">
              {opponentTeamConfig!.shortName} will be {opponentName || "your opponent"}&apos;s team.
            </p>
          )}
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
              Each player distributes this amount across their stat bets. The loser donates whatever the winner correctly predicted.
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
        </div>

        {/* Summary */}
        <div className="bg-gray-100 rounded-xl p-4 text-center text-sm text-gray-600">
          <p>
            Up to <strong>${pool}</strong> on the line — each player allocates their budget across stat bets
          </p>
        </div>

        {/* Send */}
        <button
          onClick={handleSendChallenge}
          disabled={!opponentEmail || !opponentName || !challengerTeam}
          className={`w-full font-bold text-lg py-4 rounded-xl shadow-lg transition-all ${
            opponentEmail && opponentName && challengerTeam
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          Send Challenge
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Find an opponent */}
        <div className="rounded-xl border-2 border-dashed border-gray-300 p-5 text-center space-y-2">
          <p className="font-bold text-gray-700 text-base">Find an Opponent</p>
          <p className="text-sm text-gray-500">
            Don&apos;t have someone in mind? Get matched with another fan betting the same amount on the same game.
          </p>
          <p className="text-xs text-gray-400">You&apos;ll only ever owe what you put on the line — matches are made at equal pledge amounts.</p>
          <button
            disabled
            className="mt-2 w-full bg-gray-100 text-gray-400 font-semibold py-3 rounded-xl cursor-not-allowed text-sm"
          >
            Find a Match — Coming Soon
          </button>
        </div>
      </div>
    </main>
  );
}
