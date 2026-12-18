"use client";

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "compeng4dm4-final-prep-v1";

export type CourseId = "4dm" | "4dk";

export const ALL_MASTERY_TOPICS = [
  { id: "dram-commands", course: "4dm", area: "dram-vm", label: "★ DRAM Commands (A / R-W / P)", starred: true },
  { id: "dram-structure", course: "4dm", area: "dram-vm", label: "DRAM Cell, Bank & Refresh", starred: false },
  { id: "vm-paging", course: "4dm", area: "dram-vm", label: "★ Paging & Address Translation", starred: true },
  { id: "vm-faults", course: "4dm", area: "dram-vm", label: "Page Fault, Seg Fault & LRU Swap", starred: false },
  { id: "ss-pipeline", course: "4dm", area: "superscalar", label: "★ 2-Way Pipeline Diagram & Hazards", starred: true },
  { id: "ss-bypass", course: "4dm", area: "superscalar", label: "Bypass Circuit (MX/WX/WM/WD)", starred: false },
  { id: "ss-complexity", course: "4dm", area: "superscalar", label: "N² Stall/Bypass & Clustering", starred: false },
  { id: "ooo-scoreboard", course: "4dm", area: "ooo", label: "★ Scoreboarding Walkthrough", starred: true },
  { id: "ooo-tomasulo", course: "4dm", area: "ooo", label: "★ Tomasulo Walkthrough & CDB", starred: true },
  { id: "ooo-p6", course: "4dm", area: "ooo", label: "★ Pentium 6 (Tomasulo + ROB)", starred: true },
  { id: "ooo-rob-mob", course: "4dm", area: "ooo", label: "ROB & MOB Purpose + Forwarding", starred: false },
  { id: "mp-locks", course: "4dm", area: "multiprocessor", label: "Races & Spin Locks (Swap/LL-SC/TTSL)", starred: false },
  { id: "mp-coherence", course: "4dm", area: "multiprocessor", label: "Why Coherence & VI/MSI/MESI Tables", starred: false },
  { id: "mp-cache-diagram", course: "4dm", area: "multiprocessor", label: "★ MSI / MESI Cache Diagram Lab", starred: true },
] as const;

export const ALL_MASTERY_TOPICS_4DK = [
  { id: "dk-aloha-res", course: "4dk", area: "mac", label: "★ ALOHA, Slotted & Reservation MAC", starred: true },
  { id: "dk-csma-cd", course: "4dk", area: "mac", label: "★ CSMA / CSMA-CD Timing & Min Frame", starred: true },
  { id: "dk-eth-wlan", course: "4dk", area: "mac", label: "Ethernet, 802.11 DCF, RTS/CTS & NAV", starred: false },
  { id: "dk-arq-sw", course: "4dk", area: "arq", label: "★ Stop-and-Wait ARQ & Bit Error Rate", starred: true },
  { id: "dk-arq-gbn-sr", course: "4dk", area: "arq", label: "★ Go-Back-N & Selective Repeat Windows", starred: true },
  { id: "dk-ipv4-subnet", course: "4dk", area: "ipv4-routing", label: "★ IPv4 Subnetting, CIDR & Routing Tables", starred: true },
  { id: "dk-arp-mac", course: "4dk", area: "ipv4-routing", label: "★ ARP & Whose MAC Per Hop", starred: true },
  { id: "dk-bridge-route", course: "4dk", area: "ipv4-routing", label: "Spanning Tree, Bridges & DV vs LS", starred: false },
  { id: "dk-tcp-reno", course: "4dk", area: "tcp-nat", label: "★ TCP Reno cwnd, Slow Start & RTT", starred: true },
  { id: "dk-nat-port", course: "4dk", area: "tcp-nat", label: "NAT, IP Masquerading & Port Forwarding", starred: false },
] as const;

export type MasteryTopicId =
  | (typeof ALL_MASTERY_TOPICS)[number]["id"]
  | (typeof ALL_MASTERY_TOPICS_4DK)[number]["id"];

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

interface CourseProgressStats {
  masteredCount: number;
  totalTopics: number;
  percentMastered: number;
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
  getCourseStats: (course: CourseId) => CourseProgressStats;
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

  const getCourseStats = useCallback(
    (course: CourseId): CourseProgressStats => {
      const list = course === "4dk" ? ALL_MASTERY_TOPICS_4DK : ALL_MASTERY_TOPICS;
      const count = list.filter((t) => state.mastered[t.id]).length;
      const total = list.length;
      return {
        masteredCount: count,
        totalTopics: total,
        percentMastered: Math.round((count / total) * 100),
      };
    },
    [state.mastered]
  );

  const value = useMemo<ProgressContextValue>(() => {
    const dmStats = getCourseStats("4dm");
    return {
      mastered: state.mastered,
      drillCorrect: state.drillCorrect,
      toggleMastered,
      recordDrillResult,
      resetProgress,
      masteredCount: dmStats.masteredCount,
      totalTopics: dmStats.totalTopics,
      percentMastered: dmStats.percentMastered,
      getCourseStats,
    };
  }, [state, toggleMastered, recordDrillResult, resetProgress, getCourseStats]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return ctx;
}
