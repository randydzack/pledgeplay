"use client";

import Image from "next/image";
import { GamePledges, TeamConfig } from "@/data/types";

interface LockedConfirmationProps {
  gamePledges: GamePledges;
  teamConfig: TeamConfig;
  onStartOver: () => void;
  onStartGame: () => void;
}

export default function LockedConfirmation({
  gamePledges,
  teamConfig,
  onStartOver,
  onStartGame,
}: LockedConfirmationProps) {
  const { players } = teamConfig;
  const pledgedPlayerNames = Object.keys(gamePledges);

  const grandTotal = Object.values(gamePledges).reduce((total, pledgeMap) => {
    return (
      total +
      Object.values(pledgeMap)
        .filter((p) => p.enabled)
        .reduce((sum, p) => sum + p.pledgeAmount, 0)
    );
  }, 0);

  return (
    <div className="space-y-6">
      {/* Success banner */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-center text-white">
        <span className="text-5xl block mb-2">&#10003;</span>
        <h2 className="text-2xl font-bold">Pledges Locked In!</h2>
        <p className="text-green-100 mt-1">
          Your pledges are set for game night
        </p>
      </div>

      {/* Grand total */}
      <div className="bg-team-primary rounded-xl p-5 text-center">
        <p className="text-blue-200 text-sm uppercase tracking-wider font-semibold">
          Total Pledged For Good
        </p>
        <p className="text-team-secondary text-4xl font-bold mt-1">
          ${grandTotal.toFixed(2)}
        </p>
        <p className="text-blue-200 text-sm mt-1">
          across {pledgedPlayerNames.length} player
          {pledgedPlayerNames.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Player summaries */}
      <div className="space-y-3">
        {pledgedPlayerNames.map((playerName) => {
          const player = players.find((p) => p.name === playerName);
          const pledgeMap = gamePledges[playerName];
          if (!player || !pledgeMap) return null;

          const playerCats = teamConfig.getPlayerStatCategories(player);
          const activePledges = playerCats.filter(
            (s) => pledgeMap[s.key]?.enabled
          );
          const playerTotal = activePledges.reduce(
            (sum, s) => sum + pledgeMap[s.key].pledgeAmount,
            0
          );

          return (
            <div
              key={playerName}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              <div className="flex items-center gap-3 p-4">
                {player.headshotPath && (
                  <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-green-500">
                    <Image
                      src={player.headshotPath}
                      alt={player.name}
                      fill
                      className="object-cover object-top"
                      sizes="48px"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-gray-900 truncate">
                    {player.name}
                  </h4>
                  <p className="text-sm text-team-primary truncate">
                    {player.charity}
                  </p>
                </div>
                <p className="text-lg font-bold text-green-600 shrink-0">
                  ${playerTotal.toFixed(2)}
                </p>
              </div>
              <div className="px-4 pb-3 flex flex-wrap gap-2">
                {activePledges.map((stat) => {
                  const p = pledgeMap[stat.key];
                  return (
                    <span
                      key={stat.key}
                      className="text-xs bg-gray-100 text-gray-600 rounded-full px-3 py-1"
                    >
                      {stat.icon} {stat.label} {p.target}+ = ${p.pledgeAmount.toFixed(2)}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Start Game */}
      <button
        onClick={onStartGame}
        className="w-full bg-team-secondary text-team-primary font-bold text-lg py-4 rounded-xl hover:brightness-110 shadow-lg transition-all"
      >
        Start Game — Track Live Stats
      </button>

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
