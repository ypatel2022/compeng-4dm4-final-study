"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { CheckCircle2, Circle, FileText, Play, RotateCcw } from "lucide-react";
import { WatchEntry } from "@/data/watch-guide";
import { SKIPPED_VIDEOS_4DK, WATCH_GROUPS_4DK } from "@/data/watch-guide-4dk";
import { LocalVideoModal } from "@/components/video/LocalVideoModal";

const WATCH_STORAGE_KEY = "compeng4dk4-watched-v1";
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

const ALL_ITEMS = WATCH_GROUPS_4DK.flatMap((g) => g.items);

export default function Watch4dkPage() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const watched = useMemo(() => parseWatched(raw), [raw]);
  const [activeVideo, setActiveVideo] = useState<{ entry: WatchEntry; startSec: number } | null>(null);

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
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-teal-700">
              COMPENG 4DK4 · Computer Networks
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">4DK4 watch checklist</h1>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-ink-muted">
            <span>
              <strong className="text-ink">
                {doneCount}/{ALL_ITEMS.length}
              </strong>{" "}
              done · ~{(remainingMin / 90).toFixed(1)}h left at 1.5x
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
        {WATCH_GROUPS_4DK.map((group) => {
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
                  const firstStart = item.segments?.[0]?.startSec ?? 0;

                  return (
                    <div
                      key={item.id}
                      className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                        checked ? "bg-subtle/60" : "hover:bg-subtle/30"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggle(item.id)}
                        aria-pressed={checked}
                        aria-label={`Mark ${item.title} as ${checked ? "unwatched" : "watched"}`}
                        className="mt-0.5 shrink-0 cursor-pointer"
                      >
                        {checked ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Circle className="h-4 w-4 text-ink-muted hover:text-ink" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            onClick={() => toggle(item.id)}
                            className={`text-sm font-bold cursor-pointer ${
                              checked ? "line-through text-ink-muted" : "text-ink"
                            }`}
                          >
                            {item.title}
                          </span>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-mono text-[11px] text-ink-muted mr-1">~{item.minutes}m</span>
                            {item.hasVideo && (
                              <button
                                type="button"
                                onClick={() => setActiveVideo({ entry: item, startSec: firstStart })}
                                className="inline-flex items-center gap-1 rounded-md bg-zinc-900 text-amber-300 px-2.5 py-1 text-xs font-bold hover:bg-zinc-800 transition-colors cursor-pointer chip-keycap"
                              >
                                <Play className="h-3 w-3 fill-current" /> Watch
                              </button>
                            )}
                            {item.pdfId && (
                              <a
                                href={`/api/local-media?id=${encodeURIComponent(item.pdfId)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface px-2 py-1 text-xs font-semibold text-ink-secondary hover:bg-subtle hover:text-ink"
                              >
                                <FileText className="h-3 w-3" /> PDF
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Clickable timestamp chips that jump straight into that part of the video */}
                        {item.hasVideo && item.segments && item.segments.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {item.segments.map((seg, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setActiveVideo({ entry: item, startSec: seg.startSec })}
                                className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50/70 px-2 py-0.5 text-xs text-blue-800 hover:border-blue-400 transition-colors cursor-pointer"
                              >
                                <span className="font-mono font-bold">{seg.range}</span>
                                <span className="text-ink-secondary">· {seg.label}</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="font-mono text-xs text-blue-700">{item.watchPart}</p>
                        )}

                        {item.note && <p className="text-xs text-ink-secondary">{item.note}</p>}
                      </div>
                    </div>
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
          Videos & sections you can skip ({SKIPPED_VIDEOS_4DK.length})
        </summary>
        <ul className="mt-2.5 space-y-1 list-disc pl-4">
          {SKIPPED_VIDEOS_4DK.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </details>

      {/* Local Video Player Modal */}
      {activeVideo && (
        <LocalVideoModal
          key={`${activeVideo.entry.id}-${activeVideo.startSec}`}
          entry={activeVideo.entry}
          initialStartSec={activeVideo.startSec}
          isWatched={Boolean(watched[activeVideo.entry.id])}
          onToggleWatched={() => toggle(activeVideo.entry.id)}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </div>
  );
}
