"use client";

import { TeamConfig } from "@/data/types";

interface VsTeamPickerProps {
  homeTeam: TeamConfig;
  awayTeam: TeamConfig;
  onPickTeam: (team: TeamConfig) => void;
}

export default function VsTeamPicker({
  homeTeam,
  awayTeam,
  onPickTeam,
}: VsTeamPickerProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Pick Your Side</h2>
        <p className="text-gray-500 mt-1">
          Choose a team to build your roster from
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[awayTeam, homeTeam].map((team) => (
          <button
            key={team.slug}
            onClick={() => onPickTeam(team)}
            className="rounded-xl border-3 p-6 text-center transition-all hover:scale-[1.03] hover:shadow-lg"
            style={{
              borderColor: team.colors.primary,
              backgroundColor: team.colors.primary + "10",
            }}
          >
            <div
              className="text-4xl font-black mb-2"
              style={{ color: team.colors.primary }}
            >
              {team.sport === "basketball" ? "🏀" : "⚾"}
            </div>
            <h3
              className="text-xl font-bold"
              style={{ color: team.colors.primary }}
            >
              {team.shortName}
            </h3>
            <p className="text-gray-500 text-sm mt-1">
              {team.players.length} players
            </p>
          </button>
        ))}
      </div>

      <div className="text-center">
        <p className="text-xs text-gray-400">
          {awayTeam.shortName} @ {homeTeam.shortName}
        </p>
      </div>
    </div>
  );
}
