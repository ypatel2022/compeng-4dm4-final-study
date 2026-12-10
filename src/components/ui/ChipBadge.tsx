import React from "react";

type ChipTone = "cobalt" | "amber" | "emerald" | "crimson" | "teal" | "slate" | "dark";

const TONE_MAP: Record<ChipTone, string> = {
  cobalt: "bg-blue-50 text-blue-800 border-blue-300",
  amber: "bg-amber-50 text-amber-900 border-amber-300",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-300",
  crimson: "bg-rose-50 text-rose-800 border-rose-300",
  teal: "bg-teal-50 text-teal-800 border-teal-300",
  slate: "bg-stone-100 text-stone-700 border-stone-300",
  dark: "bg-zinc-900 text-amber-300 border-zinc-950",
};

export function ChipBadge({
  children,
  tone = "slate",
  className = "",
}: {
  children: React.ReactNode;
  tone?: ChipTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md border px-2 py-0.5 font-mono text-xs font-bold chip-keycap ${TONE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
