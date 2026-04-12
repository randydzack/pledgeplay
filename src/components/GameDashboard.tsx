"use client";

import Image from "next/image";
import { GamePledges, TeamConfig } from "@/data/types";
import CountdownTimer from "./CountdownTimer";

interface GameDashboardProps {
  gamePledges: GamePledges;
  teamConfig: TeamConfig;
  gameTime: Date;
  gameLabel?: string;
  pool?: number;
  opponentName?: string;
  onAddPlayer: () => void;
  onEditPlayer: (playerName: string) => void;
  onRemovePlayer: (playerName: string) => void;
  onLockIn: () => void;
}

export default function GameDashboard({
  gamePledges,
  teamConfig,
  gameTime,
  gameLabel,
  pool,
  opponentName,
  onAddPlayer,
  onEditPlayer,
  onRemovePlayer,
  onLockIn,
}: GameDashboardProps) {
  const { players } = teamConfig;
  const pledgedPlayerNames = Object.keys(gamePledges);

  // Compute grand total
  const grandTotal = Object.values(gamePledges).reduce((total, pledgeMap) => {
    return (
      total +
      Object.values(pledgeMap)
        .filter((p) => p.enabled)
        .reduce((sum, p) => sum + p.pledgeAmount, 0)
    );
  }, 0);

  // Check if all players with charities are already pledged
  const allPlayersPledged =
    players.filter((p) => p.hasCharity).length <= pledgedPlayerNames.length;

  return (
    <div className="space-y-6">
      {/* Header with total */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Game Dashboard</h2>
        <p className="text-gray-500 mt-1">{gameLabel ?? teamConfig.gameLabel}</p>
        <div className="mt-3 bg-gradient-to-r from-team-primary to-blue-800 rounded-xl p-5 text-center">
          <p className="text-blue-200 text-sm uppercase tracking-wider font-semibold">
            {opponentName
              ? `Total ${opponentName} will donate when you own their ass`
              : "Total On The Line"}
          </p>
          <p className="text-team-secondary text-4xl font-bold mt-1">
            ${pool ? pool.toFixed(2) : grandTotal.toFixed(2)}
          </p>
          <p className="text-blue-200 text-sm mt-1">
            across {pledgedPlayerNames.length} player
            {pledgedPlayerNames.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Countdown */}
      <CountdownTimer targetDate={gameTime} lockMessage={teamConfig.lockMessage} />

      {/* Pledged player cards */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-800">Your Pledges</h3>

        {pledgedPlayerNames.map((playerName) => {
          const player = players.find((p) => p.name === playerName);
          const pledgeMap = gamePledges[playerName];
          if (!player || !pledgeMap) return null;

          const playerStats = teamConfig.getPlayerStatCategories(player);
          const activePledges = playerStats.filter(
            (s) => pledgeMap[s.key]?.enabled
          );
          const playerTotal = activePledges.reduce(
            (sum, s) => sum + pledgeMap[s.key].pledgeAmount,
            0
          );

          return (
            <div
              key={playerName}
              className="bg-white border-2 border-gray-200 rounded-xl overflow-hidden"
            >
              {/* Player header */}
              <div className="flex items-center gap-3 p-4 bg-gray-50 border-b border-gray-200">
                {player.headshotPath && (
                  <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0 border-2 border-team-primary">
                    <Image
                      src={player.headshotPath}
                      alt={player.name}
                      fill
                      className="object-cover object-top"
                      sizes="56px"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-gray-900 truncate">
                    {player.name}
                  </h4>
                  <div className="flex items-center gap-1.5">
                    {player.charityLogoPath && (
                      <Image
                        src={player.charityLogoPath}
                        alt={player.charity}
                        width={16}
                        height={16}
                        className="rounded shrink-0"
                      />
                    )}
                    <p className="text-sm text-team-primary truncate">
                      {player.charity}
                    </p>
                  </div>
                </div>
                <p className="text-lg font-bold text-team-primary shrink-0">
                  ${playerTotal.toFixed(2)}
                </p>
              </div>

              {/* Stat pledges */}
              <div className="px-4 py-3 space-y-2">
                {activePledges.map((stat) => {
                  const p = pledgeMap[stat.key];
                  return (
                    <div
                      key={stat.key}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span>{stat.icon}</span>
                        <span className="text-gray-700">{stat.label}</span>
                        <span className="text-gray-400">
                          {p.target}+
                        </span>
                      </div>
                      <span className="font-semibold text-gray-800">
                        ${p.pledgeAmount.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="flex border-t border-gray-200">
                <button
                  onClick={() => onEditPlayer(playerName)}
                  className="flex-1 py-2.5 text-sm font-semibold text-team-primary hover:bg-blue-50 transition-colors"
                >
                  Edit
                </button>
                <div className="w-px bg-gray-200" />
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        `Remove ${playerName}'s pledges?`
                      )
                    ) {
                      onRemovePlayer(playerName);
                    }
                  }}
                  className="flex-1 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}

        {/* Add another player */}
        {!allPlayersPledged && (
          <button
            onClick={onAddPlayer}
            className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-team-secondary hover:bg-amber-50 transition-all group"
          >
            <span className="text-3xl block mb-1 group-hover:scale-110 transition-transform">
              +
            </span>
            <span className="text-gray-500 font-semibold group-hover:text-team-primary">
              Add Another Player
            </span>
          </button>
        )}
      </div>

      {/* Lock In button */}
      <button
        onClick={onLockIn}
        disabled={pledgedPlayerNames.length === 0}
        className={`w-full font-bold text-lg py-4 rounded-xl shadow-lg transition-all ${
          pledgedPlayerNames.length > 0
            ? "bg-team-secondary text-team-primary hover:brightness-110"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        Lock In Pledges (${grandTotal.toFixed(2)})
      </button>
    </div>
  );
}
