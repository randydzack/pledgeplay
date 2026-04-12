"use client";

import { useState, use } from "react";
import { notFound, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Player,
  PledgeMap,
  GamePledges,
  TeamConfig,
  emptyPledgeMap,
} from "@/data/types";
import { TEAMS } from "@/data/teams";
import { getPlayerStatDistributions, interpolatePayout, BET_COST } from "@/data/stats-cache";
import Image from "next/image";
import StatSlider from "@/components/StatSlider";
import StatHistogram from "@/components/StatHistogram";
import VsTeamPicker from "@/components/VsTeamPicker";
import StatPledgeForm from "@/components/StatPledgeForm";
import PledgeSummary from "@/components/PledgeSummary";
import GameDashboard from "@/components/GameDashboard";
import LockedConfirmation from "@/components/LockedConfirmation";
import LiveGameTracker from "@/components/LiveGameTracker";
import PostGameDonation from "@/components/PostGameDonation";
import { useLiveStats } from "@/hooks/useLiveStats";
import { usePlayerCosts } from "@/hooks/usePlayerCosts";
import { useSimulation } from "@/hooks/useSimulation";
import SimulationView from "@/components/SimulationView";
import SimulationResults from "@/components/SimulationResults";
import { generateOpponentPicks } from "@/lib/generateOpponentPicks";

const FALLBACK_GAME_TIME = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

type Step =
  | "pickSide"
  | "draft"
  | "pledge"
  | "review"
  | "dashboard"
  | "locked"
  | "live"
  | "simulation"
  | "postgame";

