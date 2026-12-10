import React from "react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { DramBankDiagram } from "@/components/simulators/DramBankDiagram";
import { DramCommandLab } from "@/components/simulators/DramCommandLab";
import { PagingVmLab } from "@/components/simulators/PagingVmLab";

export default function DramVmPage() {
  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipBadge tone="cobalt">PRIORITY #4 · 2 ★ EXAM TABLES</ChipBadge>
          <ChipBadge tone="dark">DRAM BANK OPERATION ONLY (RS2 1:47)</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          DRAM Bank Operations &amp; Virtual Memory (MMU Paging)
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          The prof explicitly narrowed DRAM to <strong>cell + bank structure, ACT/R-W/PRE commands, and refresh</strong>{" "}
          (no ranks, DIMMs, channels, or interleaving!). Paging &amp; Virtual Memory is the &ldquo;extended part of
          DRAM&rdquo; with exact binary translation and LRU swap tables.
        </p>
      </header>

      {/* Interactive DRAM Cell & Bank Schematic */}
      <SectionCard
        title="Interactive DRAM Cell & Bank Anatomy (Why A → R/W → P?)"
        subtitle="Click each command in sequence to watch wordlines, destructive bitline discharge, sense-amp amplification, write-back precharge, and 64 ms refresh."
        badge="INTERACTIVE SCHEMATIC"
        rightSlot={<MasteryToggle topicId="dram-structure" />}
      >
        <DramBankDiagram />
      </SectionCard>

      {/* Starred DRAM Command Lab */}
      <SectionCard
        id="dram-lab"
        starred
        title="DRAM Backend Commands & Row-Buffer Policy Lab"
        subtitle="Switch between Open-Row and Closed-Row policies, check multi-bank independence, and test yourself in Exam Drill Mode!"
        rightSlot={<MasteryToggle topicId="dram-commands" />}
      >
        <DramCommandLab />
      </SectionCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout variant="disagreement" title="Access #1 Assumption & Slide Typo Warning">
          <p>
            <strong>Access #1:</strong> Lecture L14 assumes Bank 0 starts closed (<code>A + R/W</code>); Slide p.35
            assumes old data is open (<code>P + A + R/W</code>). <strong>Always state your initial assumption</strong>{" "}
            if the exam doesn&apos;t specify!
          </p>
          <p>
            <strong>Slide p.37 Typo:</strong> Slide p.37 calls an open row &ldquo;(a.k.a. Precharged)&rdquo;. Ignore
            that — in the lecture and on p.33, <strong>Precharge = write back &amp; CLOSE</strong>!
          </p>
        </Callout>

        <Callout variant="intuition" title="5-Second Memory Aid for DRAM Why-Questions">
          <p>
            <strong>Why Sense Amp?</strong> Tiny caps leak to weak uneven voltages (85% V0); sense amp amplifies to full
            0/1 and acts as the row buffer latch.
          </p>
          <p>
            <strong>Why Precharge?</strong> Reading drains the capacitors (destructive read!) — must restore before
            opening a new row.
          </p>
          <p>
            <strong>Why Refresh?</strong> Capacitors leak even when idle → Activate + Precharge every row every{" "}
            <strong>~64 ms</strong> (Distributed avoids Burst&apos;s long offline pause).
          </p>
        </Callout>
      </div>

      {/* Starred Interactive MMU Paging & Virtual Memory Lab */}
      <SectionCard
        id="vm-lab"
        starred
        title="MMU Paging, Translation & LRU Page-Swapping Simulator"
        subtitle="Step through RS2 (two-process!), RS1, Tutorial 7 Q2, and the Lecture exam-flagged example — or flip on Predict-Next Quiz!"
        rightSlot={
          <div className="flex flex-wrap gap-1.5">
            <MasteryToggle topicId="vm-paging" label="Paging Tables" />
            <MasteryToggle topicId="vm-faults" label="Faults & LRU" />
          </div>
        }
      >
        <PagingVmLab />
      </SectionCard>

      {/* Seg Fault vs Page Fault + 5-Step Swap + TLB/Relocation */}
      <SectionCard
        title="Seg Fault vs Page Fault, 5-Step Swapping & MMU Essentials"
        subtitle="Exact slide wording for short-answer questions (Topic 7+ p.8–9, 35–41, 48–52)."
        badge="SHORT ANSWERS"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border-default overflow-hidden">
            <div className="bg-subtle px-3.5 py-2 border-b border-border-default text-xs font-extrabold text-ink">
              Seg Fault vs Page Fault (Memorize!)
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border-default bg-subtle/40 font-mono text-[10px] uppercase text-ink-muted">
                  <th className="py-2 px-3">Aspect</th>
                  <th className="py-2 px-3 text-rose-800">Seg Fault (&ldquo;BAD&rdquo;)</th>
                  <th className="py-2 px-3 text-amber-900">Page Fault (&ldquo;FINE&rdquo;)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                <tr>
                  <td className="py-2 px-3 font-bold">Condition</td>
                  <td className="py-2 px-3">Page # <strong>NOT in page table</strong> (≥ # process pages)</td>
                  <td className="py-2 px-3">Page # IS in table, but Frame = <strong>X</strong> (on swap/disk)</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Hardware</td>
                  <td className="py-2 px-3">MMU TRAP (interrupt) → OS</td>
                  <td className="py-2 px-3">MMU page-fault interrupt → CPU halts</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Outcome</td>
                  <td className="py-2 px-3 font-bold text-rose-700">Program shut down! (Ages unchanged)</td>
                  <td className="py-2 px-3 font-bold text-emerald-700">Detour: swap page in via LRU &amp; retry!</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2.5 text-xs leading-relaxed">
            <p className="font-extrabold text-ink text-sm">5-Step Page Fault Handling (MMU FSM, Topic 7+ p.36):</p>
            <ol className="list-decimal pl-4 space-y-1 text-ink-secondary">
              <li><strong>Halt</strong> CPU/cache progress.</li>
              <li><strong>Locate</strong> the required page in the swap area / backing store.</li>
              <li><strong>Identify LRU page</strong> in main memory (for that process); write back if dirty; set its table entry to <strong>X</strong>.</li>
              <li><strong>Load</strong> the new page into the emptied frame and update the page table + LRU ages (new=0, others +1).</li>
              <li><strong>Restart</strong> the memory access in the MMU → now a Page Hit!</li>
            </ol>
            <p className="pt-2 border-t border-border-default text-ink-secondary">
              <strong className="text-ink">Also know:</strong> <strong>Base/Limit Relocation</strong> (Physical = Logical
              + Base; check <code>Base ≤ phys &lt; Base + Limit</code> else TRAP) · <strong>TLB</strong> (MMU&apos;s
              cache of page-table entries; <strong>1 MMU per core</strong>) · Paging eliminates{" "}
              <em>external fragmentation</em> (only internal fragmentation within the last page).
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
