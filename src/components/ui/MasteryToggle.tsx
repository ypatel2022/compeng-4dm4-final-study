"use client";

import React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { MasteryTopicId, useProgress } from "@/components/layout/ProgressContext";

export function MasteryToggle({ topicId, label }: { topicId: MasteryTopicId; label?: string }) {
  const { mastered, toggleMastered } = useProgress();
  const done = Boolean(mastered[topicId]);

  return (
    <button
      type="button"
      onClick={() => toggleMastered(topicId)}
      aria-pressed={done}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
        done
          ? "border-emerald-400 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          : "border-border-strong bg-surface text-ink-secondary hover:bg-subtle hover:text-ink"
      }`}
    >
      {done ? (
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
      ) : (
        <Circle className="h-3.5 w-3.5 text-ink-muted" />
      )}
      <span>{label ?? (done ? "Mastered" : "Mark Drilled")}</span>
    </button>
  );
}
