"use client";

import { useState } from "react";
import Image from "next/image";
import { GamePledges, TeamConfig, Player, buildDonateLink } from "@/data/types";
import { SimulationResult } from "@/hooks/useSimulation";

interface SimulationResultsProps {
  userPledges: GamePledges;
  opponentPledges: GamePledges;
  userTeamConfig: TeamConfig;
  opponentTeamConfig: TeamConfig;
  simulation: SimulationResult;
  pool: number;
  opponentName: string;
  onStartOver: () => void;
}

/**
 * Aggregate earned amounts by charity from a set of pledges + stats.
 */
interface CharityResult {
  charityName: string;
  score: number;
  dollarAmount: number;
  playerNames: string[];
  representativePlayer: Player | null;
}

function aggregateCharities(
  pledges: GamePledges,
  stats: Record<string, Record<string, number>>,
  teamConfig: TeamConfig,
  pool: number
): CharityResult[] {
  const map = new Map<string, { score: number; playerNames: string[]; player: (typeof teamConfig.players)[0] | null }>();

  let totalScore = 0;

  for (const [playerName, playerPledges] of Object.entries(pledges)) {
    const player = teamConfig.players.find((p) => p.name === playerName);
    let earned = 0;
    for (const [statKey, pledge] of Object.entries(playerPledges)) {
      if (pledge.enabled && pledge.target > 0) {
        const current = stats[playerName]?.[statKey] ?? 0;
        if (current >= pledge.target) {
          earned += pledge.pledgeAmount; // pledgeAmount = payout score
        }
      }
    }
    if (earned <= 0 || !player) continue;
    totalScore += earned;

    const charityName = player.charity;
    const existing = map.get(charityName);
    if (existing) {
      existing.score += earned;
      existing.playerNames.push(playerName);
    } else {
      map.set(charityName, { score: earned, playerNames: [playerName], player });
    }
  }

  return Array.from(map.entries()).map(([charityName, data]) => ({
    charityName,
    score: Math.round(data.score),
    dollarAmount: totalScore > 0 ? Math.round((data.score / totalScore) * pool * 100) / 100 : 0,
    playerNames: data.playerNames,
    representativePlayer: data.player,
  }));
}

