import React from "react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { MathTex } from "@/components/ui/Math";
import { OooWalkthroughLab } from "@/components/simulators/OooWalkthroughLab";
import { MobForwardingVisual } from "@/components/simulators/MobForwardingVisual";
import { SAX_COMPARISON } from "@/data/ooo-scenarios";

export default function OooPage() {
  return (
    <div className="space-y-7">
      {/* Page Header */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipBadge tone="emerald">PRIORITY 1 · HEAVIEST EXAM TOPIC</ChipBadge>
          <ChipBadge tone="dark">40–50 MIN WALKTHROUGH QUESTION</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Out-of-order execution: Scoreboarding, Tomasulo, Pentium 6, and MOB
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          An in-order pipeline stalls every younger instruction behind one slow operation such as a load miss or FP
          multiply. Out-of-order execution splits Decode into in-order Dispatch (<code>DS</code>) and out-of-order
          Issue (<code>IS</code>) so independent instructions run ahead while stalled ones wait.
        </p>
      </header>

      {/* Big 3 Comparison Table */}
      <SectionCard
        title="Scoreboarding vs Tomasulo vs Pentium 6"
        subtitle="Use this table to separate hazard rules, tag types, and resource release cycles across all three algorithms."
        badge="COMPARISON"
      >
        <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-subtle border-b border-border-default font-mono text-[11px] uppercase text-ink-muted">
                <th className="py-2.5 px-3">Feature / Hazard</th>
                <th className="py-2.5 px-3">Scoreboarding (1964)</th>
                <th className="py-2.5 px-3">Tomasulo (1967)</th>
                <th className="py-2.5 px-3">Pentium 6 (Tomasulo + ROB)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">Structural</td>
                <td className="py-2.5 px-3">Stall at <code>DS</code> (FU busy)</td>
                <td className="py-2.5 px-3">Stall at <code>DS</code> (RS full); <code>W</code> waits for CDB</td>
                <td className="py-2.5 px-3">
                  Stall at <code>DS</code> (RS, ROB, or MOB full); <code>CM</code> waits for CDB; 1 <code>RT</code> per
                  cycle
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">RAW (True)</td>
                <td className="py-2.5 px-3">Wait at <code>IS</code>; operands read from RF only</td>
                <td className="py-2.5 px-3">
                  Wait at <code>IS</code>; capture via CDB (same-cycle <MathTex tex="\text{W} \to \text{IS}" />)
                </td>
                <td className="py-2.5 px-3">
                  Wait at <code>IS</code>; capture via CDB or copy from ROB (<code>+</code>)
                </td>
              </tr>
              <tr className="bg-amber-50/40">
                <td className="py-2.5 px-3 font-bold text-rose-800">WAR (Anti)</td>
                <td className="py-2.5 px-3 font-bold text-rose-700">Wait at W until older readers finish IS</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">Eliminated (copies values into RS at DS)</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">Eliminated (same as Tomasulo)</td>
              </tr>
              <tr className="bg-amber-50/40">
                <td className="py-2.5 px-3 font-bold text-rose-800">WAW (Output)</td>
                <td className="py-2.5 px-3 font-bold text-rose-700">Stall at DS until older writer finishes W</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">Eliminated (RegStatus re-points to newest RS#)</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">Eliminated (Tag = ROB#; RF written in order at RT)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">Tags used</td>
                <td className="py-2.5 px-3 font-mono">FU name (Load, FPU1…)</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-800">RS# (RS1–RS5)</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">ROB# (+ suffix after CM)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">Entry freed</td>
                <td className="py-2.5 px-3 font-mono">FU at W</td>
                <td className="py-2.5 px-3 font-mono">RS at W</td>
                <td className="py-2.5 px-3 font-mono font-bold text-rose-700">RS at X · ROB at RT</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">Precise state</td>
                <td className="py-2.5 px-3 text-rose-700 font-bold">No</td>
                <td className="py-2.5 px-3 text-rose-700 font-bold">No</td>
                <td className="py-2.5 px-3 text-emerald-700 font-bold">Yes (wipe non-retired state on IRQ)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Starred Interactive Walkthrough Lab */}
      <SectionCard
        id="ooo-lab"
        starred
        title="Cycle-by-cycle OoO walkthrough simulator"
        subtitle="Step through RS1 Scoreboarding, RS2 Tomasulo, and Tutorial 11 Pentium 6. Red cycle pills mark cycles with known exam traps."
        rightSlot={
          <div className="flex flex-wrap gap-1.5">
            <MasteryToggle topicId="ooo-scoreboard" label="Scoreboard" />
            <MasteryToggle topicId="ooo-tomasulo" label="Tomasulo" />
            <MasteryToggle topicId="ooo-p6" label="P6 + ROB" />
          </div>
        }
      >
        <OooWalkthroughLab />
      </SectionCard>

      {/* Lecture SAX Side-by-Side Comparison */}
      <SectionCard
        title="Lecture SAX loop: Scoreboarding vs Tomasulo"
        subtitle="Topic 10 p.22–65 (3-cycle FPU). By Cycle 10, Tomasulo finishes 5 instructions while Scoreboarding finishes 4 because WAR and WAW stalls disappear."
        badge="LECTURE EXAMPLE"
      >
        <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="bg-subtle border-b border-border-default text-[11px] uppercase text-ink-muted">
                <th className="py-2 px-3">Instruction</th>
                <th className="py-2 px-2 text-center bg-amber-50/60">SB: DS/IS/X/W</th>
                <th className="py-2 px-2 text-center bg-emerald-50/60">Tom: DS/IS/X/W</th>
                <th className="py-2 px-3 font-sans">Difference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {SAX_COMPARISON.map((row, idx) => (
                <tr key={idx} className={idx === 3 || idx === 5 ? "bg-amber-50/40" : ""}>
                  <td className="py-2 px-3 font-bold text-ink whitespace-nowrap">{row.insn}</td>
                  <td className="py-2 px-2 text-center whitespace-nowrap">
                    {row.sb.ds} / {row.sb.is} / {row.sb.x} / <span className="font-bold text-rose-700">{row.sb.w}</span>
                  </td>
                  <td className="py-2 px-2 text-center whitespace-nowrap">
                    <span className="font-bold text-emerald-800">{row.tom.ds}</span> / {row.tom.is} / {row.tom.x} /{" "}
                    <span className="font-bold text-emerald-800">{row.tom.w}</span>
                  </td>
                  <td className="py-2 px-3 font-sans text-xs text-ink-secondary">{row.diff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* ROB & MOB Purpose + Interactive MOB Forwarding */}
      <SectionCard
        title="ROB and MOB: purpose, mechanisms, and store-to-load forwarding"
        subtitle="How the ROB enforces precise state and how the MOB handles memory ordering and forwarding."
        badge="SHORT ANSWERS"
        rightSlot={<MasteryToggle topicId="ooo-rob-mob" />}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Callout variant="intuition" title="Purpose of the Re-Order Buffer (ROB)">
              <p>
                Pure Tomasulo writes results into the register file out of order. If an older instruction triggers an
                interrupt or branch misprediction, younger instructions have already overwritten architectural
                registers.
              </p>
              <p>
                The ROB splits writeback into out-of-order Complete (<code>CM</code>, writing to the ROB) and in-order
                Retire (<code>RT</code>, committing from the ROB head to the RF). On any exception or misprediction,
                wiping all non-retired entries restores exact sequential state.
              </p>
            </Callout>

            <Callout variant="intuition" title="Purpose of the Memory Ordering Buffer (MOB / LSQ)">
              <p>
                Memory writes cannot be undone, DRAM accesses can exceed 100 cycles, and register renaming does not
                detect when two different base registers point to the same memory address.
              </p>
              <p>
                The MOB stores in-flight loads and stores in a circular FIFO (<code>Address | L/S | Value</code>).
                Stores write into the MOB during Execute, forward values to younger matching loads, and commit to D$ in
                program order at <code>RT</code>.
              </p>
            </Callout>
          </div>

          <MobForwardingVisual />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Callout variant="ta-rule" title="5-step exam walkthrough checklist">
              <ol className="list-decimal pl-4 space-y-1">
                <li>Write the given rules at the top: FU list, FPU latency, same-cycle W/IS and W/DS, and tie-breaks.</li>
                <li>Each cycle, scan top-down (oldest to youngest) and advance each instruction at most one stage.</li>
                <li>Apply CDB broadcasts (replace matching tags with <code>CDB.V</code>; add <code>+</code> in P6).</li>
                <li>Free entries at the right stage: Scoreboard FU at W, Tomasulo RS at W, P6 RS at X, P6 ROB at RT.</li>
                <li>
                  Verify scalar limits: at most 1 DS, 1 IS, 1 W/CM, and 1 RT per cycle, with CDB receivers yielding at
                  IS.
                </li>
              </ol>
            </Callout>

            <Callout variant="disagreement" title="Pentium 6 vs MIPS R10K (conceptual only)">
              <p>
                L23b (48:11) and RS2 (1:45) confirmed R10K will not appear as a walkthrough table, only as a possible
                short-answer comparison with P6.
              </p>
              <p>
                P6 copies data values between RF, ROB, and RS (higher mux and wire power) and recovers from exceptions
                by wiping all non-retired state. R10K stores all values in one Physical Register File (PRF), moves only
                tags, and rolls back the map table from tail using <code>T_old</code>.
              </p>
            </Callout>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
