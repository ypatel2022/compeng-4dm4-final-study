"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Cpu,
  Flame,
  HardDrive,
  Info,
  Layers,
  Network,
  ShieldOff,
  Star,
  Trophy,
  RotateCcw,
} from "lucide-react";
import { ALL_MASTERY_TOPICS, useProgress } from "@/components/layout/ProgressContext";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { Callout } from "@/components/ui/SectionCard";

const STARRED_LABS = [
  {
    href: "/ooo#ooo-lab",
    title: "1. OoO Walkthrough Table",
    weight: "HEAVIEST (40–50 min!)",
    tone: "emerald" as const,
    summary: "Scoreboarding, Tomasulo (CDB tie-break!), & Pentium 6 (ROB head/tail, RS freed at X, RT = CM + 1).",
  },
  {
    href: "/superscalar#pipeline-lab",
    title: "2. 2-Way In-Order Pipeline",
    weight: "HIGH · ONE ANSWER ONLY",
    tone: "amber" as const,
    summary: "Hazard table + 2-way cycle grid with MX/WD bypasses, *F fetch stalls, and zero extra bubbles.",
  },
  {
    href: "/multiprocessor#cache-diagram-lab",
    title: "3. MSI / MESI Cache Diagram",
    weight: "HIGH · TUT 12 FORMAT",
    tone: "teal" as const,
    summary: "4-bit address decode [Tag|Frame|Word], local vs remote ('Miss'), Coherence Miss vs Miss.",
  },
  {
    href: "/dram-vm#vm-lab",
    title: "4. Paging, Translation & LRU Swap",
    weight: "MED · RS2 TWO-PROCESS",
    tone: "cobalt" as const,
    summary: "8-bit addr -> 5 page bits | 3 offset bits, Hit vs Page Fault vs Seg Fault, per-process LRU.",
  },
  {
    href: "/dram-vm#dram-lab",
    title: "5. DRAM Backend Commands",
    weight: "MED · BANK ONLY",
    tone: "cobalt" as const,
    summary: "Hit (R/W), Idle (A+R/W), Conflict (P+A+R/W), Open-Row vs Closed-Row policy.",
  },
];

const MODULE_CARDS = [
  {
    href: "/ooo",
    area: "ooo",
    icon: Cpu,
    title: "Out-of-Order Execution",
    priority: "PRIORITY #1 · HEAVIEST",
    tone: "emerald" as const,
    border: "border-emerald-300 hover:border-emerald-500",
    bullets: [
      "Scoreboarding (Struct+WAW@DS, RAW@IS, WAR@W)",
      "Tomasulo (value copy, RS# tags, CDB tie-break)",
      "Pentium 6 (ROB# tags, T+, RS freed at X, IRQ wipe)",
      "MOB store-to-load forwarding (youngest older store)",
    ],
  },
  {
    href: "/superscalar",
    area: "superscalar",
    icon: Layers,
    title: "Superscalar CPU Design",
    priority: "PRIORITY #2 · HIGH",
    tone: "amber" as const,
    border: "border-amber-300 hover:border-amber-500",
    bullets: [
      "2-way in-order diagram (RS2 exact format + *F rule)",
      "Mixed-operand trap (MX + missing WX -> WD!)",
      "N² stall vs O(P·N²) bypass & why bypass is worse",
      "Clustering: K clusters, (N/K)+1 MUX, (N/K)² paths",
    ],
  },
  {
    href: "/multiprocessor",
    area: "multiprocessor",
    icon: Network,
    title: "Multiprocessor & Coherence",
    priority: "PRIORITY #3 · HIGH",
    tone: "teal" as const,
    border: "border-teal-300 hover:border-teal-500",
    bullets: [
      "Data races & spin locks: Naive, Swap, TSL, TTSL",
      "MIPS LL/SC assembly (`bnez` vs `beqz` sign flip!)",
      "Why WB/WT fail without coherence + VI/MSI/MESI",
      "Tutorial 12 MSI & MESI cache diagram + False Sharing",
    ],
  },
  {
    href: "/dram-vm",
    area: "dram-vm",
    icon: HardDrive,
    title: "DRAM & Virtual Memory",
    priority: "PRIORITY #4 · MEDIUM",
    tone: "cobalt" as const,
    border: "border-blue-300 hover:border-blue-500",
    bullets: [
      "1C+1FET cell, bank anatomy, sense amp, 64 ms refresh",
      "A -> R/W -> P order & Open vs Closed row policies",
      "Paging bit-width rule (RS2 vs Tutorial), TLB, Base/Limit",
      "Seg Fault vs Page Fault + 5-step LRU swap walkthrough",
    ],
  },
];

