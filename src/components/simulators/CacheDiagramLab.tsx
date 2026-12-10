"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, GraduationCap, Eye, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { CACHE_DIAGRAM_SCENARIOS } from "@/data/coherence-scenarios";
import { ChipBadge } from "@/components/ui/ChipBadge";

function stateTone(s: "M" | "E" | "S" | "I"): "crimson" | "teal" | "cobalt" | "slate" {
  if (s === "M") return "crimson";
  if (s === "E") return "teal";
  if (s === "S") return "cobalt";
  return "slate";
}

const DRILL_OUTCOMES = [
  "Hit",
  "Miss",
  "Coherence Miss",
  "Remote -> / Send Data",
  "Remote -> / Frame Eviction",
  "Remote -> / No Action",
] as const;

function normalizeOutcomeBucket(outcome: string, action: string): string {
  if (outcome === "Remote") {
    if (action.includes("Send Data")) return "Remote -> / Send Data";
    if (action.includes("Eviction")) return "Remote -> / Frame Eviction";
    return "Remote -> / No Action";
  }
  if (outcome.includes("Coherence")) return "Coherence Miss";
  if (outcome.includes("Hit") || outcome.includes("Upgrade")) return "Hit";
  return "Miss";
}

export function CacheDiagramLab() {
  const [scenarioId, setScenarioId] = useState(CACHE_DIAGRAM_SCENARIOS[0].id);
  const [stepIdx, setStepIdx] = useState(0); // 0..rows.length-1
  const [drillMode, setDrillMode] = useState(false);
  const [guesses, setGuesses] = useState<Record<number, string>>({});

  const scenario = CACHE_DIAGRAM_SCENARIOS.find((s) => s.id === scenarioId) ?? CACHE_DIAGRAM_SCENARIOS[0];
  const row = scenario.rows[Math.min(stepIdx, scenario.rows.length - 1)];

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setStepIdx(0);
    setGuesses({});
  };

  // Decode 4-bit address: bit3=Tag, bits2:1=Index, bit0=Word
  const tagBit = row.addrBits[0];
  const indexBits = row.addrBits.slice(1, 3);
  const wordBit = row.addrBits[3];
  const isRemote = row.op.endsWith("M");

  const correctDrillCount = scenario.rows.filter(
    (r, idx) => guesses[idx] === normalizeOutcomeBucket(r.outcome, r.action)
  ).length;

  return (
    <div className="space-y-4">
      {/* Scenario Switcher + Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {CACHE_DIAGRAM_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                sc.id === scenarioId
                  ? "bg-teal-700 text-white border-teal-800"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {sc.title.split(" — ")[0]} ({sc.protocol})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setDrillMode((v) => !v);
            setGuesses({});
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer chip-keycap ${
            drillMode
              ? "bg-emerald-600 text-white border-emerald-700"
              : "bg-zinc-900 text-amber-300 border-zinc-950"
          }`}
        >
          {drillMode ? <Eye className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
          {drillMode ? "Walkthrough Mode" : "Exam Fill-In Drill"}
        </button>
      </div>

      {/* Live 4-Bit Address Decoder + Stepper */}
      <div className="rounded-xl border border-border-strong bg-blueprint-dots p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-surface px-2.5 py-1 text-xs font-bold hover:bg-subtle disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev Row
            </button>
            <span className="font-mono text-xs font-extrabold px-1">
              Row {stepIdx + 1} / {scenario.rows.length}
            </span>
            <button
              type="button"
              disabled={stepIdx === scenario.rows.length - 1}
              onClick={() => setStepIdx((i) => Math.min(scenario.rows.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 text-amber-300 border border-zinc-950 px-2.5 py-1 text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 cursor-pointer chip-keycap"
            >
              Next Row <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setStepIdx(0);
                setGuesses({});
              }}
              aria-label="Reset cache diagram"
              className="rounded-lg border border-border-default bg-surface p-1 text-ink-muted hover:bg-subtle cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className="font-mono text-[11px] text-ink-muted">{scenario.source}</span>
        </div>

        {/* Color-Coded 4-Bit Address Decoder (matches Tut12 green/blue/orange!) */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-lg border border-border-strong bg-surface overflow-hidden font-mono">
            <div className="bg-emerald-50 px-2.5 py-1.5 border-r border-emerald-300 text-center">
              <span className="block text-[9px] font-bold text-emerald-700">TAG (b3)</span>
              <span className="text-sm font-extrabold text-emerald-900">{tagBit}</span>
            </div>
            <div className="bg-blue-50 px-2.5 py-1.5 border-r border-blue-300 text-center">
              <span className="block text-[9px] font-bold text-blue-700">FRAME (b2:1)</span>
              <span className="text-sm font-extrabold text-blue-900">{indexBits}</span>
            </div>
            <div className="bg-amber-50 px-2.5 py-1.5 text-center">
              <span className="block text-[9px] font-bold text-amber-800">WORD (b0)</span>
              <span className="text-sm font-extrabold text-amber-950">{wordBit}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ChipBadge tone={isRemote ? "amber" : "emerald"}>
              {isRemote ? "REMOTE (Snoop Bus)" : "LOCAL CPU"}
            </ChipBadge>
            <ChipBadge tone="dark">{row.request}</ChipBadge>
          </div>
        </div>

        {!drillMode && (
          <p className="text-xs sm:text-sm text-ink leading-relaxed font-medium">{row.explanation}</p>
        )}

        {row.slideQuirk && !drillMode && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950 font-semibold flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{row.slideQuirk}</span>
          </div>
        )}
      </div>

      {/* Exact Tutorial 12 4-Column Exam Table */}
      <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default bg-surface">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="bg-subtle border-b border-border-default text-[11px] uppercase text-ink-muted">
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-3">Frame {scenario.frameLabels[0]} : State (Prior)</th>
              <th className="py-2.5 px-3">Frame {scenario.frameLabels[1]} : State (Prior)</th>
              <th className="py-2.5 px-3">Request</th>
              <th className="py-2.5 px-3">Outcome : / Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default">
            {scenario.rows.map((r, idx) => {
              const isCurrent = idx === stepIdx;
              const prevChanged00 = idx > 0 && scenario.rows[idx - 1].changedFrame === "00";
              const prevChanged01 = idx > 0 && scenario.rows[idx - 1].changedFrame === "01";
              const expectedBucket = normalizeOutcomeBucket(r.outcome, r.action);
              const userGuess = guesses[idx];
              const isRight = userGuess === expectedBucket;

              return (
                <tr
                  key={idx}
                  onClick={() => setStepIdx(idx)}
                  className={`cursor-pointer transition-colors ${
                    isCurrent ? "bg-teal-50/80" : "hover:bg-subtle/40"
                  }`}
                >
                  <td className="py-2.5 px-3 font-bold text-ink-muted">{idx + 1}</td>
                  <td className={`py-2.5 px-3 whitespace-nowrap ${prevChanged00 ? "text-rose-700 font-extrabold" : "text-ink"}`}>
                    {r.frame00Before} : <ChipBadge tone={stateTone(r.state00Before)}>{r.state00Before}</ChipBadge>
                  </td>
                  <td className={`py-2.5 px-3 whitespace-nowrap ${prevChanged01 ? "text-rose-700 font-extrabold" : "text-ink"}`}>
                    {r.frame01Before} : <ChipBadge tone={stateTone(r.state01Before)}>{r.state01Before}</ChipBadge>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-bold text-ink">
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 ${
                        r.op.endsWith("M") ? "bg-amber-100 text-amber-950" : "bg-emerald-100 text-emerald-950"
                      }`}
                    >
                      {r.request}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {drillMode ? (
                      <div className="space-y-1" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-wrap gap-1">
                          {DRILL_OUTCOMES.map((opt) => {
                            const picked = userGuess === opt;
                            const right = opt === expectedBucket;
                            let cls = "border-border-strong bg-surface text-ink-secondary hover:bg-subtle";
                            if (picked && right) cls = "border-emerald-500 bg-emerald-100 text-emerald-900";
                            else if (picked && !right) cls = "border-rose-500 bg-rose-100 text-rose-900";
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setStepIdx(idx);
                                  setGuesses((prev) => ({ ...prev, [idx]: opt }));
                                }}
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {userGuess && (
                          <p className={`font-sans text-[11px] font-bold flex items-center gap-1 ${isRight ? "text-emerald-700" : "text-rose-700"}`}>
                            {isRight ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                            Official: {r.outcome === "Remote" ? r.action : `${r.outcome} : ${r.action}`}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="font-bold text-ink">
                        {r.outcome === "Remote" ? (
                          <span className="text-amber-900">{r.action}</span>
                        ) : (
                          <>
                            <span
                              className={
                                r.outcome.includes("Coherence")
                                  ? "text-rose-700"
                                  : r.outcome.includes("Hit")
                                  ? "text-emerald-700"
                                  : "text-blue-700"
                              }
                            >
                              {r.outcome}
                            </span>
                            {r.action !== "(none)" && <span className="text-ink-secondary"> : {r.action}</span>}
                          </>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {/* Final State Row */}
            <tr className="bg-subtle/70 font-bold border-t-2 border-t-border-strong">
              <td className="py-2.5 px-3 text-ink-muted">End</td>
              <td className="py-2.5 px-3 whitespace-nowrap text-ink">
                {scenario.rows[scenario.rows.length - 1].frame00After} :{" "}
                <ChipBadge tone={stateTone(scenario.rows[scenario.rows.length - 1].state00After)}>
                  {scenario.rows[scenario.rows.length - 1].state00After}
                </ChipBadge>
              </td>
              <td className="py-2.5 px-3 whitespace-nowrap text-ink">
                {scenario.rows[scenario.rows.length - 1].frame01After} :{" "}
                <ChipBadge tone={stateTone(scenario.rows[scenario.rows.length - 1].state01After)}>
                  {scenario.rows[scenario.rows.length - 1].state01After}
                </ChipBadge>
              </td>
              <td className="py-2.5 px-3 text-ink-muted" colSpan={2}>
                Final Cache State (Red cells above indicate what changed from the previous row!)
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {drillMode && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 px-4 py-2.5 text-xs">
          <span className="font-bold text-emerald-900">
            Drill Score: {correctDrillCount} / {scenario.rows.length} rows correct
          </span>
          <button
            type="button"
            onClick={() => setGuesses({})}
            className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Drill
          </button>
        </div>
      )}
    </div>
  );
}
