"use client";

import Image from "next/image";
import { Player, StatCategory, PledgeMap } from "@/data/types";

interface StatPledgeFormProps {
  player: Player;
  pledges: PledgeMap;
  statCategories: StatCategory[];
  onChange: (pledges: PledgeMap) => void;
  onSubmit: () => void;
  onBack: () => void;
  backLabel?: string;
}

export default function StatPledgeForm({
  player,
  pledges,
  statCategories,
  onChange,
  onSubmit,
  onBack,
  backLabel = "Change player",
}: StatPledgeFormProps) {
  const updatePledge = (
    key: string,
    field: "enabled" | "target" | "pledgeAmount",
    value: boolean | number
  ) => {
    onChange({
      ...pledges,
      [key]: { ...pledges[key], [field]: value },
    });
  };

  const totalPledge = Object.values(pledges)
    .filter((p) => p.enabled)
    .reduce((sum, p) => sum + p.pledgeAmount, 0);

  const hasAnyPledge = Object.values(pledges).some(
    (p) => p.enabled && p.target > 0 && p.pledgeAmount > 0
  );

  return (
    <div className="space-y-6">
      {/* Player header */}
      <div className="bg-team-primary rounded-xl p-5 text-white">
        <button
          onClick={onBack}
          className="text-team-secondary text-sm mb-3 hover:underline flex items-center gap-1"
        >
          &larr; {backLabel}
        </button>
        <div className="flex items-center gap-4">
          {player.headshotPath && (
            <div className="relative w-20 h-20 rounded-full overflow-hidden shrink-0 border-2 border-team-secondary">
              <Image
                src={player.headshotPath}
                alt={player.name}
                fill
                className="object-cover object-top"
                sizes="80px"
              />
            </div>
          )}
          <div>
            <h2 className="text-2xl font-bold">{player.name}</h2>
            <a
              href={player.charityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-team-secondary hover:underline text-sm font-semibold"
            >
              {player.charity} &rarr;
            </a>
          </div>
        </div>
        {/* Charity description */}
        {player.charityDescription && (
          <div className="mt-3 bg-white/10 rounded-lg px-4 py-3">
            <p className="text-sm text-blue-100 leading-relaxed">
              {player.charityDescription}
            </p>
          </div>
        )}
      </div>

      {/* Stat rows */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">
          Set your stat pledges
        </h3>
        <p className="text-sm text-gray-500">
          Toggle a stat, set the target, and choose how much you&apos;ll pledge
          if the player hits it.
        </p>

        {statCategories.map((stat) => {
          const pledge = pledges[stat.key];
          return (
            <div
              key={stat.key}
              className={`rounded-lg border-2 p-4 transition-all ${
                pledge.enabled
                  ? "border-team-secondary bg-amber-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <button
                  onClick={() =>
                    updatePledge(stat.key, "enabled", !pledge.enabled)
                  }
                  className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${
                    pledge.enabled ? "bg-team-secondary" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      pledge.enabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
                <span className="text-lg">{stat.icon}</span>
                <span className="font-semibold text-gray-800">
                  {stat.label}
                </span>
              </div>

              {pledge.enabled && (
                <div className="grid grid-cols-2 gap-4 ml-[52px]">
                  <div>
                    <label className="text-xs text-gray-500 font-medium block mb-1">
                      Target
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={pledge.target || ""}
                      onChange={(e) =>
                        updatePledge(
                          stat.key,
                          "target",
                          Number(e.target.value)
                        )
                      }
                      placeholder="e.g. 25"
                      className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:border-team-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 font-medium block mb-1">
                      Pledge ($)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-400">
                        $
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={5}
                        value={pledge.pledgeAmount || ""}
                        onChange={(e) =>
                          updatePledge(
                            stat.key,
                            "pledgeAmount",
                            Number(e.target.value)
                          )
                        }
                        placeholder="e.g. 50"
                        className="w-full border-2 border-gray-200 rounded-lg pl-7 pr-3 py-2 text-gray-900 focus:border-team-primary focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Total + submit */}
      <div className="bg-gray-50 rounded-xl p-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">Max total pledge</p>
          <p className="text-3xl font-bold text-team-primary">
            ${totalPledge.toLocaleString()}
          </p>
        </div>
        <button
          onClick={onSubmit}
          disabled={!hasAnyPledge}
          className={`px-6 py-3 rounded-lg font-bold text-lg transition-all ${
            hasAnyPledge
              ? "bg-team-secondary text-team-primary hover:brightness-110 shadow-md"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          Review Pledge
        </button>
      </div>
    </div>
  );
}
