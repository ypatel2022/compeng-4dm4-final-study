"use client";

import React from "react";
import { Printer } from "lucide-react";
import { ChipBadge } from "@/components/ui/ChipBadge";

export default function CheatsheetPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-default pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ChipBadge tone="dark">COMPENG 4DM4 FINAL</ChipBadge>
            <ChipBadge tone="emerald">15-MINUTE RAPID CRAM SHEET</ChipBadge>
          </div>
          <h1 className="text-2xl font-extrabold text-ink">All Formulas, Transition Tables &amp; Exam Rules</h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 text-amber-300 px-3.5 py-2 text-xs font-bold hover:bg-zinc-800 cursor-pointer chip-keycap"
        >
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
        {/* 1. Out-of-Order Rules */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-emerald-800 border-b border-border-default pb-1.5">
            1. Out-of-Order Execution (HEAVIEST ★)
          </h2>
          <ul className="space-y-1.5 leading-relaxed">
            <li>
              <strong>Scoreboarding:</strong> Check <code>Struct + WAW @ DS</code>, <code>RAW @ IS</code>,{" "}
              <code>WAR @ W</code>. Tags = FU name. FU freed @ <strong>W</strong>. Same-cycle W→IS: <em>exam states!</em>
            </li>
            <li>
              <strong>Tomasulo:</strong> Copies ready values at DS (no WAR); re-points RegStatus to newest{" "}
              <strong>RS#</strong> (no WAW). 1 CDB broadcast/cycle (older wins). RS freed @ <strong>W</strong>.
              Same-cycle W→IS free via CDB.
            </li>
            <li>
              <strong>IS Tie-Break (RS2/T11):</strong> Ready RS beats CDB-receiving RS in the same cycle!
            </li>
            <li>
              <strong>Pentium 6 (Tomasulo + ROB):</strong> Tags = <strong>ROB#</strong>. RegStatus:{" "}
              <code>blank</code> (RF) | <code>ROB#n</code> (pending) | <code>ROB#n+</code> (ready in ROB, copy{" "}
              <code>ROB#n.V</code>). <strong>RS freed @ X!</strong> <strong>RT = CM + 1</strong> (TA 2026-11-25), 1
              RT/cycle at head.
            </li>
            <li>
              <strong>P6 Interrupt:</strong> Retiring instruction counts as NOT retired → wipe all non-retired ROB, RS,
              RegStatus &amp; restart from it.
            </li>
            <li>
              <strong>MOB:</strong> Circular FIFO (<code>Addr | L/S | Val</code>). Load X checks MOB &amp; D$ in
              parallel → forward from <strong>youngest older matching store</strong>. Stores commit to D$ at RT.
            </li>
          </ul>
        </section>

        {/* 2. Superscalar Formulas & Pipeline Rules */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-amber-800 border-b border-border-default pb-1.5">
            2. Superscalar Pipelines, N² &amp; Clustering (HIGH ★)
          </h2>
          <ul className="space-y-1.5 leading-relaxed">
            <li>
              <strong>2-Way In-Order:</strong> Fetch pairs together (same <code>F</code> col). Stall at{" "}
              <code>*F</code> if neither can decode next cycle. Bubbles ALWAYS <code>F *d *d D</code>.
            </li>
            <li>
              <strong>Bypass Alignments:</strong> <code>MX</code>: M→X (ALU only, NEVER loads!). <code>WX</code>: W→X.{" "}
              <code>WM</code>: W→M (store data only). <code>WD</code>: W &amp; D same col (−1 if missed!).
            </li>
            <li>
              <strong>Mixed-Operand Trap:</strong> All operands must be valid in the SAME X. If one needs unavailable WX
              → fall back to WD!
            </li>
            <li>
              <strong>N-Wide Complexity:</strong> Stall checks = <code>N(N−1) + N = N²</code>. MX paths ={" "}
              <code>N²</code> (total <code>O(P·N²)</code>). MX MUX = <code>N + 1</code>. RF ={" "}
              <code>2N R / N W</code> (area/latency ∝ ports²).
            </li>
            <li>
              <strong>Clustering (K clusters):</strong> MUX = <code>(N/K) + 1</code>. Paths/cluster ={" "}
              <code>(N/K)²</code> (total <code>N²/K</code>). Replicated RF (writes to all). Trade-off: faster clock vs
              1–2 cycle inter-cluster penalty (needs compiler/HW steering).
            </li>
            <li>
              <strong>Branch Slowdown (T9 p.10):</strong> 1-wide 1.3× · 2-wide 1.6× · 4-wide 2.2×. Base CPI = 1/N.
            </li>
          </ul>
        </section>

        {/* 3. DRAM & Virtual Memory */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-blue-800 border-b border-border-default pb-1.5">
            3. DRAM Banks &amp; Virtual Memory Paging (MED ★)
          </h2>
          <ul className="space-y-1.5 leading-relaxed">
            <li>
              <strong>DRAM Bank:</strong> Cell = 1 Cap + 1 FET. MS bits → Row Decoder → Wordline → cells drain
              (destructive!) onto Bitlines → Sense Amp (Row Buffer) → LS bits Column Decoder → Data.
            </li>
            <li>
              <strong>Commands:</strong> Row Hit = <code>R/W</code> (15 ns) · Idle/Closed = <code>A + R/W</code> · Row
              Conflict = <code>P (old!) + A (new) + R/W</code> (up to 108 ns = 620% spread!).
            </li>
            <li>
              <strong>Closed-Row Policy:</strong> Trailing <code>(P)</code> = no latency impact, just power impact.
              Refresh = <code>A + P</code> every row every ~64 ms.
            </li>
            <li>
              <strong>Paging Bit-Width Rule:</strong> Offset = <code>log2(Page Size)</code> (NEVER translated!). If
              address width given (RS1/RS2): Page bits = <code>Width − Offset</code> (MSB 0). Else:{" "}
              <code>⌈log2(max(pages, frames))⌉</code>.
            </li>
            <li>
              <strong>Seg Fault vs Page Fault:</strong> Page # ≥ process pages → <strong>Seg Fault</strong> (kill;
              ages unchanged). Frame = <strong>X</strong> → <strong>Page Fault</strong> (halt → evict max LRU age →
              X → load → age 0, others +1 → retry). Multi-process = separate age lists!
            </li>
          </ul>
        </section>

        {/* 4. Multiprocessor & Cache Coherence */}
        <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-teal-800 border-b border-border-default pb-1.5">
            4. Spin Locks (LL/SC) &amp; VI / MSI / MESI Coherence (HIGH ★)
          </h2>
          <pre className="rounded-lg bg-zinc-950 text-zinc-100 p-2.5 font-mono text-[11px] overflow-x-auto leading-5">
{`Acquire: ll   $r1, 0(&lock)   # TTSL: spin on reads only!
         bnez $r1, Acquire    # 1=held -> keep spinning
         addi $r1, $r1, 1     # $r1 = 1
         sc   $r1, 0(&lock)   # 1=granted, 0=failed!
         beqz $r1, Acquire    # NOTE: beqz (opposite of swap bnez!)
         # ... Critical Section ...
Release: sw   $zero, 0(&lock) # plain store (no LL/SC)`}
          </pre>
          <ul className="space-y-1 leading-relaxed">
            <li>
              <strong>Golden Rule:</strong> Event with &ldquo;Miss&rdquo; (<code>LdM/StM/UpgM</code>) ={" "}
              <strong>Remote</strong>; without (<code>Ld/St</code>) = <strong>Local</strong>.
            </li>
            <li>
              <strong>MSI Key Transitions:</strong> <code>I+Ld→S (LdM)</code> · <code>I+St→M (StM)</code> ·{" "}
              <code>S+St→M (UpgM)</code> · <code>M+LdM→S (Send Data+WB)</code> ·{" "}
              <code>M+StM→I (Send Data+WB)</code> · <code>S+StM/UpgM→I (Evict, no data)</code>.
            </li>
            <li>
              <strong>MESI Upgrade:</strong> <code>I+Ld→E</code> (if sole copy) ·{" "}
              <code>E+St→M</code> (<strong>SILENT! Hit : / No Action</strong>) ·{" "}
              <code>E+LdM→S (Send Data)</code> · <code>E+StM→I (Send Data)</code>.
            </li>
            <li>
              <strong>4-Bit Cache Addr (Tut12):</strong> <code>[Tag b3 | Frame b2:1 | Word b0]</code>. Coherence Miss
              ONLY if same block was remotely invalidated.
            </li>
          </ul>
        </section>
      </div>

      {/* Compact MESI Master Reference Table */}
      <section className="rounded-xl border border-border-default bg-surface p-4 space-y-2">
        <h2 className="text-sm font-extrabold text-ink">
          MESI Master Transition Table (Drop Row E to get MSI!)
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
                <td className="py-1.5 px-2.5 border-r border-border-default">Miss → S or E (Send LdM)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Miss → M (Send StM)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">—</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">—</td>
                <td className="py-1.5 px-2.5">—</td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-bold text-rose-700 border-r border-border-default">M (Modified)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data (+WB) → S</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data (+WB) → I</td>
                <td className="py-1.5 px-2.5">—</td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-bold text-blue-700 border-r border-border-default">S (Shared)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">UpgMiss → M (Send UpgM)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">—</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">→ I (Evict)</td>
                <td className="py-1.5 px-2.5">→ I (Evict)</td>
              </tr>
              <tr className="bg-teal-50/50">
                <td className="py-1.5 px-2.5 font-bold text-teal-800 border-r border-border-default">E (Exclusive)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Hit</td>
                <td className="py-1.5 px-2.5 border-r border-border-default font-bold text-emerald-700">Hit → M (SILENT!)</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data → S</td>
                <td className="py-1.5 px-2.5 border-r border-border-default">Send Data → I</td>
                <td className="py-1.5 px-2.5">(impossible)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
