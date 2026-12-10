import React from "react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { SuperscalarPipelineLab } from "@/components/simulators/SuperscalarPipelineLab";
import { ComplexityClusterLab } from "@/components/simulators/ComplexityClusterLab";

export default function SuperscalarPage() {
  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipBadge tone="amber">PRIORITY #2 · HIGH WEIGHT</ChipBadge>
          <ChipBadge tone="dark">2-WAY IN-ORDER ONLY</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Superscalar CPU Design: 2-Way Pipelines, Bypass, N² &amp; Clustering
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          An N-wide superscalar duplicates the pipeline N times for an ideal IPC of N (base CPI = 1/N). On the exam,
          you&apos;ll trace a <strong>2-way in-order pipeline</strong> to the exact cycle — and explain why{" "}
          <strong>N² bypassing</strong> kills wide widths unless you use <strong>Clustering</strong>.
        </p>
      </header>

      {/* Starred Interactive Pipeline Lab */}
      <SectionCard
        id="pipeline-lab"
        starred
        title="Interactive 2-Way Superscalar Pipeline & Hazard Lab"
        subtitle="Click any instruction row to inspect its exact dependency logic, bypass arrows, and traps. Step instruction-by-instruction to build the diagram yourself!"
        rightSlot={
          <div className="flex flex-wrap gap-1.5">
            <MasteryToggle topicId="ss-pipeline" label="Pipeline Diagram" />
            <MasteryToggle topicId="ss-bypass" label="Bypass Rules" />
          </div>
        }
      >
        <SuperscalarPipelineLab />
      </SectionCard>

      {/* Bypass Circuit Cheat Card + Traps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout variant="intuition" title="The 4 Bypass Paths (Know Exactly Which Stage Aligns!)">
          <ul className="space-y-1.5 font-mono text-xs">
            <li>
              <strong className="text-emerald-800">MX:</strong> Producer <strong>M</strong> → Consumer <strong>X</strong>{" "}
              (same column! ALU producers ONLY — NEVER loads!).
            </li>
            <li>
              <strong className="text-blue-800">WX:</strong> Producer <strong>W</strong> → Consumer <strong>X</strong>{" "}
              (same column! Works for Loads &amp; multi-cycle FP/Mul!).
            </li>
            <li>
              <strong className="text-amber-900">WM:</strong> Producer <strong>W</strong> → Store <strong>M</strong>{" "}
              (ONLY for store <em>data</em>, never base address!).
            </li>
            <li>
              <strong className="text-ink">WD:</strong> Producer <strong>W</strong> → Consumer <strong>D</strong>{" "}
              (RF writes 1st half-cycle, reads 2nd half-cycle — NO arrow drawn!).
            </li>
          </ul>
          <p className="pt-1 text-xs">
            In a 2-way superscalar, bypasses work <strong>within AND between</strong> both pipelines (pipe 0 ↔ pipe 1)!
          </p>
        </Callout>

        <Callout variant="trap" title="Top 5 Marking-Scheme Deductions (MS25 & RS2)">
          <ul className="space-y-1 list-disc pl-4 text-xs">
            <li>
              <strong>Missed WD bypass:</strong> −1 mark EACH! Whenever D can share a column with W, use it.
            </li>
            <li>
              <strong>Mixed MX + missing WX:</strong> If RS2 gives MX+WD only, NEVER put X at a cycle where the{" "}
              <em>other</em> source operand would need WX!
            </li>
            <li>
              <strong>Bubble placement:</strong> ALWAYS write <code>F *d *d D</code>, NEVER <code>D *d</code>.
            </li>
            <li>
              <strong>Cross-pair in-order:</strong> Never pull a Pair-3 instruction ahead of a stalled Pair-2
              instruction just to grab an MX bypass!
            </li>
            <li>
              <strong>Fetch pairs together:</strong> Both members of a pair share the exact same <code>F</code> column;
              write <code>*F</code> if neither can decode next cycle.
            </li>
          </ul>
        </Callout>
      </div>

      {/* Interactive N² Complexity & Clustering Lab */}
      <SectionCard
        id="complexity-lab"
        title="Interactive N² Complexity & Clustering Visualizer"
        subtitle="Explicitly flagged as exam material (RS2 1:50:19): drag N, K, and P to see how bypass wiring explodes as O(P·N²) and how Clustering rescues clock speed!"
        badge="EXAM SHORT ANSWER ★"
        rightSlot={<MasteryToggle topicId="ss-complexity" />}
      >
        <ComplexityClusterLab />
      </SectionCard>

      {/* Quick Short-Answer Reference: VLIW/EPIC, Multithreading, Fetch Bottlenecks */}
      <SectionCard
        title="High-Yield Short-Answer Tables (Topic 8 & Topic 9)"
        subtitle="Quick comparisons the prof loves for 2–4 mark conceptual questions."
        badge="SHORT ANSWERS"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border-default overflow-hidden">
            <div className="bg-subtle px-3.5 py-2 border-b border-border-default text-xs font-extrabold text-ink">
              Superscalar vs VLIW vs EPIC (Topic 8 p.34–35)
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border-default bg-subtle/40 font-mono text-[10px] uppercase text-ink-muted">
                  <th className="py-2 px-3">Style</th>
                  <th className="py-2 px-2">Grouping (Deps)</th>
                  <th className="py-2 px-2">FU Assignment</th>
                  <th className="py-2 px-2">Key Trade-off</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                <tr>
                  <td className="py-2 px-3 font-bold">Superscalar</td>
                  <td className="py-2 px-2">Hardware (N²)</td>
                  <td className="py-2 px-2">Hardware</td>
                  <td className="py-2 px-2">Binary compatible; complex HW</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">VLIW</td>
                  <td className="py-2 px-2">Compiler (SW)</td>
                  <td className="py-2 px-2">Compiler (SW)</td>
                  <td className="py-2 px-2">Simple HW; breaks binary compat</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">EPIC (Itanium)</td>
                  <td className="py-2 px-2">Compiler (SW)</td>
                  <td className="py-2 px-2">Hardware</td>
                  <td className="py-2 px-2">Fixes N² dep checks; hard to compile</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-border-default overflow-hidden">
            <div className="bg-subtle px-3.5 py-2 border-b border-border-default text-xs font-extrabold text-ink">
              Multithreading (CGMT vs FGMT vs SMT) &amp; Fetch Fixes
            </div>
            <div className="p-3.5 space-y-2 text-xs text-ink-secondary leading-relaxed">
              <p>
                <strong className="text-ink">CGMT (Coarse-Grained):</strong> Switch threads only on long stalls (cache
                miss) → fixes <em>temporal</em> under-use.
              </p>
              <p>
                <strong className="text-ink">FGMT (Fine-Grained):</strong> Switch every cycle → hides short stalls too.
              </p>
              <p>
                <strong className="text-ink">SMT (Hyper-Threading):</strong> <strong>FGMT + OoO Superscalar</strong>!
                Multiple threads issue into unused slots in the <em>same</em> cycle → fixes both temporal AND{" "}
                <em>spatial</em> under-use!
              </p>
              <p className="pt-1 border-t border-border-default">
                <strong className="text-ink">Fetch Bottlenecks:</strong> Cache-line boundaries &amp; taken branches
                (5-insn loop on 4-wide → max ILP = 2.5!). Fixes: <strong>Fetch Queue</strong> (18 entries Core 2) &amp;{" "}
                <strong>Loop Stream Detector</strong> (19 µops Core 2, 28 Core i7).
              </p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
