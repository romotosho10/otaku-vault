"use client";

import { useVault } from "@/lib/store";

/** Avatar that falls back to initials until the real photo exists in /public/img. */
export function ExecAvatar({
  name,
  accent = "#ff4d2e",
  src,
  size = "h-14 w-14",
  rounded = "rounded-2xl",
}: {
  name: string;
  accent?: string;
  src?: string;
  size?: string;
  rounded?: string;
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <span
      className={`relative grid ${size} ${rounded} shrink-0 place-items-center overflow-hidden text-base font-extrabold text-cream`}
      style={{ background: `linear-gradient(140deg, ${accent}88, rgba(255,255,255,0.05))` }}
    >
      <span>{initials}</span>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      ) : null}
    </span>
  );
}

export function useMyEntry() {
  return useVault().myEntry;
}
