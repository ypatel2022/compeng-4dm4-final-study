"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, CheckCircle2, XCircle, GraduationCap, Eye } from "lucide-react";
import { VM_SCENARIOS, VmScenario } from "@/data/dram-vm-scenarios";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MathTex } from "@/components/ui/Math";
import { InlineCodeText } from "@/components/ui/InlineCodeText";

type AccessOutcome = "Page Hit" | "Page Fault" | "Seg Fault";

interface StepSnapshot {
  stepIndex: number; // 0 = initial state, 1..N = after access k
  access?: {
    processId: string;
    logicalBinary: string;
    pageBitsStr: string;
    offsetBitsStr: string;
    pageNum: number;
    outcome: AccessOutcome;
    evictedPage?: number;
    evictedFrame?: number;
    assignedFrame?: number;
    physicalBinary?: string;
    explanation: string;
  };
  /** processId -> pageNum -> frameNum | null ('X') */
  pageTables: Record<string, Record<number, number | null>>;
  /** processId -> pageNum -> lruAge (only loaded pages) */
  lruAges: Record<string, Record<number, number>>;
  /** frameNum -> label */
  frames: Record<number, string>;
}

function toBin(n: number, bits: number): string {
  return n.toString(2).padStart(bits, "0");
}

function simulateVm(scenario: VmScenario): StepSnapshot[] {
  const numFrames = Math.floor(scenario.mainMemoryBytes / scenario.pageSizeBytes);
  const pageTables: Record<string, Record<number, number | null>> = {};
  const lruAges: Record<string, Record<number, number>> = {};
  const frames: Record<number, string> = {};

  for (let f = 0; f < numFrames; f++) {
    frames[f] = scenario.takenFrames.includes(f) ? "TAKEN (Other)" : "FREE";
  }

  for (const proc of scenario.processes) {
    const numPages = Math.floor(proc.sizeBytes / scenario.pageSizeBytes);
    pageTables[proc.id] = {};
    lruAges[proc.id] = {};
    for (let p = 0; p < numPages; p++) {
      if (proc.initialFrames[p] !== undefined) {
        const f = proc.initialFrames[p];
        pageTables[proc.id][p] = f;
        lruAges[proc.id][p] = 0;
        frames[f] = `${proc.id} · Page ${p}`;
      } else {
        pageTables[proc.id][p] = null;
      }
    }
  }

  const cloneSnap = (
    stepIndex: number,
    access?: StepSnapshot["access"]
  ): StepSnapshot => ({
    stepIndex,
    access,
    pageTables: JSON.parse(JSON.stringify(pageTables)),
    lruAges: JSON.parse(JSON.stringify(lruAges)),
    frames: { ...frames },
  });

  const snapshots: StepSnapshot[] = [cloneSnap(0)];

  scenario.accesses.forEach((acc, i) => {
    const pageBitsStr = acc.logicalBinary.slice(0, scenario.pageBits);
    const offsetBitsStr = acc.logicalBinary.slice(scenario.pageBits);
    const pageNum = parseInt(pageBitsStr, 2);
    const procTable = pageTables[acc.processId];
    const procAges = lruAges[acc.processId];
    const totalPages = Object.keys(procTable).length;

    if (pageNum >= totalPages) {
      snapshots.push(
        cloneSnap(i + 1, {
          processId: acc.processId,
          logicalBinary: acc.logicalBinary,
          pageBitsStr,
          offsetBitsStr,
          pageNum,
          outcome: "Seg Fault",
          explanation: `Page ${pageNum} (${pageBitsStr}) is NOT in ${acc.processId}'s page table (only ${totalPages} pages: 0–${totalPages - 1}) -> MMU TRAP -> Seg Fault! Table & LRU ages remain UNCHANGED.`,
        })
      );
      return;
    }

    const currentFrame = procTable[pageNum];
    if (currentFrame !== null) {
      // Page Hit: accessed -> 0, all other loaded pages of THIS process -> +1
      for (const loadedP of Object.keys(procAges)) {
        const pInt = Number(loadedP);
        procAges[pInt] = pInt === pageNum ? 0 : procAges[pInt] + 1;
      }
      const physicalBinary = `${toBin(currentFrame, scenario.pageBits)}${offsetBitsStr}`;
      snapshots.push(
        cloneSnap(i + 1, {
          processId: acc.processId,
          logicalBinary: acc.logicalBinary,
          pageBitsStr,
          offsetBitsStr,
          pageNum,
          outcome: "Page Hit",
          assignedFrame: currentFrame,
          physicalBinary,
          explanation: `Page ${pageNum} maps to Frame ${currentFrame} (${toBin(currentFrame, scenario.pageBits)}). Copy offset ${offsetBitsStr} UNCHANGED -> Physical ${physicalBinary}. Reset ${acc.processId} Page ${pageNum} age -> 0; increment all other loaded ${acc.processId} pages by +1.`,
        })
      );
      return;
    }

    // Page Fault: find largest age in THIS process
    let victimPage = -1;
    let maxAge = -1;
    for (const [pStr, age] of Object.entries(procAges)) {
      if (age > maxAge) {
        maxAge = age;
        victimPage = Number(pStr);
      }
    }
    const victimFrame = procTable[victimPage] as number;
    procTable[victimPage] = null; // back to X
    delete procAges[victimPage];

    // Increment remaining loaded ages, insert new page at age 0
    for (const pStr of Object.keys(procAges)) {
      procAges[Number(pStr)] += 1;
    }
    procTable[pageNum] = victimFrame;
    procAges[pageNum] = 0;
    frames[victimFrame] = `${acc.processId} · Page ${pageNum}`;

    const physicalBinary = `${toBin(victimFrame, scenario.pageBits)}${offsetBitsStr}`;
    snapshots.push(
      cloneSnap(i + 1, {
        processId: acc.processId,
        logicalBinary: acc.logicalBinary,
        pageBitsStr,
        offsetBitsStr,
        pageNum,
        outcome: "Page Fault",
        evictedPage: victimPage,
        evictedFrame: victimFrame,
        assignedFrame: victimFrame,
        physicalBinary,
        explanation: `Page ${pageNum} is in table with Frame = X (backing store) -> Page Fault! Halt CPU -> pick ${acc.processId}'s LRU victim: Page ${victimPage} (age ${maxAge}, Frame ${victimFrame}) -> evict to X -> load Page ${pageNum} into Frame ${victimFrame} (age 0) -> retry -> Physical ${physicalBinary}!`,
      })
    );
  });

  return snapshots;
}

