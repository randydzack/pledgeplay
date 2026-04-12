"use client";

import Image from "next/image";
import { Player, StatCategory, PledgeMap } from "@/data/types";

interface PledgeSummaryProps {
  player: Player;
  pledges: PledgeMap;
  statCategories: StatCategory[];
  onBack: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
}

export default function PledgeSummary({
  player,
  pledges,
  statCategories,
  onBack,
  onConfirm,
  confirmLabel = "Confirm Pledge",
}: PledgeSummaryProps) {
  const activePledges = statCategories.filter((s) => pledges[s.key]?.enabled);
  const total = activePledges.reduce(
    (sum, s) => sum + pledges[s.key].pledgeAmount,
    0
  );

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="text-team-primary text-sm hover:underline flex items-center gap-1"
      >
        &larr; Edit pledges
      </button>

      <div className="bg-white border-2 border-team-secondary rounded-xl overflow-hidden">
        {/* Header */}
        <div className="bg-team-primary p-6 text-white flex flex-col items-center">
          <h2 className="text-2xl font-bold mb-3">Pledge Summary</h2>
          {player.headshotPath && (
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-3 border-team-secondary mb-3">
              <Image
                src={player.headshotPath}
                alt={player.name}
                fill
                className="object-cover object-top"
                sizes="96px"
              />
            </div>
          )}
          <p className="text-team-secondary font-semibold text-lg">{player.name}</p>
          <div className="flex items-center gap-2 mt-1">
            {player.charityLogoPath && (
              <Image
                src={player.charityLogoPath}
                alt={player.charity}
                width={18}
                height={18}
                className="rounded shrink-0"
              />
            )}
            <a
              href={player.charityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-200 hover:underline"
            >
              Benefiting: {player.charity}
            </a>
          </div>
        </div>

        {/* Pledge lines */}
        <div className="divide-y divide-gray-100">
          {activePledges.map((stat) => {
            const p = pledges[stat.key];
            return (
              <div
                key={stat.key}
                className="px-6 py-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{stat.icon}</span>
                  <div>
                    <p className="font-semibold text-gray-800">{stat.label}</p>
                    <p className="text-sm text-gray-500">
                      Target: {p.target}+
                    </p>
                  </div>
                </div>
                <p className="text-lg font-bold text-team-primary">
                  ${p.pledgeAmount.toFixed(2)}
                </p>
              </div>
            );
          })}
        </div>

        {/* Total */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t-2 border-team-secondary">
          <p className="font-bold text-gray-800 text-lg">Max Total Pledge</p>
          <p className="text-2xl font-bold text-team-primary">
            ${total.toFixed(2)}
          </p>
        </div>
      </div>

      <button
        onClick={onConfirm}
        className="w-full bg-team-secondary text-team-primary font-bold text-lg py-4 rounded-xl hover:brightness-110 shadow-lg transition-all"
      >
        {confirmLabel}
      </button>
    </div>
  );
}
