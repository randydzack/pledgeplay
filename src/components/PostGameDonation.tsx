"use client";

import { useState } from "react";
import Image from "next/image";
import {
  GamePledges,
  LiveStats,
  TeamConfig,
  buildDonateLink,
} from "@/data/types";

interface PostGameDonationProps {
  gamePledges: GamePledges;
  liveStats: LiveStats;
  teamConfig: TeamConfig;
  onStartOver: () => void;
}

/**
 * Aggregate earned amounts by unique charity, since multiple players
 * might share the same charity (e.g., Warriors Community Foundation).
 */
function aggregateByCharity(
  gamePledges: GamePledges,
  liveStats: LiveStats,
  teamConfig: TeamConfig
): {
  charityName: string;
  amount: number;
  playerNames: string[];
  representativePlayerName: string;
}[] {
  const charityMap = new Map<
    string,
    { amount: number; playerNames: string[]; representativePlayerName: string }
  >();

  Object.keys(gamePledges).forEach((playerName) => {
    const player = teamConfig.players.find((p) => p.name === playerName);
    const pledgeMap = gamePledges[playerName];
    const stats = liveStats[playerName];
    if (!player || !pledgeMap || !stats) return;

    let earned = 0;
    const cats = teamConfig.getPlayerStatCategories(player);
    cats.forEach((stat) => {
      const pledge = pledgeMap[stat.key];
      if (pledge?.enabled && stats[stat.key] >= pledge.target) {
        earned += pledge.pledgeAmount;
      }
    });

    if (earned === 0) return;

    const existing = charityMap.get(player.charity);
    if (existing) {
      existing.amount += earned;
      existing.playerNames.push(playerName);
    } else {
      charityMap.set(player.charity, {
        amount: earned,
        playerNames: [playerName],
        representativePlayerName: playerName,
      });
    }
  });

  return Array.from(charityMap.entries()).map(([charityName, data]) => ({
    charityName,
    ...data,
  }));
}

export default function PostGameDonation({
  gamePledges,
  liveStats,
  teamConfig,
  onStartOver,
}: PostGameDonationProps) {
  const [donorEmail, setDonorEmail] = useState("");
  const [donorName, setDonorName] = useState("");

  const charities = aggregateByCharity(gamePledges, liveStats, teamConfig);
  const totalEarned = charities.reduce((sum, c) => sum + c.amount, 0);

  // Count how many individual stat targets were met vs total
  let totalTargets = 0;
  let metTargets = 0;
  Object.keys(gamePledges).forEach((playerName) => {
    const player = teamConfig.players.find((p) => p.name === playerName);
    const pledgeMap = gamePledges[playerName];
    const stats = liveStats[playerName];
    if (!player || !pledgeMap || !stats) return;
    const cats = teamConfig.getPlayerStatCategories(player);
    cats.forEach((stat) => {
      if (pledgeMap[stat.key]?.enabled) {
        totalTargets++;
        if (stats[stat.key] >= pledgeMap[stat.key].target) {
          metTargets++;
        }
      }
    });
  });

  return (
    <div className="space-y-6">
      {/* Game Over banner */}
      <div className="bg-gradient-to-r from-team-primary to-blue-800 rounded-xl p-6 text-center text-white">
        <p className="text-blue-200 text-sm uppercase tracking-wider font-semibold">
          Final Whistle
        </p>
        <h2 className="text-3xl font-bold mt-1">Game Over!</h2>
        <p className="text-blue-200 mt-2">
          {metTargets} of {totalTargets} stat targets hit
        </p>
      </div>

      {/* Total earned */}
      {totalEarned > 0 ? (
        <div className="bg-green-600 rounded-xl p-5 text-center text-white">
          <p className="text-green-100 text-sm uppercase tracking-wider font-semibold">
            Total Earned For Charity
          </p>
          <p className="text-white text-4xl font-bold mt-1">
            ${totalEarned.toLocaleString()}
          </p>
          <p className="text-green-100 text-sm mt-1">
            across {charities.length} charit
            {charities.length !== 1 ? "ies" : "y"}
          </p>
        </div>
      ) : (
        <div className="bg-gray-100 rounded-xl p-5 text-center">
          <p className="text-gray-500 text-lg font-semibold">
            No targets were met this game
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Better luck next time! No donations owed.
          </p>
        </div>
      )}

      {/* Optional donor info for pre-filling */}
      {totalEarned > 0 && (
        <>
          <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
            <h3 className="font-bold text-gray-800">
              Pre-fill your info (optional)
            </h3>
            <p className="text-sm text-gray-500">
              Enter your name and email to auto-fill donation forms.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="First name"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-team-secondary"
              />
              <input
                type="email"
                placeholder="Email"
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-team-secondary"
              />
            </div>
          </div>

          {/* Donation cards per charity */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-gray-800">
              Complete Your Donations
            </h3>

            {charities.map((charity) => {
              const representativePlayer = teamConfig.players.find(
                (p) => p.name === charity.representativePlayerName
              );
              if (!representativePlayer) return null;

              const { url, isEveryOrg } = buildDonateLink(
                representativePlayer,
                charity.amount,
                donorEmail || undefined,
                donorName || undefined
              );

              return (
                <div
                  key={charity.charityName}
                  className="bg-white border-2 border-gray-200 rounded-xl overflow-hidden"
                >
                  <div className="p-4">
                    <div className="flex items-center gap-3">
                      {representativePlayer.charityLogoPath && (
                        <Image
                          src={representativePlayer.charityLogoPath}
                          alt={charity.charityName}
                          width={32}
                          height={32}
                          className="rounded shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900">
                          {charity.charityName}
                        </h4>
                        <p className="text-sm text-gray-500">
                          Earned by:{" "}
                          {charity.playerNames.join(", ")}
                        </p>
                      </div>
                      <p className="text-xl font-bold text-green-600 shrink-0">
                        ${charity.amount}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center bg-team-secondary text-team-primary font-bold py-3 rounded-lg hover:brightness-110 transition-all"
                    >
                      Donate ${charity.amount}
                      {isEveryOrg ? " via Every.org" : ""}
                    </a>
                    {isEveryOrg && (
                      <p className="text-xs text-gray-400 text-center mt-2">
                        Tax-deductible receipt provided automatically
                      </p>
                    )}
                    {!isEveryOrg && (
                      <p className="text-xs text-gray-400 text-center mt-2">
                        Opens charity website — donate directly
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Donate All callout */}
          {charities.length > 1 && (
            <div className="bg-amber-50 border-2 border-team-secondary rounded-xl p-4 text-center">
              <p className="text-sm text-gray-600">
                <strong>Coming soon:</strong> One-click donate to all{" "}
                {charities.length} charities at once via unified payment.
              </p>
            </div>
          )}
        </>
      )}

      {/* Start over */}
      <button
        onClick={onStartOver}
        className="w-full border-2 border-gray-300 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors"
      >
        Start Over
      </button>
    </div>
  );
}
