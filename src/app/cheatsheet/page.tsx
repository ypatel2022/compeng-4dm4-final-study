"use client";

import React from "react";
import { Printer } from "lucide-react";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MathTex } from "@/components/ui/Math";

export default function CheatsheetPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-default pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ChipBadge tone="dark">COMPENG 4DM4 FINAL</ChipBadge>
            <ChipBadge tone="emerald">ONE-PAGE REFERENCE</ChipBadge>
          </div>
          <h1 className="text-2xl font-extrabold text-ink">Formulas, transition tables, and exam rules</h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 text-amber-300 px-3.5 py-2 text-xs font-bold hover:bg-zinc-800 cursor-pointer chip-keycap"
        >
          <Printer className="h-4 w-4" /> Print or Save PDF
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
        {/* 1. Out-of-Order Rules */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-emerald-800 border-b border-border-default pb-1.5">
            1. Out-of-order execution (heaviest weight)
          </h2>
          <ul className="space-y-2 leading-relaxed">
            <li>
              <strong>Scoreboarding:</strong> Check Structural and WAW at <code>DS</code>, RAW at <code>IS</code>, and
              WAR at <code>W</code>. Tags are FU names. FUs free at <code>W</code>. Same-cycle{" "}
              <MathTex tex="\text{W} \to \text{IS}" /> depends on register-file design; check the question text.
            </li>
            <li>
              <strong>Tomasulo:</strong> Copies ready operands into reservation stations at <code>DS</code> (eliminates
              WAR) and points Register Status to the newest <code>RS#</code> (eliminates WAW). One CDB broadcast per
              cycle (older wins). RS frees at <code>W</code>, and <MathTex tex="\text{W} \to \text{IS}" /> works in the
              same cycle.
            </li>
            <li>
              <strong>IS tie-break (RS2 and T11):</strong> An already-ready RS issues before an RS receiving a value
              from the CDB in that same cycle.
            </li>
            <li>
              <strong>Pentium 6 (Tomasulo + ROB):</strong> Tags are <code>ROB#</code>. Register Status shows blank (in
              RF), <code>ROB#n</code> (pending), or <code>ROB#n+</code> (ready in ROB, copy <code>ROB#n.V</code>). RS
              frees at <code>X</code>. Retire satisfies <MathTex tex="\text{RT} = \text{CM} + 1" /> at the ROB head, one
              per cycle (TA 2026-11-25).
            </li>
            <li>
              <strong>P6 interrupt recovery:</strong> An instruction retiring in the interrupt cycle counts as not
              retired. Zero all non-retired ROB entries, all RS entries, and Register Status, then restart from that
              instruction.
            </li>
            <li>
              <strong>MOB:</strong> Circular FIFO holding <code>Address</code>, <code>L/S</code>, and <code>Value</code>.
              At Load <code>X</code>, search MOB and D$ in parallel and forward from the youngest older matching store.
              Stores write to D$ at <code>RT</code>.
            </li>
          </ul>
        </section>

        {/* 2. Superscalar Formulas & Pipeline Rules */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-amber-800 border-b border-border-default pb-1.5">
            2. Superscalar pipelines, scaling, and clustering
          </h2>
          <ul className="space-y-2 leading-relaxed">
            <li>
              <strong>2-way in-order rules:</strong> Fetch pairs in the same <code>F</code> column. Insert{" "}
              <code>*F</code> if neither instruction can decode next cycle. Put data-hazard bubbles between{" "}
              <code>F</code> and <code>D</code> (<code>F *d *d D</code>).
            </li>
            <li>
              <strong>Bypass alignments:</strong> <code>MX</code> aligns M to X (ALU producers only, never loads).{" "}
              <code>WX</code> aligns W to X. <code>WM</code> aligns W to M (store data only). <code>WD</code> aligns W
              and D in the same column (missing a valid WD costs 1 mark).
            </li>
            <li>
              <strong>Mixed-operand rule:</strong> Every source operand must be valid at the same <code>X</code> cycle.
              If one operand needs an unavailable <code>WX</code>, fall back to <code>WD</code>.
            </li>
            <li>
              <strong>N-wide scaling:</strong> Dependency checks{" "}
              <MathTex tex="N(N - 1) + N = N^2" />. MX paths <MathTex tex="N^2" /> and total bypass{" "}
              <MathTex tex="O(P \cdot N^2)" />. MX MUX inputs <MathTex tex="N + 1" />. Register file ports{" "}
              <MathTex tex="2N\text{ R} / N\text{ W}" /> with area and latency{" "}
              <MathTex tex="\propto (\text{ports})^2" />.
            </li>
            <li>
              <strong>Clustering (<MathTex tex="K" /> clusters):</strong> MUX size{" "}
              <MathTex tex="\frac{N}{K} + 1" />, paths per cluster <MathTex tex="\left(\frac{N}{K}\right)^2" />, total
              paths <MathTex tex="\frac{N^2}{K}" />. Replicated RF per cluster (writes go to all replicas). Faster clock
              at the cost of a 1 to 2 cycle inter-cluster delay.
            </li>
            <li>
              <strong>Branch slowdown (T9 p.10):</strong>{" "}
              <MathTex tex="\text{Slowdown} = \frac{\frac{1}{N} + f_{\text{br}} \cdot f_{\text{T}} \cdot \text{penalty}}{\frac{1}{N}}" />{" "}
              gives <MathTex tex="1.3\times" /> (1-wide), <MathTex tex="1.6\times" /> (2-wide), and{" "}
              <MathTex tex="2.2\times" /> (4-wide). Base <MathTex tex="\text{CPI} = \frac{1}{N}" />.
            </li>
          </ul>
        </section>

        {/* 3. DRAM & Virtual Memory */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-blue-800 border-b border-border-default pb-1.5">
            3. DRAM banks and virtual memory paging
          </h2>
          <ul className="space-y-2 leading-relaxed">
            <li>
              <strong>DRAM bank path:</strong> Each cell is 1 capacitor and 1 access FET. MS bits select a row through
              the row decoder, draining the row onto bitlines into the sense amplifier (row buffer). LS bits pick
              columns from the sense amplifier.
            </li>
            <li>
              <strong>Backend commands:</strong> Row hit = <code>R/W</code> (15 ns). Idle bank = <code>A + R/W</code>.
              Row conflict = <code>P</code> (old row) + <code>A</code> (new row) + <code>R/W</code> (up to 108 ns, a 620%
              spread).
            </li>
            <li>
              <strong>Closed-row policy and refresh:</strong> Trailing <code>(P)</code> costs power, not latency.
              Refresh runs <code>A + P</code> on every row every 64 ms so leaking capacitors do not flip bits.
            </li>
            <li>
              <strong>Paging bit-width formulas:</strong> Offset bits{" "}
              <MathTex tex="\log_2(\text{Page Size})" /> (copied unchanged into the physical address). When address
              width <MathTex tex="W" /> is given (RS1/RS2): page bits{" "}
              <MathTex tex="W - \text{Offset}" />. Otherwise (Tutorials):{" "}
              <MathTex tex="\lceil \log_2(\max(\#\text{pages}, \#\text{frames})) \rceil" />.
            </li>
            <li>
              <strong>Relocation check:</strong>{" "}
              <MathTex tex="\text{Base} \le \text{Physical} < \text{Base} + \text{Limit}" />, else trap (seg fault).
            </li>
            <li>
              <strong>Seg fault vs page fault:</strong> Page index <MathTex tex="\ge \#\text{process pages}" /> gives a
              seg fault (ages unchanged). Frame = <code>X</code> gives a page fault (halt, evict max LRU age to{" "}
              <code>X</code>, load new page at age 0, increment other loaded pages of that process by 1, retry).
            </li>
          </ul>
        </section>

        {/* 4. Multiprocessor & Cache Coherence */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-teal-800 border-b border-border-default pb-1.5">
            4. Spin locks (LL/SC) and VI, MSI, MESI coherence
          </h2>
          <pre className="rounded-lg bg-zinc-950 text-zinc-100 p-2.5 font-mono text-[11px] overflow-x-auto leading-5">
{`Acquire: ll   $r1, 0(&lock)   # TTSL: spin on reads while held
         bnez $r1, Acquire    # 1 = held, keep polling without SC
         addi $r1, $r1, 1     # set $r1 = 1
         sc   $r1, 0(&lock)   # 1 = granted, 0 = failed
         beqz $r1, Acquire    # opposite of swap's bnez
         # ... Critical Section ...
Release: sw   $zero, 0(&lock) # plain store releases lock`}
          </pre>
          <ul className="space-y-1.5 leading-relaxed">
            <li>
              <strong>Event naming rule:</strong> Events with &ldquo;Miss&rdquo; (<code>LdM</code>, <code>StM</code>,{" "}
              <code>UpgM</code>) are remote snoops from the bus. Events without (<code>Ld</code>, <code>St</code>) are
              local CPU accesses.
            </li>
            <li>
              <strong>MSI transitions:</strong> <code>I + Ld -&gt; S (LdM)</code>, <code>I + St -&gt; M (StM)</code>,{" "}
              <code>S + St -&gt; M (UpgM)</code>, <code>M + LdM -&gt; S (Send Data + WB)</code>,{" "}
              <code>M + StM -&gt; I (Send Data + WB)</code>, <code>S + StM/UpgM -&gt; I (Evict)</code>.
            </li>
            <li>
              <strong>MESI additions:</strong> <code>I + Ld -&gt; E</code> when no other cache holds the block.{" "}
              <code>E + St -&gt; M</code> is silent (<code>Hit : / No Action</code>). <code>E + LdM -&gt; S</code> and{" "}
              <code>E + StM -&gt; I</code> both send data.
            </li>
            <li>
              <strong>4-bit cache address (Tut12):</strong> Bit 3 is tag, bits 2:1 are frame index, bit 0 is word
              offset. A coherence miss occurs only when the same block was remotely invalidated earlier.
            </li>
          </ul>
        </section>
      </div>

      {/* Compact MESI Master Reference Table */}
      <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2">
        <h2 className="text-sm font-extrabold text-ink">
          MESI transition table (drop the E row to get MSI)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse border border-border-default">
            <thead>
              <tr className="bg-subtle border-b border-border-default">
                <th className="py-1.5 px-2.5 border-r border-border-default">State</th>
                <th className="py-1.5 px-2.5 border-r border-border-default">Local Load</th>
                <th className="py-1.5 px-2.5 border-r border-border-default">Local Store</th>
                <th className="py-1.5 px-2.5 border-r border-border-default">Remote LdMiss</th>
                <th className="py-1.5 px-2.5 border-r border-border-default">Remote StMiss</th>
                <th className="py-1.5 px-2.5">Remote UpgMiss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              <tr>
                <td className="py-1.5 px-2.5 font-bold border-r border-border-default">I (Invalid)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Miss -&gt; S or E (Send LdM)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Miss -&gt; M (Send StM)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">—</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">—</td>
                <td className="py-1.5 px-2.5">—</td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-bold text-rose-700 border-r border-border-default">M (Modified)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data (+WB) -&gt; S</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data (+WB) -&gt; I</td>
                <td className="py-1.5 px-2.5">—</td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-bold text-blue-700 border-r border-border-default">S (Shared)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">UpgMiss -&gt; M (Send UpgM)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">—</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">-&gt; I (Evict)</td>
                <td className="py-1.5 px-2.5">-&gt; I (Evict)</td>
              </tr>
              <tr className="bg-teal-50/50">
                <td className="py-1.5 px-2.5 font-bold text-teal-800 border-r border-border-default">E (Exclusive)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default font-bold text-emerald-700">Hit -&gt; M (Silent)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data -&gt; S</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data -&gt; I</td>
                <td className="py-1.5 px-2.5">(cannot happen)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