export default function ExamHqPage() {
  const { mastered, toggleMastered, masteredCount, totalTopics, percentMastered, drillCorrect, resetProgress } =
    useProgress();

  const drillRight = Object.values(drillCorrect).filter(Boolean).length;
  const drillAttempted = Object.keys(drillCorrect).length;

  return (
    <div className="space-y-8">
      {/* Compact Purpose-Driven Header */}
      <header className="rounded-2xl border border-border-strong bg-surface p-6 sm:p-7 shadow-[0_2px_0_0_rgba(24,24,27,0.06)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <ChipBadge tone="dark">COMPENG 4DM4 · FALL 2026</ChipBadge>
              <ChipBadge tone="emerald">FINAL REPLACES MIDTERM IF HIGHER!</ChipBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              Final Exam Crash Course &amp; Interactive Simulator Studio
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Every visual, table, and quiz here is hyper-tuned to the official{" "}
              <strong className="text-ink">2026-12-05 Avenue Final Scope</strong>, both Review Sessions, Tutorials
              7/8/10/11/12, and TA clarifications. Master the <strong>5 ★ diagram labs</strong> below and you own the
              exam.
            </p>
          </div>

          <div className="flex flex-col gap-2 min-w-[210px] rounded-xl border border-border-default bg-subtle/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-amber-600" /> Readiness
              </span>
              <span className="font-mono text-lg font-extrabold text-emerald-700">{percentMastered}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-border-default overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${percentMastered}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
              <span>{masteredCount}/{totalTopics} topics</span>
              <span>Drill: {drillRight}/{drillAttempted || 32}</span>
            </div>
            <Link
              href="/exam-drill"
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 text-amber-300 px-3 py-2 text-xs font-bold hover:bg-zinc-800 transition-colors chip-keycap"
            >
              <Flame className="h-3.5 w-3.5" /> Start Exam Drill
            </Link>
          </div>
        </div>
      </header>

      {/* Critical TA Clarifications + Out-of-Scope Filter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <Callout variant="ta-rule" title="Must-Know Official TA Clarifications (Change Exam Answers!)">
            <ul className="space-y-1.5 list-disc pl-4">
              <li>
                <strong>P6 Retire Gap (2026-11-25):</strong> RT is <strong>exactly 1 cycle after CM</strong> (when at
                ROB head). Slide p.92 only looked like 2 cycles due to greying lag.
              </li>
              <li>
                <strong>Same-Cycle W → IS (2026-11-13):</strong> Tomasulo/P6 gets this free via the CDB. Scoreboard
                depends on RF design — <strong>the exam question will explicitly tell you</strong> whether it&apos;s
                allowed.
              </li>
              <li>
                <strong>Superscalar Final Rule (RS2 &amp; MS25):</strong> <strong>2-way in-order ONLY</strong>. Exactly{" "}
                <strong>one</strong> optimal answer is accepted — unnecessary bubbles or missed WD cost marks!
              </li>
            </ul>
          </Callout>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-stone-300 bg-subtle/70 p-4 text-sm space-y-2">
          <div className="flex items-center gap-2 font-bold text-ink">
            <ShieldOff className="h-4 w-4 text-stone-600" />
            <span>Skip These! Explicitly Out of Final Scope</span>
          </div>
          <ul className="space-y-1 text-xs text-ink-secondary leading-relaxed list-disc pl-4">
            <li>
              <strong>DRAM Ranks / DIMMs / Channels / Interleaving / FR-FCFS</strong> (RS2 1:47: &ldquo;not anything
              beyond DRAM bank operation&rdquo;) + DRAM timing diagrams (L14 44:56).
            </li>
            <li>
              <strong>MIPS R10K walkthrough</strong> (L23b 48:11: conceptual comparison only, not a table walkthrough).
            </li>
            <li>
              <strong>Out-of-order Superscalar</strong> &amp; <strong>&gt;2-way Superscalar</strong> (RS2 1:56; L18
              37:05).
            </li>
            <li>
              <strong>Memory Consistency</strong> (L27 02:17) &amp; <strong>Directory-based MSI</strong> (not on scope
              list; know 2-hop vs 3-hop conceptually just in case).
            </li>
          </ul>
        </div>
      </div>

      {/* 5 Starred Diagram Labs Launchpad */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-ink flex items-center gap-2">
              <Star className="h-5 w-5 fill-rose-500 text-rose-600" />
              The 5 ★ Starred Diagram / Table Questions
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary">
              Bold-red items on Avenue are guaranteed diagram/table analysis. Jump straight into each interactive lab:
            </p>
          </div>
          <Link href="/cheatsheet" className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1">
            View Blank Exam Templates <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {STARRED_LABS.map((lab) => (
            <Link
              key={lab.href}
              href={lab.href}
              className="group flex flex-col justify-between rounded-xl border border-border-default bg-surface p-4 hover:border-zinc-900 hover:shadow-[0_2px_0_0_rgba(24,24,27,0.12)] transition-all"
            >
              <div className="space-y-2">
                <ChipBadge tone={lab.tone} className="text-[10px]">
                  {lab.weight}
                </ChipBadge>
                <h3 className="text-sm font-extrabold text-ink group-hover:text-blue-700 transition-colors">
                  {lab.title}
                </h3>
                <p className="text-xs text-ink-secondary leading-relaxed">{lab.summary}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-ink group-hover:translate-x-0.5 transition-transform">
                Open Lab <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4 Core Study Modules (Ordered by Exam Weight!) */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-ink">Study Modules (Ordered by Exam Weight)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODULE_CARDS.map((mod) => {
            const Icon = mod.icon;
            const modTopics = ALL_MASTERY_TOPICS.filter((t) => t.area === mod.area);
            const modDone = modTopics.filter((t) => mastered[t.id]).length;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className={`group rounded-2xl border-2 bg-surface p-5 transition-all flex flex-col justify-between ${mod.border}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <ChipBadge tone={mod.tone}>{mod.priority}</ChipBadge>
                    <span className="font-mono text-xs font-bold text-ink-muted">
                      {modDone}/{modTopics.length} mastered
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-5 w-5 text-ink shrink-0" />
                    <h3 className="text-lg font-extrabold text-ink group-hover:underline">{mod.title}</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-ink-secondary">
                    {mod.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-ink-muted">▸</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 pt-3 border-t border-border-default flex items-center justify-between text-xs font-bold text-ink">
                  <span>Launch Crash Course &amp; Simulators</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Scope Mastery Checklist */}
      <section className="rounded-2xl border border-border-default bg-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
              <Info className="h-4 w-4 text-emerald-700" />
              Official Exam Scope Checklist (Saved Locally)
            </h2>
            <p className="text-xs text-ink-secondary">
              Check off each concept once you can reproduce its diagram/table from scratch without peeking.
            </p>
          </div>
          <button
            type="button"
            onClick={resetProgress}
            className="inline-flex items-center gap-1 rounded-lg border border-border-default px-2.5 py-1 text-xs font-semibold text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Progress
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {ALL_MASTERY_TOPICS.map((t) => {
            const done = Boolean(mastered[t.id]);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleMastered(t.id)}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  done
                    ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
                    : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-ink-muted shrink-0" />
                )}
                <span className={done ? "line-through opacity-80" : ""}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
