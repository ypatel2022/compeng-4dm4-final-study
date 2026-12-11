"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Film,
  FolderOpen,
  Info,
  RotateCcw,
  SkipForward,
  AlertTriangle,
} from "lucide-react";
import { NAMING_GOTCHAS, WATCH_ITEMS, WatchArea, WatchPriority } from "@/data/watch-guide";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { Callout } from "@/components/ui/SectionCard";
import { InlineCodeText } from "@/components/ui/InlineCodeText";

const WATCH_STORAGE_KEY = "compeng4dm4-watched-v1";
const EMPTY_WATCHED = "{}";
const listeners = new Set<() => void>();

function emitWatchedChange() {
  listeners.forEach((l) => l());
}

function subscribeWatched(cb: () => void) {
  listeners.add(cb);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === WATCH_STORAGE_KEY) cb();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(cb);
  };
}

function getWatchedSnapshot(): string {
  try {
    return window.localStorage.getItem(WATCH_STORAGE_KEY) ?? EMPTY_WATCHED;
  } catch {
    return EMPTY_WATCHED;
  }
}

function getServerWatchedSnapshot(): string {
  return EMPTY_WATCHED;
}

function parseWatched(raw: string): Record<string, boolean> {
  try {
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

const AREA_META: Record<WatchArea, { label: string; tone: "emerald" | "amber" | "teal" | "cobalt" | "crimson" }> = {
  review: { label: "Review Sessions", tone: "crimson" },
  ooo: { label: "Out-of-Order", tone: "emerald" },
  superscalar: { label: "Superscalar", tone: "amber" },
  multiprocessor: { label: "Multiprocessor", tone: "teal" },
  "dram-vm": { label: "DRAM & VM", tone: "cobalt" },
};

const PRIORITY_META: Record<WatchPriority, { label: string; tone: "emerald" | "amber" | "slate" }> = {
  "must-watch": { label: "MUST WATCH", tone: "emerald" },
  recommended: { label: "RECOMMENDED", tone: "amber" },
  skip: { label: "SKIP / OUT OF SCOPE", tone: "slate" },
};

const CRAM_PLANS = [
  {
    id: "fast",
    name: "Fast track (~4.5 hrs at 1.5x)",
    summary: "Short on time? Watch only the highest-yield clips and work the two PDF tutorials.",
    steps: [
      "1. Review Session 2 (all 4 clips: 2h 15m raw, or 1.5 hrs at 1.5x): covers VM, Tomasulo, and 2-way Superscalar in exact exam format.",
      "2. Lecture 20 (16:17–45:45), RS1 Scoreboard PDF, and Tutorial 11 P6 PDF (14 slides).",
      "3. Lecture 25 (29:01–49:24 for LL/SC and TTSL), Lecture 27 (31:14–44:51 for MSI), and Tutorial 12 PDF (MESI).",
      "4. Lecture 14 (24:32–38:12 for DRAM commands) and Lecture 19 (15:23–23:30 for $N^2$ bypass and clustering).",
    ],
  },
  {
    id: "full",
    name: "Complete coverage (~7 hrs at 1.5x)",
    summary: "Every Must-Watch lecture clip, Tutorials 7, 8, 10, 11, and 12, and both Review Sessions, skipping 5+ hours of out-of-scope videos.",
    steps: [
      "1. Out-of-Order: Lectures 20, 21, 22, 23 (Pentium 6 only, stop at 44:19), and 24 + Tutorials 8 & 11.",
      "2. Superscalar: Lectures 18 (Topic 9 folder) and 19 + Tutorial 10 + Topic 8 slides p.34–35.",
      "3. Multiprocessor: Lectures 25, 26, and 27 + Tutorial 12 PDF (no MESI recording exists).",
      "4. DRAM & VM: Lectures 14, 16, 17, and 7-min clip of L18 (Topic 7b) + Tutorial 7 video.",
      "5. Capstone: Review Session 1 PDFs + full Review Session 2 recording.",
    ],
  },
];

export default function WatchGuidePage() {
  const rawWatched = useSyncExternalStore(subscribeWatched, getWatchedSnapshot, getServerWatchedSnapshot);
  const watched = useMemo(() => parseWatched(rawWatched), [rawWatched]);

  const [priorityFilter, setPriorityFilter] = useState<"all" | WatchPriority>("all");
  const [areaFilter, setAreaFilter] = useState<"all" | WatchArea>("all");
  const [planId, setPlanId] = useState<"fast" | "full">("fast");

  const toggleWatched = useCallback((id: string) => {
    const curr = parseWatched(getWatchedSnapshot());
    const next = { ...curr, [id]: !curr[id] };
    try {
      window.localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    emitWatchedChange();
  }, []);

  const resetWatched = useCallback(() => {
    try {
      window.localStorage.setItem(WATCH_STORAGE_KEY, EMPTY_WATCHED);
    } catch {
      // ignore
    }
    emitWatchedChange();
  }, []);

  const mustWatchItems = useMemo(() => WATCH_ITEMS.filter((i) => i.priority === "must-watch"), []);
  const mustWatchDone = mustWatchItems.filter((i) => watched[i.id]).length;
  const remainingMinutes = mustWatchItems
    .filter((i) => !watched[i.id])
    .reduce((acc, item) => acc + item.minutes, 0);

  const filteredItems = useMemo(() => {
    return WATCH_ITEMS.filter((item) => {
      if (priorityFilter !== "all" && item.priority !== priorityFilter) return false;
      if (areaFilter !== "all" && item.area !== areaFilter) return false;
      return true;
    });
  }, [priorityFilter, areaFilter]);

  const activePlan = CRAM_PLANS.find((p) => p.id === planId) ?? CRAM_PLANS[0];

  return (
    <div className="space-y-7">
      {/* Header */}
      <header className="rounded-2xl border border-border-strong bg-surface p-6 shadow-[0_2px_0_0_rgba(24,24,27,0.06)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <ChipBadge tone="dark">LECTURE &amp; TUTORIAL ROADMAP</ChipBadge>
              <ChipBadge tone="emerald">SAVES ~5.5 HRS OF OUT-OF-SCOPE VIDEOS</ChipBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              Watch and study guide: which lectures and tutorials to use
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Exact recordings, clip timestamps, slide pages, and matching tutorials for every topic on the 2026-12-05
              final exam scope, plus which videos to skip completely.
            </p>
          </div>

          {/* Watch Progress Box */}
          <div className="min-w-[230px] rounded-xl border border-border-default bg-subtle/70 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-700" /> Must-Watch Progress
              </span>
              <span className="font-mono font-extrabold text-emerald-700">
                {mustWatchDone}/{mustWatchItems.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-border-default overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${Math.round((mustWatchDone / mustWatchItems.length) * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
              <span>Left: ~{(remainingMinutes / 60).toFixed(1)}h (1x)</span>
              <span>~{(remainingMinutes / 90).toFixed(1)}h (1.5x)</span>
            </div>
            <button
              type="button"
              onClick={resetWatched}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset watched checks
            </button>
          </div>
        </div>
      </header>

      {/* Time-Budget Cram Plan Selector */}
      <section className="rounded-2xl border border-border-default bg-surface p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-ink">Recommended study order by time available</h2>
            <p className="text-xs text-ink-secondary">{activePlan.summary}</p>
          </div>
          <div className="inline-flex rounded-xl border border-border-strong bg-subtle p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setPlanId("fast")}
              className={`rounded-lg px-3 py-1.5 cursor-pointer transition-colors ${
                planId === "fast" ? "bg-zinc-900 text-amber-300" : "text-ink-secondary hover:text-ink"
              }`}
            >
              Fast Track (~4.5h)
            </button>
            <button
              type="button"
              onClick={() => setPlanId("full")}
              className={`rounded-lg px-3 py-1.5 cursor-pointer transition-colors ${
                planId === "full" ? "bg-zinc-900 text-amber-300" : "text-ink-secondary hover:text-ink"
              }`}
            >
              Full Coverage (~7h)
            </button>
          </div>
        </div>
        <ul className="space-y-1.5 text-xs sm:text-sm text-ink-secondary bg-subtle/50 rounded-xl border border-border-default p-4">
          {activePlan.steps.map((step, i) => (
            <li key={i} className="leading-relaxed">
              <InlineCodeText text={step} />
            </li>
          ))}
        </ul>
      </section>

      {/* Folder & Naming Gotchas */}
      <Callout variant="disagreement" title="Avenue folder gotchas before you hit play">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
          {NAMING_GOTCHAS.map((g, i) => (
            <div key={i} className="rounded-lg border border-amber-300/70 bg-surface/80 p-2.5 text-xs space-y-0.5">
              <p className="font-extrabold text-ink flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                {g.title}
              </p>
              <p className="text-ink-secondary leading-snug">{g.detail}</p>
            </div>
          ))}
        </div>
      </Callout>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-default bg-surface p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All Areas" },
              { id: "review", label: "Review Sessions" },
              { id: "ooo", label: "Out-of-Order" },
              { id: "superscalar", label: "Superscalar" },
              { id: "multiprocessor", label: "Multiprocessor" },
              { id: "dram-vm", label: "DRAM & VM" },
            ] as const
          ).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAreaFilter(a.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                areaFilter === a.id
                  ? "bg-zinc-900 text-amber-300 border-zinc-950"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All Priorities" },
              { id: "must-watch", label: "Must Watch" },
              { id: "recommended", label: "Recommended" },
              { id: "skip", label: "Skip" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPriorityFilter(p.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                priorityFilter === p.id
                  ? "bg-emerald-700 text-white border-emerald-800"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Cards */}
      <div className="space-y-4">
        {filteredItems.map((item) => {
          const isDone = Boolean(watched[item.id]);
          const areaMeta = AREA_META[item.area];
          const prioMeta = PRIORITY_META[item.priority];
          const isSkip = item.priority === "skip";

          return (
            <article
              key={item.id}
              className={`rounded-2xl border p-5 space-y-3.5 transition-colors ${
                isSkip
                  ? "border-border-default bg-subtle/40 opacity-85"
                  : isDone
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-border-default bg-surface"
              }`}
            >
              {/* Top row: badges + watched toggle */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ChipBadge tone={prioMeta.tone}>{prioMeta.label}</ChipBadge>
                    <ChipBadge tone={areaMeta.tone}>{areaMeta.label}</ChipBadge>
                    <span className="inline-flex items-center gap-1 rounded-md border border-border-default bg-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
                      {item.kind === "lecture" || item.kind === "review" ? (
                        <Film className="h-3 w-3" />
                      ) : (
                        <FileText className="h-3 w-3" />
                      )}
                      {item.duration}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-extrabold text-ink">{item.title}</h2>
                </div>

                {!isSkip && (
                  <button
                    type="button"
                    onClick={() => toggleWatched(item.id)}
                    aria-pressed={isDone}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      isDone
                        ? "border-emerald-400 bg-emerald-100 text-emerald-900"
                        : "border-border-strong bg-surface text-ink-secondary hover:bg-subtle hover:text-ink"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Circle className="h-3.5 w-3.5" />}
                    {isDone ? "Watched" : "Mark Watched"}
                  </button>
                )}
              </div>

              {/* Exact file path + slides */}
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-secondary font-mono bg-subtle/60 rounded-lg border border-border-default px-3 py-2">
                <span className="flex items-center gap-1.5 min-w-0">
                  <FolderOpen className="h-3.5 w-3.5 text-ink-muted shrink-0" />
                  <span className="truncate">
                    {item.folder}
                    <strong className="text-ink">{item.file}</strong>
                  </span>
                </span>
                {item.slides && (
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-ink-muted shrink-0" />
                    <span>{item.slides}</span>
                  </span>
                )}
              </div>

              {/* Exact Timestamp Clips */}
              <div className="space-y-1.5">
                {item.clips.map((clip, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                    <span className="shrink-0 rounded bg-zinc-900 text-amber-300 px-2 py-0.5 font-mono text-[11px] font-bold">
                      {clip.timestamp}
                    </span>
                    <span className="text-ink leading-snug">
                      <InlineCodeText text={clip.topic} />
                    </span>
                  </div>
                ))}
              </div>

              {/* Skip note / Tips */}
              {item.whatToSkip && (
                <p className="text-xs text-ink-secondary flex items-start gap-1.5 bg-subtle/70 rounded-lg px-3 py-2 border border-border-default">
                  <SkipForward className="h-3.5 w-3.5 text-ink-muted shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-ink">Skip: </strong>
                    {item.whatToSkip}
                  </span>
                </p>
              )}

              {item.note && (
                <p className="text-xs text-blue-900 flex items-start gap-1.5 bg-blue-50/70 rounded-lg px-3 py-2 border border-blue-200">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{item.note}</span>
                </p>
              )}

              {/* Bottom row: related tutorials + simulator jump */}
              {(item.relatedTutorials || item.appLink) && (
                <div className="pt-2 border-t border-border-default flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.relatedTutorials && (
                      <>
                        <span className="font-bold text-ink-muted">Related:</span>
                        {item.relatedTutorials.map((tut, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-border-default bg-subtle px-2 py-0.5 font-mono text-[11px] text-ink"
                          >
                            {tut}
                          </span>
                        ))}
                      </>
                    )}
                  </div>
                  {item.appLink && (
                    <Link
                      href={item.appLink.href}
                      className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline"
                    >
                      {item.appLink.label} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
