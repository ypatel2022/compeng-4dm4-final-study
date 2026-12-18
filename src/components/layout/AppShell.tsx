"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Check,
  CheckCircle2,
  ChevronDown,
  Cpu,
  FileText,
  Flame,
  HardDrive,
  Layers,
  LayoutDashboard,
  Menu,
  Network,
  PlayCircle,
  Radio,
  RefreshCw,
  Route,
  Star,
  X,
} from "lucide-react";
import { CourseId, useProgress } from "./ProgressContext";
import { ThemeToggle } from "./ThemeToggle";

interface NavItem {
  href: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  badge: string | null;
  badgeClass?: string;
}

const COURSES: Record<
  CourseId,
  {
    id: CourseId;
    shortCode: string;
    code: string;
    name: string;
    subtitle: string;
    homeHref: string;
    chipClass: string;
    navItems: NavItem[];
    calloutTitle: string;
    calloutBody: string;
  }
> = {
  "4dm": {
    id: "4dm",
    shortCode: "4DM",
    code: "COMPENG 4DM4",
    name: "Computer Architecture",
    subtitle: "Fall 2026 Final Studio",
    homeHref: "/",
    chipClass: "bg-zinc-900 text-amber-300",
    navItems: [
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
    ],
    calloutTitle: "5 Starred Diagrams",
    calloutBody:
      "Bold-red Avenue items are tested as tables or diagrams from the lecture slides. Practice all five labs until each step is automatic.",
  },
  "4dk": {
    id: "4dk",
    shortCode: "4DK",
    code: "COMPENG 4DK4",
    name: "Computer Networks",
    subtitle: "Fall 2026 Final Studio",
    homeHref: "/4dk",
    chipClass: "bg-teal-950 text-teal-300",
    navItems: [
      {
        href: "/4dk",
        label: "Exam HQ",
        subtitle: "Scope & repeating questions",
        icon: LayoutDashboard,
        accent: "text-ink",
        badge: null,
      },
      {
        href: "/4dk/mac",
        label: "MAC & CSMA-CD",
        subtitle: "ALOHA · Reservation · WLAN",
        icon: Radio,
        accent: "text-emerald-700",
        badge: "TOP",
        badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
      },
      {
        href: "/4dk/ipv4-routing",
        label: "IPv4, ARP & Routing",
        subtitle: "Subnetting · Bridges · DV/LS",
        icon: Route,
        accent: "text-amber-700",
        badge: "TOP",
        badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
      },
      {
        href: "/4dk/arq",
        label: "ARQ & Error Control",
        subtitle: "S&W · Go-Back-N · SR",
        icon: RefreshCw,
        accent: "text-teal-700",
        badge: "TOP",
        badgeClass: "bg-teal-100 text-teal-800 border-teal-300",
      },
      {
        href: "/4dk/tcp-nat",
        label: "TCP Reno & NAT",
        subtitle: "cwnd · RTT · Port Forwarding",
        icon: Activity,
        accent: "text-blue-700",
        badge: "HIGH",
        badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
      },
      {
        href: "/watch-4dk",
        label: "Watch Checklist",
        subtitle: "20 post-midterm lectures",
        icon: PlayCircle,
        accent: "text-teal-700",
        badge: null,
      },
      {
        href: "/4dk/exam-drill",
        label: "Exam Drill & Traps",
        subtitle: "Past finals & review bank",
        icon: Flame,
        accent: "text-rose-700",
        badge: "QUIZ",
        badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
      },
      {
        href: "/4dk/cheatsheet",
        label: "Formula Cheat Sheet",
        subtitle: "Given vs memorize cold",
        icon: FileText,
        accent: "text-stone-700",
        badge: null,
      },
    ],
    calloutTitle: "Skipped on 2026 Final",
    calloutBody:
      "IPv6, hand-running Dijkstra or Bellman-Ford, Token Ring, Multicast, RDMA, and lab-code questions are excluded.",
  },
};

function detectCourse(pathname: string): CourseId {
  if (pathname.startsWith("/4dk") || pathname === "/watch-4dk") return "4dk";
  return "4dm";
}

function CourseSwitcher({
  activeCourse,
  compact = false,
  onSelectCourse,
}: {
  activeCourse: CourseId;
  compact?: boolean;
  onSelectCourse?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = COURSES[activeCourse];

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const choose = (id: CourseId) => {
    setOpen(false);
    onSelectCourse?.();
    if (id !== activeCourse) {
      router.push(COURSES[id].homeHref);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Switch course"
        className={`flex items-center justify-between gap-2.5 rounded-xl transition-colors cursor-pointer text-left ${
          compact
            ? "py-1 pr-2 hover:bg-subtle"
            : "w-full p-2 -m-2 hover:bg-subtle/80 border border-transparent hover:border-border-default"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex shrink-0 items-center justify-center rounded-xl font-mono font-bold chip-keycap ${
              current.chipClass
            } ${compact ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm"}`}
          >
            {current.shortCode}
          </div>
          <div className="min-w-0">
            <p className={`font-extrabold tracking-tight text-ink truncate ${compact ? "text-sm leading-tight" : "text-sm"}`}>
              {current.code}
            </p>
            <p className="text-[11px] text-ink-muted truncate">{current.subtitle}</p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${open ? "rotate-180 text-ink" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select course"
          className={`absolute left-0 top-full mt-2 z-50 rounded-xl border border-border-strong bg-surface shadow-lg p-1.5 space-y-1 ${
            compact ? "w-64" : "w-full min-w-[236px]"
          }`}
        >
          {(["4dm", "4dk"] as CourseId[]).map((id) => {
            const c = COURSES[id];
            const selected = id === activeCourse;
            return (
              <button
                key={id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => choose(id)}
                className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  selected ? "bg-subtle text-ink" : "hover:bg-subtle/60 text-ink-secondary hover:text-ink"
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold chip-keycap ${c.chipClass}`}
                >
                  {c.shortCode}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-ink truncate">{c.code}</p>
                  <p className="text-[11px] text-ink-muted truncate">{c.name}</p>
                </div>
                {selected && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeCourse = detectCourse(pathname);
  const { getCourseStats } = useProgress();
  const { masteredCount, totalTopics, percentMastered } = getCourseStats(activeCourse);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas text-ink">
      {/* Mobile Header */}
      <header className="no-print lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-2.5 bg-surface/95 backdrop-blur border-b border-border-default">
        <CourseSwitcher activeCourse={activeCourse} compact onSelectCourse={() => setMobileOpen(false)} />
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
            <SidebarContent courseId={activeCourse} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </nav>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border-default bg-surface">
        <div className="p-5 border-b border-border-default">
          <CourseSwitcher activeCourse={activeCourse} />
        </div>
        <nav aria-label="Primary Navigation" className="flex-1 overflow-y-auto p-3.5">
          <SidebarContent courseId={activeCourse} pathname={pathname} />
        </nav>
        <div className="p-4 border-t border-border-default bg-subtle/60 space-y-3">
          <ThemeToggle />
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-ink flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {COURSES[activeCourse].shortCode} Readiness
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

function SidebarContent({
  courseId,
  pathname,
  onNavigate,
}: {
  courseId: CourseId;
  pathname: string;
  onNavigate?: () => void;
}) {
  const course = COURSES[courseId];

  return (
    <div className="space-y-1">
      <p className="px-3 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
        {course.shortCode}4 Study Modules
      </p>
      {course.navItems.map((item) => {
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
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
          {course.calloutTitle}
        </p>
        <p className="text-[11px] leading-relaxed text-amber-900">{course.calloutBody}</p>
      </div>
    </div>
  );
}
