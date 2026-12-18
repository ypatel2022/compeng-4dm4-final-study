"use client";

import React from "react";
import Link from "next/link";
import { Activity, ArrowRight, Ban, CheckCircle2, FileText, Flame, PlayCircle, Radio, RefreshCw, Route } from "lucide-react";
import { ALL_MASTERY_TOPICS_4DK, useProgress } from "@/components/layout/ProgressContext";

const AREAS_4DK = [
  {
    href: "/4dk/mac",
    area: "mac",
    title: "Random Access MAC, CSMA-CD & WLAN",
    priority: "★★★ TOP PRIORITY",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: Radio,
    summary: "ALOHA, Slotted ALOHA, Reservation MAC throughput derivations (2020/24/25), CSMA-CD timing & min frame, Ethernet vs 802.11.",
    labs: ["S-vs-G & Min Frame Lab", "Reservation Bottleneck Lab", "Bus Timing Simulator"],
  },
  {
    href: "/4dk/ipv4-routing",
    area: "ipv4-routing",
    title: "IPv4 Subnetting, ARP, Routing & Bridging",
    priority: "★★★ EVERY FINAL",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    icon: Route,
    summary: "CIDR subnetting, longest prefix match, whose MAC address goes per hop, wrong-mask traps, Spanning Tree, and DV vs LS.",
    labs: ["CIDR Subnetter", "Whose-MAC Hop Tracer", "LPM Routing Lookup"],
  },
  {
    href: "/4dk/arq",
    area: "arq",
    title: "Error Control & ARQ",
    priority: "★★★ TOP PRIORITY",
    badgeClass: "bg-teal-100 text-teal-800 border-teal-300",
    icon: RefreshCw,
    summary: "Stop-and-Wait, Go-Back-N, and Selective Repeat efficiency with bit errors, timeout probability, and window bounds (2012/20/25).",
    labs: ["ARQ Efficiency Calculator", "Frame-Drop Visual Trace"],
  },
  {
    href: "/4dk/tcp-nat",
    area: "tcp-nat",
    title: "TCP Reno, RTT & NAT / Port Forwarding",
    priority: "★★ HIGH + NEW",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    icon: Activity,
    summary: "Congestion window trace (2024 Q6), slow start, 3 dup ACKs vs timeout, EWMA RTT/timeout, plus NAT, masquerading, and port forwarding.",
    labs: ["TCP Reno cwnd Stepper", "RTT Estimator", "NAT & Port Forward Tracer"],
  },
];

export default function ExamHq4dkPage() {
  const { mastered, getCourseStats } = useProgress();
  const { masteredCount, totalTopics, percentMastered } = getCourseStats("4dk");

  return (
    <div className="space-y-6">
      {/* Compact Hero */}
      <section className="rounded-2xl border border-border-default bg-surface p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-teal-700">
              COMPENG 4DK4 · Computer Networks · Fall 2026
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              4DK4 Final Exam HQ
            </h1>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Emphasis is on post-midterm lectures (MAC, ARQ, LANs, IPv4, Routing, TCP, NAT). Passing the final is <strong>not</strong> required. 150 minutes, 5 to 6 short-answer questions, formula sheet provided, Casio FX-991MS only.
            </p>
          </div>
          <div className="rounded-xl border border-border-default bg-subtle/50 px-4 py-3 text-right font-mono">
            <p className="text-[11px] uppercase text-ink-muted">4DK Readiness</p>
            <p className="text-2xl font-extrabold text-emerald-700">{percentMastered}%</p>
            <p className="text-[11px] text-ink-muted">
              {masteredCount}/{totalTopics} checkpoints
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <Link
            href="/watch-4dk"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 text-amber-300 px-3.5 py-2 text-xs font-bold hover:bg-zinc-800 transition-colors chip-keycap"
          >
            <PlayCircle className="h-4 w-4" /> Open 4DK4 Watch Checklist
          </Link>
          <Link
            href="/4dk/exam-drill"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-800 px-3.5 py-2 text-xs font-bold hover:bg-rose-100 transition-colors"
          >
            <Flame className="h-4 w-4" /> Practice 18 Exam Qs
          </Link>
          <Link
            href="/4dk/cheatsheet"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface text-ink px-3.5 py-2 text-xs font-bold hover:bg-subtle transition-colors"
          >
            <FileText className="h-4 w-4" /> Formula Sheet vs Memorize
          </Link>
        </div>
      </section>

      {/* Topic Cards */}
      <section className="grid gap-4 md:grid-cols-2">
        {AREAS_4DK.map((card) => {
          const Icon = card.icon;
          const areaTopics = ALL_MASTERY_TOPICS_4DK.filter((t) => t.area === card.area);
          const areaDone = areaTopics.filter((t) => mastered[t.id]).length;

          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-2xl border border-border-default bg-surface p-5 hover:border-border-strong transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${card.badgeClass}`}>
                    {card.priority}
                  </span>
                  <span className="font-mono text-xs text-ink-muted inline-flex items-center gap-1">
                    <CheckCircle2 className={`h-3.5 w-3.5 ${areaDone === areaTopics.length ? "text-emerald-600" : "text-ink-muted"}`} />
                    {areaDone}/{areaTopics.length}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-xl border border-border-default bg-subtle/60 p-2.5 text-ink">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-ink group-hover:text-teal-700 transition-colors">
                      {card.title}
                    </h2>
                    <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{card.summary}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {card.labs.map((lab) => (
                    <span
                      key={lab}
                      className="rounded-md border border-border-default bg-subtle/50 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary"
                    >
                      {lab}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border-default pt-3 text-xs font-bold text-ink">
                <span>Open notes &amp; interactive labs</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Explicitly Excluded */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
          <Ban className="h-4 w-4" /> Explicitly Excluded on the 2026 Final (Do Not Waste Time Here)
        </p>
        <p className="text-xs text-rose-950 leading-relaxed">
          <strong>IPv6</strong> (Lecture 26), <strong>hand-running Dijkstra or Bellman-Ford</strong> (know DV vs LS concepts only), <strong>Token-passing rings</strong> (second half of Lecture 21), <strong>Multicast</strong> (Lecture 32), <strong>RDMA</strong> (Tutorial 12), and <strong>lab-specific code questions</strong> (unlike 2025 Q5). UDP and QUIC are in scope as lectures but are not on Prof. Zhao&apos;s Final Review list.
        </p>
      </section>
    </div>
  );
}