export default function VsMatchupPage({
  params,
}: {
  params: Promise<{ matchupId: string }>;
}) {
  const { matchupId } = use(params);
  const searchParams = useSearchParams();

  // Read pool/cap/opponent from URL params (set by challenge flow), with defaults
  const SALARY_CAP = Number(searchParams.get("cap")) || 25;
  const POOL = Number(searchParams.get("pool")) || 100;
  const opponentName = searchParams.get("opponent") || "";

  // Parse matchup ID: "clippers-vs-warriors" → find both teams
  const slugs = matchupId.split("-vs-");
  if (slugs.length !== 2) notFound();
  const teamA = TEAMS[slugs[0]];
  const teamB = TEAMS[slugs[1]];
  if (!teamA || !teamB) notFound();

  // State
  const [step, setStep] = useState<Step>("pickSide");
  const [selectedTeam, setSelectedTeam] = useState<TeamConfig | null>(null);
  const [draftedPlayers, setDraftedPlayers] = useState<Player[]>([]);
  const [draftPlayerIndex, setDraftPlayerIndex] = useState(0); // which drafted player we're pledging for
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [currentPledges, setCurrentPledges] = useState<PledgeMap>({});
  const [gamePledges, setGamePledges] = useState<GamePledges>({});
  const [opponentPledges, setOpponentPledges] = useState<GamePledges>({});
  const [editingExisting, setEditingExisting] = useState(false);

  // Fetch real stat-based salary costs from NBA.com
  const { players: costPlayersA } = usePlayerCosts(teamA.players);
  const { players: costPlayersB } = usePlayerCosts(teamB.players);

  // Build team configs with real costs applied
  const teamAWithCosts = { ...teamA, players: costPlayersA };
  const teamBWithCosts = { ...teamB, players: costPlayersB };

  // Live stats (active during live step)
  const teamConfig = selectedTeam
    ? (selectedTeam.slug === teamA.slug ? teamAWithCosts : teamBWithCosts)
    : teamAWithCosts;
  const isLiveOrDashboard = step === "live" || step === "dashboard" || step === "locked";
  const { liveStats, gameInfo, usingRealStats } = useLiveStats(
    gamePledges,
    isLiveOrDashboard,
    teamConfig
  );

  // The opponent's team config (the team user did NOT pick)
  const opponentTeamConfig = selectedTeam
    ? (selectedTeam.slug === teamA.slug ? teamBWithCosts : teamAWithCosts)
    : teamBWithCosts;

  // Simulation
  const simulation = useSimulation(
    gamePledges,
    opponentPledges,
    teamConfig,
    opponentTeamConfig,
    step === "simulation"
  );

  const gameTime = gameInfo?.startTime
    ? new Date(gameInfo.startTime)
    : FALLBACK_GAME_TIME;

  const dynamicGameLabel = gameInfo?.opponent
    ? `${teamConfig.shortName} vs. ${gameInfo.opponent}`
    : `${teamA.shortName} vs. ${teamB.shortName}`;

  // Salary cap
  const usedCap = draftedPlayers.reduce((sum, p) => sum + (p.cost ?? 0), 0);
  const remainingCap = SALARY_CAP - usedCap;

  // Handlers
  const handlePickSide = (team: TeamConfig) => {
    setSelectedTeam(team);
    setDraftedPlayers([]);
    setStep("draft");
  };

  const handleToggleDraft = (player: Player) => {
    setDraftedPlayers((prev) => {
      const exists = prev.some((p) => p.name === player.name);
      if (exists) {
        return prev.filter((p) => p.name !== player.name);
      }
      if ((player.cost ?? 0) > remainingCap) return prev;
      return [...prev, player];
    });
  };

  const handleStartPledging = () => {
    if (draftedPlayers.length === 0 || !selectedTeam) return;
    // Start pledging for the first drafted player
    setDraftPlayerIndex(0);
    const player = draftedPlayers[0];
    setSelectedPlayer(player);
    setCurrentPledges(
      emptyPledgeMap(selectedTeam.getPlayerStatCategories(player))
    );
    setEditingExisting(false);
    setStep("pledge");
  };

  const handleConfirm = () => {
    if (!selectedPlayer || !selectedTeam) return;
    setGamePledges((prev) => ({
      ...prev,
      [selectedPlayer.name]: currentPledges,
    }));

    // Move to next drafted player, or go to dashboard
    const nextIndex = draftPlayerIndex + 1;
    if (nextIndex < draftedPlayers.length) {
      const nextPlayer = draftedPlayers[nextIndex];
      setDraftPlayerIndex(nextIndex);
      setSelectedPlayer(nextPlayer);
      setCurrentPledges(
        emptyPledgeMap(selectedTeam.getPlayerStatCategories(nextPlayer))
      );
      setStep("pledge");
    } else {
      setSelectedPlayer(null);
      setCurrentPledges({});
      setStep("dashboard");
    }
  };

  const handleAddPlayer = () => {
    // In VS mode, go back to draft if not all players pledged
    const unpledged = draftedPlayers.filter(
      (p) => !gamePledges[p.name]
    );
    if (unpledged.length > 0) {
      const player = unpledged[0];
      setSelectedPlayer(player);
      setCurrentPledges(
        emptyPledgeMap(teamConfig.getPlayerStatCategories(player))
      );
      setEditingExisting(false);
      setStep("pledge");
    }
  };

  const handleEditPlayer = (playerName: string) => {
    if (!selectedTeam) return;
    const player = teamConfig.players.find((p) => p.name === playerName);
    if (!player || !gamePledges[playerName]) return;
    setSelectedPlayer(player);
    setCurrentPledges({ ...gamePledges[playerName] });
    setEditingExisting(true);
    setStep("pledge");
  };

  const handleRemovePlayer = (playerName: string) => {
    setGamePledges((prev) => {
      const next = { ...prev };
      delete next[playerName];
      return next;
    });
  };

  const handleBack = () => {
    if (step === "pledge") {
      if (editingExisting) {
        setSelectedPlayer(null);
        setEditingExisting(false);
        setStep("dashboard");
      } else if (Object.keys(gamePledges).length > 0) {
        setStep("dashboard");
      } else {
        setStep("draft");
      }
    } else if (step === "review") {
      setStep("pledge");
    }
  };

  const handleLockIn = () => setStep("locked");
  const handleStartGame = () => setStep("live");
  const handleEndGame = () => setStep("postgame");
  const handleStartSimulation = (finalPledges?: GamePledges) => {
    if (!selectedTeam) return;
    const pledgesToUse = finalPledges ?? gamePledges;

    // Generate opponent picks from the other team
    const oppConfig = opponentTeamConfig;
    const oppPicks = generateOpponentPicks(oppConfig, oppConfig.slug, SALARY_CAP, POOL);
    setOpponentPledges(oppPicks);
    setGamePledges(pledgesToUse);
    setSelectedPlayer(null);
    setStep("simulation");
  };
  const handleReset = () => {
    setStep("pickSide");
    setSelectedTeam(null);
    setDraftedPlayers([]);
    setSelectedPlayer(null);
    setCurrentPledges({});
    setGamePledges({});
    setOpponentPledges({});
    setEditingExisting(false);
  };

  const playerStatCategories = selectedPlayer && selectedTeam
    ? selectedTeam.getPlayerStatCategories(selectedPlayer)
    : teamConfig.statCategories;

  // Color wrapper
  const colors = selectedTeam?.colors ?? teamA.colors;

  return (
    <div
      style={{
        "--color-team-primary": colors.primary,
        "--color-team-secondary": colors.secondary,
      } as React.CSSProperties}
    >
      <main className="min-h-screen">
        {/* Header */}
        <header className="bg-gray-900 text-white py-4 px-4 shadow-lg">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider">
              VS Mode
            </p>
            <h1 className="text-2xl font-bold tracking-tight mt-1">
              <span style={{ color: teamA.colors.secondary !== "#FFFFFF" ? teamA.colors.secondary : teamA.colors.primary }}>
                {teamA.shortName}
              </span>
              <span className="text-gray-500 mx-2">vs</span>
              <span style={{ color: teamB.colors.secondary !== "#FFFFFF" ? teamB.colors.secondary : teamB.colors.primary }}>
                {teamB.shortName}
              </span>
            </h1>
            {/* Game time deadline */}
            {gameInfo ? (
              <div className="mt-2 inline-block bg-gray-800 rounded-full px-4 py-1">
                {gameInfo.isLive ? (
                  <span className="text-red-400 text-sm font-semibold flex items-center gap-1.5 justify-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    LIVE NOW
                  </span>
                ) : gameInfo.isFinal ? (
                  <span className="text-gray-400 text-sm font-semibold">
                    FINAL
                  </span>
                ) : (
                  <span className="text-amber-400 text-sm font-semibold">
                    Pledges lock at{" "}
                    {new Date(gameInfo.startTime).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-xs mt-1">Demo mode</p>
            )}
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-8">
          {step === "pickSide" && (
            <>
              <Link
                href="/"
                className="text-gray-500 text-sm hover:underline mb-6 block"
              >
                &larr; Back to games
              </Link>
              <VsTeamPicker
                homeTeam={teamB.bdlTeamId > teamA.bdlTeamId ? teamB : teamA}
                awayTeam={teamB.bdlTeamId > teamA.bdlTeamId ? teamA : teamB}
                onPickTeam={handlePickSide}
              />
            </>
          )}

          {step === "draft" && selectedTeam && (() => {
            // Compute total cap cost from all current pledges
            const totalCapCost = Object.entries(gamePledges).reduce((sum, [playerName, pledgeMap]) => {
              const dists = getPlayerStatDistributions(selectedTeam.slug, playerName);
              if (!dists) return sum;
              return sum + Object.entries(pledgeMap).reduce((s, [statKey, pledge]) => {
                if (!pledge.enabled || !dists[statKey]) return s;
                return s + BET_COST;
              }, 0);
            }, 0);
            const capRemaining = Math.round((SALARY_CAP - totalCapCost) * 10) / 10;

            return (
              <div className="space-y-6">
                <button
                  onClick={() => setStep("pickSide")}
                  className="text-gray-500 text-sm hover:underline flex items-center gap-1"
                >
                  &larr; Change team
                </button>

                <div className="text-center">
                  <h2 className="text-xl font-bold text-gray-800">
                    Build Your Lineup
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Tap a player to set stat targets. Each target costs cap points.
                  </p>
                </div>

                {/* Cap bar */}
                <div className="bg-white border-2 border-gray-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-gray-800">Salary Cap</h3>
                    <div className="text-right">
                      <span className={`text-2xl font-bold ${capRemaining < 10 ? "text-red-500" : "text-team-primary"}`}>
                        {capRemaining}
                      </span>
                      <span className="text-gray-400 text-sm"> / {SALARY_CAP} remaining</span>
                    </div>
                  </div>
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        capRemaining < 10 ? "bg-red-500" : capRemaining < 30 ? "bg-amber-500" : "bg-team-primary"
                      }`}
                      style={{ width: `${Math.min(100, ((SALARY_CAP - capRemaining) / SALARY_CAP) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Player list with expandable stat sliders */}
                <div className="space-y-3">
                  {teamConfig.players
                    .filter((p) => p.hasCharity)
                    .map((player) => {
                      const isExpanded = selectedPlayer?.name === player.name;
                      const playerPledges = gamePledges[player.name];
                      const dists = getPlayerStatDistributions(selectedTeam.slug, player.name);
                      const playerCats = selectedTeam.getPlayerStatCategories(player);

                      // Compute this player's total cap cost
                      const playerCapCost = playerPledges
                        ? Object.entries(playerPledges).reduce((s, [statKey, pledge]) => {
                            if (!pledge.enabled || !dists?.[statKey]) return s;
                            return s + BET_COST;
                          }, 0)
                        : 0;

                      // Count enabled stats
                      const enabledStats = playerPledges
                        ? Object.values(playerPledges).filter((p) => p.enabled).length
                        : 0;

                      return (
                        <div key={player.name} className="rounded-xl border-2 border-gray-200 bg-white overflow-hidden">
                          {/* Player header — clickable to expand */}
                          <button
                            onClick={() => {
                              if (isExpanded) {
                                setSelectedPlayer(null);
                              } else {
                                setSelectedPlayer(player);
                                // Initialize pledges for this player if not set
                                if (!gamePledges[player.name]) {
                                  setGamePledges((prev) => ({
                                    ...prev,
                                    [player.name]: Object.fromEntries(
                                      playerCats.map((c) => [c.key, { enabled: false, target: 0, pledgeAmount: 0 }])
                                    ),
                                  }));
                                }
                              }
                            }}
                            className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left"
                          >
                            {player.headshotPath && (
                              <div className={`relative w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 ${enabledStats > 0 ? "border-team-primary" : "border-gray-200"}`}>
                                <Image src={player.headshotPath} alt={player.name} fill className="object-cover object-center" sizes="48px" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-sm text-gray-900 truncate">{player.name}</h4>
                              <p className="text-xs text-gray-500 truncate">{player.charity}</p>
                            </div>
                            {playerCapCost > 0 && (
                              <span className="text-xs font-bold bg-team-primary text-white rounded-full px-2 py-0.5 shrink-0">
                                {Math.round(playerCapCost * 10) / 10} pts
                              </span>
                            )}
                            {enabledStats > 0 && (
                              <span className="text-xs text-gray-400 shrink-0">
                                {enabledStats} stat{enabledStats !== 1 ? "s" : ""}
                              </span>
                            )}
                            <span className={`text-gray-400 text-sm shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`}>
                              ▼
                            </span>
                          </button>

                          {/* Expanded: charity info + stat sliders */}
                          {isExpanded && (
                            <div className="border-t border-gray-200 p-4 space-y-4 bg-gray-50">
                              {/* Charity description */}
                              {player.charityDescription && (
                                <div className="bg-white rounded-lg border border-gray-200 p-3 flex gap-3 items-start">
                                  {player.charityLogoPath && (
                                    <Image src={player.charityLogoPath} alt={player.charity} width={28} height={28} className="rounded shrink-0 mt-0.5" />
                                  )}
                                  <div>
                                    <p className="text-xs font-semibold text-team-primary">{player.charity}</p>
                                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{player.charityDescription}</p>
                                  </div>
                                </div>
                              )}

                              {playerCats.map((stat) => {
                                const dist = dists?.[stat.key];
                                const pledge = gamePledges[player.name]?.[stat.key] ?? { enabled: false, target: 0, pledgeAmount: 0 };
                                const payout = pledge.enabled && dist ? interpolatePayout(pledge.target, dist.tiers) : (pledge.enabled ? 10 : 0);

                                return (
                                  <div key={stat.key} className={`rounded-lg border p-3 transition-all ${pledge.enabled ? "border-team-secondary bg-white" : "border-gray-200 bg-white"}`}>
                                    {/* Stat toggle */}
                                    <div className="flex items-center gap-2">
                                      <button
                                        onClick={() => {
                                          const newPledges = { ...gamePledges[player.name] };
                                          newPledges[stat.key] = {
                                            ...pledge,
                                            enabled: !pledge.enabled,
                                            target: !pledge.enabled ? Math.round(dist?.mean ?? 10) : pledge.target,
                                          };
                                          setGamePledges((prev) => ({ ...prev, [player.name]: newPledges }));
                                        }}
                                        className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${pledge.enabled ? "bg-team-secondary" : "bg-gray-300"}`}
                                      >
                                        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${pledge.enabled ? "translate-x-4" : ""}`} />
                                      </button>
                                      <span>{stat.icon}</span>
                                      <span className="font-semibold text-sm text-gray-800">{stat.label}</span>
                                      {pledge.enabled && (
                                        <span className={`ml-auto text-xs font-bold text-white rounded-full px-2 py-0.5 ${
                                          payout <= 7 ? "bg-gray-500" : payout <= 12 ? "bg-blue-500" : payout <= 35 ? "bg-purple-600" : "bg-amber-500"
                                        }`}>
                                          {payout}x payout
                                        </span>
                                      )}
                                      {!pledge.enabled && dist && (
                                        <span className="ml-auto text-xs text-gray-400">
                                          avg {dist.mean}
                                        </span>
                                      )}
                                    </div>

                                    {/* Slider + histogram when enabled */}
                                    {pledge.enabled && dist && (
                                      <div className="mt-3 space-y-2">
                                        <StatSlider
                                          value={pledge.target}
                                          min={Math.max(1, dist.min)}
                                          max={dist.max}
                                          tiers={dist.tiers}
                                          onChange={(val) => {
                                            const newPledges = { ...gamePledges[player.name] };
                                            newPledges[stat.key] = { ...pledge, target: val };
                                            setGamePledges((prev) => ({ ...prev, [player.name]: newPledges }));
                                          }}
                                        />
                                        <StatHistogram
                                          bins={dist.histogram}
                                          min={dist.min}
                                          max={dist.max}
                                          currentValue={pledge.target}
                                          tiers={dist.tiers}
                                        />
                                      </div>
                                    )}
                                    {pledge.enabled && !dist && (
                                      <div className="mt-3">
                                        <input
                                          type="number"
                                          min={1}
                                          value={pledge.target || ""}
                                          onChange={(e) => {
                                            const newPledges = { ...gamePledges[player.name] };
                                            newPledges[stat.key] = { ...pledge, target: Number(e.target.value) };
                                            setGamePledges((prev) => ({ ...prev, [player.name]: newPledges }));
                                          }}
                                          placeholder="Target"
                                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:border-team-primary focus:outline-none"
                                        />
                                        <p className="text-[10px] text-gray-400 mt-1">Stats loading — slider available soon</p>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}

                              {/* Lock In Player button */}
                              <button
                                onClick={() => setSelectedPlayer(null)}
                                className="w-full bg-team-primary text-white font-semibold py-2.5 rounded-lg hover:brightness-110 transition-all text-sm"
                              >
                                {enabledStats > 0
                                  ? `Lock In ${player.name.split(" ").pop()} (${Math.round(playerCapCost * 10) / 10} pts)`
                                  : "Done"}
                              </button>
                            </div>
                          )}

                          {/* Collapsed summary when player has pledges but isn't expanded */}
                          {!isExpanded && enabledStats > 0 && playerPledges && (
                            <div className="border-t border-gray-100 px-3 py-2 bg-gray-50 flex flex-wrap gap-1">
                              {playerCats.filter((c) => playerPledges[c.key]?.enabled).map((stat) => {
                                const dist = dists?.[stat.key];
                                const statPayout = dist ? interpolatePayout(playerPledges[stat.key].target, dist.tiers) : 0;
                                return (
                                  <span key={stat.key} className="text-[10px] bg-gray-200 text-gray-600 rounded-full px-2 py-0.5">
                                    {stat.icon} {playerPledges[stat.key].target}+ ({statPayout}x)
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>

                {/* Summary + proceed */}
                {(() => {
                  const hasAnyEnabled = Object.values(gamePledges).some((pm) =>
                    Object.values(pm).some((p) => p.enabled && p.target > 0)
                  );
                  // Number of bets placed
                  const numBets = totalCapCost / BET_COST;
                  // Total potential payout if ALL bets hit
                  const totalPotentialPayout = Object.entries(gamePledges).reduce((sum, [playerName, pledgeMap]) => {
                    const dists = getPlayerStatDistributions(selectedTeam.slug, playerName);
                    if (!dists) return sum;
                    return sum + Object.entries(pledgeMap).reduce((s, [statKey, pledge]) => {
                      if (!pledge.enabled || !dists[statKey]) return s;
                      return s + interpolatePayout(pledge.target, dists[statKey].tiers);
                    }, 0);
                  }, 0);

                  // pledgeAmount = payout value (what you score if the target hits)
                  const computePledgeAmounts = (pledges: GamePledges, teamSlug: string): GamePledges => {
                    const updated = { ...pledges };
                    for (const [playerName, pledgeMap] of Object.entries(updated)) {
                      const dists = getPlayerStatDistributions(teamSlug, playerName);
                      const newMap = { ...pledgeMap };
                      for (const [statKey, pledge] of Object.entries(newMap)) {
                        if (pledge.enabled && dists?.[statKey]) {
                          const payout = interpolatePayout(pledge.target, dists[statKey].tiers);
                          newMap[statKey] = { ...pledge, pledgeAmount: payout };
                        }
                      }
                      updated[playerName] = newMap;
                    }
                    return updated;
                  };

                  const handleProceed = () => {
                    if (!selectedTeam) return;
                    setGamePledges(computePledgeAmounts(gamePledges, selectedTeam.slug));
                    setSelectedPlayer(null);
                    setStep("dashboard");
                  };

                  return (
                    <>
                      <div className="bg-gray-50 rounded-xl p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-500">Bets placed</p>
                            <p className="text-2xl font-bold text-team-primary">{numBets} / {SALARY_CAP / BET_COST}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Cap used</p>
                            <p className="text-lg font-bold text-gray-700">
                              {totalCapCost} / {SALARY_CAP}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Max payout</p>
                            <p className="text-lg font-bold text-green-600">
                              {totalPotentialPayout}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <button
                          onClick={() => {
                            if (!selectedTeam) return;
                            handleStartSimulation(computePledgeAmounts(gamePledges, selectedTeam.slug));
                          }}
                          disabled={!hasAnyEnabled}
                          className={`w-full font-bold text-lg py-4 rounded-xl shadow-lg transition-all ${
                            hasAnyEnabled
                              ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:brightness-110"
                              : "bg-gray-200 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          Start Simulation
                        </button>
                        <button
                          onClick={handleProceed}
                          disabled={!hasAnyEnabled}
                          className={`w-full font-semibold py-3 rounded-xl border-2 transition-all ${
                            hasAnyEnabled
                              ? "border-team-primary text-team-primary hover:bg-gray-50"
                              : "border-gray-200 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          Review & Lock In (Real Game)
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            );
          })()}

          {step === "pledge" && selectedPlayer && selectedTeam && (() => {
            const distributions = getPlayerStatDistributions(selectedTeam.slug, selectedPlayer.name);
            return (
              <StatPledgeForm
                player={selectedPlayer}
                pledges={currentPledges}
                statCategories={playerStatCategories}
                statDistributions={distributions ?? undefined}
                onChange={setCurrentPledges}
                onSubmit={() => setStep("review")}
                onBack={handleBack}
                backLabel={editingExisting ? "Back to Dashboard" : "Back"}
              />
            );
          })()}

          {step === "review" && selectedPlayer && (
            <PledgeSummary
              player={selectedPlayer}
              pledges={currentPledges}
              statCategories={playerStatCategories}
              onBack={handleBack}
              onConfirm={handleConfirm}
              confirmLabel={
                editingExisting
                  ? "Save Changes"
                  : draftPlayerIndex < draftedPlayers.length - 1
                  ? `Next Player (${draftPlayerIndex + 1}/${draftedPlayers.length})`
                  : "Add to Game"
              }
            />
          )}

          {step === "dashboard" && (
            <GameDashboard
              gamePledges={gamePledges}
              teamConfig={teamConfig}
              gameTime={gameTime}
              gameLabel={dynamicGameLabel}
              pool={POOL}
              opponentName={opponentName}
              onAddPlayer={handleAddPlayer}
              onEditPlayer={handleEditPlayer}
              onRemovePlayer={handleRemovePlayer}
              onLockIn={handleLockIn}
            />
          )}

          {step === "locked" && (
            <LockedConfirmation
              gamePledges={gamePledges}
              teamConfig={teamConfig}
              onStartOver={handleReset}
              onStartGame={handleStartGame}
            />
          )}

          {step === "live" && (
            <>
              {usingRealStats ? (
                <div className="bg-green-100 border border-green-300 rounded-lg px-4 py-2 text-sm text-green-800 text-center mb-2">
                  Using live stats from BallDontLie API
                </div>
              ) : (
                <div className="bg-amber-100 border border-amber-300 rounded-lg px-4 py-2 text-sm text-amber-800 text-center mb-2">
                  Using simulated stats (live API unavailable)
                </div>
              )}
              <LiveGameTracker
                gamePledges={gamePledges}
                liveStats={liveStats}
                teamConfig={{
                  ...teamConfig,
                  gameLabel: dynamicGameLabel,
                }}
              />
              <div className="mt-6">
                <button
                  onClick={handleEndGame}
                  className="w-full bg-red-600 text-white font-bold text-lg py-4 rounded-xl hover:bg-red-700 shadow-lg transition-all"
                >
                  End Game — View Donation Summary
                </button>
              </div>
            </>
          )}

          {step === "simulation" && selectedTeam && (
            <SimulationView
              userPledges={gamePledges}
              opponentPledges={opponentPledges}
              userTeamConfig={teamConfig}
              opponentTeamConfig={opponentTeamConfig}
              simulation={simulation}
              pool={POOL}
              opponentName={opponentName}
              onComplete={() => setStep("postgame")}
            />
          )}

          {step === "postgame" && simulation.isComplete && selectedTeam ? (
            <SimulationResults
              userPledges={gamePledges}
              opponentPledges={opponentPledges}
              userTeamConfig={teamConfig}
              opponentTeamConfig={opponentTeamConfig}
              simulation={simulation}
              pool={POOL}
              opponentName={opponentName}
              onStartOver={handleReset}
            />
          ) : step === "postgame" && (
            <PostGameDonation
              gamePledges={gamePledges}
              liveStats={liveStats}
              teamConfig={teamConfig}
              onStartOver={handleReset}
            />
          )}
        </div>
      </main>
    </div>
  );
}
