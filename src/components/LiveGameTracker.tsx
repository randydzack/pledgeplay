"use client";

import Image from "next/image";
import { GamePledges, LiveStats, TeamConfig } from "@/data/types";
import StatProgressBar from "./StatProgressBar";

interface LiveGameTrackerProps {
  gamePledges: GamePledges;
  liveStats: LiveStats;
  teamConfig: TeamConfig;
}

export default function LiveGameTracker({
  gamePledges,
  liveStats,
  teamConfig,
}: LiveGameTrackerProps) {
  const { players } = teamConfig;
  const pledgedPlayerNames = Object.keys(gamePledges);

  // Calculate how much has been "earned" (targets met)
  let totalEarned = 0;
  let totalPledged = 0;

  pledgedPlayerNames.forEach((playerName) => {
    const player = players.find((p) => p.name === playerName);
    const pledgeMap = gamePledges[playerName];
    const playerLiveStats = liveStats[playerName];
    if (!player || !pledgeMap || !playerLiveStats) return;

    const cats = teamConfig.getPlayerStatCategories(player);
    cats.forEach((stat) => {
      const pledge = pledgeMap[stat.key];
      if (!pledge?.enabled) return;
      totalPledged += pledge.pledgeAmount;
      if (playerLiveStats[stat.key] >= pledge.target) {
        totalEarned += pledge.pledgeAmount;
      }
    });
  });

  return (
    <div className="space-y-6">
      {/* Live banner */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl p-4 text-center text-white">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="w-3 h-3 bg-red-300 rounded-full animate-pulse" />
          <span className="text-sm font-bold uppercase tracking-wider">
            Live
          </span>
        </div>
        <p className="text-red-100 text-sm">{teamConfig.gameLabel}</p>
      </div>

      {/* Earned so far */}
      <div className="bg-team-primary rounded-xl p-5 text-center">
        <p className="text-blue-200 text-sm uppercase tracking-wider font-semibold">
          Earned For Charity So Far
        </p>
        <div className="flex items-baseline justify-center gap-2 mt-1">
          <p className="text-team-secondary text-4xl font-bold">
            ${totalEarned.toFixed(2)}
          </p>
          <p className="text-blue-300 text-lg">
            / ${totalPledged.toFixed(2)}
          </p>
        </div>
        {/* Overall progress bar */}
        <div className="mt-3 h-4 bg-blue-900 rounded-full overflow-hidden mx-auto max-w-md">
          <div
            className="h-full bg-team-secondary rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${totalPledged > 0 ? (totalEarned / totalPledged) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {/* Player cards */}
      <div className="space-y-4">
        {pledgedPlayerNames.map((playerName) => {
          const player = players.find((p) => p.name === playerName);
          const pledgeMap = gamePledges[playerName];
          const playerStats = liveStats[playerName];
          if (!player || !pledgeMap || !playerStats) return null;

          const playerCats = teamConfig.getPlayerStatCategories(player);
          const activePledges = playerCats.filter(
            (s) => pledgeMap[s.key]?.enabled
          );
          const playerTotal = activePledges.reduce(
            (sum, s) => sum + pledgeMap[s.key].pledgeAmount,
            0
          );
          const playerEarned = activePledges.reduce((sum, s) => {
            const met = playerStats[s.key] >= pledgeMap[s.key].target;
            return sum + (met ? pledgeMap[s.key].pledgeAmount : 0);
          }, 0);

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
                  <p className="text-sm text-team-primary truncate">
                    {player.charity}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-lg font-bold ${
                      playerEarned === playerTotal && playerTotal > 0
                        ? "text-green-600"
                        : "text-team-primary"
                    }`}
                  >
                    ${playerEarned.toFixed(2)}
                    <span className="text-gray-400 text-sm font-normal">
                      {" "}
                      / ${playerTotal.toFixed(2)}
                    </span>
                  </p>
                </div>
              </div>

              {/* Individual stat progress bars */}
              <div className="px-4 py-3 space-y-3">
                {activePledges.map((stat) => {
                  const pledge = pledgeMap[stat.key];
                  const current = playerStats[stat.key];
                  return (
                    <StatProgressBar
                      key={stat.key}
                      current={current}
                      target={pledge.target}
                      label={stat.label}
                      icon={stat.icon}
                      pledgeAmount={pledge.pledgeAmount}
                    />
                  );
                })}
              </div>

              {/* Segmented bar — all stats side-by-side */}
              {activePledges.length > 1 && (
                <div className="px-4 pb-3">
                  <div className="flex h-2 rounded-full overflow-hidden bg-gray-200">
                    {activePledges.map((stat, i) => {
                      const pledge = pledgeMap[stat.key];
                      const current = playerStats[stat.key];
                      const met = current >= pledge.target && pledge.target > 0;
                      const progress =
                        pledge.target > 0
                          ? Math.min(current / pledge.target, 1)
                          : 0;
                      // Width proportional to pledge amount
                      const widthPercent =
                        playerTotal > 0
                          ? (pledge.pledgeAmount / playerTotal) * 100
                          : 100 / activePledges.length;

                      return (
                        <div
                          key={stat.key}
                          className={`relative ${
                            i > 0 ? "border-l border-white" : ""
                          }`}
                          style={{ width: `${widthPercent}%` }}
                        >
                          <div
                            className={`h-full transition-all duration-700 ease-out ${
                              met ? "bg-green-500" : "bg-team-secondary"
                            }`}
                            style={{ width: `${progress * 100}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  {/* Segment labels */}
                  <div className="flex mt-1">
                    {activePledges.map((stat) => {
                      const pledge = pledgeMap[stat.key];
                      const widthPercent =
                        playerTotal > 0
                          ? (pledge.pledgeAmount / playerTotal) * 100
                          : 100 / activePledges.length;
                      return (
                        <div
                          key={stat.key}
                          className="text-center"
                          style={{ width: `${widthPercent}%` }}
                        >
                          <span className="text-[10px] text-gray-400">
                            {stat.icon}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
