"use client";

import React, { useState } from "react";
import { Lock, AlertTriangle, CheckCircle2, XCircle, Radio } from "lucide-react";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { InlineCodeText } from "@/components/ui/InlineCodeText";

type LockVariant = "naive" | "swap" | "tsl" | "ttsl";

const LOCK_DATA: Record<
  LockVariant,
  {
    name: string;
    verdict: string;
    tone: "crimson" | "amber" | "emerald" | "cobalt";
    busTraffic: string;
    busPct: number;
    code: string[];
    summary: string;
    trap: string;
  }
> = {
  naive: {
    name: "Naive Lock (Broken)",
    verdict: "Fails (not atomic)",
    tone: "crimson",
    busTraffic: "Broken (race on lock)",
    busPct: 100,
    code: [
      "Acquire: lw   $r6, 0(&lock)    # Both T1 & T2 can read 0",
      "         bnez $r6, Acquire     # Both exit the spin loop",
      "         addi $r6, $r6, 1",
      "         sw   $r6, 0(&lock)    # Both enter the critical section",
      "Release: sw   $zero, 0(&lock)",
    ],
    summary:
      "Plain `lw`, `bnez`, and `sw` are separate instructions. Thread 1 and Thread 2 can both load 0 before either stores 1, so both enter the critical section at once.",
    trap: "Read-test-write on the lock variable must be atomic; plain `lw`/`sw` cannot guarantee mutual exclusion.",
  },
  swap: {
    name: "CISC `swap` (Atomic)",
    verdict: "Correct · CISC",
    tone: "cobalt",
    busTraffic: "High (atomic R/W every spin)",
    busPct: 85,
    code: [
      "         li   $r1, 1           # $r1 = 1 (desired lock value)",
      "Acquire: swap $r1, 0(&lock)    # Atomic exchange($r1, mem[&lock])",
      "         bnez $r1, Acquire     # 0 = granted, 1 = spin",
      "         # ... Critical Section ...",
      "Release: sw   $zero, 0(&lock)  # plain store releases lock",
    ],
    summary:
      "Hardware exchanges `$r1` (1) with `mem[&lock]` in one atomic operation. If the lock was 0 (free), `$r1` receives 0 (granted) and lock becomes 1. If the lock was 1 (held), `$r1` stays 1 (denied).",
    trap: "Use `bnez` after `swap`, because `$r1` receives the old lock value (0 means granted, 1 means denied).",
  },
  tsl: {
    name: "RISC TSL (LL / SC)",
    verdict: "Correct · High bus traffic",
    tone: "amber",
    busTraffic: "High (LL + SC every spin)",
    busPct: 92,
    code: [
      "         li   $r1, 1",
      "Swap:    ll   $r2, 0(&lock)    # Link Reg <- &lock; $r2 <- lock",
      "         sc   $r1, 0(&lock)    # if unchanged: write 1, $r1<-1; else $r1<-0",
      "         beqz $r1, Swap        # 0 = denied (retry), 1 = granted",
      "Release: sw   $zero, 0(&lock)",
    ],
    summary:
      "RISC replaces CISC `swap` with Load-Linked (`ll`) and Store-Conditional (`sc`). `sc` writes only if no other core modified `&lock` since `ll`. If another core intervened, `sc` fails and sets `$r1 = 0`.",
    trap: "Two traps: `sc` branches on `beqz` (1 means granted, 0 means failed, opposite of `swap`), and slide p.20 TSL omits testing `$r2`. Use TTSL on the exam.",
  },
  ttsl: {
    name: "RISC TTSL (Recommended)",
    verdict: "Correct · Low bus traffic",
    tone: "emerald",
    busTraffic: "Low (read-only spin while held)",
    busPct: 22,
    code: [
      "Acquire: ll   $r1, 0(&lock)    # Test: read lock and set Link Reg",
      "         bnez $r1, Acquire     # If held (1), spin on reads without SC",
      "         addi $r1, $r1, 1      # $r1 = 1",
      "         sc   $r1, 0(&lock)    # Test-and-Set: attempt atomic write",
      "         beqz $r1, Acquire     # If SC failed (intervened), retry",
      "         # --- Critical Section (lw / ALU / sw) ---",
      "Release: sw   $zero, 0(&lock)  # plain store releases lock",
    ],
    summary:
      "Waiting cores spin on read-only `ll` and `bnez` while the lock is held, keeping write traffic off the shared L2 and interconnect. Cores attempt `sc` only after seeing 0. Queue locks fix the remaining stampede on release.",
    trap: "Use this TTSL pattern on the exam when asked to synchronize a critical section with RISC LL/SC.",
  },
};

const RACE_SCENARIOS = [
  {
    id: "serial",
    label: "Serialized (Correct)",
    result: "S0 + 3 (13)",
    ok: true,
    steps: [
      "Start: sharedData = 10",
      "T1: lw $r0 = 10 -> addi +5 -> sw 15 (Mem = 15)",
      "Main: lw $r0 = 15 -> subi -2 -> sw 13 (Mem = 13)",
    ],
  },
  {
    id: "race-1",
    label: "Interleaving A (Lost +5!)",
    result: "S0 - 2 (8) — BUG!",
    ok: false,
    steps: [
      "Start: sharedData = 10",
      "T1: lw $r0 = 10 -> addi $r0 = 15",
      "Main: lw $r0 = 10 (STALE!) -> subi $r0 = 8",
      "T1: sw 15 (Mem = 15) -> Main: sw 8 (OVERWRITES T1! Mem = 8)",
    ],
  },
  {
    id: "race-2",
    label: "Interleaving B (Lost -2!)",
    result: "S0 + 5 (15) — BUG!",
    ok: false,
    steps: [
      "Start: sharedData = 10",
      "T1: lw $r0 = 10 -> addi $r0 = 15",
      "Main: lw $r0 = 10 -> subi $r0 = 8 -> sw 8 (Mem = 8)",
      "T1: sw 15 (OVERWRITES Main! Mem = 15)",
    ],
  },
];

