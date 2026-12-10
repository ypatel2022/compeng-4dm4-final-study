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
import { MathTex } from "@/components/ui/Math";

const STARRED_LABS = [
  {
    href: "/ooo#ooo-lab",
    title: "1. OoO walkthrough table",
    weight: "HEAVIEST (40–50 MIN)",
    tone: "emerald" as const,
    summary: "Scoreboarding, Tomasulo (CDB tie-break), and Pentium 6 (ROB pointers, RS freed at X, RT = CM + 1).",
  },
  {
    href: "/superscalar#pipeline-lab",
    title: "2. 2-way in-order pipeline",
    weight: "HIGH · ONE ANSWER",
    tone: "amber" as const,
    summary: "Hazard table and 2-way cycle grid with MX/WD bypasses, *F fetch stalls, and no extra bubbles.",
  },
  {
    href: "/multiprocessor#cache-diagram-lab",
    title: "3. MSI and MESI cache diagram",
    weight: "HIGH · TUT 12 FORMAT",
    tone: "teal" as const,
    summary: "4-bit address decode [Tag | Frame | Word], local vs remote events, and coherence misses.",
  },
  {
    href: "/dram-vm#vm-lab",
    title: "4. Paging, translation, and LRU swap",
    weight: "MED · RS2 TWO-PROCESS",
    tone: "cobalt" as const,
    summary: "8-bit address split into 5 page bits and 3 offset bits, hit/page fault/seg fault, and per-process LRU.",
  },
  {
    href: "/dram-vm#dram-lab",
    title: "5. DRAM backend commands",
    weight: "MED · BANK ONLY",
    tone: "cobalt" as const,
    summary: "Row hit (R/W), idle (A + R/W), conflict (P + A + R/W), and open-row vs closed-row policy.",
  },
];

