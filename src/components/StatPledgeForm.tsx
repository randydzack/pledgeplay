"use client";

import Image from "next/image";
import { Player, StatCategory, PledgeMap } from "@/data/types";
import { StatDistribution, interpolateCost } from "@/data/stats-cache";
import StatSlider from "./StatSlider";
import StatHistogram from "./StatHistogram";

interface StatPledgeFormProps {
  player: Player;
  pledges: PledgeMap;
  statCategories: StatCategory[];
  statDistributions?: Record<string, StatDistribution>;
  onChange: (pledges: PledgeMap) => void;
  onSubmit: () => void;
  onBack: () => void;
  backLabel?: string;
}

export default function StatPledgeForm({
  player,
  pledges,
  statCategories,
  statDistributions,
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
    const current = pledges[key];
    const updated = { ...current, [field]: value };

    // When enabling a stat with distributions, initialize target to mean
    if (field === "enabled" && value === true && statDistributions?.[key]) {
      updated.target = Math.round(statDistributions[key].mean);
    }

    onChange({ ...pledges, [key]: updated });
  };

  const totalPledge = Object.values(pledges)
    .filter((p) => p.enabled)
    .reduce((sum, p) => sum + p.pledgeAmount, 0);

  // Compute total cap cost from distributions
  const totalCapCost = statCategories.reduce((sum, stat) => {
    const pledge = pledges[stat.key];
    const dist = statDistributions?.[stat.key];
    if (!pledge?.enabled || !dist) return sum;
    return sum + interpolateCost(pledge.target, dist.tiers);
  }, 0);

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
          {statDistributions
            ? "Slide to set a target. Higher targets cost more cap points but are harder to hit."
            : "Toggle a stat, set the target, and choose how much you'll pledge if the player hits it."}
        </p>

        {statCategories.map((stat) => {
          const pledge = pledges[stat.key];
          const dist = statDistributions?.[stat.key];
          const dynamicCost =
            pledge?.enabled && dist
              ? interpolateCost(pledge.target, dist.tiers)
              : null;

          return (
            <div
              key={stat.key}
              className={`rounded-lg border-2 p-4 transition-all ${
                pledge.enabled
                  ? "border-team-secondary bg-amber-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              {/* Toggle row */}
              <div className="flex items-center gap-3">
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
                {/* Dynamic cost badge */}
                {dynamicCost !== null && (
                  <span
                    className={`ml-auto text-xs font-bold text-white rounded-full px-2 py-0.5 ${
                      dynamicCost <= 1.5
                        ? "bg-green-500"
                        : dynamicCost <= 2.5
                        ? "bg-amber-500"
                        : dynamicCost <= 3.5
                        ? "bg-orange-500"
                        : "bg-red-500"
                    }`}
                  >
                    {dynamicCost} pts
                  </span>
                )}
              </div>

              {/* Distribution info when not enabled */}
              {!pledge.enabled && dist && (
                <p className="text-xs text-gray-400 ml-[52px] mt-1">
                  Avg: {dist.mean} | SD: &plusmn;{dist.stdDev}
                </p>
              )}

              {/* Expanded content when enabled */}
              {pledge.enabled && (
                <div className="mt-3 ml-[52px] space-y-3">
                  {/* Slider + histogram (when distributions available) */}
                  {dist ? (
                    <div>
                      <label className="text-xs text-gray-500 font-medium block mb-2">
                        Target
                      </label>
                      <StatSlider
                        value={pledge.target}
                        min={Math.max(0, dist.min)}
                        max={dist.max}
                        tiers={dist.tiers}
                        step={stat.key === "minutes" ? 1 : 1}
                        onChange={(val) =>
                          updatePledge(stat.key, "target", val)
                        }
                      />
                      <div className="mt-1">
                        <StatHistogram
                          bins={dist.histogram}
                          min={dist.min}
                          max={dist.max}
                          currentValue={pledge.target}
                          tiers={dist.tiers}
                        />
                      </div>
                    </div>
                  ) : (
                    /* Fallback: number input */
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
                  )}

                  {/* Pledge amount */}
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
      <div className="bg-gray-50 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-500">Max total pledge</p>
            <p className="text-3xl font-bold text-team-primary">
              ${totalPledge.toFixed(2)}
            </p>
          </div>
          {statDistributions && totalCapCost > 0 && (
            <div className="text-right">
              <p className="text-sm text-gray-500">Cap cost</p>
              <p className="text-2xl font-bold text-gray-700">
                {Math.round(totalCapCost * 10) / 10} pts
              </p>
            </div>
          )}
        </div>
        <button
          onClick={onSubmit}
          disabled={!hasAnyPledge}
          className={`w-full px-6 py-3 rounded-lg font-bold text-lg transition-all ${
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
