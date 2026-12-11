"use client";

import React, { useCallback, useMemo, useSyncExternalStore } from "react";
import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { SKIPPED_VIDEOS, WATCH_GROUPS } from "@/data/watch-guide";

const WATCH_STORAGE_KEY = "compeng4dm4-watched-v2";
const EMPTY_WATCHED = "{}";
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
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

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(WATCH_STORAGE_KEY) ?? EMPTY_WATCHED;
  } catch {
    return EMPTY_WATCHED;
  }
}

function getServerSnapshot(): string {
  return EMPTY_WATCHED;
}

function parseWatched(raw: string): Record<string, boolean> {
  try {
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

const ALL_ITEMS = WATCH_GROUPS.flatMap((g) => g.items);

export default function WatchGuidePage() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const watched = useMemo(() => parseWatched(raw), [raw]);

  const toggle = useCallback((id: string) => {
    const curr = parseWatched(getSnapshot());
    try {
      window.localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify({ ...curr, [id]: !curr[id] }));
    } catch {
      // ignore
    }
    emitChange();
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.setItem(WATCH_STORAGE_KEY, EMPTY_WATCHED);
    } catch {
      // ignore
    }
    emitChange();
  }, []);

  const doneCount = ALL_ITEMS.filter((i) => watched[i.id]).length;
  const remainingMin = ALL_ITEMS.filter((i) => !watched[i.id]).reduce((sum, i) => sum + i.minutes, 0);
  const pct = Math.round((doneCount / ALL_ITEMS.length) * 100);

  return (
    <div className="max-w-3xl space-y-6">
      {/* Compact Header + Progress */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">Watch checklist</h1>
          <div className="flex items-center gap-3 text-xs font-mono text-ink-muted">
            <span>
              <strong className="text-ink">{doneCount}/{ALL_ITEMS.length}</strong> done ·{" "}
              ~{(remainingMin / 90).toFixed(1)}h left at 1.5x
            </span>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 hover:text-ink cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            )}
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-border-default overflow-hidden">
          <div className="h-full rounded-full bg-emerald-600 transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </header>

      {/* Clean Checklist Groups */}
      <div className="space-y-5">
        {WATCH_GROUPS.map((group) => {
          const groupDone = group.items.filter((i) => watched[i.id]).length;
          return (
            <section key={group.id} className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">{group.heading}</h2>
                <span className="font-mono text-[11px] text-ink-muted">
                  {groupDone}/{group.items.length}
                </span>
              </div>

              <div className="rounded-xl border border-border-default bg-surface divide-y divide-border-default overflow-hidden">
                {group.items.map((item) => {
                  const checked = Boolean(watched[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggle(item.id)}
                      aria-pressed={checked}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                        checked ? "bg-subtle/60" : "hover:bg-subtle/40"
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-ink-muted shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              checked ? "line-through text-ink-muted" : "text-ink"
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="font-mono text-[11px] text-ink-muted shrink-0">~{item.minutes}m</span>
                        </div>
                        <p className="font-mono text-xs text-blue-700">{item.watchPart}</p>
                        {item.note && <p className="text-xs text-ink-secondary">{item.note}</p>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Collapsible Out-of-Scope Videos */}
      <details className="rounded-xl border border-border-default bg-surface px-4 py-3 text-xs text-ink-secondary">
        <summary className="font-bold text-ink cursor-pointer select-none">
          Videos you can skip ({SKIPPED_VIDEOS.length})
        </summary>
        <ul className="mt-2.5 space-y-1 list-disc pl-4">
          {SKIPPED_VIDEOS.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
