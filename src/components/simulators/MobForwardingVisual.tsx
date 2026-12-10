"use client";

import React, { useState } from "react";
import { ArrowRight, Database, Layers } from "lucide-react";
import { ChipBadge } from "@/components/ui/ChipBadge";

interface MobEntry {
  slot: number;
  kind: "STORE" | "LOAD";
  addr: string;
  value: string;
  note: string;
}

const MOB_STEPS: {
  title: string;
  entries: MobEntry[];
  highlightSlot?: number;
  dcacheX0: string;
  explanation: string;
}[] = [
  {
    title: "1. Three Stores + One Unrelated Load Queued in MOB",
    entries: [
      { slot: 0, kind: "STORE", addr: "X0", value: "3", note: "Oldest store to X0 (waiting for RT)" },
      { slot: 1, kind: "LOAD", addr: "X1", value: "D$[X1]", note: "Different address -> read from D$" },
      { slot: 2, kind: "STORE", addr: "X0", value: "4", note: "Newer store to X0" },
      { slot: 3, kind: "STORE", addr: "X0", value: "5", note: "YOUNGEST store to X0!" },
    ],
    dcacheX0: "0 (stale until RT!)",
    explanation:
      "Because memory writes CANNOT be undone (and DRAM is slow!), stores sit in the MOB FIFO at Execute and do NOT touch D$ until their turn at ROB Retire (RT).",
  },
  {
    title: "2. Younger `ld X0` Executes -> Store-to-Load Forwarding!",
    entries: [
      { slot: 0, kind: "STORE", addr: "X0", value: "3", note: "Match, but older" },
      { slot: 1, kind: "LOAD", addr: "X1", value: "D$[X1]", note: "No match" },
      { slot: 2, kind: "STORE", addr: "X0", value: "4", note: "Match, still older" },
      { slot: 3, kind: "STORE", addr: "X0", value: "5", note: "WINNER! Youngest older matching store!" },
    ],
    highlightSlot: 3,
    dcacheX0: "0 (would be WRONG!)",
    explanation:
      "At Load X, the MOB and D$ are searched in PARALLEL. D$ still holds stale 0, so MOB forwards value 5 from Slot 3 (the YOUNGEST matching store that is OLDER than the load)! The forwarded load never even needs to wait for D$.",
  },
  {
    title: "3. Stores Commit to D$ Strictly In-Order at RT (Head -> Tail)",
    entries: [
      { slot: 0, kind: "STORE", addr: "X0", value: "3 -> D$", note: "Retires 1st to D$ (head++)" },
      { slot: 1, kind: "LOAD", addr: "X1", value: "freed", note: "Retires 2nd" },
      { slot: 2, kind: "STORE", addr: "X0", value: "4 -> D$", note: "Retires 3rd to D$" },
      { slot: 3, kind: "STORE", addr: "X0", value: "5 -> D$", note: "Retires 4th -> final D$[X0] = 5!" },
    ],
    highlightSlot: 0,
    dcacheX0: "3 -> 4 -> 5 (in exact program order)",
    explanation:
      "At RT, the MOB head drains FIFO into the D$. Notice the multi-core caveat (L24 30:28): each core's private MOB is invisible to OTHER cores until retirement — creating memory consistency issues!",
  },
];

export function MobForwardingVisual() {
  const [step, setStep] = useState(1); // Start right on the forwarding punchline!
  const current = MOB_STEPS[step];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {MOB_STEPS.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStep(i)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              i === step
                ? "bg-emerald-700 text-white border-emerald-800"
                : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
            }`}
          >
            {s.title.split(".")[0]}. {i === 0 ? "Queue Built" : i === 1 ? "Load X0 Forward (5!)" : "FIFO Retire"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-xl border border-border-default bg-blueprint-dots p-4">
        {/* MOB Circular FIFO */}
        <div className="md:col-span-7 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-ink flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-emerald-700" />
              MOB / LSQ Queue (Head = Oldest → Tail = Youngest)
            </span>
            <span className="font-mono text-[10px] text-ink-muted">Fields: Addr | L/S | Value</span>
          </div>
          <div className="space-y-1.5">
            {current.entries.map((e) => {
              const hit = current.highlightSlot === e.slot;
              return (
                <div
                  key={e.slot}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs transition-all ${
                    hit
                      ? "border-emerald-500 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-400 font-bold"
                      : "border-border-default bg-surface text-ink"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-ink-muted">#{e.slot}</span>
                    <ChipBadge tone={e.kind === "STORE" ? "amber" : "cobalt"}>{e.kind === "STORE" ? "S (1)" : "L (0)"}</ChipBadge>
                    <span className="font-bold">Addr: {e.addr}</span>
                    <span>Val: {e.value}</span>
                  </div>
                  <span className="font-sans text-[11px] text-ink-secondary hidden sm:inline">{e.note}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Arrow + Result Box */}
        <div className="md:col-span-5 flex flex-col gap-3">
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 space-y-1.5">
            <p className="font-mono text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
              <ArrowRight className="h-4 w-4" /> Younger <code className="font-mono">ld X0</code> receives:
            </p>
            <p className="font-mono text-2xl font-extrabold text-emerald-700">
              {step === 1 ? "Value = 5 (Forwarded!)" : step === 0 ? "Waiting..." : "D$[X0] = 5"}
            </p>
          </div>
          <div className="rounded-xl border border-border-default bg-surface p-3.5 space-y-1">
            <p className="font-mono text-xs font-bold text-ink-muted flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5" /> L1 Data Cache (D$[X0])
            </p>
            <p className="font-mono text-sm font-bold text-ink">{current.dcacheX0}</p>
          </div>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">{current.explanation}</p>
    </div>
  );
}
