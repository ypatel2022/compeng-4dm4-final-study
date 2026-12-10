"use client";

import React, { useState } from "react";
import { Zap, ArrowDown, ArrowUp, RefreshCw, Database } from "lucide-react";
import { ChipBadge } from "@/components/ui/ChipBadge";

type DramAction = "idle" | "activate" | "rw" | "precharge" | "refresh";

const ACTION_INFO: Record<
  DramAction,
  {
    badge: string;
    tone: "slate" | "cobalt" | "emerald" | "amber" | "crimson";
    title: string;
    plainEnglish: string;
    hardwareStep: string;
    bankAfter: string;
  }
> = {
  idle: {
    badge: "CLOSED / IDLE",
    tone: "slate",
    title: "Bank idle (precharged)",
    plainEnglish:
      "Each 1-bit DRAM cell is 1 capacitor and 1 access FET in a 2D array. When the bank is closed, no wordline is driven and the sense amplifier holds no row.",
    hardwareStep: "Click Activate (A), then Read/Write (R/W), then Precharge (P) to trace the required command order.",
    bankAfter: "No row open in sense amp",
  },
  activate: {
    badge: "A · ACTIVATE (RAS)",
    tone: "cobalt",
    title: "Activate: open one row into the sense amplifier",
    plainEnglish:
      "The MS address bits drive the row decoder to fire one wordline. Every cell in that row dumps its capacitor charge onto the bitlines, which drains the cells (destructive read). The sense amplifier restores weak leaked voltages (such as 85% of V0) to full 0/1 levels and latches the row.",
    hardwareStep: "Address MS bits -> Row Decoder -> Wordline -> Cells drain onto Bitlines -> Sense Amp amplifies and latches row.",
    bankAfter: "Row 2 is open in the sense amp (cells are drained)",
  },
  rw: {
    badge: "R/W · READ / WRITE (CAS)",
    tone: "emerald",
    title: "Read / Write: access columns inside the sense amp",
    plainEnglish:
      "Reads and writes never touch the capacitor cells directly. The LS address bits drive the column decoder to pick columns already latched in the sense amplifier. Consecutive hits to an open row stay at 15 ns.",
    hardwareStep: "Address LS bits -> Column Decoder -> Selects columns in Sense Amp -> Data Out (or overwrites latch on Write).",
    bankAfter: "Row 2 remains open for further row hits",
  },
  precharge: {
    badge: "P · PRECHARGE",
    tone: "amber",
    title: "Precharge: write back the old row and close the bank",
    plainEnglish:
      "Before another row can open, the sense amplifier must write its amplified row back into the drained cells or that row's data is lost. Bitlines then return to the idle state.",
    hardwareStep: "Sense Amp latches -> drive full levels back up Bitlines -> recharge Row 2 capacitors -> turn off Wordline.",
    bankAfter: "Bank is closed and ready for a new Activate",
  },
  refresh: {
    badge: "REFRESH (~64 ms)",
    tone: "crimson",
    title: "Refresh: periodic Activate + Precharge on every row",
    plainEnglish:
      "Capacitors leak charge even when idle. Every 64 ms, the controller runs Activate and Precharge on every row to restore charge before bits flip. Distributed refresh spreads rows across time to avoid the long offline pause of burst refresh.",
    hardwareStep: "Every row every 64 ms: Activate (read + amplify) -> Precharge (restore). Bank is unavailable during refresh.",
    bankAfter: "Capacitor charge restored across the bank",
  },
};

