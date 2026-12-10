import React from "react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { MathTex } from "@/components/ui/Math";
import { SuperscalarPipelineLab } from "@/components/simulators/SuperscalarPipelineLab";
import { ComplexityClusterLab } from "@/components/simulators/ComplexityClusterLab";

export default function SuperscalarPage() {
  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipBadge tone="amber">PRIORITY 2 · HIGH WEIGHT</ChipBadge>
          <ChipBadge tone="dark">2-WAY IN-ORDER ONLY</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Superscalar CPU design: 2-way pipelines, bypass scaling, and clustering
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          An <MathTex tex="N" />-wide superscalar duplicates the pipeline <MathTex tex="N" /> times for an ideal IPC of{" "}
          <MathTex tex="N" /> and base <MathTex tex="\text{CPI} = \frac{1}{N}" />. The final tests a 2-way in-order
          pipeline diagram plus why <MathTex tex="O(P \cdot N^2)" /> bypass wiring forces designs to cluster.
        </p>
      </header>

      {/* Starred Interactive Pipeline Lab */}
      <SectionCard
        id="pipeline-lab"
        starred
        title="2-way superscalar pipeline and hazard lab"
        subtitle="Click any instruction row to inspect its dependencies and bypass arrows, or step through instructions one by one."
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
        <Callout variant="intuition" title="Four bypass paths and their exact alignments">
          <ul className="space-y-1.5 text-xs">
            <li>
              <code className="font-bold text-emerald-800">MX</code>: producer <code>M</code> to consumer{" "}
              <code>X</code> in the same column. Works for ALU results only, never for loads.
            </li>
            <li>
              <code className="font-bold text-blue-800">WX</code>: producer <code>W</code> to consumer <code>X</code> in
              the same column. Works for loads and multi-cycle units.
            </li>
            <li>
              <code className="font-bold text-amber-900">WM</code>: producer <code>W</code> to store <code>M</code> for
              store data only, never for base addresses.
            </li>
            <li>
              <code className="font-bold text-ink">WD</code>: producer <code>W</code> and consumer <code>D</code> share
              a column (RF writes in the first half-cycle and reads in the second; no arrow drawn).
            </li>
          </ul>
          <p className="pt-1 text-xs">
            In a 2-way superscalar, bypass paths run both within each pipeline and across pipelines (pipe 0 to pipe 1
            and pipe 1 to pipe 0).
          </p>
        </Callout>

        <Callout variant="trap" title="Five deductions from MS25 and Review Session 2">
          <ul className="space-y-1 list-disc pl-4 text-xs">
            <li>
              <strong>Missed WD bypass:</strong> minus 1 mark per missed instance when D could share a column with W.
            </li>
            <li>
              <strong>Mixed MX and missing WX:</strong> when only MX and WD exist, check every source operand at the
              candidate X cycle. If any operand needs WX, drop back to WD.
            </li>
            <li>
              <strong>Bubble placement:</strong> write <code>F *d *d D</code>, never <code>D *d</code>.
            </li>
            <li>
              <strong>Cross-pair in-order:</strong> a younger pair cannot move ahead of a stalled older pair to catch an
              MX bypass.
            </li>
            <li>
              <strong>Pair fetch alignment:</strong> both instructions in a pair share one <code>F</code> column; write{" "}
              <code>*F</code> if neither can decode next cycle.
            </li>
          </ul>
        </Callout>
      </div>

      {/* Interactive N² Complexity & Clustering Lab */}
      <SectionCard
        id="complexity-lab"
        title="Bypass scaling and clustering visualizer"
        subtitle="Adjust issue width N, clusters K, and bypass levels P to compare full-mesh wiring against clustered bypass networks."
        badge="EXAM SHORT ANSWER"
        rightSlot={<MasteryToggle topicId="ss-complexity" />}
      >
        <ComplexityClusterLab />
      </SectionCard>

      {/* Short-Answer Reference: VLIW/EPIC, Multithreading, Fetch Bottlenecks */}
      <SectionCard
        title="Superscalar vs VLIW/EPIC, multithreading, and fetch limits"
        subtitle="Reference tables for 2-to-4-mark conceptual questions from Topics 8 and 9."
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
                  <th className="py-2 px-3">Architecture</th>
                  <th className="py-2 px-2">Grouping</th>
                  <th className="py-2 px-2">FU Assignment</th>
                  <th className="py-2 px-2">Trade-off</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                <tr>
                  <td className="py-2 px-3 font-bold">Superscalar</td>
                  <td className="py-2 px-2">
                    Hardware (<MathTex tex="O(N^2)" />)
                  </td>
                  <td className="py-2 px-2">Hardware</td>
                  <td className="py-2 px-2">Binary compatible, complex hardware</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">VLIW</td>
                  <td className="py-2 px-2">Compiler (SW)</td>
                  <td className="py-2 px-2">Compiler (SW)</td>
                  <td className="py-2 px-2">Low hardware cost, breaks compatibility across widths</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">EPIC (Itanium)</td>
                  <td className="py-2 px-2">Compiler (SW)</td>
                  <td className="py-2 px-2">Hardware</td>
                  <td className="py-2 px-2">Removes hardware dependency checks, hard to compile</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-border-default overflow-hidden">
            <div className="bg-subtle px-3.5 py-2 border-b border-border-default text-xs font-extrabold text-ink">
              Multithreading (CGMT, FGMT, SMT) and fetch fixes
            </div>
            <div className="p-3.5 space-y-2 text-xs text-ink-secondary leading-relaxed">
              <p>
                <strong>CGMT (Coarse-Grained):</strong> switches threads on long stalls such as cache misses, reducing
                temporal under-use.
              </p>
              <p>
                <strong>FGMT (Fine-Grained):</strong> switches threads every cycle to hide short pipeline stalls as well.
              </p>
              <p>
                <strong>SMT (Simultaneous Multithreading):</strong> combines FGMT with an OoO superscalar so multiple
                threads fill empty issue slots in the same cycle, fixing both temporal and spatial under-use.
              </p>
              <p className="pt-1 border-t border-border-default">
                <strong>Fetch limits:</strong> cache-line boundaries and taken branches cap fetch width (a 5-instruction
                loop on a 4-wide machine yields <MathTex tex="\text{ILP} = 2.5" />). Mitigations include a Fetch Queue
                (18 entries in Core 2) and Loop Stream Detector (19 µops in Core 2, 28 in Core i7).
              </p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
