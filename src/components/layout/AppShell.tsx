"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cpu,
  HardDrive,
  Layers,
  Network,
  Flame,
  FileText,
  LayoutDashboard,
  Menu,
  X,
  Star,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";
import { useProgress } from "./ProgressContext";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Exam HQ",
    subtitle: "Scope and priority map",
    icon: LayoutDashboard,
    accent: "text-ink",
    badge: null,
  },
  {
    href: "/ooo",
    label: "Out-of-Order",
    subtitle: "Scoreboard · Tomasulo · P6",
    icon: Cpu,
    accent: "text-emerald-700",
    badge: "HEAVIEST",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
  },
  {
    href: "/superscalar",
    label: "Superscalar",
    subtitle: "2-Way Pipeline · N² · Cluster",
    icon: Layers,
    accent: "text-amber-700",
    badge: "HIGH",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
  },
  {
    href: "/multiprocessor",
    label: "Multiprocessor",
    subtitle: "LL/SC · VI/MSI/MESI",
    icon: Network,
    accent: "text-teal-700",
    badge: "HIGH",
    badgeClass: "bg-teal-100 text-teal-800 border-teal-300",
  },
  {
    href: "/dram-vm",
    label: "DRAM & VM",
    subtitle: "ACT/RW/PRE · Paging · LRU",
    icon: HardDrive,
    accent: "text-blue-700",
    badge: "MED",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
  },
  {
    href: "/watch-guide",
    label: "Watch Checklist",
    subtitle: "4DM4 lectures & tutorials",
    icon: PlayCircle,
    accent: "text-blue-700",
    badge: null,
  },
  {
    href: "/watch-4dk",
    label: "4DK4 Lectures",
    subtitle: "Networks watch checklist",
    icon: PlayCircle,
    accent: "text-teal-700",
    badge: "4DK4",
    badgeClass: "bg-teal-100 text-teal-800 border-teal-300",
  },
  {
    href: "/exam-drill",
    label: "Exam Drill & Traps",
    subtitle: "32+ Exam Qs & Disagreements",
    icon: Flame,
    accent: "text-rose-700",
    badge: "QUIZ",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
  },
  {
    href: "/cheatsheet",
    label: "Rapid Cheat Sheet",
    subtitle: "Formulas & Blank Templates",
    icon: FileText,
    accent: "text-stone-700",
    badge: null,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { masteredCount, totalTopics, percentMastered } = useProgress();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas text-ink">
      {/* Mobile Header */}
      <header className="no-print lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-surface/95 backdrop-blur border-b border-border-default">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-amber-300 font-mono text-xs font-bold chip-keycap">
            4DM
          </span>
          <div>
            <p className="text-sm font-bold leading-tight">4DM4 Final Crash Course</p>
            <p className="text-[11px] text-ink-muted font-mono">
              {masteredCount}/{totalTopics} drilled ({percentMastered}%)
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center justify-center rounded-lg border border-border-default bg-surface p-2 text-ink hover:bg-subtle"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-30 bg-zinc-900/30 pt-14" onClick={() => setMobileOpen(false)}>
          <nav
            aria-label="Mobile Navigation"
            className="h-full w-72 bg-surface border-r border-border-default p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </nav>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border-default bg-surface">
        <div className="p-5 border-b border-border-default">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-amber-300 font-mono text-sm font-bold chip-keycap group-hover:bg-zinc-800 transition-colors">
              4DM
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-ink">COMPENG 4DM4</p>
              <p className="text-xs text-ink-muted">Fall 2026 Final Studio</p>
            </div>
          </Link>
        </div>
        <nav aria-label="Primary Navigation" className="flex-1 overflow-y-auto p-3.5">
          <SidebarContent pathname={pathname} />
        </nav>
        <div className="p-4 border-t border-border-default bg-subtle/60 space-y-3">
          <ThemeToggle />
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-ink flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Exam Readiness
              </span>
              <span className="font-mono font-bold text-ink">{percentMastered}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-border-default overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${percentMastered}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-ink-muted">
              {masteredCount} of {totalTopics} exam checkpoints mastered
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:pl-72 min-w-0">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 lg:py-9">{children}</div>
      </main>
    </div>
  );
}

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
        Study Modules
      </p>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors border ${
              active
                ? "bg-subtle border-border-strong text-ink shadow-[0_1px_0_0_rgba(24,24,27,0.08)]"
                : "border-transparent text-ink-secondary hover:bg-subtle/60 hover:text-ink"
            }`}
          >
            <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${active ? item.accent : "text-ink-muted"}`} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold truncate">{item.label}</span>
                {item.badge && (
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold border ${item.badgeClass}`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-ink-muted truncate">{item.subtitle}</p>
            </div>
          </Link>
        );
      })}

      <div className="mt-5 rounded-xl border border-amber-300/80 bg-amber-50/80 p-3 text-xs text-amber-950">
        <p className="font-bold flex items-center gap-1.5 mb-1">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />5 Starred Diagrams
        </p>
        <p className="text-[11px] leading-relaxed text-amber-900">
          Bold-red Avenue items are tested as tables or diagrams from the lecture slides. Practice all five labs until
          each step is automatic.
        </p>
      </div>
    </div>
  );
}
