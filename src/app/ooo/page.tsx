import React from "react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { OooWalkthroughLab } from "@/components/simulators/OooWalkthroughLab";
import { MobForwardingVisual } from "@/components/simulators/MobForwardingVisual";
import { SAX_COMPARISON } from "@/data/ooo-scenarios";

export default function OooPage() {
  return (
    <div className="space-y-7">
      {/* Page Header */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipBadge tone="emerald">PRIORITY #1 · HEAVIEST EXAM TOPIC</ChipBadge>
          <ChipBadge tone="dark">40–50 MIN WALKTHROUGH QUESTION</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Out-of-Order Execution: Scoreboarding, Tomasulo, P6 &amp; MOB
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          Why go Out-of-Order? Because in-order pipelines stall an entire queue behind one slow instruction (like a load
          miss or FP multiply). OoO splits Decode into <strong>Dispatch (in-order)</strong> and{" "}
          <strong>Issue (out-of-order)</strong> so independent instructions fly ahead!
        </p>
      </header>

      {/* Big 3 Comparison Table */}
      <SectionCard
        title="The Big 3 OoO Algorithms at a Glance"
        subtitle="Memorize this comparison table — it answers half of the short-answer questions AND prevents table-walkthrough mix-ups."
        badge="MENTAL MODEL"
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
                <td className="py-2.5 px-3">Stall at <strong>DS</strong> (FU busy)</td>
                <td className="py-2.5 px-3">Stall at <strong>DS</strong> (RS full); <strong>W</strong> waits for CDB</td>
                <td className="py-2.5 px-3">Stall at <strong>DS</strong> (RS/ROB/MOB full); CM waits for CDB; 1 RT/cycle</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">RAW (True)</td>
                <td className="py-2.5 px-3">Wait at <strong>IS</strong>; read from RF only</td>
                <td className="py-2.5 px-3">Wait at <strong>IS</strong>; capture from CDB (same-cycle W→IS!)</td>
                <td className="py-2.5 px-3">Wait at <strong>IS</strong>; capture from CDB or copy from ROB (<code>+</code>)</td>
              </tr>
              <tr className="bg-amber-50/40">
                <td className="py-2.5 px-3 font-bold text-rose-800">WAR (Anti)</td>
                <td className="py-2.5 px-3 font-bold text-rose-700">Wait at W until older readers finish IS!</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">ELIMINATED (copies values into RS at DS)</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">ELIMINATED (same as Tomasulo)</td>
              </tr>
              <tr className="bg-amber-50/40">
                <td className="py-2.5 px-3 font-bold text-rose-800">WAW (Output)</td>
                <td className="py-2.5 px-3 font-bold text-rose-700">Stall at DS until older writer does W!</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">ELIMINATED (RegStatus re-points to newest RS#)</td>
                <td className="py-2.5 px-3 font-bold text-emerald-700">ELIMINATED (Tag = ROB#; RF written in-order at RT)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">Tags Used</td>
                <td className="py-2.5 px-3 font-mono">FU name (Load, FPU1…)</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-800">RS# (RS1–RS5)</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">ROB# (+ suffix when CM done)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">When RS/FU Frees</td>
                <td className="py-2.5 px-3 font-mono">FU freed at <strong>W</strong></td>
                <td className="py-2.5 px-3 font-mono">RS freed at <strong>W</strong></td>
                <td className="py-2.5 px-3 font-mono font-bold text-rose-700">RS freed at X! · ROB freed at RT</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-ink">Precise State?</td>
                <td className="py-2.5 px-3 text-rose-700 font-bold">No</td>
                <td className="py-2.5 px-3 text-rose-700 font-bold">No</td>
                <td className="py-2.5 px-3 text-emerald-700 font-bold">YES — wipe all non-retired state on IRQ!</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Starred Interactive Walkthrough Lab */}
      <SectionCard
        id="ooo-lab"
        starred
        title="Interactive OoO Cycle-by-Cycle Walkthrough Simulator"
        subtitle="Drill all three exam algorithms (RS1 Scoreboard, RS2 Tomasulo, T11 P6) cycle by cycle. Red '!' cycle pills mark guaranteed exam traps!"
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
        title="Lecture SAX Loop: Scoreboarding vs Tomasulo Side-by-Side"
        subtitle="Topic 10 p.22–65 (FP = 3 cycles). See EXACTLY why Tomasulo finishes 5 instructions by Cycle 10 while Scoreboarding only finishes 4!"
        badge="LECTURE CLASSIC"
      >
        <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="bg-subtle border-b border-border-default text-[11px] uppercase text-ink-muted">
                <th className="py-2 px-3">Instruction</th>
                <th className="py-2 px-2 text-center bg-amber-50/60">SB: DS/IS/X/W</th>
                <th className="py-2 px-2 text-center bg-emerald-50/60">Tom: DS/IS/X/W</th>
                <th className="py-2 px-3 font-sans">Why They Differ</th>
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
        title="ROB & MOB: Purpose, Mechanisms & Store-to-Load Forwarding"
        subtitle="Why register renaming alone isn't enough for memory instructions, and how the MOB makes slow memory look like 1 cycle."
        badge="HIGH-YIELD SHORT ANSWER"
        rightSlot={<MasteryToggle topicId="ooo-rob-mob" />}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Callout variant="intuition" title="Why Do We Need a Re-Order Buffer (ROB)?">
              <p>
                In pure Tomasulo, instructions write back to the register file <strong>out of order</strong>. If an
                older instruction takes an interrupt or branch misprediction, younger instructions have{" "}
                <em>already corrupted the register file</em>!
              </p>
              <p>
                The ROB fixes this by splitting Writeback into <strong>CM (Complete out-of-order into ROB)</strong> and{" "}
                <strong>RT (Retire in-order from ROB head to RF)</strong>. On any exception or misprediction, just wipe
                everything not yet retired — <em>&ldquo;precise interrupts and mis-speculation recovery are the same problem.&rdquo;</em>
              </p>
            </Callout>

            <Callout variant="intuition" title="Why Do We Need a Memory Ordering Buffer (MOB / LSQ)?">
              <p>
                Memory writes <strong>cannot be undone</strong>, memory is slow (100+ cycles to DRAM), and register
                renaming does <strong>not</strong> track same-address memory dependences (two different registers can
                point to the same address!).
              </p>
              <p>
                The MOB holds loads &amp; stores in a circular FIFO (<code>Address | L/S | Value</code>), lets stores
                &ldquo;finish&rdquo; Execute into the MOB in 1 cycle, forwards values to younger matching loads, and only
                commits stores to D$ in order at <strong>RT</strong>.
              </p>
            </Callout>
          </div>

          <MobForwardingVisual />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Callout variant="ta-rule" title="Exam Walkthrough 5-Step Cookbook">
              <ol className="list-decimal pl-4 space-y-1">
                <li>Write down ALL givens first: FUs, FPU latency, same-cycle W→IS/W→DS, tie-break rules.</li>
                <li>Each cycle, scan <strong>top-down (oldest → youngest)</strong>; advance each instruction at most 1 stage.</li>
                <li>Apply CDB broadcasts (clear matching tags, set <code>CDB.V</code>; in P6 add <code>+</code>).</li>
                <li>Free entries: Scoreboard FU @ W · Tomasulo RS @ W · <strong>P6 RS @ X</strong>, ROB @ RT.</li>
                <li>Sanity check: 1 DS / 1 IS / 1 W(CM) / 1 RT per cycle (scalar), CDB-receiver yields at IS!</li>
              </ol>
            </Callout>

            <Callout variant="disagreement" title="Conceptual Note: P6 vs MIPS R10K (Not a Walkthrough!)">
              <p>
                Prof confirmed (L23b 48:11, RS2 1:45): <strong>R10K will NOT be a walkthrough</strong>, only possible
                short-answer contrast vs P6:
              </p>
              <p>
                <strong>P6</strong> copies data values across RF ↔ ROB ↔ RS (high power/muxes) and recovers exceptions
                by <strong>wiping</strong> non-retired state. <strong>R10K</strong> keeps all values in one big Physical
                Register File (PRF), moves only <em>tags</em>, and recovers by <strong>rolling back</strong> the Map
                Table from tail using <code>T_old</code>.
              </p>
            </Callout>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