export default function SimulationResults({
  userPledges,
  opponentPledges,
  userTeamConfig,
  opponentTeamConfig,
  simulation,
  pool,
  opponentName,
  onStartOver,
}: SimulationResultsProps) {
  const [showVoluntary, setShowVoluntary] = useState(false);

  const userWon = simulation.userEarned >= simulation.opponentEarned;

  // Winner's charities get paid by the loser
  const winnerPledges = userWon ? userPledges : opponentPledges;
  const winnerStats = userWon ? simulation.userStats : simulation.opponentStats;
  const winnerTeamConfig = userWon ? userTeamConfig : opponentTeamConfig;
  const winnerLabel = userWon ? "You" : (opponentName || "Opponent");

  // Loser's charities are for voluntary donation
  const loserPledges = userWon ? opponentPledges : userPledges;
  const loserStats = userWon ? simulation.opponentStats : simulation.userStats;
  const loserTeamConfig = userWon ? opponentTeamConfig : userTeamConfig;

  const winnerCharities = aggregateCharities(winnerPledges, winnerStats, winnerTeamConfig, pool);
  const loserCharities = aggregateCharities(loserPledges, loserStats, loserTeamConfig, pool);

  return (
    <div className="space-y-6">
      {/* Result banner */}
      <div
        className={`rounded-xl p-6 text-center text-white ${
          userWon
            ? "bg-gradient-to-r from-green-500 to-emerald-600"
            : "bg-gradient-to-r from-red-500 to-rose-600"
        }`}
      >
        <p className="text-4xl font-black mb-1">
          {userWon ? "YOU WIN!" : `${opponentName || "Opponent"} WINS!`}
        </p>
        <p className="text-lg font-bold opacity-90">
          {Math.round(simulation.userEarned)} — {Math.round(simulation.opponentEarned)}
        </p>
      </div>

      {/* What's owed */}
      <div className="bg-white rounded-xl border-2 border-gray-200 p-5 text-center">
        <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">
          {userWon
            ? `${opponentName || "Opponent"} donates to ${winnerLabel === "You" ? "your" : winnerLabel + "'s"} charities`
            : `You donate to ${opponentName || "opponent"}'s charities`}
        </p>
        <p className="text-4xl font-black text-team-primary mt-1">
          ${pool}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          split by score contribution across charities
        </p>
      </div>

      {/* Winner's charities (these get paid) */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-3">
          {userWon
            ? "Your charities receive"
            : `${opponentName || "Opponent"}'s charities receive`}
        </h3>

        <div className="space-y-3">
          {winnerCharities.map((charity) => {
            const player = charity.representativePlayer;
            const donateLink = player ? buildDonateLink(player, charity.dollarAmount) : null;

            return (
              <div
                key={charity.charityName}
                className="bg-white rounded-xl border-2 border-green-200 p-4"
              >
                <div className="flex items-center gap-3">
                  {player?.charityLogoPath && (
                    <Image
                      src={player.charityLogoPath}
                      alt={charity.charityName}
                      width={28}
                      height={28}
                      className="rounded shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-sm">
                      {charity.charityName}
                    </h4>
                    <p className="text-xs text-gray-500">
                      via {charity.playerNames.join(", ")} ({charity.score} score)
                    </p>
                  </div>
                  <p className="text-xl font-bold text-green-600 shrink-0">
                    ${charity.dollarAmount.toFixed(2)}
                  </p>
                </div>
                {donateLink && !userWon && (
                  <a
                    href={donateLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-green-600 text-white font-bold py-2.5 rounded-lg mt-3 hover:bg-green-700 transition-colors text-sm"
                  >
                    Donate ${charity.dollarAmount.toFixed(2)}{donateLink.isEveryOrg ? " via Every.org" : ""}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Voluntary donation section */}
      {!showVoluntary ? (
        <button
          onClick={() => setShowVoluntary(true)}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 text-center text-gray-500 hover:border-team-primary hover:text-team-primary transition-colors"
        >
          {userWon
            ? `Feeling generous? Donate to ${opponentName || "opponent"}'s charities too`
            : "Want to support your own charities too? Donate voluntarily"}
        </button>
      ) : (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-3">
            {userWon
              ? `${opponentName || "Opponent"}'s charities (voluntary)`
              : "Your charities (voluntary)"}
          </h3>
          <div className="space-y-3">
            {loserCharities.length > 0 ? (
              loserCharities.map((charity) => {
                const player = charity.representativePlayer;
                const donateLink = player
                  ? buildDonateLink(player, charity.dollarAmount)
                  : null;

                return (
                  <div
                    key={charity.charityName}
                    className="bg-white rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex items-center gap-3">
                      {player?.charityLogoPath && (
                        <Image
                          src={player.charityLogoPath}
                          alt={charity.charityName}
                          width={28}
                          height={28}
                          className="rounded shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 text-sm">
                          {charity.charityName}
                        </h4>
                        <p className="text-xs text-gray-500">
                          via {charity.playerNames.join(", ")}
                        </p>
                      </div>
                      <p className="text-lg font-bold text-gray-600 shrink-0">
                        ${charity.dollarAmount.toFixed(2)}
                      </p>
                    </div>
                    {donateLink && (
                      <a
                        href={donateLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full text-center border-2 border-gray-300 text-gray-600 font-semibold py-2 rounded-lg mt-3 hover:bg-gray-50 transition-colors text-sm"
                      >
                        Donate voluntarily
                      </a>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="text-center text-gray-400 text-sm py-4">
                No targets were hit on this side
              </p>
            )}
          </div>
        </div>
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
