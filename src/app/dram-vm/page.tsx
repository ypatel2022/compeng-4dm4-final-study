import React from "react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { MathTex } from "@/components/ui/Math";
import { DramBankDiagram } from "@/components/simulators/DramBankDiagram";
import { DramCommandLab } from "@/components/simulators/DramCommandLab";
import { PagingVmLab } from "@/components/simulators/PagingVmLab";

export default function DramVmPage() {
  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipBadge tone="cobalt">PRIORITY 4 · 2 STARRED TABLES</ChipBadge>
          <ChipBadge tone="dark">DRAM BANK OPERATION ONLY (RS2 1:47)</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          DRAM bank operations and virtual memory paging
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          Review Session 2 limited DRAM questions to cell and bank structure, backend commands (ACT, R/W, PRE), and
          refresh. Ranks, DIMMs, channels, and interleaving are out of scope. Virtual memory adds paging, binary address
          translation, and LRU page replacement.
        </p>
      </header>

      {/* Interactive DRAM Cell & Bank Schematic */}
      <SectionCard
        title="DRAM cell and bank anatomy"
        subtitle="Click each command in sequence to trace wordlines, destructive bitline discharge, sense-amp latching, write-back precharge, and 64 ms refresh."
        badge="INTERACTIVE SCHEMATIC"
        rightSlot={<MasteryToggle topicId="dram-structure" />}
      >
        <DramBankDiagram />
      </SectionCard>

      {/* Starred DRAM Command Lab */}
      <SectionCard
        id="dram-lab"
        starred
        title="DRAM backend commands and row-buffer policies"
        subtitle="Switch between open-row and closed-row policies, test multi-bank independence, or use Exam Drill Mode to grade your answers."
        rightSlot={<MasteryToggle topicId="dram-commands" />}
      >
        <DramCommandLab />
      </SectionCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout variant="disagreement" title="Access 1 assumption and slide p.37 typo">
          <p>
            <strong>Initial bank state:</strong> Lecture 14 assumes Bank 0 starts closed (<code>A + R/W</code>), while
            Slide p.35 assumes old data is already open (<code>P + A + R/W</code>). State your assumption when the
            question does not specify.
          </p>
          <p>
            <strong>Slide p.37 typo:</strong> That slide labels an open row &ldquo;(a.k.a. Precharged)&rdquo;. Follow
            the lecture and p.33: precharge writes the row back and closes the bank.
          </p>
        </Callout>

        <Callout variant="intuition" title="Why each DRAM step exists">
          <p>
            <strong>Sense amplifier:</strong> Capacitors leak to weak voltages (such as 85% of{" "}
            <MathTex tex="V_0" />). The sense amp restores full 0/1 levels and latches the open row.
          </p>
          <p>
            <strong>Precharge:</strong> Reading drains the row&apos;s capacitors. Precharge writes the latched row back
            so its data survives when another row opens.
          </p>
          <p>
            <strong>Refresh:</strong> Idle capacitors leak charge. Running <code>A + P</code> on every row every 64 ms
            prevents bit flips. Distributed refresh avoids the long offline pause of burst refresh.
          </p>
        </Callout>
      </div>

      {/* Starred Interactive MMU Paging & Virtual Memory Lab */}
      <SectionCard
        id="vm-lab"
        starred
        title="MMU paging, address translation, and LRU swap simulator"
        subtitle="Step through RS2 (two-process), RS1, Tutorial 7 Q2, and the lecture example, or turn on Predict-Next Quiz."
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
        title="Seg fault vs page fault, 5-step swapping, and MMU formulas"
        subtitle="Reference definitions from Topic 7+ slides (p.8–9, 35–41, 48–52)."
        badge="SHORT ANSWERS"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border-default overflow-hidden">
            <div className="bg-subtle px-3.5 py-2 border-b border-border-default text-xs font-extrabold text-ink">
              Seg fault vs page fault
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
                  <td className="py-2 px-3">
                    Page index not in page table (<MathTex tex="\text{Page} \ge \#\text{pages}" />)
                  </td>
                  <td className="py-2 px-3">
                    Page index is in table, but Frame = <code>X</code> (in swap area)
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Hardware</td>
                  <td className="py-2 px-3">MMU trap interrupt to OS</td>
                  <td className="py-2 px-3">MMU page-fault interrupt halts CPU</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Outcome</td>
                  <td className="py-2 px-3 font-bold text-rose-700">Program terminates (LRU ages unchanged)</td>
                  <td className="py-2 px-3 font-bold text-emerald-700">Swap page in via LRU and retry access</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2.5 text-xs leading-relaxed">
            <p className="font-extrabold text-ink text-sm">5-step page fault handler (MMU FSM, Topic 7+ p.36)</p>
            <ol className="list-decimal pl-4 space-y-1 text-ink-secondary">
              <li>Halt CPU and cache progress.</li>
              <li>Locate the missing page in the swap area (backing store).</li>
              <li>Pick the LRU page in main memory for that process, write it back if dirty, and set its entry to <code>X</code>.</li>
              <li>Load the required page into that freed frame, update the page table, and update LRU ages.</li>
              <li>Restart the memory access in the MMU so it completes as a hit.</li>
            </ol>
            <div className="pt-2 border-t border-border-default text-ink-secondary space-y-1">
              <p>
                <strong>Base/limit relocation:</strong>{" "}
                <MathTex tex="\text{Physical} = \text{Logical} + \text{Base}" />, requiring{" "}
                <MathTex tex="\text{Base} \le \text{Physical} < \text{Base} + \text{Limit}" /> (else seg fault).
              </p>
              <p>
                <strong>TLB and fragmentation:</strong> The TLB caches page-table entries inside the MMU (one MMU per
                core). Paging removes external fragmentation and bounds internal fragmentation to at most one page.
              </p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
