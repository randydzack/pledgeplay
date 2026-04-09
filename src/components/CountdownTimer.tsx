"use client";

import { useState, useEffect } from "react";

interface CountdownTimerProps {
  targetDate: Date;
  lockMessage?: string;
}

export default function CountdownTimer({ targetDate, lockMessage = "Pledges Lock At Tip-Off" }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const computeTimeLeft = () => {
      const now = new Date().getTime();
      const target = targetDate.getTime();
      const diff = target - now;

      if (diff <= 0) {
        setExpired(true);
        setTimeLeft(null);
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    computeTimeLeft();
    const interval = setInterval(computeTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  // Avoid hydration mismatch: render placeholder until client mounts
  if (timeLeft === null && !expired) {
    return (
      <div className="bg-team-primary rounded-xl p-4 text-center">
        <p className="text-team-secondary text-sm font-semibold uppercase tracking-wider">
          {lockMessage}
        </p>
        <p className="text-white text-2xl font-mono mt-1">Loading...</p>
      </div>
    );
  }

  if (expired) {
    return (
      <div className="bg-red-700 rounded-xl p-4 text-center">
        <p className="text-white text-sm font-semibold uppercase tracking-wider">
          Pledge Window
        </p>
        <p className="text-yellow-300 text-2xl font-bold mt-1">
          Game Time! Pledges Closed
        </p>
      </div>
    );
  }

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <div className="bg-team-primary rounded-xl p-4 text-center">
      <p className="text-team-secondary text-sm font-semibold uppercase tracking-wider">
        Pledges Lock At Tip-Off
      </p>
      <div className="flex items-center justify-center gap-3 mt-2">
        {timeLeft!.days > 0 && (
          <div className="text-center">
            <p className="text-white text-3xl font-mono font-bold">
              {timeLeft!.days}
            </p>
            <p className="text-blue-200 text-xs uppercase">Days</p>
          </div>
        )}
        {timeLeft!.days > 0 && (
          <span className="text-team-secondary text-2xl font-bold">:</span>
        )}
        <div className="text-center">
          <p className="text-white text-3xl font-mono font-bold">
            {pad(timeLeft!.hours)}
          </p>
          <p className="text-blue-200 text-xs uppercase">Hrs</p>
        </div>
        <span className="text-team-secondary text-2xl font-bold">:</span>
        <div className="text-center">
          <p className="text-white text-3xl font-mono font-bold">
            {pad(timeLeft!.minutes)}
          </p>
          <p className="text-blue-200 text-xs uppercase">Min</p>
        </div>
        <span className="text-team-secondary text-2xl font-bold">:</span>
        <div className="text-center">
          <p className="text-white text-3xl font-mono font-bold">
            {pad(timeLeft!.seconds)}
          </p>
          <p className="text-blue-200 text-xs uppercase">Sec</p>
        </div>
      </div>
    </div>
  );
}
