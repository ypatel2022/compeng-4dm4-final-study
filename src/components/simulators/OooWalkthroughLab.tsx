"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, AlertTriangle, Radio, Zap } from "lucide-react";
import { OOO_SCENARIOS, OooInstruction } from "@/data/ooo-scenarios";
import { ChipBadge } from "@/components/ui/ChipBadge";

function formatStageUpToCycle(val: number | null | undefined, cycle: number): string {
  if (!val || val > cycle) return "";
  return String(val);
}

function formatXUpToCycle(xCycles: number[], cycle: number): string {
  const reached = xCycles.filter((c) => c <= cycle);
  if (reached.length === 0) return "";
  return reached.join(",");
}

function activeStageAtCycle(insn: OooInstruction, cycle: number, isP6: boolean): string | null {
  if (isP6 && insn.rt === cycle) return "RT";
  if (insn.wOrCm === cycle) return isP6 ? "CM" : "W";
  if (insn.xCycles.includes(cycle)) return "X";
  if (insn.is === cycle) return "IS";
  if (insn.ds === cycle) return "DS";
  return null;
}

export function OooWalkthroughLab() {
  const [scenarioId, setScenarioId] = useState(OOO_SCENARIOS[0].id);
  const [cycleIdx, setCycleIdx] = useState(0); // 0-indexed into scenario.cycles (Cycle 1 = idx 0)
  const [irqPreview, setIrqPreview] = useState(false);

  const scenario = OOO_SCENARIOS.find((s) => s.id === scenarioId) ?? OOO_SCENARIOS[0];
  const snap = scenario.cycles[Math.min(cycleIdx, scenario.cycles.length - 1)];
  const isP6 = scenario.algorithm === "p6";
  const isTomasulo = scenario.algorithm === "tomasulo";

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setCycleIdx(0);
    setIrqPreview(false);
  };

  return (
    <div className="space-y-4">
      {/* Algorithm Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {OOO_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors cursor-pointer chip-keycap ${
                sc.id === scenarioId
                  ? "bg-emerald-700 text-white border-emerald-800"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {sc.algorithm === "scoreboard"
                ? "1. Scoreboarding (RS1)"
                : sc.algorithm === "tomasulo"
                ? "2. Tomasulo (RS2)"
                : "3. Pentium 6 + ROB (T11)"}
            </button>
          ))}
        </div>

        {isP6 && (
          <button
            type="button"
            onClick={() => setIrqPreview((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer chip-keycap ${
              irqPreview
                ? "bg-rose-600 text-white border-rose-700"
                : "bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {irqPreview ? "Exit IRQ Wipe Demo" : "Trigger IRQ Precise-State Demo!"}
          </button>
        )}
      </div>

      {/* Scenario Rules Strip */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold text-emerald-950">{scenario.title}</span>
          <span className="font-mono text-emerald-900">{scenario.source}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {scenario.assumptions.map((a, i) => (
            <span
              key={i}
              className="rounded-md border border-emerald-200 bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-emerald-950"
            >
              • {a}
            </span>
          ))}
        </div>
      </div>

      {/* P6 IRQ Precise-State Wipe Demo Overlay */}
      {isP6 && irqPreview && (
        <div className="rounded-xl border-2 border-rose-400 bg-rose-50 p-4 space-y-2 text-xs sm:text-sm text-rose-950">
          <p className="font-extrabold flex items-center gap-2 text-rose-800">
            <AlertTriangle className="h-4 w-4" />
            P6 Precise Interrupt Recovery (Slide p.99–103 · L23a 33:07)
          </p>
          <p className="leading-relaxed">
            Suppose an interrupt arrives in the <strong>SAME cycle that the ROB head is retiring</strong> (e.g., Cycle{" "}
            {snap.cycle} while ROB head is retiring). Under P6&apos;s conservative rule:
          </p>
          <ol className="list-decimal pl-5 space-y-1 font-medium">
            <li>
              That head instruction counts as <strong>NOT retired</strong> (everything strictly before it is safely in the
              Register File / Memory).
            </li>
            <li>
              <strong>WIPE ALL non-retired state in 1 shot</strong>: zero the remaining ROB entries, zero ALL Reservation
              Stations, and clear ALL Register Status entries!
            </li>
            <li>
              Handle the IRQ, then <strong>restart Dispatch from that exact non-retired instruction</strong> — now reading
              clean architectural values straight from the RF!
            </li>
          </ol>
        </div>
      )}

      {/* Cycle Stepper Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-strong bg-surface p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={cycleIdx === 0}
            onClick={() => setCycleIdx((c) => Math.max(0, c - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1.5 text-xs font-bold hover:bg-subtle disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <span className="font-mono text-sm font-extrabold px-2 text-ink">
            Cycle {snap.cycle} / {scenario.cycles.length}
          </span>
          <button
            type="button"
            disabled={cycleIdx === scenario.cycles.length - 1}
            onClick={() => setCycleIdx((c) => Math.min(scenario.cycles.length - 1, c + 1))}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 text-amber-300 border border-zinc-950 px-3 py-1.5 text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 cursor-pointer chip-keycap"
          >
            Next Cycle <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCycleIdx(0)}
            aria-label="Reset to cycle 1"
            className="rounded-lg border border-border-default p-1.5 text-ink-muted hover:bg-subtle cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Cycle Jump Pills */}
        <div className="flex flex-wrap gap-1">
          {scenario.cycles.map((c, idx) => (
            <button
              key={c.cycle}
              type="button"
              onClick={() => setCycleIdx(idx)}
              className={`rounded-md border px-2 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                idx === cycleIdx
                  ? "bg-zinc-900 text-amber-300 border-zinc-950"
                  : c.trapCallout
                  ? "bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
              title={c.trapCallout ? "Exam trap occurs in this cycle!" : `Jump to Cycle ${c.cycle}`}
            >
              C{c.cycle}
              {c.trapCallout ? "!" : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Live Cycle Narration Banner */}
      <div className="rounded-xl border border-border-strong bg-blueprint-dots p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ChipBadge tone="dark">CYCLE {snap.cycle}</ChipBadge>
            <h3 className="text-sm sm:text-base font-extrabold text-ink">{snap.headline}</h3>
          </div>
          {(isTomasulo || isP6) && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                snap.cdb
                  ? "border-amber-400 bg-amber-100 text-amber-950"
                  : "border-border-default bg-surface text-ink-muted"
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              CDB: {snap.cdb ? `${snap.cdb.tag} -> ${snap.cdb.value}` : "idle"}
            </div>
          )}
        </div>

        <ul className="space-y-1 text-xs sm:text-sm text-ink-secondary">
          {snap.events.map((ev, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono text-emerald-700 font-bold">▸</span>
              <span>{ev}</span>
            </li>
          ))}
        </ul>

        {snap.trapCallout && (
          <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{snap.trapCallout}</span>
          </div>
        )}
      </div>

      {/* Hardware Tables Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Instruction Status Table */}
        <div className="xl:col-span-7 rounded-xl border border-border-default bg-surface overflow-hidden">
          <div className="bg-subtle border-b border-border-default px-3.5 py-2 flex items-center justify-between">
            <span className="text-xs font-extrabold text-ink">
              Instruction Status {isTomasulo || isP6 ? "(Reference Only)" : ""}
            </span>
            <span className="font-mono text-[10px] text-ink-muted">Through Cycle {snap.cycle}</span>
          </div>
          <div className="overflow-x-auto hw-scroll">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-border-default bg-subtle/40 text-[10px] uppercase text-ink-muted">
                  <th className="py-2 px-3">Instruction</th>
                  <th className="py-2 px-2 text-center">DS</th>
                  <th className="py-2 px-2 text-center">IS</th>
                  <th className="py-2 px-2 text-center">X</th>
                  <th className="py-2 px-2 text-center">{isP6 ? "CM" : "W"}</th>
                  {isP6 ? (
                    <th className="py-2 px-2 text-center">RT</th>
                  ) : (
                    <th className="py-2 px-2 text-center">Order</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {scenario.instructions.map((insn) => {
                  const stageNow = activeStageAtCycle(insn, snap.cycle, isP6);
                  return (
                    <tr
                      key={insn.id}
                      className={stageNow ? "bg-emerald-50/70" : ""}
                    >
                      <td className="py-2 px-3 font-bold text-ink whitespace-nowrap">
                        <span className="text-ink-muted mr-1">{insn.id}.</span>
                        {insn.text}
                        {stageNow && (
                          <span className="ml-2 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            {stageNow} NOW
                          </span>
                        )}
                      </td>
                      <td className={`py-2 px-2 text-center ${stageNow === "DS" ? "font-extrabold text-emerald-800" : ""}`}>
                        {formatStageUpToCycle(insn.ds, snap.cycle)}
                      </td>
                      <td className={`py-2 px-2 text-center ${stageNow === "IS" ? "font-extrabold text-emerald-800" : ""}`}>
                        {formatStageUpToCycle(insn.is, snap.cycle)}
                      </td>
                      <td className={`py-2 px-2 text-center ${stageNow === "X" ? "font-extrabold text-emerald-800" : ""}`}>
                        {formatXUpToCycle(insn.xCycles, snap.cycle)}
                      </td>
                      <td className={`py-2 px-2 text-center ${stageNow === "W" || stageNow === "CM" ? "font-extrabold text-amber-800" : ""}`}>
                        {formatStageUpToCycle(insn.wOrCm, snap.cycle)}
                      </td>
                      {isP6 ? (
                        <td className={`py-2 px-2 text-center ${stageNow === "RT" ? "font-extrabold text-blue-800" : ""}`}>
                          {formatStageUpToCycle(insn.rt, snap.cycle)}
                        </td>
                      ) : (
                        <td className="py-2 px-2 text-center font-bold text-blue-700">
                          {insn.wOrCm && insn.wOrCm <= snap.cycle ? insn.order : ""}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Register Status Table */}
        <div className="xl:col-span-5 rounded-xl border border-border-default bg-surface overflow-hidden">
          <div className="bg-subtle border-b border-border-default px-3.5 py-2 flex items-center justify-between">
            <span className="text-xs font-extrabold text-ink">Register Status (Tw at Cycle {snap.cycle})</span>
            <span className="font-mono text-[10px] text-ink-muted">
              {isP6 ? "ROB#n+ = Ready in ROB" : isTomasulo ? "Tag = RS#" : "Tag = FU"}
            </span>
          </div>
          <div className="p-3 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2.5">
            {scenario.registers.map((reg) => {
              const val = snap.regStatus[reg] ?? "—";
              const isPlus = val.includes("+");
              const isBusy = val !== "—";
              return (
                <div
                  key={reg}
                  className={`rounded-lg border p-2.5 font-mono transition-colors ${
                    isPlus
                      ? "border-emerald-400 bg-emerald-50"
                      : isBusy
                      ? "border-blue-300 bg-blue-50/70"
                      : "border-border-default bg-subtle/40"
                  }`}
                >
                  <span className="block text-[10px] uppercase text-ink-muted font-bold">Reg {reg}</span>
                  <span
                    className={`text-sm font-extrabold ${
                      isPlus ? "text-emerald-800" : isBusy ? "text-blue-900" : "text-ink-muted"
                    }`}
                  >
                    {val}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Functional Units / Reservation Stations Table */}
      <div className="rounded-xl border border-border-default bg-surface overflow-hidden">
        <div className="bg-subtle border-b border-border-default px-3.5 py-2 flex items-center justify-between">
          <span className="text-xs font-extrabold text-ink">
            {scenario.algorithm === "scoreboard"
              ? "Functional Unit Status Table"
              : "Reservation Stations (RS)"}
          </span>
          <span className="font-mono text-[10px] text-ink-muted">
            Highlighted rows changed in Cycle {snap.cycle}
          </span>
        </div>
        <div className="overflow-x-auto hw-scroll">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-border-default bg-subtle/40 text-[10px] uppercase text-ink-muted">
                <th className="py-2 px-3">T_FU</th>
                <th className="py-2 px-2">FU</th>
                <th className="py-2 px-2 text-center">Busy</th>
                <th className="py-2 px-2">OP</th>
                {scenario.algorithm === "scoreboard" ? (
                  <>
                    <th className="py-2 px-2">Rdst</th>
                    <th className="py-2 px-2">R1</th>
                    <th className="py-2 px-2">R2</th>
                  </>
                ) : (
                  <>
                    {isP6 && <th className="py-2 px-2">T_ROB</th>}
                    <th className="py-2 px-2">V1</th>
                    <th className="py-2 px-2">V2</th>
                  </>
                )}
                <th className="py-2 px-2">T1</th>
                <th className="py-2 px-2">T2</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {snap.fus.map((fu) => (
                <tr
                  key={fu.fu}
                  className={fu.changed ? "bg-amber-50/80 font-bold" : fu.busy === "Y" ? "bg-surface" : "bg-subtle/20 text-ink-muted"}
                >
                  <td className="py-2 px-3 font-bold">{fu.tag}</td>
                  <td className="py-2 px-2 font-bold text-ink">{fu.fu}</td>
                  <td className="py-2 px-2 text-center">
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        fu.busy === "Y"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {fu.busy}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-ink">{fu.op || "—"}</td>
                  {scenario.algorithm === "scoreboard" ? (
                    <>
                      <td className="py-2 px-2 text-blue-800">{fu.rdst || "—"}</td>
                      <td className="py-2 px-2">{fu.r1 || "—"}</td>
                      <td className="py-2 px-2">{fu.r2 || "—"}</td>
                    </>
                  ) : (
                    <>
                      {isP6 && <td className="py-2 px-2 text-blue-800 font-bold">{fu.tRob || "—"}</td>}
                      <td className="py-2 px-2 text-emerald-800">{fu.v1 || "—"}</td>
                      <td className="py-2 px-2 text-emerald-800">{fu.v2 || "—"}</td>
                    </>
                  )}
                  <td className="py-2 px-2 text-rose-700 font-bold">{fu.t1 || "—"}</td>
                  <td className="py-2 px-2 text-rose-700 font-bold">{fu.t2 || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* P6 Re-Order Buffer (ROB) Table */}
      {isP6 && snap.rob && (
        <div className="rounded-xl border-2 border-blue-300 bg-surface overflow-hidden">
          <div className="bg-blue-50 border-b border-blue-200 px-3.5 py-2 flex items-center justify-between">
            <span className="text-xs font-extrabold text-blue-950">
              Re-Order Buffer (ROB) — Circular Queue (Head = Next to Retire, Tail = Latest DS)
            </span>
            <span className="font-mono text-[10px] font-bold text-blue-800">
              Greyed rows = Retired (freed!)
            </span>
          </div>
          <div className="overflow-x-auto hw-scroll">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-blue-200 bg-blue-50/40 text-[10px] uppercase text-blue-900">
                  <th className="py-2 px-3">Ptr</th>
                  <th className="py-2 px-2">ROB#</th>
                  <th className="py-2 px-2">Instruction</th>
                  <th className="py-2 px-2">R</th>
                  <th className="py-2 px-2">Value</th>
                  <th className="py-2 px-2 text-center">IS</th>
                  <th className="py-2 px-2 text-center">X</th>
                  <th className="py-2 px-2 text-center">CM</th>
                  <th className="py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {snap.rob.map((row) => (
                  <tr
                    key={row.num}
                    className={
                      row.state === "retired"
                        ? "bg-stone-100 text-stone-400 line-through"
                        : row.isHead
                        ? "bg-blue-50/80 font-bold"
                        : row.state === "complete"
                        ? "bg-emerald-50/50"
                        : ""
                    }
                  >
                    <td className="py-2 px-3 whitespace-nowrap">
                      {row.isHead && (
                        <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white mr-1">
                          HEAD
                        </span>
                      )}
                      {row.isTail && (
                        <span className="rounded bg-amber-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          TAIL
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-2 font-bold">ROB#{row.num}</td>
                    <td className="py-2 px-2 whitespace-nowrap">{row.insn}</td>
                    <td className="py-2 px-2">{row.dest}</td>
                    <td className="py-2 px-2 text-emerald-700">{row.val || "—"}</td>
                    <td className="py-2 px-2 text-center">{row.is || "—"}</td>
                    <td className="py-2 px-2 text-center">{row.x || "—"}</td>
                    <td className="py-2 px-2 text-center">{row.cm || "—"}</td>
                    <td className="py-2 px-3 text-[11px] font-sans font-bold">
                      {row.state === "retired"
                        ? "Retired (Freed)"
                        : row.state === "complete" && !row.isHead
                        ? "Stall on RT (waiting for head)"
                        : row.state === "complete"
                        ? "Ready to Retire next cycle!"
                        : "In Flight"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
