"use client";

import { useEffect, useState } from "react";

type Labels = { days: string; hours: string; minutes: string; seconds: string; started: string };

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  const s = Math.floor(ms / 1000);
  return {
    done: ms <= 0,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

export function Countdown({ targetIso, labels }: { targetIso: string; labels: Labels }) {
  const [now, setNow] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    const first = setTimeout(() => setNow(diff(target)), 0);
    const id = setInterval(() => setNow(diff(target)), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [targetIso]);

  if (now?.done) {
    return <p className="text-center text-sm font-semibold text-gold-200">{labels.started}</p>;
  }

  const cells: [string, number | null][] = [
    [labels.days, now ? now.days : null],
    [labels.hours, now ? now.hours : null],
    [labels.minutes, now ? now.minutes : null],
    [labels.seconds, now ? now.seconds : null],
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3" dir="ltr" aria-live="off">
      {cells.map(([label, value]) => (
        <div
          key={label}
          className="rounded-xl border border-white/10 bg-white/[0.06] px-1 py-3 text-center backdrop-blur-sm"
        >
          <div className="font-sans text-[1.6rem] font-bold leading-none tabular-nums text-gold-300 sm:text-[2rem]">
            {value === null ? "--" : String(value).padStart(2, "0")}
          </div>
          <div className="mt-1.5 text-[0.68rem] font-medium text-white/60">{label}</div>
        </div>
      ))}
    </div>
  );
}
