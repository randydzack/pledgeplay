"use client";

import { HistogramBin, StatTier } from "@/data/stats-cache";

interface StatHistogramProps {
  bins: HistogramBin[];
  min: number;
  max: number;
  currentValue: number;
  tiers: StatTier[];
  height?: number;
}

export default function StatHistogram({
  bins,
  min,
  max,
  currentValue,
  tiers,
  height = 60,
}: StatHistogramProps) {
  if (bins.length === 0) return null;

  const range = max - min || 1;
  const width = 300; // viewBox width, actual width is 100%
  // No padding — coordinate mapping must match the slider (0 → left edge, max → right edge)
  const plotWidth = width;
  const plotHeight = height - 15; // leave room for tier labels

  const maxFreq = Math.max(...bins.map((b) => b.frequency), 0.01);

  // Map value to x coordinate — identical linear mapping as the slider thumb
  const toX = (val: number) => ((val - min) / range) * plotWidth;

  // Build smoothed path through bin midpoints
  const points = bins.map((b) => {
    const midX = toX((b.rangeStart + b.rangeEnd) / 2);
    const y = plotHeight - (b.frequency / maxFreq) * (plotHeight - 5);
    return { x: midX, y };
  });

  // Add endpoints at baseline for closed fill
  const baseline = plotHeight;
  let pathD = `M ${points[0].x} ${baseline}`;
  pathD += ` L ${points[0].x} ${points[0].y}`;

  // Smooth bezier through points
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cpx = (curr.x + next.x) / 2;
    pathD += ` Q ${cpx} ${curr.y}, ${next.x} ${next.y}`;
  }

  pathD += ` L ${points[points.length - 1].x} ${baseline} Z`;

  // Current value indicator
  const valueX = toX(Math.max(min, Math.min(max, currentValue)));

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      style={{ height: `${height}px` }}
      preserveAspectRatio="none"
    >
      {/* Filled area */}
      <path
        d={pathD}
        className="fill-team-primary opacity-15"
        stroke="none"
      />
      {/* Outline */}
      <path
        d={pathD.replace(/ L \d+\.?\d* \d+\.?\d* Z$/, "")}
        className="stroke-team-primary opacity-40"
        fill="none"
        strokeWidth="1.5"
      />

      {/* Tier markers */}
      {tiers.map((tier, i) => {
        const tx = toX(tier.threshold);
        if (tx < 2 || tx > width - 2) return null;
        return (
          <g key={i}>
            <line
              x1={tx}
              y1={baseline - 2}
              x2={tx}
              y2={baseline + 4}
              className="stroke-gray-400"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
            <text
              x={tx}
              y={height - 1}
              textAnchor="middle"
              className="fill-gray-400"
              fontSize="7"
            >
              {tier.label}
            </text>
          </g>
        );
      })}

      {/* Current value indicator */}
      <line
        x1={valueX}
        y1={2}
        x2={valueX}
        y2={baseline}
        className="stroke-team-secondary"
        strokeWidth="2"
        opacity="0.8"
      />
    </svg>
  );
}
