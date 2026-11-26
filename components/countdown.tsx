"use client";

import { useCountdown } from "@/lib/store";

export function Countdown({ target, compact = false }: { target: string; compact?: boolean }) {
  const { days, hours, minutes, seconds, ended } = useCountdown(target);

  if (ended) {
    return <p className="font-mono text-xs uppercase tracking-[0.2em] text-ember">Drop closed</p>;
  }

  const cells = [
    { label: "Days", value: days },
    { label: "Hrs", value: hours },
    { label: "Min", value: minutes },
    { label: "Sec", value: seconds },
  ];

  return (
    <div className={`flex ${compact ? "gap-1.5" : "gap-2 md:gap-3"}`}>
      {cells.map((cell) => (
        <div
          key={cell.label}
          className={`flex flex-col items-center rounded-lg border border-white/12 bg-black/40 tabular-nums ${
            compact ? "min-w-[40px] px-1.5 py-1" : "min-w-[56px] px-2.5 py-2 md:min-w-[68px]"
          }`}
        >
          <span className={`font-extrabold leading-none ${compact ? "text-sm" : "text-xl md:text-2xl"}`}>
            {String(cell.value).padStart(2, "0")}
          </span>
          <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-mist">{cell.label}</span>
        </div>
      ))}
    </div>
  );
}
