"use client";

import React, { useCallback, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "compeng4dm4-theme";
const listeners = new Set<() => void>();

function emitThemeChange() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_KEY) {
        applyThemeClass(getThemeSnapshot());
        cb();
      }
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

function getThemeSnapshot(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // ignore
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

function applyThemeClass(theme: "light" | "dark") {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getServerThemeSnapshot);

  const toggle = useCallback(() => {
    const next: "light" | "dark" = getThemeSnapshot() === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore
    }
    applyThemeClass(next);
    emitThemeChange();
  }, []);

  const isDark = theme === "dark";

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className="inline-flex items-center justify-center rounded-lg border border-border-default bg-surface p-2 text-ink hover:bg-subtle transition-colors cursor-pointer"
      >
        {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-ink-secondary" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex items-center justify-between gap-2 w-full rounded-xl border border-border-default bg-surface px-3 py-2 text-xs font-bold text-ink hover:bg-subtle transition-colors cursor-pointer"
    >
      <span className="flex items-center gap-2">
        {isDark ? (
          <Sun className="h-3.5 w-3.5 text-amber-400" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-ink-secondary" />
        )}
        <span>{isDark ? "Light mode" : "Dark mode"}</span>
      </span>
      <span className="rounded bg-subtle border border-border-default px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
        {isDark ? "DARK" : "LIGHT"}
      </span>
    </button>
  );
}
