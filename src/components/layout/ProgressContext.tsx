"use client";

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "compeng4dm4-final-prep-v1";

export const ALL_MASTERY_TOPICS = [
  { id: "dram-commands", area: "dram-vm", label: "★ DRAM Commands (A / R-W / P)", starred: true },
  { id: "dram-structure", area: "dram-vm", label: "DRAM Cell, Bank & Refresh", starred: false },
  { id: "vm-paging", area: "dram-vm", label: "★ Paging & Address Translation", starred: true },
  { id: "vm-faults", area: "dram-vm", label: "Page Fault, Seg Fault & LRU Swap", starred: false },
  { id: "ss-pipeline", area: "superscalar", label: "★ 2-Way Pipeline Diagram & Hazards", starred: true },
  { id: "ss-bypass", area: "superscalar", label: "Bypass Circuit (MX/WX/WM/WD)", starred: false },
  { id: "ss-complexity", area: "superscalar", label: "N² Stall/Bypass & Clustering", starred: false },
  { id: "ooo-scoreboard", area: "ooo", label: "★ Scoreboarding Walkthrough", starred: true },
  { id: "ooo-tomasulo", area: "ooo", label: "★ Tomasulo Walkthrough & CDB", starred: true },
  { id: "ooo-p6", area: "ooo", label: "★ Pentium 6 (Tomasulo + ROB)", starred: true },
  { id: "ooo-rob-mob", area: "ooo", label: "ROB & MOB Purpose + Forwarding", starred: false },
  { id: "mp-locks", area: "multiprocessor", label: "Races & Spin Locks (Swap/LL-SC/TTSL)", starred: false },
  { id: "mp-coherence", area: "multiprocessor", label: "Why Coherence & VI/MSI/MESI Tables", starred: false },
  { id: "mp-cache-diagram", area: "multiprocessor", label: "★ MSI / MESI Cache Diagram Lab", starred: true },
] as const;

export type MasteryTopicId = (typeof ALL_MASTERY_TOPICS)[number]["id"];

interface StoredProgress {
  mastered: Record<string, boolean>;
  drillCorrect: Record<string, boolean>;
}

const EMPTY_SERIALIZED = '{"mastered":{},"drillCorrect":{}}';
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((l) => l());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) callback();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(callback);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY_SERIALIZED;
  } catch {
    return EMPTY_SERIALIZED;
  }
}

function getServerSnapshot(): string {
  return EMPTY_SERIALIZED;
}

function parseSnapshot(raw: string): StoredProgress {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      mastered: parsed.mastered ?? {},
      drillCorrect: parsed.drillCorrect ?? {},
    };
  } catch {
    return { mastered: {}, drillCorrect: {} };
  }
}

function writeStore(next: StoredProgress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  emitChange();
}

interface ProgressContextValue {
  mastered: Record<string, boolean>;
  drillCorrect: Record<string, boolean>;
  toggleMastered: (id: MasteryTopicId) => void;
  recordDrillResult: (questionId: string, correct: boolean) => void;
  resetProgress: () => void;
  masteredCount: number;
  totalTopics: number;
  percentMastered: number;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const state = useMemo(() => parseSnapshot(raw), [raw]);

  const toggleMastered = useCallback((id: MasteryTopicId) => {
    const curr = parseSnapshot(getSnapshot());
    writeStore({
      ...curr,
      mastered: { ...curr.mastered, [id]: !curr.mastered[id] },
    });
  }, []);

  const recordDrillResult = useCallback((questionId: string, correct: boolean) => {
    const curr = parseSnapshot(getSnapshot());
    writeStore({
      ...curr,
      drillCorrect: { ...curr.drillCorrect, [questionId]: correct },
    });
  }, []);

  const resetProgress = useCallback(() => {
    writeStore({ mastered: {}, drillCorrect: {} });
  }, []);

  const value = useMemo<ProgressContextValue>(() => {
    const masteredCount = ALL_MASTERY_TOPICS.filter((t) => state.mastered[t.id]).length;
    const totalTopics = ALL_MASTERY_TOPICS.length;
    return {
      mastered: state.mastered,
      drillCorrect: state.drillCorrect,
      toggleMastered,
      recordDrillResult,
      resetProgress,
      masteredCount,
      totalTopics,
      percentMastered: Math.round((masteredCount / totalTopics) * 100),
    };
  }, [state, toggleMastered, recordDrillResult, resetProgress]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return ctx;
}
