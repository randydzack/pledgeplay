"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TEAMS } from "@/data/teams";

interface Challenge {
  id: string;
  matchupId: string;
  opponentName: string;
  opponentEmail: string;
  pool: number;
  cap: number;
  createdAt: string;
  status: "pending" | "accepted";
  homeTeam: string;
  awayTeam: string;
}

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("pledgeplay_challenges");
    if (stored) {
      setChallenges(JSON.parse(stored));
    }
    setLoaded(true);
  }, []);

  const handleDelete = (id: string) => {
    const updated = challenges.filter((c) => c.id !== id);
    setChallenges(updated);
    localStorage.setItem("pledgeplay_challenges", JSON.stringify(updated));
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white py-8 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold">My Challenges</h1>
          <p className="text-gray-400 mt-1">Active and pending challenges</p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Link
          href="/"
          className="text-gray-500 text-sm hover:underline block"
        >
          &larr; Back to home
        </Link>

        {!loaded ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : challenges.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-200">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-500 font-semibold">
              No challenges yet
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Use the Challenge button on the home screen to send one!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Sent by you */}
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
              Challenges You Sent
            </h2>
            {challenges.map((c) => {
              const teamA = TEAMS[c.matchupId.split("-vs-")[0]];
              const teamB = TEAMS[c.matchupId.split("-vs-")[1]];

              return (
                <div
                  key={c.id}
                  className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden"
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full ${
                            c.status === "pending"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {c.status}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="text-xs text-red-400 hover:text-red-600"
                      >
                        Delete
                      </button>
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-gray-900">
                        {teamA?.shortName ?? "?"} vs{" "}
                        {teamB?.shortName ?? "?"}
                      </h3>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-sm">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-400 text-xs">Opponent</p>
                        <p className="font-semibold text-gray-700 truncate text-xs">
                          {c.opponentName || c.opponentEmail}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-400 text-xs">Pool</p>
                        <p className="font-bold text-gray-900">${c.pool}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-400 text-xs">Cap</p>
                        <p className="font-bold text-gray-900">
                          {c.cap} pts
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 p-3 bg-gray-50 flex gap-2">
                    <Link
                      href={`/vs/${c.matchupId}?pool=${c.pool}&cap=${c.cap}&opponent=${encodeURIComponent(c.opponentName || "")}`}
                      className="flex-1 text-center bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      Build Your Lineup
                    </Link>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${window.location.origin}/vs/${c.matchupId}?pool=${c.pool}&cap=${c.cap}`
                        );
                        alert("Challenge link copied!");
                      }}
                      className="px-4 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors text-sm"
                    >
                      Copy Link
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Placeholder for received challenges */}
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mt-8">
              Challenges Received
            </h2>
            <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-gray-200">
              <p className="text-gray-400 text-sm">
                Email integration coming soon — received challenges will appear
                here
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
