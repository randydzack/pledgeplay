"use client";

import Image from "next/image";
import { GamePledges, TeamConfig } from "@/data/types";
import { SimulationResult } from "@/hooks/useSimulation";
import StatProgressBar from "./StatProgressBar";

interface SimulationViewProps {
  userPledges: GamePledges;
  opponentPledges: GamePledges;
  userTeamConfig: TeamConfig;
  opponentTeamConfig: TeamConfig;
  simulation: SimulationResult;
  pool: number;
  opponentName: string;
  onComplete: () => void;
}

/** Sum of dollar bets whose stat targets have been hit. */
function computeLockedDollars(
  pledges: GamePledges,
  stats: Record<string, Record<string, number>>
): number {
  let locked = 0;
  for (const [playerName, playerPledges] of Object.entries(pledges)) {
    for (const [statKey, pledge] of Object.entries(playerPledges)) {
      if (pledge.enabled && pledge.target > 0) {
        const current = Math.floor(stats[playerName]?.[statKey] ?? 0);
        if (current >= pledge.target) {
          locked += pledge.dollarBet ?? 0;
        }
      }
    }
  }
  return locked;
}

function PlayerCard({
  playerName,
  pledges,
  stats,
  teamConfig,
}: {
  playerName: string;
  pledges: Record<string, { enabled: boolean; target: number; pledgeAmount: number; dollarBet?: number }>;
  stats: Record<string, number>;
  teamConfig: TeamConfig;
}) {
  const player = teamConfig.players.find((p) => p.name === playerName);
  const cats = player
    ? teamConfig.getPlayerStatCategories(player)
    : teamConfig.statCategories;
  const enabledStats = cats.filter((c) => pledges[c.key]?.enabled);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-2 mb-2">
      <div className="flex items-center gap-2 mb-1">
        {player?.headshotPath && (
          <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-gray-200">
            <Image
              src={player.headshotPath}
              alt={playerName}
              fill
              className="object-cover object-center"
              sizes="32px"
            />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-bold text-xs text-gray-900 truncate">
            {playerName.split(" ").pop()}
          </p>
          <p className="text-[10px] text-gray-400 truncate">
            {player?.charity}
          </p>
        </div>
      </div>
      <div className="space-y-1">
        {enabledStats.map((stat) => {
          const pledge = pledges[stat.key];
          const current = stats[stat.key] ?? 0;
          return (
            <StatProgressBar
              key={stat.key}
              current={current}
              target={pledge.target}
              label={stat.label}
              icon={stat.icon}
              pledgeAmount={pledge.pledgeAmount}
              dollarBet={pledge.dollarBet}
              showAsScore={true}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function SimulationView({
  userPledges,
  opponentPledges,
  userTeamConfig,
  opponentTeamConfig,
  simulation,
  pool,
  opponentName,
  onComplete,
}: SimulationViewProps) {
  const {
    userStats,
    opponentStats,
    progress,
    isComplete,
    period,
    userEarned,
    opponentEarned,
  } = simulation;

  const userWinning = userEarned >= opponentEarned;
  const timeLeft = Math.max(0, 30 - simulation.tick);

  const userLocked = computeLockedDollars(userPledges, userStats);
  const oppLocked = computeLockedDollars(opponentPledges, opponentStats);
  const amountOwed = userWinning ? userLocked : oppLocked;

  return (
    <div className="space-y-4">
      {/* Game progress bar */}
      <div className="bg-gray-900 rounded-xl p-4 text-white">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {!isComplete && (
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
            <span className="text-sm font-bold">
              {isComplete ? "FINAL" : period}
            </span>
          </div>
          <span className="text-xs text-gray-400">
            {isComplete ? "Game Over" : `${timeLeft}s remaining`}
          </span>
        </div>
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Scoreboard */}
      <div className="grid grid-cols-3 gap-2">
        {/* User score */}
        <div
          className={`rounded-xl p-3 text-center ${
            userWinning && !isComplete
              ? "bg-green-50 border-2 border-green-300"
              : isComplete && userWinning
              ? "bg-green-100 border-2 border-green-500"
              : "bg-gray-50 border-2 border-gray-200"
          }`}
        >
          <p className="text-xs text-gray-500 font-semibold">You</p>
          <p className={`text-2xl font-black ${userWinning ? "text-green-600" : "text-gray-700"}`}>
            {Math.round(userEarned)}
          </p>
          <p className="text-[10px] text-gray-400">{userTeamConfig.shortName}</p>
          {userLocked > 0 && (
            <p className="text-[10px] font-bold text-green-600 mt-0.5">${userLocked} locked</p>
          )}
        </div>

        {/* Center */}
        <div className="flex items-center justify-center">
          <div className="text-center">
            <p className="text-[10px] text-gray-400 leading-tight">up to</p>
            <p className="text-xs text-gray-400 font-semibold">${pool}</p>
            <p className="text-lg font-black text-gray-300">VS</p>
          </div>
        </div>

        {/* Opponent score */}
        <div
          className={`rounded-xl p-3 text-center ${
            !userWinning && !isComplete
              ? "bg-red-50 border-2 border-red-300"
              : isComplete && !userWinning
              ? "bg-red-100 border-2 border-red-500"
              : "bg-gray-50 border-2 border-gray-200"
          }`}
        >
          <p className="text-xs text-gray-500 font-semibold">
            {opponentName || "Opponent"}
          </p>
          <p className={`text-2xl font-black ${!userWinning ? "text-red-600" : "text-gray-700"}`}>
            {Math.round(opponentEarned)}
          </p>
          <p className="text-[10px] text-gray-400">{opponentTeamConfig.shortName}</p>
          {oppLocked > 0 && (
            <p className="text-[10px] font-bold text-red-500 mt-0.5">${oppLocked} locked</p>
          )}
        </div>
      </div>

      {/* Split view: Your picks vs Opponent's picks */}
      <div className="grid grid-cols-2 gap-3">
        {/* Your side */}
        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 text-center">
            Your Picks
          </h3>
          {Object.entries(userPledges).map(([playerName, pledges]) => {
            const hasEnabled = Object.values(pledges).some((p) => p.enabled);
            if (!hasEnabled) return null;
            return (
              <PlayerCard
                key={playerName}
                playerName={playerName}
                pledges={pledges}
                stats={userStats[playerName] ?? {}}
                teamConfig={userTeamConfig}
              />
            );
          })}
        </div>

        {/* Opponent side */}
        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 text-center">
            {opponentName || "Opponent"}&apos;s Picks
          </h3>
          {Object.entries(opponentPledges).map(([playerName, pledges]) => {
            const hasEnabled = Object.values(pledges).some((p) => p.enabled);
            if (!hasEnabled) return null;
            return (
              <PlayerCard
                key={playerName}
                playerName={playerName}
                pledges={pledges}
                stats={opponentStats[playerName] ?? {}}
                teamConfig={opponentTeamConfig}
              />
            );
          })}
        </div>
      </div>

      {/* Game Over banner */}
      {isComplete && (
        <div
          className={`rounded-xl p-6 text-center ${
            userWinning
              ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
              : "bg-gradient-to-r from-red-500 to-rose-600 text-white"
          }`}
        >
          <p className="text-3xl font-black mb-1">
            {userWinning ? "YOU WIN!" : `${opponentName || "Opponent"} WINS!`}
          </p>
          <p className="text-lg font-bold opacity-90 mb-1">
            {Math.round(userEarned)} — {Math.round(opponentEarned)}
          </p>
          <p className="text-sm opacity-80">
            {amountOwed > 0
              ? userWinning
                ? `${opponentName || "Opponent"} donates $${amountOwed} to your charities!`
                : `You donate $${amountOwed} to ${opponentName || "opponent"}'s charities!`
              : "No stats hit — no donation owed."}
          </p>
          <button
            onClick={onComplete}
            className="mt-4 bg-white/20 hover:bg-white/30 text-white font-bold px-8 py-3 rounded-xl transition-all"
          >
            View Donation Details
          </button>
        </div>
      )}
    </div>
  );
}
