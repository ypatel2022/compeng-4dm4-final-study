"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, RotateCcw, XCircle, Eye, GraduationCap } from "lucide-react";
import { DRAM_SCENARIOS, DramCase, DramPolicy } from "@/data/dram-vm-scenarios";
import { ChipBadge } from "@/components/ui/ChipBadge";

interface ComputedAccessRow {
  idx: number;
  bank: number;
  row: number;
  col: number;
  op: "R" | "W";
  openBefore: number | null;
  caseType: DramCase;
  commands: string;
  openAfter: number | null;
  note?: string;
}

const COMMAND_OPTIONS = ["R/W", "A + R/W", "P + A + R/W", "A + R/W + (P)"] as const;

export function DramCommandLab() {
  const [scenarioId, setScenarioId] = useState(DRAM_SCENARIOS[0].id);
  const [policy, setPolicy] = useState<DramPolicy>("open-row");
  const [quizMode, setQuizMode] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const scenario = DRAM_SCENARIOS.find((s) => s.id === scenarioId) ?? DRAM_SCENARIOS[0];

  const rows = useMemo<ComputedAccessRow[]>(() => {
    const bankRows: Record<number, number | null> = { ...scenario.initialOpenRows };
    return scenario.accesses.map((acc, idx) => {
      if (acc.longIdleGapBefore) {
        bankRows[acc.bank] = null;
      }
      const openBefore = bankRows[acc.bank] ?? null;
      let caseType: DramCase;
      let commands: string;
      let openAfter: number | null;

      if (policy === "open-row") {
        if (openBefore === acc.row) {
          caseType = "Hit";
          commands = "R/W";
        } else if (openBefore === null) {
          caseType = "Idle/Closed";
          commands = "A + R/W";
        } else {
          caseType = "Conflict";
          commands = "P + A + R/W";
        }
        openAfter = acc.row;
      } else {
        // Closed-row policy: bank closes after each access unless next buffered request hits same row
        if (openBefore === acc.row) {
          caseType = "Hit";
          commands = "R/W";
          openAfter = null;
        } else if (openBefore === null) {
          caseType = "Idle/Closed";
          commands = "A + R/W + (P)";
          openAfter = null;
        } else {
          // Only possible on access #1 if initial assumption had an old row open
          caseType = "Conflict";
          commands = "P + A + R/W";
          openAfter = null;
        }
      }
      bankRows[acc.bank] = openAfter;
      return {
        idx: idx + 1,
        bank: acc.bank,
        row: acc.row,
        col: acc.col,
        op: acc.op,
        openBefore,
        caseType,
        commands,
        openAfter,
        note: acc.note,
      };
    });
  }, [scenario, policy]);

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setAnswers({});
  };

  const correctCount = rows.filter((r) => answers[r.idx] === r.commands).length;

  return (
    <div className="space-y-4">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {DRAM_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                sc.id === scenarioId
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {sc.title.split(" (")[0]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Open vs Closed policy toggle */}
          <div className="inline-flex rounded-lg border border-border-strong bg-subtle p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setPolicy("open-row");
                setAnswers({});
              }}
              className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                policy === "open-row" ? "bg-surface text-ink shadow-xs" : "text-ink-muted hover:text-ink"
              }`}
            >
              Open-Row Policy
            </button>
            <button
              type="button"
              onClick={() => {
                setPolicy("closed-row");
                setAnswers({});
              }}
              className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                policy === "closed-row" ? "bg-surface text-ink shadow-xs" : "text-ink-muted hover:text-ink"
              }`}
            >
              Closed-Row Policy
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuizMode((v) => !v);
              setAnswers({});
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer chip-keycap ${
              quizMode
                ? "bg-emerald-600 text-white border-emerald-700"
                : "bg-zinc-900 text-amber-300 border-zinc-950"
            }`}
          >
            {quizMode ? <Eye className="h-3.5 w-3.5" /> : <GraduationCap className="h-3.5 w-3.5" />}
            {quizMode ? "Show Solutions" : "Exam Drill Mode"}
          </button>
        </div>
      </div>

      {/* Scenario Context */}
      <div className="rounded-xl border border-border-default bg-subtle/60 p-3.5 text-xs space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-ink">{scenario.title}</span>
          <span className="font-mono text-ink-muted">{scenario.source}</span>
        </div>
        <p className="text-ink-secondary">{scenario.description}</p>
        <p className="font-mono text-blue-800 font-semibold">Initial State: {scenario.initialAssumptionNote}</p>
      </div>

      {/* Exact Exam Table */}
      <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default bg-surface">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-subtle border-b border-border-default text-[11px] uppercase tracking-wider text-ink-muted font-mono">
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-3">Access (Bank, Row, Col)</th>
              <th className="py-2.5 px-3">Open Before</th>
              <th className="py-2.5 px-3">Case</th>
              <th className="py-2.5 px-3">Backend Commands</th>
              <th className="py-2.5 px-3">Open After</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default">
            {rows.map((r) => {
              const userAns = answers[r.idx];
              const isCorrect = userAns === r.commands;
              const caseTone =
                r.caseType === "Hit" ? "emerald" : r.caseType === "Idle/Closed" ? "cobalt" : "crimson";

              return (
                <tr key={r.idx} className="hover:bg-subtle/40 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-ink-muted">{r.idx}</td>
                  <td className="py-3 px-3 font-mono font-bold text-ink">
                    Bank {r.bank} · Row {r.row}, Col {r.col} ({r.op})
                    {r.note && !quizMode && (
                      <p className="font-sans font-normal text-xs text-ink-secondary mt-0.5">{r.note}</p>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-ink-secondary">
                    {r.openBefore === null ? "Closed (none)" : `Row ${r.openBefore}`}
                  </td>
                  <td className="py-3 px-3">
                    {!quizMode || userAns ? (
                      <ChipBadge tone={caseTone}>{r.caseType}</ChipBadge>
                    ) : (
                      <span className="font-mono text-xs text-ink-muted">???</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    {quizMode ? (
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap gap-1">
                          {COMMAND_OPTIONS.map((opt) => {
                            const picked = userAns === opt;
                            const right = opt === r.commands;
                            let cls = "border-border-strong bg-surface text-ink-secondary hover:bg-subtle";
                            if (picked && right) cls = "border-emerald-500 bg-emerald-100 text-emerald-900";
                            else if (picked && !right) cls = "border-rose-500 bg-rose-100 text-rose-900";
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setAnswers((prev) => ({ ...prev, [r.idx]: opt }))}
                                className={`rounded border px-2 py-1 font-mono text-[11px] font-bold cursor-pointer ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {userAns && (
                          <p
                            className={`text-xs flex items-center gap-1 font-semibold ${
                              isCorrect ? "text-emerald-700" : "text-rose-700"
                            }`}
                          >
                            {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                            {isCorrect ? "Correct." : `Expected: ${r.commands}`}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="font-mono font-extrabold text-ink">{r.commands}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-ink-secondary">
                    {r.openAfter === null ? "Closed (P)" : `Row ${r.openAfter}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {quizMode && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 px-4 py-2.5 text-xs">
          <span className="font-bold text-emerald-900">
            Score: {correctCount} / {rows.length} accesses nailed
          </span>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Drill
          </button>
        </div>
      )}
    </div>
  );
}
