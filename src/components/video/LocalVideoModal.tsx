"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { WatchEntry } from "@/data/watch-guide";

const SPEEDS = [1, 1.25, 1.5, 1.75, 2] as const;
const SPEED_STORAGE_KEY = "compeng4dm4-video-speed";
const CAPTIONS_STORAGE_KEY = "compeng4dm4-captions-on";

interface CaptionCue {
  start: number;
  end: number;
  text: string;
}

type WebkitDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type WebkitEl = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function getFullscreenEl(): Element | null {
  const doc = document as WebkitDoc;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }
  return `${m}:${String(r).padStart(2, "0")}`;
}

function getSavedSpeed(): number {
  if (typeof window === "undefined") return 1.5;
  try {
    const val = Number(window.localStorage.getItem(SPEED_STORAGE_KEY));
    if (SPEEDS.includes(val as (typeof SPEEDS)[number])) return val;
  } catch {
    // ignore
  }
  return 1.5;
}

function getSavedCaptions(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const val = window.localStorage.getItem(CAPTIONS_STORAGE_KEY);
    if (val === "false") return false;
  } catch {
    // ignore
  }
  return true;
}

export function LocalVideoModal({
  entry,
  initialStartSec,
  isWatched,
  onToggleWatched,
  onClose,
}: {
  entry: WatchEntry;
  initialStartSec: number;
  isWatched: boolean;
  onToggleWatched: () => void;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekAppliedRef = useRef(false);
  const hudTimerRef = useRef<number | null>(null);
  const controlsTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialStartSec);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState<number>(() => getSavedSpeed());
  const [captionsOn, setCaptionsOn] = useState<boolean>(() => getSavedCaptions());
  const [cues, setCues] = useState<CaptionCue[]>([]);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hudText, setHudText] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);

  // Fetch local transcript captions for this lecture
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/local-captions?id=${encodeURIComponent(entry.id)}`)
      .then((res) => (res.ok ? res.json() : { cues: [] }))
      .then((data: { cues?: CaptionCue[] }) => {
        if (!cancelled) setCues(data.cues ?? []);
      })
      .catch(() => {
        if (!cancelled) setCues([]);
      });
    return () => {
      cancelled = true;
    };
  }, [entry.id]);

  // Binary search active caption cue for currentTime
  const activeCaption = useMemo(() => {
    if (!captionsOn || cues.length === 0) return null;
    let lo = 0;
    let hi = cues.length - 1;
    let matchIdx = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (cues[mid].start <= currentTime) {
        matchIdx = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    if (matchIdx >= 0 && currentTime <= cues[matchIdx].end) {
      return cues[matchIdx].text;
    }
    return null;
  }, [captionsOn, cues, currentTime]);

  const showHud = useCallback((text: string) => {
    setHudText(text);
    if (hudTimerRef.current) window.clearTimeout(hudTimerRef.current);
    hudTimerRef.current = window.setTimeout(() => setHudText(null), 650);
  }, []);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (controlsTimerRef.current) window.clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = window.setTimeout(() => {
      if (getFullscreenEl() && videoRef.current && !videoRef.current.paused) {
        setControlsVisible(false);
      }
    }, 2200);
  }, []);

  const applySpeed = useCallback(
    (next: number) => {
      setSpeed(next);
      if (videoRef.current) videoRef.current.playbackRate = next;
      try {
        window.localStorage.setItem(SPEED_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      showHud(`${next}x`);
    },
    [showHud]
  );

  const toggleCaptions = useCallback(() => {
    setCaptionsOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(CAPTIONS_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      showHud(next ? "CC On" : "CC Off");
      return next;
    });
  }, [showHud]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      showHud("Play");
      revealControls();
    } else {
      v.pause();
      showHud("Pause");
      setControlsVisible(true);
    }
  }, [showHud, revealControls]);

  const seekBy = useCallback(
    (deltaSec: number) => {
      const v = videoRef.current;
      if (!v) return;
      const maxT = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : Number.MAX_SAFE_INTEGER;
      const target = Math.max(0, Math.min(maxT, v.currentTime + deltaSec));
      v.currentTime = target;
      setCurrentTime(target);
      showHud(deltaSec > 0 ? `+${deltaSec}s` : `${deltaSec}s`);
    },
    [showHud]
  );

  const seekTo = useCallback(
    (sec: number, label?: string) => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = sec;
      setCurrentTime(sec);
      if (v.paused) v.play().catch(() => {});
      if (label) showHud(label);
    },
    [showHud]
  );

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    showHud(v.muted ? "Muted" : "Unmuted");
  }, [showHud]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current as WebkitEl | null;
    const doc = document as WebkitDoc;
    if (!el) return;
    if (getFullscreenEl()) {
      if (doc.exitFullscreen) {
        doc.exitFullscreen().catch(() => {});
      } else if (doc.webkitExitFullscreen) {
        doc.webkitExitFullscreen();
      }
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
  }, []);

  // Track fullscreen changes (standard + Safari webkit)
  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(getFullscreenEl());
      setIsFullscreen(active);
      setControlsVisible(true);
      if (active) revealControls();
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, [revealControls]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (hudTimerRef.current) window.clearTimeout(hudTimerRef.current);
      if (controlsTimerRef.current) window.clearTimeout(controlsTimerRef.current);
    };
  }, []);

  // Keyboard shortcuts: Left/Right = 5s, Space/K = play/pause, C = captions, F = fullscreen, M = mute, [/] = speed, Esc = close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        seekBy(-5);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        seekBy(5);
      } else if (e.key === " " || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        toggleCaptions();
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      } else if (e.key === "[" || e.key === ",") {
        e.preventDefault();
        const idx = SPEEDS.indexOf(speed as (typeof SPEEDS)[number]);
        if (idx > 0) applySpeed(SPEEDS[idx - 1]);
      } else if (e.key === "]" || e.key === ".") {
        e.preventDefault();
        const idx = SPEEDS.indexOf(speed as (typeof SPEEDS)[number]);
        if (idx >= 0 && idx < SPEEDS.length - 1) applySpeed(SPEEDS[idx + 1]);
      } else if (e.key === "Escape" && !getFullscreenEl()) {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [seekBy, togglePlay, toggleCaptions, toggleFullscreen, toggleMute, speed, applySpeed, onClose]);

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration || 0);
    v.playbackRate = speed;
    if (!seekAppliedRef.current) {
      seekAppliedRef.current = true;
      if (initialStartSec > 0 && initialStartSec < v.duration) {
        v.currentTime = initialStartSec;
        setCurrentTime(initialStartSec);
      }
      v.play().catch(() => {});
    }
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration || !videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const target = ratio * duration;
    videoRef.current.currentTime = target;
    setCurrentTime(target);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const hideOverlay = isFullscreen && isPlaying && !controlsVisible;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-2 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        onMouseMove={isFullscreen ? revealControls : undefined}
        className={`relative flex flex-col bg-black text-zinc-100 overflow-hidden ${
          isFullscreen
            ? `w-screen h-screen rounded-none border-0 ${hideOverlay ? "cursor-none" : ""}`
            : "w-[96vw] h-[93vh] rounded-2xl border border-zinc-800 shadow-2xl"
        }`}
      >
        {/* Top Header (floating auto-hide overlay in fullscreen) */}
        <div
          className={`flex items-center justify-between gap-3 px-4 py-2.5 z-20 shrink-0 transition-opacity duration-200 ${
            isFullscreen
              ? `absolute top-0 inset-x-0 bg-gradient-to-b from-black/85 via-black/45 to-transparent ${
                  hideOverlay ? "opacity-0 pointer-events-none" : "opacity-100"
                }`
              : "border-b border-zinc-800/90 bg-zinc-950"
          }`}
        >
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-zinc-100 truncate">{entry.title}</h2>
            {entry.note && <p className="text-[11px] text-zinc-400 truncate">{entry.note}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleWatched}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isWatched
                  ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                  : "border-zinc-700 bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              {isWatched ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
              {isWatched ? "Watched" : "Mark watched"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (getFullscreenEl()) {
                  toggleFullscreen();
                } else {
                  onClose();
                }
              }}
              aria-label={isFullscreen ? "Exit fullscreen" : "Close player"}
              className="rounded-lg border border-zinc-800 bg-zinc-900/90 p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Video Viewport — scales cleanly to fill 100% of modal or fullscreen */}
        <div className="relative flex-1 min-h-0 w-full bg-black flex items-center justify-center overflow-hidden">
          {loadError ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-bold text-rose-400">Could not load local video file.</p>
              <p className="text-xs text-zinc-400">
                Local video playback only works when running the dev server locally alongside your course folder.
              </p>
            </div>
          ) : (
            <video
              ref={videoRef}
              src={`/api/local-media?id=${encodeURIComponent(entry.id)}`}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={() => {
                if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
              }}
              onPlay={() => {
                setIsPlaying(true);
                if (getFullscreenEl()) revealControls();
              }}
              onPause={() => {
                setIsPlaying(false);
                setControlsVisible(true);
              }}
              onError={() => setLoadError(true)}
              onClick={togglePlay}
              onDoubleClick={toggleFullscreen}
              playsInline
              preload="metadata"
              className={`w-full h-full object-contain ${hideOverlay ? "cursor-none" : "cursor-pointer"}`}
            />
          )}

          {/* Crisp Caption Subtitle Overlay */}
          {activeCaption && (
            <div
              className={`pointer-events-none absolute inset-x-0 z-10 flex justify-center px-4 sm:px-10 transition-all duration-200 ${
                isFullscreen ? (hideOverlay ? "bottom-8" : "bottom-36") : "bottom-4"
              }`}
            >
              <p
                className={`max-w-4xl rounded-xl bg-black/82 border border-white/10 px-4 py-2 text-center font-medium leading-snug text-white shadow-xl ${
                  isFullscreen ? "text-lg sm:text-xl md:text-2xl" : "text-sm sm:text-base md:text-lg"
                }`}
              >
                {activeCaption}
              </p>
            </div>
          )}

          {/* Brief center HUD pill for -5s / +5s / speed / play / CC */}
          {hudText && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
              <span className="rounded-xl bg-black/75 border border-white/15 px-4 py-2 font-mono text-sm font-bold text-amber-300 shadow-lg">
                {hudText}
              </span>
            </div>
          )}
        </div>

        {/* Controls Bar (floating auto-hide overlay in fullscreen) */}
        <div
          className={`px-4 pt-3 pb-3.5 space-y-2.5 z-20 shrink-0 transition-opacity duration-200 ${
            isFullscreen
              ? `absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent pt-8 ${
                  hideOverlay ? "opacity-0 pointer-events-none" : "opacity-100"
                }`
              : "bg-zinc-950 border-t border-zinc-800/90"
          }`}
        >
          {/* Interactive Timeline with Highlighted Exam-Relevant Segments */}
          <div
            onClick={handleTimelineClick}
            role="slider"
            aria-label="Video timeline"
            aria-valuemin={0}
            aria-valuemax={Math.floor(duration)}
            aria-valuenow={Math.floor(currentTime)}
            tabIndex={0}
            className="group relative h-3 flex items-center cursor-pointer select-none"
          >
            <div className="relative w-full h-1.5 group-hover:h-2 rounded-full bg-zinc-800 overflow-hidden transition-all">
              {duration > 0 &&
                entry.segments?.map((seg, i) => {
                  const left = Math.min(100, (seg.startSec / duration) * 100);
                  const width = Math.max(0.8, Math.min(100 - left, ((seg.endSec - seg.startSec) / duration) * 100));
                  return (
                    <div
                      key={i}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      className="absolute inset-y-0 bg-emerald-500/45"
                    />
                  );
                })}
              <div
                style={{ width: `${progressPct}%` }}
                className="absolute inset-y-0 left-0 bg-amber-400 rounded-full"
              />
            </div>
            <div
              style={{ left: `${progressPct}%` }}
              className="absolute -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-amber-300 border-2 border-zinc-950 shadow opacity-90 group-hover:scale-110 transition-transform"
            />
          </div>

          {/* Main Buttons Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={() => seekBy(-5)}
                aria-label="Back 5 seconds"
                title="Back 5s (←)"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 h-9 font-mono text-xs text-zinc-200 hover:bg-zinc-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 5s
              </button>
              <button
                type="button"
                onClick={() => seekBy(5)}
                aria-label="Forward 5 seconds"
                title="Forward 5s (→)"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 h-9 font-mono text-xs text-zinc-200 hover:bg-zinc-800 cursor-pointer"
              >
                5s <RotateCw className="h-3.5 w-3.5" />
              </button>

              <span className="ml-2 font-mono text-xs text-zinc-300 tabular-nums">
                {formatTime(currentTime)} <span className="text-zinc-500">/</span> {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* CC Captions Toggle */}
              <button
                type="button"
                onClick={toggleCaptions}
                aria-pressed={captionsOn}
                aria-label={captionsOn ? "Turn captions off" : "Turn captions on"}
                title="Captions (C)"
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 h-9 font-mono text-xs font-bold transition-colors cursor-pointer ${
                  captionsOn
                    ? "border-amber-400/70 bg-amber-400/20 text-amber-300"
                    : "border-zinc-800 bg-zinc-900/90 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                }`}
              >
                <Subtitles className="h-4 w-4" /> CC
              </button>

              {/* Speed selector */}
              <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900/90 p-0.5 font-mono text-xs">
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => applySpeed(s)}
                    className={`rounded-md px-2 py-1 font-bold transition-colors cursor-pointer ${
                      speed === s ? "bg-amber-400 text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                title="Mute (M)"
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                title="Fullscreen (F)"
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Relevant Segments Jump Bar + Shortcut Hint */}
          {entry.segments && entry.segments.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-800/80">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-zinc-400 mr-1">Jump to:</span>
                {entry.segments.map((seg, i) => {
                  const active = currentTime >= seg.startSec && currentTime <= seg.endSec;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => seekTo(seg.startSec, seg.range)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors cursor-pointer ${
                        active
                          ? "border-emerald-500/70 bg-emerald-500/20 text-emerald-300 font-bold"
                          : "border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:border-zinc-600 hover:text-white"
                      }`}
                    >
                      <span className="font-mono text-[11px]">{seg.range}</span>
                      <span className="text-zinc-400 hidden sm:inline">· {seg.label}</span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[10px] text-zinc-400 hidden md:inline">
                Space Play · ←/→ 5s · C Captions · [ / ] Speed · F Fullscreen · M Mute
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
