"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Flame, RotateCcw, Star, XCircle } from "lucide-react";
import { EXAM_QUESTIONS, EXAM_TRAPS, QuestionArea } from "@/data/exam-questions";
import { useProgress } from "@/components/layout/ProgressContext";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { InlineCodeText } from "@/components/ui/InlineCodeText";

type FilterKind = "all" | QuestionArea | "starred" | "traps";

const AREA_LABELS: Record<QuestionArea, { label: string; tone: "cobalt" | "amber" | "emerald" | "teal" }> = {
  "dram-vm": { label: "DRAM & VM", tone: "cobalt" },
  superscalar: { label: "Superscalar", tone: "amber" },
  ooo: { label: "Out-of-Order", tone: "emerald" },
  multiprocessor: { label: "Multiprocessor", tone: "teal" },
};

export default function ExamDrillPage() {
  const [tab, setTab] = useState<"quiz" | "traps">("quiz");
  const [filter, setFilter] = useState<FilterKind>("all");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const { drillCorrect, recordDrillResult } = useProgress();

  const filteredQuestions = useMemo(() => {
    return EXAM_QUESTIONS.filter((q) => {
      if (filter === "all") return true;
      if (filter === "starred") return Boolean(q.starred);
      if (filter === "traps") return Boolean(q.isTrap);
      return q.area === filter;
    });
  }, [filter]);

  const answeredInView = filteredQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const correctInView = filteredQuestions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;
  const totalSavedCorrect = Object.values(drillCorrect).filter(Boolean).length;

  const handleChoose = (qId: string, optionIdx: number, correctIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    recordDrillResult(qId, optionIdx === correctIndex);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <ChipBadge tone="crimson">
              <Flame className="h-3 w-3 mr-1" /> HYPER-OPTIMIZED EXAM DRILL
            </ChipBadge>
            <ChipBadge tone="dark">
              {EXAM_QUESTIONS.length} LIKELY EXAM Qs · {EXAM_TRAPS.length} TRAP BUSTERS
            </ChipBadge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Final Exam Drill &amp; Trap Buster
          </h1>
          <p className="text-sm text-ink-secondary max-w-2xl">
            Every question targets the exact rules, calculations, TA clarifications, and deductions from the COMPENG
            4DM4 final scope.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl border border-border-strong bg-subtle p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab("quiz")}
            className={`rounded-lg px-4 py-2 cursor-pointer transition-colors ${
              tab === "quiz" ? "bg-zinc-900 text-amber-300 shadow-xs" : "text-ink-secondary hover:text-ink"
            }`}
          >
            Exam Quiz ({EXAM_QUESTIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("traps")}
            className={`rounded-lg px-4 py-2 cursor-pointer transition-colors ${
              tab === "traps" ? "bg-rose-600 text-white shadow-xs" : "text-ink-secondary hover:text-ink"
            }`}
          >
            Top {EXAM_TRAPS.length} Exam Traps
          </button>
        </div>
      </header>

      {tab === "quiz" ? (
        <div className="space-y-5">
          {/* Filter + Score Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-default bg-surface p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "All Topics" },
                  { id: "starred", label: "★ Diagram Rules" },
                  { id: "traps", label: "Traps Only" },
                  { id: "ooo", label: "Out-of-Order" },
                  { id: "superscalar", label: "Superscalar" },
                  { id: "multiprocessor", label: "Multiprocessor" },
                  { id: "dram-vm", label: "DRAM & VM" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                    filter === f.id
                      ? "bg-zinc-900 text-amber-300 border-zinc-950"
                      : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="font-bold text-emerald-700">
                Session: {correctInView}/{answeredInView} ({filteredQuestions.length} shown)
              </span>
              <span className="text-ink-muted hidden sm:inline">
                Saved Best: {totalSavedCorrect}/{EXAM_QUESTIONS.length}
              </span>
              <button
                type="button"
                onClick={() => setSelectedAnswers({})}
                className="inline-flex items-center gap-1 rounded border border-border-default px-2 py-1 text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Clear
              </button>
            </div>
          </div>

          {/* Question List */}
          <div className="space-y-4">
            {filteredQuestions.map((q, qIdx) => {
              const chosen = selectedAnswers[q.id];
              const answered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;
              const meta = AREA_LABELS[q.area];

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-border-default bg-surface p-5 space-y-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-extrabold text-ink-muted">Q{qIdx + 1}</span>
                      <ChipBadge tone={meta.tone}>{meta.label}</ChipBadge>
                      {q.starred && (
                        <ChipBadge tone="crimson">
                          <Star className="h-3 w-3 mr-0.5 fill-rose-500" /> DIAGRAM ★
                        </ChipBadge>
                      )}
                      {q.isTrap && <ChipBadge tone="amber">TRAP!</ChipBadge>}
                    </div>
                    <span className="font-mono text-[11px] text-ink-muted">{q.source}</span>
                  </div>

                  <h2 className="text-sm sm:text-base font-extrabold text-ink leading-snug">
                    <InlineCodeText text={q.prompt} />
                  </h2>

                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt, idx) => {
                      const picked = chosen === idx;
                      const rightOpt = idx === q.correctIndex;
                      let style = "border-border-default bg-surface text-ink hover:bg-subtle hover:border-border-strong";
                      if (answered) {
                        if (rightOpt) style = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
                        else if (picked && !rightOpt) style = "border-rose-500 bg-rose-50 text-rose-950 font-bold";
                        else style = "border-border-default bg-subtle/30 text-ink-muted";
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleChoose(q.id, idx, q.correctIndex)}
                          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer ${style}`}
                        >
                          <span className="font-mono font-extrabold shrink-0 mt-0.5">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span className="flex-1 leading-relaxed">
                            <InlineCodeText text={opt} />
                          </span>
                          {answered && rightOpt && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />}
                          {answered && picked && !rightOpt && <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${
                        isCorrect
                          ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
                          : "border-rose-300 bg-rose-50/70 text-rose-950"
                      }`}
                    >
                      <span className="font-extrabold mr-1.5">
                        {isCorrect ? "Nailed it!" : "Watch out —"}
                      </span>
                      <InlineCodeText text={q.explanation} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* Top 10 Traps & Disagreements Buster */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXAM_TRAPS.map((trap, i) => {
            const meta = AREA_LABELS[trap.area];
            return (
              <div
                key={trap.id}
                className="rounded-2xl border border-rose-200 bg-surface p-5 space-y-3 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-rose-600 text-white font-mono text-xs font-extrabold">
                      #{i + 1}
                    </span>
                    <ChipBadge tone={meta.tone}>{meta.label}</ChipBadge>
                  </div>
                  <span className="font-mono text-[10px] text-ink-muted">{trap.source}</span>
                </div>
                <h2 className="text-base font-extrabold text-ink flex items-start gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-1" />
                  <InlineCodeText text={trap.title} />
                </h2>
                <div className="rounded-lg bg-rose-50/70 border border-rose-200 p-2.5 text-xs text-rose-950">
                  <strong className="font-bold">Common Mistake: </strong>
                  <InlineCodeText text={trap.wrongMove} />
                </div>
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5 text-xs text-emerald-950">
                  <strong className="font-bold">Exam-Winning Rule: </strong>
                  <InlineCodeText text={trap.examRule} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
