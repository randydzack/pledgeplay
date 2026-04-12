"use client";

import { StatTier } from "@/data/stats-cache";
import { interpolatePayout } from "@/data/stats-cache";

interface StatSliderProps {
  value: number;
  min: number;
  max: number;
  tiers: StatTier[];
  step?: number;
  onChange: (value: number) => void;
}

export default function StatSlider({
  value,
  min,
  max,
  tiers,
  step = 1,
  onChange,
}: StatSliderProps) {
  const range = max - min || 1;
  const payout = interpolatePayout(value, tiers);

  // Position a tier tick as percentage of slider
  const tierPct = (threshold: number) =>
    Math.max(0, Math.min(100, ((threshold - min) / range) * 100));

  // Color for payout badge — higher payout = more exciting color
  const payoutColor =
    payout <= 7
      ? "bg-gray-500"
      : payout <= 12
      ? "bg-blue-500"
      : payout <= 35
      ? "bg-purple-600"
      : "bg-amber-500";

  return (
    <div className="space-y-1">
      {/* Value + payout display */}
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-gray-900">{value}+</span>
        <span
          className={`text-xs font-bold text-white rounded-full px-2.5 py-0.5 ${payoutColor}`}
        >
          {payout}x payout
        </span>
      </div>

      {/* Slider */}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-team-primary
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:shadow-md
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-team-primary
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
          "
          style={{
            background: `linear-gradient(to right,
              #6b7280 0%,
              #6b7280 ${tierPct(tiers[0]?.threshold ?? min)}%,
              #3b82f6 ${tierPct(tiers[1]?.threshold ?? (min + max) / 2)}%,
              #9333ea ${tierPct(tiers[2]?.threshold ?? max)}%,
              #f59e0b ${tierPct(tiers[3]?.threshold ?? max)}%,
              #f59e0b 100%)`,
          }}
        />

        {/* Tier tick marks */}
        <div className="relative w-full h-4 mt-0.5">
          {tiers.map((tier, i) => {
            const pct = tierPct(tier.threshold);
            if (pct <= 2 || pct >= 98) return null;
            return (
              <div
                key={i}
                className="absolute flex flex-col items-center"
                style={{
                  left: `${pct}%`,
                  transform: "translateX(-50%)",
                }}
              >
                <div className="w-px h-2 bg-gray-400" />
                <span className="text-[9px] text-gray-400 mt-0.5 whitespace-nowrap">
                  {tier.threshold} ({tier.payout}x)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