export function PagingVmLab() {
  const [scenarioId, setScenarioId] = useState(VM_SCENARIOS[0].id);
  const [step, setStep] = useState(0);
  const [quizMode, setQuizMode] = useState(false);
  const [guess, setGuess] = useState<AccessOutcome | null>(null);

  const scenario = VM_SCENARIOS.find((s) => s.id === scenarioId) ?? VM_SCENARIOS[0];
  const snapshots = useMemo(() => simulateVm(scenario), [scenario]);

  const current = snapshots[Math.min(step, snapshots.length - 1)];
  const nextAccess = step < scenario.accesses.length ? snapshots[step + 1].access : null;
  const numFrames = Math.floor(scenario.mainMemoryBytes / scenario.pageSizeBytes);

  const selectScenario = (id: string) => {
    setScenarioId(id);
    setStep(0);
    setGuess(null);
  };

  return (
    <div className="space-y-4">
      {/* Scenario Selector + Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {VM_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                sc.id === scenarioId
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {sc.title.split(" — ")[0]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setQuizMode((v) => !v);
            setGuess(null);
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer chip-keycap ${
            quizMode
              ? "bg-emerald-600 text-white border-emerald-700"
              : "bg-zinc-900 text-amber-300 border-zinc-950"
          }`}
        >
          {quizMode ? <Eye className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
          {quizMode ? "Walkthrough Mode" : "Predict-Next Quiz"}
        </button>
      </div>

      {/* Sizing Formula Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl border border-border-default bg-subtle/60 p-3">
          <p className="text-[10px] font-mono uppercase text-ink-muted">Frames in RAM</p>
          <p className="font-mono text-base font-extrabold text-ink">
            {numFrames}{" "}
            <span className="text-xs font-normal text-ink-muted">
              (<MathTex tex={`\\frac{${scenario.mainMemoryBytes}}{${scenario.pageSizeBytes}}`} />)
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-border-default bg-subtle/60 p-3">
          <p className="text-[10px] font-mono uppercase text-ink-muted">Page Offset Bits</p>
          <p className="font-mono text-base font-extrabold text-emerald-700">
            {scenario.offsetBits} bits{" "}
            <span className="text-xs font-normal text-ink-muted">
              (<MathTex tex={`\\log_2(${scenario.pageSizeBytes})`} />)
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-border-default bg-subtle/60 p-3">
          <p className="text-[10px] font-mono uppercase text-ink-muted">Page / Frame # Bits</p>
          <p className="font-mono text-base font-extrabold text-blue-700">
            {scenario.pageBits} bits
          </p>
        </div>
        <div className="rounded-xl border border-border-default bg-subtle/60 p-3">
          <p className="text-[10px] font-mono uppercase text-ink-muted">Taken Frames</p>
          <p className="font-mono text-base font-extrabold text-rose-700">
            {scenario.takenFrames.join(", ")}
          </p>
        </div>
      </div>

      <p className="rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs text-blue-950 font-medium">
        <span className="font-bold">Bit-width rule ({scenario.source}):</span>{" "}
        <InlineCodeText text={scenario.bitWidthRuleNote} />
      </p>

      {/* Stepper Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-strong bg-surface p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => {
              setStep((s) => Math.max(0, s - 1));
              setGuess(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1.5 text-xs font-bold hover:bg-subtle disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <span className="font-mono text-xs font-bold px-2">
            Access {step} / {scenario.accesses.length}
          </span>
          <button
            type="button"
            disabled={step === scenario.accesses.length}
            onClick={() => {
              setStep((s) => Math.min(scenario.accesses.length, s + 1));
              setGuess(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 text-amber-300 border border-zinc-950 px-3 py-1.5 text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 cursor-pointer chip-keycap"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setGuess(null);
            }}
            aria-label="Reset walkthrough"
            className="rounded-lg border border-border-default p-1.5 text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Access Timeline Pills */}
        <div className="flex flex-wrap gap-1">
          {snapshots.slice(1).map((snap) => {
            const active = snap.stepIndex === step;
            const past = snap.stepIndex < step;
            const outcome = snap.access!.outcome;
            const dotColor =
              outcome === "Page Hit"
                ? "bg-emerald-500"
                : outcome === "Page Fault"
                ? "bg-amber-500"
                : "bg-rose-500";
            return (
              <button
                key={snap.stepIndex}
                type="button"
                onClick={() => {
                  setStep(snap.stepIndex);
                  setGuess(null);
                }}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                  active
                    ? "bg-zinc-900 text-white border-zinc-950"
                    : past
                    ? "bg-subtle text-ink border-border-default"
                    : "bg-surface text-ink-muted border-border-default hover:bg-subtle"
                }`}
              >
                {!quizMode || snap.stepIndex <= step ? (
                  <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                ) : null}
                #{snap.stepIndex}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiz Prompt (Predict Next Access) */}
      {quizMode && nextAccess && (
        <div className="rounded-xl border-2 border-amber-400 bg-amber-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold text-amber-950">
              Predict Access #{step + 1}: <span className="font-mono">{nextAccess.processId}</span> requests{" "}
              <span className="font-mono bg-white px-2 py-0.5 rounded border border-amber-300">
                0b{nextAccess.pageBitsStr}
                <span className="text-amber-500 mx-0.5">|</span>
                {nextAccess.offsetBitsStr}
              </span>{" "}
              (Page {nextAccess.pageNum})
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["Page Hit", "Page Fault", "Seg Fault"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setGuess(opt)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer chip-keycap ${
                  guess === opt
                    ? opt === nextAccess.outcome
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-rose-600 text-white border-rose-700"
                    : "bg-surface text-ink border-border-strong hover:bg-subtle"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {guess && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <p
                className={`font-bold flex items-center gap-1.5 ${
                  guess === nextAccess.outcome ? "text-emerald-800" : "text-rose-800"
                }`}
              >
                {guess === nextAccess.outcome ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {guess === nextAccess.outcome
                  ? "Correct. Select Next to apply this access to the page table and LRU ages."
                  : `Incorrect: this access is a ${nextAccess.outcome}. Select Next to see the trace.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep((s) => s + 1);
                  setGuess(null);
                }}
                className="rounded-lg bg-zinc-900 text-amber-300 px-3 py-1 font-bold cursor-pointer"
              >
                Apply Access #{step + 1} →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Live Binary Bit-Splitter Card */}
      {current.access && (
        <div className="rounded-xl border border-border-default bg-blueprint-dots p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ChipBadge
                tone={
                  current.access.outcome === "Page Hit"
                    ? "emerald"
                    : current.access.outcome === "Page Fault"
                    ? "amber"
                    : "crimson"
                }
              >
                {current.access.outcome}
              </ChipBadge>
              <span className="font-mono text-xs font-bold text-ink">
                Access #{current.stepIndex} · {current.access.processId}
              </span>
            </div>
            {current.access.evictedPage !== undefined && (
              <span className="font-mono text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded px-2 py-0.5">
                LRU Evicted: Page {current.access.evictedPage} (Frame {current.access.evictedFrame}) → X
              </span>
            )}
          </div>

          {/* Visual Address Split */}
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <div className="flex items-center rounded-lg border border-border-strong bg-surface overflow-hidden">
              <div className="bg-blue-50 px-3 py-2 border-r-2 border-blue-500">
                <span className="block text-[10px] text-blue-700 font-bold">PAGE # ({current.access.pageNum})</span>
                <span className="text-base font-extrabold text-blue-900">{current.access.pageBitsStr}</span>
              </div>
              <div className="bg-emerald-50 px-3 py-2">
                <span className="block text-[10px] text-emerald-700 font-bold">OFFSET (UNCHANGED)</span>
                <span className="text-base font-extrabold text-emerald-900">{current.access.offsetBitsStr}</span>
              </div>
            </div>

            <span className="text-lg font-extrabold text-ink-muted">→</span>

            {current.access.physicalBinary ? (
              <div className="flex items-center rounded-lg border border-border-strong bg-surface overflow-hidden">
                <div className="bg-amber-50 px-3 py-2 border-r-2 border-amber-500">
                  <span className="block text-[10px] text-amber-800 font-bold">
                    FRAME # ({current.access.assignedFrame})
                  </span>
                  <span className="text-base font-extrabold text-amber-950">
                    {current.access.physicalBinary.slice(0, scenario.pageBits)}
                  </span>
                </div>
                <div className="bg-emerald-50 px-3 py-2">
                  <span className="block text-[10px] text-emerald-700 font-bold">SAME OFFSET</span>
                  <span className="text-base font-extrabold text-emerald-900">{current.access.offsetBitsStr}</span>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-extrabold text-rose-800">
                TRAP! Out of process bounds → No Physical Address
              </div>
            )}
          </div>

          <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">{current.access.explanation}</p>
        </div>
      )}

      {/* Side-by-Side Page Table(s) + Physical RAM Frames */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Page Tables */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {scenario.processes.map((proc) => {
            const pTable = current.pageTables[proc.id];
            const pAges = current.lruAges[proc.id];
            const maxAge = Math.max(-1, ...Object.values(pAges));
            return (
              <div key={proc.id} className="rounded-xl border border-border-default bg-surface overflow-hidden">
                <div className="bg-subtle border-b border-border-default px-3.5 py-2 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-ink">{proc.name}</span>
                  <span className="font-mono text-[10px] text-ink-muted">Page Table + LRU</span>
                </div>
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-border-default text-[10px] uppercase text-ink-muted bg-subtle/40">
                      <th className="py-1.5 px-3">Page</th>
                      <th className="py-1.5 px-3">Frame</th>
                      <th className="py-1.5 px-3 text-right">LRU Age</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {Object.entries(pTable).map(([pStr, frame]) => {
                      const pNum = Number(pStr);
                      const age = pAges[pNum];
                      const isTarget =
                        current.access?.processId === proc.id && current.access?.pageNum === pNum;
                      const isEvicted =
                        current.access?.processId === proc.id && current.access?.evictedPage === pNum;
                      const isOldest = age !== undefined && age === maxAge && maxAge > 0;
                      return (
                        <tr
                          key={pNum}
                          className={
                            isTarget
                              ? "bg-emerald-50 font-bold"
                              : isEvicted
                              ? "bg-rose-50 font-bold"
                              : ""
                          }
                        >
                          <td className="py-1.5 px-3 text-ink">
                            0b{toBin(pNum, scenario.pageBits)}{" "}
                            <span className="text-ink-muted">({pNum})</span>
                          </td>
                          <td className="py-1.5 px-3">
                            {frame === null ? (
                              <span className="font-bold text-rose-600">X (Swap)</span>
                            ) : (
                              <span className="font-bold text-blue-700">
                                0b{toBin(frame, scenario.pageBits)}{" "}
                                <span className="text-ink-muted">({frame})</span>
                              </span>
                            )}
                          </td>
                          <td className="py-1.5 px-3 text-right">
                            {age === undefined ? (
                              <span className="text-ink-muted">—</span>
                            ) : (
                              <span
                                className={`inline-block rounded px-1.5 py-0.5 ${
                                  isOldest
                                    ? "bg-amber-100 text-amber-900 font-extrabold border border-amber-300"
                                    : age === 0
                                    ? "bg-emerald-100 text-emerald-900 font-bold"
                                    : "text-ink-secondary"
                                }`}
                              >
                                {age}
                                {isOldest ? " (LRU)" : ""}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        {/* Physical Memory Frames Map */}
        <div className="lg:col-span-4 rounded-xl border border-border-default bg-surface overflow-hidden">
          <div className="bg-subtle border-b border-border-default px-3.5 py-2 flex items-center justify-between">
            <span className="text-xs font-extrabold text-ink">Physical RAM ({scenario.mainMemoryBytes} B)</span>
            <span className="font-mono text-[10px] text-ink-muted">{numFrames} Frames</span>
          </div>
          <div className="divide-y divide-border-default font-mono text-xs">
            {Array.from({ length: numFrames }).map((_, f) => {
              const label = current.frames[f];
              const isTaken = label.startsWith("TAKEN");
              const isHitFrame = current.access?.assignedFrame === f;
              return (
                <div
                  key={f}
                  className={`flex items-center justify-between px-3 py-2 ${
                    isTaken
                      ? "bg-stone-100 text-stone-500"
                      : isHitFrame
                      ? "bg-emerald-50 text-emerald-900 font-bold"
                      : "bg-surface text-ink"
                  }`}
                >
                  <span className="text-ink-muted">
                    Frame {f} (0b{toBin(f, scenario.pageBits)})
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                      isTaken
                        ? "bg-stone-200 text-stone-600"
                        : label.startsWith("P0")
                        ? "bg-blue-100 text-blue-800"
                        : label.startsWith("P1")
                        ? "bg-teal-100 text-teal-800"
                        : "text-ink-muted"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
