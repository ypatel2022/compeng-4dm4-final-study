"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, ArrowDown, Layers } from "lucide-react";
import { SUPERSCALAR_SCENARIOS } from "@/data/superscalar-scenarios";
import { ChipBadge } from "@/components/ui/ChipBadge";

function stageCellStyle(val: string): string {
  if (val === "*d" || val === "*p" || val === "*m") {
    return "bg-rose-100 text-rose-800 border-rose-300 font-extrabold";
  }
  if (val === "*F") {
    return "bg-stone-200 text-stone-700 border-stone-300 font-bold";
  }
  if (val === "F") return "bg-sky-50 text-sky-900 border-sky-200";
  if (val === "D") return "bg-amber-50 text-amber-900 border-amber-200";
  if (val === "X" || val.startsWith("P")) return "bg-emerald-50 text-emerald-900 border-emerald-300 font-extrabold";
  if (val === "M") return "bg-blue-50 text-blue-900 border-blue-200";
  if (val === "W") return "bg-teal-50 text-teal-900 border-teal-200";
  return "bg-surface text-ink";
}

export function SuperscalarPipelineLab() {
  const [scenarioId, setScenarioId] = useState(SUPERSCALAR_SCENARIOS[0].id);
  const [visibleRows, setVisibleRows] = useState<number>(SUPERSCALAR_SCENARIOS[0].rows.length);
  const [selectedRow, setSelectedRow] = useState<number>(3); // default highlight RS2 div trap!
  const [showHazardTable, setShowHazardTable] = useState(true);

  const scenario = SUPERSCALAR_SCENARIOS.find((s) => s.id === scenarioId) ?? SUPERSCALAR_SCENARIOS[0];
  const cycles = Array.from({ length: scenario.totalCycles }, (_, i) => i + 1);

  const handleSelectScenario = (id: string) => {
    const next = SUPERSCALAR_SCENARIOS.find((s) => s.id === id) ?? SUPERSCALAR_SCENARIOS[0];
    setScenarioId(id);
    setVisibleRows(next.rows.length);
    setSelectedRow(Math.min(3, next.rows.length - 1));
  };

  const activeRowObj = scenario.rows[Math.min(selectedRow, scenario.rows.length - 1)];

  return (
    <div className="space-y-4">
      {/* Scenario Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SUPERSCALAR_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                sc.id === scenarioId
                  ? "bg-amber-600 text-white border-amber-700"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {sc.title.split(" — ")[0]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowHazardTable((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink hover:bg-subtle cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5" />
          {showHazardTable ? "Hide Hazard Table" : "Show Hazard Table"}
        </button>
      </div>

      {/* Assumptions Box */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold text-amber-950">{scenario.title}</span>
          <span className="font-mono text-amber-900">{scenario.source}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {scenario.assumptions.map((a, i) => (
            <span
              key={i}
              className="rounded-md border border-amber-300/80 bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-amber-950"
            >
              • {a}
            </span>
          ))}
        </div>
      </div>

      {/* Build Row-by-Row Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-strong bg-surface p-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-ink-muted">Build Step-by-Step:</span>
          <button
            type="button"
            disabled={visibleRows <= 1}
            onClick={() => {
              const next = Math.max(1, visibleRows - 1);
              setVisibleRows(next);
              setSelectedRow(next - 1);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1 text-xs font-bold hover:bg-subtle disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev Insn
          </button>
          <span className="font-mono text-xs font-bold px-1.5">
            {visibleRows} / {scenario.rows.length} insns
          </span>
          <button
            type="button"
            disabled={visibleRows >= scenario.rows.length}
            onClick={() => {
              const next = Math.min(scenario.rows.length, visibleRows + 1);
              setVisibleRows(next);
              setSelectedRow(next - 1);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 text-amber-300 border border-zinc-950 px-2.5 py-1 text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 cursor-pointer chip-keycap"
          >
            Next Insn <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setVisibleRows(1);
              setSelectedRow(0);
            }}
            title="Start from instruction 1"
            className="rounded-lg border border-border-default p-1.5 text-ink-muted hover:bg-subtle cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setVisibleRows(scenario.rows.length)}
            className="rounded-lg border border-border-default px-2.5 py-1 text-xs font-semibold text-ink-secondary hover:bg-subtle cursor-pointer"
          >
            Show All
          </button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1 rounded border border-emerald-400 bg-emerald-50 px-1.5 py-0.5 text-emerald-800 font-bold">
            <ArrowDown className="h-3 w-3" /> MX / WX Arrow
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-amber-400 bg-amber-100 px-1.5 py-0.5 text-amber-900 font-bold">
            WD (same col)
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-rose-300 bg-rose-100 px-1.5 py-0.5 text-rose-800 font-bold">
            *d Bubble
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-stone-300 bg-stone-200 px-1.5 py-0.5 text-stone-700 font-bold">
            *F Fetch Stall
          </span>
        </div>
      </div>

      {/* Pipeline Cycle Diagram Grid */}
      <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default bg-surface">
        <table className="w-full border-collapse text-center font-mono text-xs">
          <thead>
            <tr className="bg-subtle border-b border-border-default text-[11px] text-ink-muted">
              <th className="py-2.5 px-3 text-left sticky left-0 bg-subtle z-10 min-w-[170px] border-r border-border-default">
                Instruction (click row)
              </th>
              <th className="py-2.5 px-2 text-left border-r border-border-default">Pipe</th>
              {cycles.map((c) => (
                <th key={c} className="py-2.5 px-1.5 min-w-[38px] font-bold">
                  C{c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default">
            {scenario.rows.slice(0, visibleRows).map((row, rowIdx) => {
              const isSelected = rowIdx === selectedRow;
              const isNewPair = rowIdx > 0 && scenario.rows[rowIdx - 1].pair !== row.pair;
              return (
                <tr
                  key={rowIdx}
                  onClick={() => setSelectedRow(rowIdx)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? "bg-amber-50/70" : "hover:bg-subtle/40"
                  } ${isNewPair ? "border-t-2 border-t-border-strong" : ""}`}
                >
                  <td
                    className={`py-2 px-3 text-left sticky left-0 z-10 border-r border-border-default whitespace-nowrap font-bold ${
                      isSelected ? "bg-amber-50 text-amber-950" : "bg-surface text-ink"
                    }`}
                  >
                    <span className="text-ink-muted mr-1.5">{rowIdx + 1}.</span>
                    {row.insn}
                  </td>
                  <td className="py-2 px-2 text-left border-r border-border-default text-[10px] text-ink-muted whitespace-nowrap">
                    {row.pipe}
                  </td>
                  {cycles.map((c) => {
                    const val = row.cells[c];
                    const arrowFrom = scenario.arrows.find(
                      (a) => a.fromRow === rowIdx && a.cycle === c && a.toRow < visibleRows
                    );
                    const arrowTo = scenario.arrows.find(
                      (a) => a.toRow === rowIdx && a.cycle === c && a.fromRow < visibleRows
                    );
                    const isWd = row.wdCycle === c && val === "D";

                    return (
                      <td key={c} className="p-1 relative">
                        {val ? (
                          <div
                            className={`relative rounded-md border py-1 px-1 text-[11px] leading-none transition-all ${stageCellStyle(
                              val
                            )} ${
                              arrowFrom || arrowTo
                                ? "ring-2 ring-emerald-500 ring-offset-1"
                                : isWd
                                ? "ring-2 ring-amber-500 ring-offset-1"
                                : ""
                            }`}
                            title={
                              arrowFrom
                                ? `${arrowFrom.type} bypass source (${arrowFrom.reg}) -> row ${arrowFrom.toRow + 1}`
                                : arrowTo
                                ? `${arrowTo.type} bypass target (${arrowTo.reg}) <- row ${arrowTo.fromRow + 1}`
                                : isWd
                                ? "WD register-file bypass (write-then-read in same cycle)"
                                : undefined
                            }
                          >
                            {val}
                            {arrowFrom && (
                              <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-20 rounded bg-emerald-600 px-1 text-[8px] text-white font-bold leading-tight">
                                ↓{arrowFrom.type}
                              </span>
                            )}
                            {isWd && (
                              <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 rounded bg-amber-600 px-1 text-[8px] text-white font-bold leading-tight">
                                WD
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-stone-300">·</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Selected Row Deep-Dive */}
      {activeRowObj && (
        <div className="rounded-xl border border-border-strong bg-blueprint-dots p-4 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <ChipBadge tone="dark">
                Insn #{selectedRow + 1}: {activeRowObj.insn}
              </ChipBadge>
              <ChipBadge tone="amber">Pair {activeRowObj.pair} · {activeRowObj.pipe}</ChipBadge>
              {scenario.arrows
                .filter((a) => a.toRow === selectedRow)
                .map((a, idx) => (
                  <ChipBadge key={idx} tone="emerald">
                    {a.type} @ C{a.cycle} ({a.reg})
                  </ChipBadge>
                ))}
              {activeRowObj.wdCycle && <ChipBadge tone="cobalt">WD @ C{activeRowObj.wdCycle}</ChipBadge>}
            </div>
            <p className="text-sm text-ink leading-relaxed font-medium">{activeRowObj.explanation}</p>
          </div>
        </div>
      )}

      {/* Hazard Analysis Table (RS1 / RS2 Exam Format) */}
      {showHazardTable && (
        <div className="space-y-2">
          <h3 className="text-sm font-extrabold text-ink">
            Step 1 on the Exam: Fill This Hazard Table BEFORE Drawing the Pipeline!
          </h3>
          <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default bg-surface">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-subtle border-b border-border-default font-mono text-[11px] uppercase text-ink-muted">
                  <th className="py-2 px-3">Insn</th>
                  <th className="py-2 px-2">RAW $</th>
                  <th className="py-2 px-2">RAW Insn</th>
                  <th className="py-2 px-2">WAW $</th>
                  <th className="py-2 px-2">WAW Insn</th>
                  <th className="py-2 px-2">Bypass Used</th>
                  <th className="py-2 px-3">Structural</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default font-mono">
                {scenario.hazards.map((h, i) => (
                  <tr
                    key={i}
                    onClick={() => setSelectedRow(i)}
                    className={`cursor-pointer ${
                      i === selectedRow ? "bg-amber-50/70 font-bold" : "hover:bg-subtle/40"
                    }`}
                  >
                    <td className="py-2 px-3 text-ink whitespace-nowrap">{h.insn}</td>
                    <td className="py-2 px-2 text-rose-700">{h.rawReg}</td>
                    <td className="py-2 px-2 text-ink-secondary">{h.rawInsn}</td>
                    <td className="py-2 px-2 text-amber-800">{h.wawReg}</td>
                    <td className="py-2 px-2 text-ink-secondary">{h.wawInsn}</td>
                    <td className="py-2 px-2 text-emerald-700 font-bold">{h.bypassUsed}</td>
                    <td className="py-2 px-3 text-blue-800">{h.structural}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 px-4 py-3 text-xs sm:text-sm text-emerald-950">
        <span className="font-extrabold">Exam Takeaway: </span>
        {scenario.keyTakeaway}
      </div>
    </div>
  );
}