export function DramBankDiagram() {
  const [action, setAction] = useState<DramAction>("activate");
  const info = ACTION_INFO[action];

  const rowActive = action === "activate" || action === "precharge" || action === "refresh";
  const bitlineDown = action === "activate" || action === "refresh";
  const bitlineUp = action === "precharge" || action === "refresh";
  const senseLit = action === "activate" || action === "rw" || action === "precharge" || action === "refresh";
  const colLit = action === "rw";

  return (
    <div className="space-y-4">
      {/* Command Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "idle", label: "0. Idle Bank", icon: Database },
            { id: "activate", label: "1. Activate (A)", icon: ArrowDown },
            { id: "rw", label: "2. Read / Write (R/W)", icon: Zap },
            { id: "precharge", label: "3. Precharge (P)", icon: ArrowUp },
            { id: "refresh", label: "Refresh (64 ms)", icon: RefreshCw },
          ] as const
        ).map((btn) => {
          const Icon = btn.icon;
          const active = action === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setAction(btn.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-all cursor-pointer chip-keycap ${
                active
                  ? "bg-zinc-900 text-amber-300 border-zinc-950"
                  : "bg-surface text-ink-secondary border-border-strong hover:bg-subtle hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {btn.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Interactive SVG Bank Schematic */}
        <div className="lg:col-span-7 rounded-xl border border-border-default bg-blueprint-dots p-4 overflow-x-auto">
          <svg
            viewBox="0 0 600 340"
            className="w-full h-auto min-w-[440px]"
            role="img"
            aria-label="Interactive DRAM Bank and 1C+1FET Cell Anatomy"
          >
            {/* Address Controller Box */}
            <rect x="20" y="14" width="210" height="44" rx="8" fill="#18181b" />
            <text x="125" y="33" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="700" fontFamily="monospace">
              MEMORY CONTROLLER
            </text>
            <text x="125" y="49" textAnchor="middle" fill="#e4e4e7" fontSize="10" fontFamily="monospace">
              Address: [ MS Row | LS Col ]
            </text>

            {/* MS bits wire -> Row Decoder */}
            <path
              d="M 75 58 L 75 110"
              stroke={rowActive ? "#2563eb" : "#a1a1aa"}
              strokeWidth={rowActive ? 3 : 2}
              fill="none"
            />
            <text x="83" y="88" fill={rowActive ? "#1d4ed8" : "#71717a"} fontSize="10" fontWeight="700" fontFamily="monospace">
              MS bits
            </text>

            {/* Row Decoder */}
            <rect
              x="25"
              y="110"
              width="100"
              height="95"
              rx="8"
              className={rowActive ? "fill-blue-100 dark:fill-blue-950/70" : "fill-[var(--bg-surface)]"}
              stroke={rowActive ? "#3b82f6" : "#a8a29e"}
              strokeWidth="2"
            />
            <text x="75" y="152" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="800">
              Row
            </text>
            <text x="75" y="168" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="800">
              Decoder
            </text>

            {/* Wordlines */}
            {[126, 148, 170, 192].map((y, idx) => {
              const selected = idx === 1 && rowActive;
              return (
                <g key={y}>
                  <line
                    x1="125"
                    y1={y}
                    x2="420"
                    y2={y}
                    stroke={selected ? "#2563eb" : "#d6d3d1"}
                    strokeWidth={selected ? 3.5 : 1.5}
                    strokeDasharray={selected ? undefined : "3 2"}
                  />
                  {selected && (
                    <text x="135" y={y - 5} fill="#1d4ed8" fontSize="9.5" fontWeight="700" fontFamily="monospace">
                      WL2 FIRED!
                    </text>
                  )}
                </g>
              );
            })}

            {/* 2D Storage Array (Bank) */}
            <rect
              x="195"
              y="98"
              width="225"
              height="118"
              rx="10"
              fill="var(--bg-surface)"
              fillOpacity="0.92"
              stroke="#78716c"
              strokeWidth="2"
            />
            <text x="307" y="114" textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontWeight="700" fontFamily="monospace">
              2D CELL ARRAY (1 BANK)
            </text>

            {/* Selected Row highlight inside array */}
            <rect
              x="203"
              y="138"
              width="209"
              height="20"
              rx="4"
              fill={
                action === "activate"
                  ? "#bfdbfe"
                  : action === "precharge"
                  ? "#fde68a"
                  : action === "refresh"
                  ? "#fecdd3"
                  : action === "rw"
                  ? "#f3f4f6"
                  : "#fafaf9"
              }
              stroke={rowActive ? "#2563eb" : "#d6d3d1"}
              strokeWidth={rowActive ? 1.5 : 1}
            />
            {/* Cells in selected row */}
            {[225, 265, 305, 345, 385].map((cx, idx) => (
              <g key={cx}>
                <circle
                  cx={cx}
                  cy="148"
                  r="6"
                  fill={
                    action === "activate"
                      ? "#ffffff"
                      : action === "precharge" || action === "refresh"
                      ? "#059669"
                      : action === "rw"
                      ? "#e5e7eb"
                      : "#3b82f6"
                  }
                  stroke="#18181b"
                  strokeWidth="1.5"
                />
                {/* Bitlines down to sense amp */}
                <line
                  x1={cx}
                  y1="154"
                  x2={cx}
                  y2="246"
                  stroke={
                    bitlineUp && !bitlineDown
                      ? "#d97706"
                      : bitlineDown
                      ? "#2563eb"
                      : colLit && idx === 2
                      ? "#059669"
                      : "#a8a29e"
                  }
                  strokeWidth={bitlineDown || bitlineUp ? 2.5 : 1.5}
                />
              </g>
            ))}

            {/* Direction label on bitlines */}
            <text x="307" y="232" textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontWeight="700" fontFamily="monospace">
              {action === "activate"
                ? "↓ Bitlines: charge drains into Sense Amp ↓"
                : action === "precharge"
                ? "↑ Bitlines: amplified row written BACK to cells ↑"
                : action === "refresh"
                ? "↕ Activate + Precharge restores leaking cells ↕"
                : "Bitlines"}
            </text>

            {/* Sense Amplifier / Row Buffer */}
            <rect
              x="195"
              y="246"
              width="225"
              height="38"
              rx="8"
              className={senseLit ? "fill-emerald-50 dark:fill-emerald-950/60" : "fill-[var(--bg-subtle)]"}
              stroke={senseLit ? "#10b981" : "#a8a29e"}
              strokeWidth="2"
            />
            <text x="307" y="263" textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-300" fontSize="11" fontWeight="800">
              Sense Amplifier (Row Buffer Latch)
            </text>
            <text x="307" y="277" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400" fontSize="9" fontFamily="monospace">
              {senseLit ? "Row 2 latched [C0 | C1 | C2 | C3 | C4]" : "(empty, bank closed)"}
            </text>

            {/* LS bits wire -> Column Decoder */}
            <path
              d="M 180 58 L 180 296 L 195 296"
              stroke={colLit ? "#10b981" : "#a1a1aa"}
              strokeWidth={colLit ? 3 : 1.8}
              fill="none"
            />
            <text x="130" y="292" className={colLit ? "fill-emerald-700 dark:fill-emerald-400" : "fill-[var(--text-muted)]"} fontSize="10" fontWeight="700" fontFamily="monospace">
              LS bits
            </text>

            {/* Column Decoder */}
            <rect
              x="195"
              y="290"
              width="225"
              height="36"
              rx="8"
              className={colLit ? "fill-emerald-100 dark:fill-emerald-950/80" : "fill-[var(--bg-surface)]"}
              stroke={colLit ? "#10b981" : "#a8a29e"}
              strokeWidth="2"
            />
            <text x="307" y="312" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="800">
              Column Decoder {colLit ? "-> DATA OUT (Col 2)" : "-> Data Bus"}
            </text>

            {/* 1C + 1FET Cell Inset */}
            <rect x="442" y="98" width="144" height="142" rx="10" className="fill-amber-50 dark:fill-amber-950/40" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="514" y="116" textAnchor="middle" className="fill-amber-900 dark:fill-amber-300" fontSize="10.5" fontWeight="800">
              1-BIT DRAM CELL
            </text>
            {/* FET + Cap mini schematic */}
            <line x1="462" y1="145" x2="565" y2="145" stroke="#3b82f6" strokeWidth="2" />
            <text x="514" y="139" textAnchor="middle" className="fill-blue-700 dark:fill-blue-300" fontSize="9" fontFamily="monospace">
              Wordline (FET Gate)
            </text>
            {/* FET body */}
            <rect x="498" y="152" width="32" height="18" rx="3" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="1.5" />
            <text x="514" y="164" textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700">
              FET
            </text>
            {/* Bitline */}
            <line x1="462" y1="161" x2="498" y2="161" stroke="#10b981" strokeWidth="2" />
            <text x="478" y="175" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400" fontSize="8.5" fontFamily="monospace">
              BL
            </text>
            {/* Capacitor */}
            <line x1="530" y1="161" x2="552" y2="161" stroke="var(--text-primary)" strokeWidth="1.5" />
            <line x1="552" y1="161" x2="552" y2="180" stroke="var(--text-primary)" strokeWidth="1.5" />
            <line x1="540" y1="180" x2="564" y2="180" stroke="var(--text-primary)" strokeWidth="2.5" />
            <line x1="540" y1="188" x2="564" y2="188" stroke="var(--text-primary)" strokeWidth="2.5" />
            <line x1="552" y1="188" x2="552" y2="202" stroke="var(--text-primary)" strokeWidth="1.5" />
            <line x1="543" y1="202" x2="561" y2="202" stroke="var(--text-primary)" strokeWidth="1.5" />
            <text x="514" y="218" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200" fontSize="9" fontWeight="700">
              1 Cap + 1 Access FET
            </text>
            <text x="514" y="231" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300" fontSize="8.5">
              Charge = 1 · Empty = 0
            </text>
          </svg>
        </div>

        {/* Live Step Explainer */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-border-default bg-surface p-4 space-y-4">
          <div className="space-y-3">
            <ChipBadge tone={info.tone}>{info.badge}</ChipBadge>
            <h3 className="text-base font-extrabold text-ink">{info.title}</h3>
            <p className="text-sm leading-relaxed text-ink-secondary">{info.plainEnglish}</p>
            <div className="rounded-lg bg-subtle border border-border-default p-3 font-mono text-xs text-ink">
              <span className="font-bold text-ink-muted block mb-1">SIGNAL PATH:</span>
              {info.hardwareStep}
            </div>
          </div>

          {/* 620% Latency Spread Bar */}
          <div className="rounded-xl border border-border-default bg-subtle/50 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink">Why Row Hits Matter (620% Spread!)</span>
              <span className="font-mono text-[11px] text-rose-700 font-bold">Topic 7 p.42</span>
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-emerald-800 font-semibold">Best (Open-Row Hit)</span>
                  <span className="font-bold">15 ns</span>
                </div>
                <div className="h-2.5 rounded bg-border-default overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded" style={{ width: "14%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-rose-800 font-semibold">Worst (Conflict + prior Write)</span>
                  <span className="font-bold">108 ns</span>
                </div>
                <div className="h-2.5 rounded bg-border-default overflow-hidden">
                  <div className="h-full bg-rose-600 rounded" style={{ width: "100%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