export function SpinLockLab() {
  const [variant, setVariant] = useState<LockVariant>("ttsl");
  const [raceId, setRaceId] = useState(RACE_SCENARIOS[1].id);
  const data = LOCK_DATA[variant];
  const race = RACE_SCENARIOS.find((r) => r.id === raceId) ?? RACE_SCENARIOS[0];

  return (
    <div className="space-y-6">
      {/* Part A: Race Condition Quick Visualizer */}
      <div className="rounded-xl border border-border-default bg-subtle/50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-ink">
              1. Why Locks Exist: Data Race on <code className="font-mono font-bold">sharedData</code> (Start = 10, T1: <code className="font-mono font-bold">+5</code>, Main: <code className="font-mono font-bold">-2</code>)
            </h3>
            <p className="text-xs text-ink-secondary">
              Also remember Lecture 25&apos;s <code className="font-mono font-bold">x = y + z</code> vs{" "}
              <code className="font-mono font-bold">y = 1; z = 2</code> → ALL <strong>4 outcomes (0, 1, 2, 3)</strong> are possible!
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RACE_SCENARIOS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRaceId(r.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  r.id === raceId
                    ? r.ok
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-rose-600 text-white border-rose-700"
                    : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-default bg-surface p-3">
          <ol className="space-y-1 font-mono text-xs text-ink">
            {race.steps.map((s, i) => (
              <li key={i}>
                <span className="text-ink-muted mr-1.5">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ol>
          <ChipBadge tone={race.ok ? "emerald" : "crimson"} className="text-sm px-3 py-1">
            {race.ok ? <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> : <XCircle className="h-3.5 w-3.5 mr-1" />}
            Final: {race.result}
          </ChipBadge>
        </div>
      </div>

      {/* Part B: Spin Lock Evolution (Naive -> Swap -> TSL -> TTSL) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-ink flex items-center gap-1.5">
            <Lock className="h-4 w-4 text-teal-700" />
            2. Spin Lock Evolution &amp; Exam Assembly Templates (Convention: 0 = Free, 1 = Held)
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(["naive", "swap", "tsl", "ttsl"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVariant(v)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer chip-keycap ${
                  variant === v
                    ? "bg-teal-700 text-white border-teal-800"
                    : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
                }`}
              >
                {v === "naive" ? "Naive (Broken)" : v === "swap" ? "CISC Swap" : v === "tsl" ? "RISC TSL (LL/SC)" : "RISC TTSL ★"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Assembly Code Panel */}
          <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-zinc-100 font-mono text-xs overflow-x-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
              <span className="font-bold text-amber-300">{data.name.replace(/`/g, "")}</span>
              <ChipBadge tone={data.tone}>{data.verdict}</ChipBadge>
            </div>
            <pre className="leading-6">
              {data.code.map((line, i) => (
                <div key={i} className="whitespace-pre">
                  {line.includes("#") ? (
                    <>
                      <span>{line.slice(0, line.indexOf("#"))}</span>
                      <span className="text-emerald-400">{line.slice(line.indexOf("#"))}</span>
                    </>
                  ) : (
                    line
                  )}
                </div>
              ))}
            </pre>
          </div>

          {/* Explanation + Bus Traffic Meter + Swap Table */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3 rounded-xl border border-border-default bg-surface p-4">
            <div className="space-y-2.5">
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                <InlineCodeText text={data.summary} />
              </p>

              {/* Bus contention meter */}
              <div className="rounded-lg border border-border-default bg-subtle/60 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="flex items-center gap-1 text-ink">
                    <Radio className="h-3.5 w-3.5 text-teal-700" /> Shared Interconnect / L2 Traffic
                  </span>
                  <span className="font-mono text-ink">{data.busTraffic}</span>
                </div>
                <div className="h-2 rounded-full bg-border-default overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      data.busPct > 80 ? "bg-rose-600" : data.busPct > 40 ? "bg-amber-500" : "bg-emerald-600"
                    }`}
                    style={{ width: `${data.busPct}%` }}
                  />
                </div>
              </div>

              {variant === "swap" && (
                <table className="w-full text-center font-mono text-[11px] border border-border-default rounded overflow-hidden">
                  <thead>
                    <tr className="bg-subtle border-b border-border-default text-ink-muted">
                      <th className="py-1 px-2">Case</th>
                      <th className="py-1 px-2">Before (r1, lock)</th>
                      <th className="py-1 px-2">After (r1, lock)</th>
                      <th className="py-1 px-2">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    <tr className="bg-emerald-50/60">
                      <td className="py-1 px-2 font-bold">Free</td>
                      <td className="py-1 px-2">1, 0</td>
                      <td className="py-1 px-2 font-bold">0, 1</td>
                      <td className="py-1 px-2 font-bold text-emerald-800">0 — Granted!</td>
                    </tr>
                    <tr className="bg-rose-50/60">
                      <td className="py-1 px-2 font-bold">Held</td>
                      <td className="py-1 px-2">1, 1</td>
                      <td className="py-1 px-2 font-bold">1, 1</td>
                      <td className="py-1 px-2 font-bold text-rose-800">1 — Denied!</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>

            <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900 font-semibold flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>
                <InlineCodeText text={data.trap} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
