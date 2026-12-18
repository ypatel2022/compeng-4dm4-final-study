"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { DRILL_QUESTIONS_4DK } from "@/data/exam-drill-4dk";
import { useProgress } from "@/components/layout/ProgressContext";

type FilterTopic = "all" | "mac" | "arq" | "ipv4" | "tcp-nat";

export default function ExamDrill4dkPage() {
  const { drillCorrect, recordDrillResult } = useProgress();
  const [filter, setFilter] = useState<FilterTopic>("all");
  const [selected, setSelected] = useState<Record<string, number>>({});

  const visible = useMemo(
    () => (filter === "all" ? DRILL_QUESTIONS_4DK : DRILL_QUESTIONS_4DK.filter((q) => q.topic === filter)),
    [filter]
  );

  const correctCount = DRILL_QUESTIONS_4DK.filter((q) => drillCorrect[q.id]).length;

  const choose = (qId: string, idx: number, correctIdx: number) => {
    setSelected((prev) => ({ ...prev, [qId]: idx }));
    recordDrillResult(qId, idx === correctIdx);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-rose-700">
              COMPENG 4DK4 · Past Finals &amp; FinalReview Bank
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">4DK4 Exam Drill &amp; Traps</h1>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-ink-muted">
            <span>
              <strong className="text-ink">
                {correctCount}/{DRILL_QUESTIONS_4DK.length}
              </strong>{" "}
              solved
            </span>
            {Object.keys(selected).length > 0 && (
              <button
                type="button"
                onClick={() => setSelected({})}
                className="inline-flex items-center gap-1 hover:text-ink cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Clear selections
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: "all", label: `All (${DRILL_QUESTIONS_4DK.length})` },
            { id: "mac", label: "MAC & CSMA-CD" },
            { id: "arq", label: "ARQ" },
            { id: "ipv4", label: "IPv4, ARP & Routing" },
            { id: "tcp-nat", label: "TCP Reno & NAT" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id as FilterTopic)}
              className={`rounded-lg border px-3 py-1 font-bold cursor-pointer ${
                filter === f.id
                  ? "border-rose-500 bg-rose-50 text-rose-900"
                  : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-4">
        {visible.map((q, qIdx) => {
          const picked = selected[q.id];
          const answered = picked !== undefined;
          const isRight = picked === q.correctIndex;

          return (
            <div key={q.id} className="rounded-2xl border border-border-default bg-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="rounded bg-subtle px-2 py-0.5 font-bold text-ink-secondary">
                  Q{qIdx + 1} · {q.topicLabel}
                </span>
                <span className="text-ink-muted">{q.source}</span>
              </div>
              <p className="text-sm font-bold text-ink leading-snug">{q.prompt}</p>
              <div className="space-y-2">
                {q.options.map((opt, idx) => {
                  const isThisPicked = picked === idx;
                  const isCorrectOpt = idx === q.correctIndex;
                  let style = "border-border-default bg-surface hover:bg-subtle/60 text-ink-secondary";
                  if (answered) {
                    if (isCorrectOpt) {
                      style = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                    } else if (isThisPicked) {
                      style = "border-rose-500 bg-rose-50 text-rose-950";
                    } else {
                      style = "border-border-default bg-subtle/30 text-ink-muted";
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => choose(q.id, idx, q.correctIndex)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${style}`}
                    >
                      <span className="font-mono font-bold shrink-0">{String.fromCharCode(65 + idx)}.</span>
                      <span className="flex-1">{opt}</span>
                      {answered && isCorrectOpt && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                      {answered && isThisPicked && !isCorrectOpt && <XCircle className="h-4 w-4 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${
                    isRight
                      ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
                      : "border-amber-300 bg-amber-50/70 text-amber-950"
                  }`}
                >
                  <strong>{isRight ? "Correct." : "Watch out:"}</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