const MODULE_CARDS = [
  {
    href: "/ooo",
    area: "ooo",
    icon: Cpu,
    title: "Out-of-order execution",
    priority: "PRIORITY 1 · HEAVIEST",
    tone: "emerald" as const,
    border: "border-emerald-300 hover:border-emerald-500",
    bullets: [
      "Scoreboarding: Structural and WAW at DS, RAW at IS, WAR at W",
      "Tomasulo: value copy at DS, RS# tags, and CDB tie-break at IS",
      "Pentium 6: ROB# tags, T+ notation, RS freed at X, and IRQ wipe",
      "MOB store-to-load forwarding from the youngest older matching store",
    ],
  },
  {
    href: "/superscalar",
    area: "superscalar",
    icon: Layers,
    title: "Superscalar CPU design",
    priority: "PRIORITY 2 · HIGH",
    tone: "amber" as const,
    border: "border-amber-300 hover:border-amber-500",
    bullets: [
      "2-way in-order diagram (Review Session 2 format and *F rule)",
      "Mixed-operand rule: MX paired with a missing WX falls back to WD",
      "Bypass scaling vs stall logic scaling, and why bypass limits clock speed",
      "Clustering trade-off: smaller MUXes and shorter wires vs inter-cluster delay",
    ],
  },
  {
    href: "/multiprocessor",
    area: "multiprocessor",
    icon: Network,
    title: "Multiprocessor and coherence",
    priority: "PRIORITY 3 · HIGH",
    tone: "teal" as const,
    border: "border-teal-300 hover:border-teal-500",
    bullets: [
      "Data races and spin locks: Naive, Swap, TSL (LL/SC), and TTSL",
      "MIPS LL/SC critical sections (bnez after swap vs beqz after sc)",
      "Why write-back and write-through fail without coherence, plus VI/MSI/MESI",
      "Tutorial 12 MSI and MESI cache diagrams and false sharing",
    ],
  },
  {
    href: "/dram-vm",
    area: "dram-vm",
    icon: HardDrive,
    title: "DRAM and virtual memory",
    priority: "PRIORITY 4 · MEDIUM",
    tone: "cobalt" as const,
    border: "border-blue-300 hover:border-blue-500",
    bullets: [
      "1-capacitor + 1-FET cell, bank layout, sense amplifier, and 64 ms refresh",
      "A -> R/W -> P command order and open-row vs closed-row policies",
      "Paging bit-width rules (Review Session vs Tutorial), TLB, and base/limit",
      "Seg fault vs page fault and the 5-step LRU swap sequence",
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
      {/* Header */}
      <header className="rounded-2xl border border-border-strong bg-surface p-6 sm:p-7 shadow-[0_2px_0_0_rgba(24,24,27,0.06)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <ChipBadge tone="dark">COMPENG 4DM4 · FALL 2026</ChipBadge>
              <ChipBadge tone="emerald">FINAL REPLACES MIDTERM IF HIGHER</ChipBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              Final exam study guide and hardware simulators
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Built directly from the 2026-12-05 Avenue final scope, Review Sessions 1 and 2, Tutorials 7 through 12,
              and TA clarifications. Practice the 5 starred diagram labs until filling each table feels mechanical.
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

      {/* TA Clarifications + Out-of-Scope Filter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <Callout variant="ta-rule" title="Official TA clarifications that change exam answers">
            <ul className="space-y-1.5 list-disc pl-4">
              <li>
                <strong>Pentium 6 retire gap (2026-11-25):</strong>{" "}
                <MathTex tex="\text{RT} = \text{CM} + 1" /> when the instruction sits at the ROB head. Slide p.92 only
                looked like 2 cycles because ROB1 was greyed out one cycle late.
              </li>
              <li>
                <strong>Same-cycle W to IS (2026-11-13):</strong> Tomasulo and P6 allow this through the CDB. For
                Scoreboarding, it depends on register-file design, and the exam question will state whether it is
                allowed.
              </li>
              <li>
                <strong>Superscalar grading (RS2 and MS25):</strong> 2-way in-order only. One optimal schedule is
                accepted, and unnecessary bubbles or missed WD bypasses lose marks.
              </li>
            </ul>
          </Callout>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-stone-300 bg-subtle/70 p-4 text-sm space-y-2">
          <div className="flex items-center gap-2 font-bold text-ink">
            <ShieldOff className="h-4 w-4 text-stone-600" />
            <span>Out of scope for the final</span>
          </div>
          <ul className="space-y-1 text-xs text-ink-secondary leading-relaxed list-disc pl-4">
            <li>
              <strong>DRAM ranks, DIMMs, channels, interleaving, and FR-FCFS:</strong> RS2 (1:47) limited DRAM to bank
              operation only, and L14 (44:56) excluded timing diagrams.
            </li>
            <li>
              <strong>MIPS R10K table walkthrough:</strong> L23b (48:11) confirmed R10K is conceptual comparison only.
            </li>
            <li>
              <strong>Out-of-order or wider-than-2-way superscalar:</strong> Excluded in RS2 (1:56) and L18 (37:05).
            </li>
            <li>
              <strong>Memory consistency and directory MSI:</strong> Consistency was excluded in L27 (02:17); directory
              MSI is not on the scope list.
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
              Five starred diagram and table questions
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary">
              Bold-red Avenue scope items are tested as tables or diagrams from the lecture slides.
            </p>
          </div>
          <Link href="/cheatsheet" className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1">
            Open formula cheat sheet <ArrowRight className="h-3.5 w-3.5" />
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

      {/* 4 Core Study Modules */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-ink">Study modules ordered by exam weight</h2>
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
                      {modDone}/{modTopics.length} drilled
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
                  <span>Open module and simulators</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Scope Mastery Checklist */}
      <section className="rounded-2xl border border-border-default bg-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
              <Info className="h-4 w-4 text-emerald-700" />
              Official exam scope checklist
            </h2>
            <p className="text-xs text-ink-secondary">
              Check off each item once you can fill its table or write its answer from memory. Saved in your browser.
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
