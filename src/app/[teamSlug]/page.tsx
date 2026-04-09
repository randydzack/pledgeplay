"use client";

import { useState, use } from "react";
import { notFound } from "next/navigation";
import {
  Player,
  PledgeMap,
  GamePledges,
  emptyPledgeMap,
} from "@/data/types";
import { TEAMS } from "@/data/teams";
import PlayerCard from "@/components/PlayerCard";
import StatPledgeForm from "@/components/StatPledgeForm";
import PledgeSummary from "@/components/PledgeSummary";
import GameDashboard from "@/components/GameDashboard";
import LockedConfirmation from "@/components/LockedConfirmation";
import LiveGameTracker from "@/components/LiveGameTracker";
import PostGameDonation from "@/components/PostGameDonation";
import { useLiveStats } from "@/hooks/useLiveStats";

type Step = "select" | "pledge" | "review" | "dashboard" | "locked" | "live" | "postgame";

const FALLBACK_GAME_TIME = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

export default function TeamPage({ params }: { params: Promise<{ teamSlug: string }> }) {
  const { teamSlug } = use(params);
  const teamConfig = TEAMS[teamSlug];
  if (!teamConfig) notFound();

  const [step, setStep] = useState<Step>("select");
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [currentPledges, setCurrentPledges] = useState<PledgeMap>(() =>
    emptyPledgeMap(teamConfig.statCategories)
  );
  const [gamePledges, setGamePledges] = useState<GamePledges>({});
  const [editingExisting, setEditingExisting] = useState(false);

  // Live stats: uses real API when available, falls back to simulation
  const isLiveOrDashboard = step === "live" || step === "dashboard" || step === "locked";
  const { liveStats, gameInfo, usingRealStats } = useLiveStats(
    gamePledges,
    isLiveOrDashboard,
    teamConfig
  );

  // Derive game time from real data or fallback
  const gameTime = gameInfo?.startTime
    ? new Date(gameInfo.startTime)
    : FALLBACK_GAME_TIME;

  // Dynamic game label when we have real opponent info
  const dynamicGameLabel = gameInfo?.opponent
    ? `${teamConfig.shortName} vs. ${gameInfo.opponent}`
    : teamConfig.gameLabel;

  // Get the stat categories for the currently selected player
  const selectedPlayerStats = selectedPlayer
    ? teamConfig.getPlayerStatCategories(selectedPlayer)
    : teamConfig.statCategories;

  const handleSelectPlayer = (player: Player) => {
    setSelectedPlayer(player);
    setCurrentPledges(emptyPledgeMap(teamConfig.getPlayerStatCategories(player)));
    setEditingExisting(false);
    setStep("pledge");
  };

  const handleConfirm = () => {
    if (!selectedPlayer) return;
    setGamePledges((prev) => ({
      ...prev,
      [selectedPlayer.name]: currentPledges,
    }));
    setSelectedPlayer(null);
    setCurrentPledges(emptyPledgeMap(teamConfig.statCategories));
    setEditingExisting(false);
    setStep("dashboard");
  };

  const handleAddPlayer = () => {
    setSelectedPlayer(null);
    setCurrentPledges(emptyPledgeMap(teamConfig.statCategories));
    setEditingExisting(false);
    setStep("select");
  };

  const handleEditPlayer = (playerName: string) => {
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

  const handleLockIn = () => setStep("locked");
  const handleStartGame = () => setStep("live");
  const handleEndGame = () => setStep("postgame");

  const handleBack = () => {
    if (step === "pledge") {
      if (editingExisting) {
        setSelectedPlayer(null);
        setCurrentPledges(emptyPledgeMap(teamConfig.statCategories));
        setEditingExisting(false);
        setStep("dashboard");
      } else {
        setStep("select");
        setSelectedPlayer(null);
      }
    } else if (step === "review") {
      setStep("pledge");
    }
  };

  const handleReset = () => {
    setStep("select");
    setSelectedPlayer(null);
    setCurrentPledges(emptyPledgeMap(teamConfig.statCategories));
    setGamePledges({});
    setEditingExisting(false);
  };

  const alreadyPledged = new Set(Object.keys(gamePledges));
  const playersWithCharity = teamConfig.players.filter((p) => p.hasCharity);
  const availablePlayers = playersWithCharity.filter(
    (p) => !alreadyPledged.has(p.name)
  );
  const playersWithoutCharity = teamConfig.players.filter((p) => !p.hasCharity);
  const showStepIndicator = ["select", "pledge", "review"].includes(step);

  return (
    <div
      style={{
        "--color-team-primary": teamConfig.colors.primary,
        "--color-team-secondary": teamConfig.colors.secondary,
      } as React.CSSProperties}
    >
      <main className="min-h-screen">
        {/* Header */}
        <header className="bg-team-primary text-white py-6 px-4 shadow-lg">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl font-bold tracking-tight">
              Fantasy For Good
            </h1>
            <p className="text-team-secondary mt-1 text-sm font-medium">
              {teamConfig.name} — Pledge to charity based on player performance
            </p>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-8">
          {showStepIndicator && (
            <div className="flex items-center justify-center gap-2 mb-8">
              {(["select", "pledge", "review"] as const).map((s, i) => {
                const stepOrder = ["select", "pledge", "review"];
                const currentIndex = stepOrder.indexOf(step);
                const thisIndex = stepOrder.indexOf(s);
                const isActive = step === s;
                const isPast = currentIndex > thisIndex;
                return (
                  <div key={s} className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                      isActive ? "bg-team-secondary text-team-primary" : isPast ? "bg-team-primary text-white" : "bg-gray-200 text-gray-500"
                    }`}>
                      {i + 1}
                    </div>
                    <span className={`text-sm hidden sm:inline ${isActive ? "font-bold text-team-primary" : "text-gray-400"}`}>
                      {s === "select" ? "Player" : s === "pledge" ? "Pledges" : "Review"}
                    </span>
                    {i < 2 && <div className="w-8 h-0.5 bg-gray-200 mx-1" />}
                  </div>
                );
              })}
            </div>
          )}

          {step === "select" && (
            <div className="space-y-6">
              {Object.keys(gamePledges).length > 0 && (
                <button onClick={() => setStep("dashboard")} className="text-team-primary text-sm hover:underline flex items-center gap-1">
                  &larr; Back to Dashboard
                </button>
              )}
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-1">Choose a player</h2>
                <p className="text-sm text-gray-500">
                  {alreadyPledged.size > 0
                    ? `Select another player to pledge for. ${alreadyPledged.size} player${alreadyPledged.size !== 1 ? "s" : ""} already added.`
                    : `Select a ${teamConfig.name} player to pledge for.`}
                </p>
              </div>
              {availablePlayers.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {availablePlayers.map((player) => (
                    <PlayerCard key={player.name} player={player} isSelected={selectedPlayer?.name === player.name} onSelect={handleSelectPlayer} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-lg font-semibold">All players have been pledged!</p>
                  <button onClick={() => setStep("dashboard")} className="mt-3 text-team-primary hover:underline font-semibold">Go to Dashboard</button>
                </div>
              )}
              {playersWithoutCharity.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-2">No charity linked yet</h3>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {playersWithoutCharity.map((player) => (
                      <PlayerCard key={player.name} player={player} isSelected={false} onSelect={() => {}} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === "pledge" && selectedPlayer && (
            <StatPledgeForm
              player={selectedPlayer}
              pledges={currentPledges}
              statCategories={selectedPlayerStats}
              onChange={setCurrentPledges}
              onSubmit={() => setStep("review")}
              onBack={handleBack}
              backLabel={editingExisting ? "Back to Dashboard" : "Change player"}
            />
          )}

          {step === "review" && selectedPlayer && (
            <PledgeSummary
              player={selectedPlayer}
              pledges={currentPledges}
              statCategories={selectedPlayerStats}
              onBack={handleBack}
              onConfirm={handleConfirm}
              confirmLabel={editingExisting ? "Save Changes" : "Add to Game"}
            />
          )}

          {step === "dashboard" && (
            <GameDashboard
              gamePledges={gamePledges}
              teamConfig={teamConfig}
              gameTime={gameTime}
              gameLabel={dynamicGameLabel}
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
              {/* Real vs simulated indicator */}
              {usingRealStats ? (
                <div className="bg-green-100 border border-green-300 rounded-lg px-4 py-2 text-sm text-green-800 text-center mb-2">
                  Using live stats from BallDontLie API
                </div>
              ) : (
                <div className="bg-amber-100 border border-amber-300 rounded-lg px-4 py-2 text-sm text-amber-800 text-center mb-2">
                  Using simulated stats (live API unavailable)
                </div>
              )}
              <LiveGameTracker gamePledges={gamePledges} liveStats={liveStats} teamConfig={{...teamConfig, gameLabel: dynamicGameLabel}} />
              <div className="mt-6">
                <button onClick={handleEndGame} className="w-full bg-red-600 text-white font-bold text-lg py-4 rounded-xl hover:bg-red-700 shadow-lg transition-all">
                  End Game — View Donation Summary
                </button>
              </div>
            </>
          )}

          {step === "postgame" && (
            <PostGameDonation gamePledges={gamePledges} liveStats={liveStats} teamConfig={teamConfig} onStartOver={handleReset} />
          )}
        </div>
      </main>
    </div>
  );
}
