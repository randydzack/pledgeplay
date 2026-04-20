"use client";

interface StatProgressBarProps {
  current: number;
  target: number;
  label: string;
  icon: string;
  pledgeAmount: number;
  dollarBet?: number;
  showAsScore?: boolean; // true = show as score points, false = show as $
}

export default function StatProgressBar({
  current,
  target,
  label,
  icon,
  pledgeAmount,
  dollarBet,
  showAsScore = false,
}: StatProgressBarProps) {
  const progress = target > 0 ? Math.min(current / target, 1) : 0;
  const met = current >= target && target > 0;

  const scoreDisplay = showAsScore
    ? `+${Math.round(pledgeAmount)}`
    : `$${pledgeAmount.toFixed(2)}`;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span>{icon}</span>
          <span className="text-gray-700 font-medium">{label}</span>
          <span className={met ? "text-green-600 font-bold" : "text-gray-500"}>
            {current} / {target}
          </span>
          {met && <span className="text-green-600">&#10003;</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`font-bold ${met ? "text-green-600" : "text-gray-400"}`}>
            {scoreDisplay}
          </span>
          {met && dollarBet != null && dollarBet > 0 && (
            <span className="text-[10px] font-bold bg-green-100 text-green-700 rounded-full px-1.5 py-0.5 whitespace-nowrap">
              ${dollarBet} locked
            </span>
          )}
        </div>
      </div>
      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            met ? "bg-green-500" : "bg-team-secondary"
          }`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
