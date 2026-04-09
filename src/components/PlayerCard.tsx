"use client";

import Image from "next/image";
import { Player } from "@/data/types";

interface PlayerCardProps {
  player: Player;
  isSelected: boolean;
  onSelect: (player: Player) => void;
}

export default function PlayerCard({
  player,
  isSelected,
  onSelect,
}: PlayerCardProps) {
  return (
    <button
      onClick={() => player.hasCharity && onSelect(player)}
      disabled={!player.hasCharity}
      className={`
        w-full text-left rounded-xl p-4 transition-all duration-200 border-2 overflow-hidden
        ${
          isSelected
            ? "border-team-secondary bg-team-primary text-white shadow-lg scale-[1.02]"
            : player.hasCharity
            ? "border-gray-200 bg-white hover:border-team-secondary hover:shadow-md cursor-pointer"
            : "border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed"
        }
      `}
    >
      <div className="flex items-center gap-3">
        {/* Player headshot */}
        {player.headshotPath ? (
          <div
            className={`relative w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 ${
              isSelected ? "border-team-secondary" : "border-gray-200"
            }`}
          >
            <Image
              src={player.headshotPath}
              alt={player.name}
              fill
              className="object-cover object-center"
              sizes="64px"
            />
          </div>
        ) : (
          <div
            className={`w-16 h-16 rounded-full shrink-0 flex items-center justify-center text-2xl ${
              isSelected
                ? "bg-team-secondary/20 border-2 border-team-secondary"
                : "bg-gray-100 border-2 border-gray-200"
            }`}
          >
            🏀
          </div>
        )}

        {/* Player info */}
        <div className="min-w-0 flex-1">
          <h3
            className={`font-bold text-lg truncate ${
              isSelected ? "text-white" : "text-gray-900"
            }`}
          >
            {player.name}
          </h3>
          {player.hasCharity ? (
            <p
              className={`text-sm mt-1 leading-tight ${
                isSelected ? "text-team-secondary" : "text-team-primary"
              }`}
            >
              {player.charity}
            </p>
          ) : (
            <p className="text-sm mt-1 text-gray-400 italic">
              No charity linked
            </p>
          )}
        </div>

        {/* Selected checkmark */}
        {isSelected && (
          <span className="text-team-secondary text-xl shrink-0">&#10003;</span>
        )}
      </div>
    </button>
  );
}
