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
          <ChipBadge tone="teal">PRIORITY #3 · HIGH WEIGHT</ChipBadge>
          <ChipBadge tone="dark">MSI / MESI TABLES ESSENTIAL (L27 16:43)</ChipBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Multiprocessor Synchronization &amp; Cache Coherence
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl leading-relaxed">
          Multiple cores share global/heap memory (stacks stay private). Part 1 keeps threads from clobbering each
          other using <strong>atomic spin locks (Swap, LL/SC TSL, TTSL)</strong>. Part 2 keeps private L1 caches
          agreeing on the same address using <strong>VI, MSI, and MESI snooping protocols</strong>.
        </p>
      </header>

      {/* Part 1: Race Conditions & Spin Locks */}
      <SectionCard
        id="spin-lock-lab"
        title="Race Conditions & Spin Locks: Naive vs Swap vs TSL (LL/SC) vs TTSL"
        subtitle="Explore how interleaving breaks shared data, compare bus contention, and memorize the exact RISC TTSL assembly idiom!"
        badge="ASSEMBLY + CONCEPTS"
        rightSlot={<MasteryToggle topicId="mp-locks" />}
      >
        <SpinLockLab />
      </SectionCard>

      {/* Why Cache Coherence Is Required */}
      <SectionCard
        title="Why Cache Coherence Is Needed (Locks & Write-Through Don't Fix It!)"
        subtitle="Even with a perfect lock serializing P0 (+5) then P1 (-2) on Mem[R3] = 10, private L1 caches disagree without a snooping coherence controller."
        badge="CONCEPTUAL CLASSIC"
      >
        <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-subtle border-b border-border-default font-mono text-[11px] uppercase text-ink-muted">
                <th className="py-2.5 px-3">Cache Policy (No Coherence)</th>
                <th className="py-2.5 px-3">P0 L1 $ (+5)</th>
                <th className="py-2.5 px-3">P1 L1 $ (-2)</th>
                <th className="py-2.5 px-3">Main Mem</th>
                <th className="py-2.5 px-3">What Goes Wrong?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              <tr>
                <td className="py-2.5 px-3 font-bold">No Cache</td>
                <td className="py-2.5 px-3 font-mono">—</td>
                <td className="py-2.5 px-3 font-mono">—</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">15 → 13</td>
                <td className="py-2.5 px-3 text-ink-secondary">Correct, but painfully DRAM-slow!</td>
              </tr>
              <tr className="bg-rose-50/50">
                <td className="py-2.5 px-3 font-bold text-rose-900">Write-Back (No Coherence)</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">15</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">8</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">10</td>
                <td className="py-2.5 px-3 font-semibold text-rose-900">
                  3 DIFFERENT COPIES of the same address! Whoever evicts last wins.
                </td>
              </tr>
              <tr className="bg-amber-50/50">
                <td className="py-2.5 px-3 font-bold text-amber-950">Write-Through (No Coherence)</td>
                <td className="py-2.5 px-3 font-mono font-extrabold text-rose-700">15 (STALE!)</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">13</td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">13</td>
                <td className="py-2.5 px-3 font-semibold text-amber-950">
                  Still incoherent (&ldquo;open-loop&rdquo;): updates memory, never tells P0&apos;s cache!
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-secondary">
          <strong>Rejected quick fixes (T12 p.6):</strong> Proposal 1 (don&apos;t cache shared data → too slow);
          Proposal 2 (flush all other caches on every shared write → &ldquo;no point caching&rdquo;).{" "}
          <strong className="text-ink">Real solution:</strong> a shared <strong>cache bus</strong> + per-cache{" "}
          <strong>snooping coherence controller</strong> running VI / MSI / MESI!
        </p>
      </SectionCard>

      {/* Part 2: VI / MSI / MESI Protocol Explorer */}
      <SectionCard
        id="protocol-explorer"
        title="Interactive VI / MSI / MESI Transition Table & 2-Core Trace"
        subtitle="Click any state + event cell to drill the exact transition rule, bus broadcast, and 2-core running trace."
        badge="MEMORIZE TABLES ★"
        rightSlot={<MasteryToggle topicId="mp-coherence" />}
      >
        <CoherenceProtocolExplorer />
      </SectionCard>

      {/* Starred Tutorial 12 MSI / MESI Cache Diagram Lab */}
      <SectionCard
        id="cache-diagram-lab"
        starred
        title="MSI & MESI Cache Diagram Lab (Tutorial 12 Format)"
        subtitle="Practice decoding 4-bit addresses [Tag | Frame | Word], classifying Hit / Miss / Coherence Miss, and updating frame states. Switch to Exam Fill-In Drill to test yourself!"
        rightSlot={<MasteryToggle topicId="mp-cache-diagram" />}
      >
        <CacheDiagramLab />
      </SectionCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Callout variant="trap" title="Coherence Diagram Traps That Cost Easy Marks">
          <ul className="list-disc pl-4 space-y-1 text-xs">
            <li>
              <strong>Local vs Remote:</strong> Event ending in <code>M</code> (<code>LdM</code>, <code>StM</code>,{" "}
              <code>UpgM</code>) is ALWAYS <strong>Remote</strong> (from the bus) — never write Hit/Miss for a remote
              request!
            </li>
            <li>
              <strong>Coherence Miss vs Regular Miss:</strong> ONLY a Coherence Miss if the <em>exact same block</em>{" "}
              was remotely invalidated earlier (would have been a hit!).
            </li>
            <li>
              <strong>Conflict evicting M vs S/E:</strong> Evicting an <strong>M</strong> block adds{" "}
              <code>/ Frame # Eviction</code> (dirty write-back!). Evicting S or E needs nothing.
            </li>
            <li>
              <strong>False Sharing:</strong> Two cores touching different words in the same block (e.g. 1100 vs 1101)
              ping-pong endlessly. Larger caches do NOT fix it; larger blocks make it WORSE!
            </li>
          </ul>
        </Callout>

        <Callout variant="disagreement" title="Low-Priority Bonus: Snooping vs Directory MSI (L28)">
          <p className="text-xs leading-relaxed">
            Directory MSI is <strong>not on the 2026-12-05 scope list</strong>, so don&apos;t memorize its full table —
            just know the 1-sentence trade-off if asked conceptually:
          </p>
          <p className="text-xs leading-relaxed">
            <strong>Snooping</strong> broadcasts to every core (doesn&apos;t scale past ~8 cores, but fast{" "}
            <strong>2-hop</strong> cache-to-cache latency). <strong>Directory-based MSI</strong> tracks owner/sharer
            sets at a home directory over point-to-point links (scales to many cores with low bandwidth, but slower{" "}
            <strong>3-hop</strong> latency: P0 → Dir → P1 → P0).
          </p>
        </Callout>
      </div>
    </div>
  );
}
