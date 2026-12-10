import React from "react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { SpinLockLab } from "@/components/simulators/SpinLockLab";
import { CoherenceProtocolExplorer } from "@/components/simulators/CoherenceProtocolExplorer";
import { CacheDiagramLab } from "@/components/simulators/CacheDiagramLab";

export default function MultiprocessorPage() {
  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipBadge tone="teal">PRIORITY 3 · HIGH WEIGHT</ChipBadge>
          <ChipBadge tone="dark">MSI &amp; MESI TABLES REQUIRED (L27 16:43)</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Multiprocessor synchronization and cache coherence
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          Threads on separate cores share global and heap memory while keeping private stacks. Atomic spin locks (Swap,
          LL/SC TSL, and TTSL) serialize critical sections, and snooping coherence protocols (VI, MSI, and MESI) keep
          private L1 caches consistent on the same address.
        </p>
      </header>

      {/* Part 1: Race Conditions & Spin Locks */}
      <SectionCard
        id="spin-lock-lab"
        title="Race conditions and spin locks: Naive, Swap, TSL (LL/SC), and TTSL"
        subtitle="Inspect thread interleavings, compare shared-bus traffic, and review the MIPS TTSL assembly pattern."
        badge="ASSEMBLY + CONCEPTS"
        rightSlot={<MasteryToggle topicId="mp-locks" />}
      >
        <SpinLockLab />
      </SectionCard>

      {/* Why Cache Coherence Is Required */}
      <SectionCard
        title="Why private caches still diverge after adding locks"
        subtitle="Even when a lock serializes P0 (+5) before P1 (-2) on Mem[R3] = 10, neither write-back nor write-through notifies other caches."
        badge="MOTIVATION"
      >
        <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-subtle border-b border-border-default font-mono text-[11px] uppercase text-ink-muted">
                <th className="py-2.5 px-3">Cache policy (no coherence)</th>
                <th className="py-2.5 px-3">P0 L1 $ (+5)</th>
                <th className="py-2.5 px-3">P1 L1 $ (-2)</th>
                <th className="py-2.5 px-3">Main Mem</th>
                <th className="py-2.5 px-3">Failure mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              <tr>
                <td className="py-2.5 px-3 font-bold">No cache</td>
                <td className="py-2.5 px-3 font-mono">—</td>
                <td className="py-2.5 px-3 font-mono">—</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">15 -&gt; 13</td>
                <td className="py-2.5 px-3 text-ink-secondary">Correct, but pays DRAM latency on every access.</td>
              </tr>
              <tr className="bg-rose-50/50">
                <td className="py-2.5 px-3 font-bold text-rose-900">Write-back</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">15</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">8</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">10</td>
                <td className="py-2.5 px-3 font-semibold text-rose-900">
                  Three different copies of the same address; whichever cache evicts last wins.
                </td>
              </tr>
              <tr className="bg-amber-50/50">
                <td className="py-2.5 px-3 font-bold text-amber-950">Write-through</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">15 (stale)</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">13</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">13</td>
                <td className="py-2.5 px-3 font-semibold text-amber-950">
                  Updates memory, but P0 keeps a stale copy (open-loop).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-secondary">
          <strong>Rejected alternatives (T12 p.6):</strong> Proposal 1 disables caching for shared data (too slow).
          Proposal 2 flushes all other caches on every shared write (destroys cache hit rate). Hardware solves this
          with a shared cache bus and a snooping coherence controller per cache running VI, MSI, or MESI.
        </p>
      </SectionCard>

      {/* Part 2: VI / MSI / MESI Protocol Explorer */}
      <SectionCard
        id="protocol-explorer"
        title="VI, MSI, and MESI transition tables and 2-core traces"
        subtitle="Click any state and event cell to inspect its transition rule, bus broadcast, and 2-core trace."
        badge="MEMORIZE TABLES"
        rightSlot={<MasteryToggle topicId="mp-coherence" />}
      >
        <CoherenceProtocolExplorer />
      </SectionCard>

      {/* Starred Tutorial 12 MSI / MESI Cache Diagram Lab */}
      <SectionCard
        id="cache-diagram-lab"
        starred
        title="MSI and MESI cache diagram lab (Tutorial 12 format)"
        subtitle="Decode 4-bit addresses [Tag | Frame | Word], classify local and remote events, and test yourself in Exam Fill-In Drill."
        rightSlot={<MasteryToggle topicId="mp-cache-diagram" />}
      >
        <CacheDiagramLab />
      </SectionCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout variant="trap" title="Common cache diagram mistakes">
          <ul className="list-disc pl-4 space-y-1 text-xs">
            <li>
              <strong>Local vs remote:</strong> any request ending in <code>M</code> (<code>LdM</code>, <code>StM</code>,{" "}
              <code>UpgM</code>) is remote from the bus. Write only the action, never Hit or Miss.
            </li>
            <li>
              <strong>Coherence miss vs regular miss:</strong> count a miss as a Coherence Miss only if the same block
              was remotely invalidated earlier.
            </li>
            <li>
              <strong>Evicting M vs S/E:</strong> replacing an <code>M</code> block on a conflict miss requires{" "}
              <code>/ Frame # Eviction</code> (write-back). Replacing <code>S</code> or <code>E</code> does not.
            </li>
            <li>
              <strong>False sharing:</strong> two cores accessing unrelated words in the same 2-word block (such as 1100
              and 1101) ping-pong invalidations. Larger caches do not fix it, and larger blocks make it worse.
            </li>
          </ul>
        </Callout>

        <Callout variant="disagreement" title="Snooping vs directory MSI (low priority, not on scope list)">
          <p className="text-xs leading-relaxed">
            Directory-based MSI was covered in Lecture 28 but omitted from the 2026-12-05 scope list. Keep the main
            trade-off in mind for short answers.
          </p>
          <p className="text-xs leading-relaxed">
            Snooping broadcasts every miss over a shared bus (fast 2-hop cache-to-cache transfer, poor scaling past ~8
            cores). Directory MSI tracks owner and sharer sets at a home directory over point-to-point links (scales to
            many cores with lower bus traffic, but adds a hop: 3 hops on shared data, P0 to Dir to P1 to P0).
          </p>
        </Callout>
      </div>
    </div>
  );
}
