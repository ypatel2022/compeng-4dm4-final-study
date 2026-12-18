"use client";

import React from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { Ipv4RoutingLab } from "@/components/labs/4dk/Ipv4RoutingLab";

export default function Ipv4RoutingPage4dk() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-amber-700">
            COMPENG 4DK4 · Appears Every Single Year (★★★)
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            IPv4 Subnetting, ARP, Routing Tables &amp; Bridging
          </h1>
          <p className="text-sm text-ink-secondary max-w-2xl">
            CIDR subnetting, longest prefix match, &quot;whose MAC address goes in the frame?&quot;, transparent bridging, spanning tree, and DV vs LS routing protocols.
          </p>
        </div>
        <Link
          href="/watch-4dk"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink hover:bg-subtle"
        >
          <PlayCircle className="h-3.5 w-3.5 text-teal-700" /> Watch Nov 5–19 lectures
        </Link>
      </header>

      <SectionCard
        title="Interactive Subnetting, Whose-MAC & Routing Table Lab"
        subtitle="Practice 2024 subnet splits, Bridge vs Router MAC headers, wrong-netmask traps, and longest prefix match."
        starred
        badge="2012 · 2019 · 2020 · 2024 · 2025 Finals"
        rightSlot={<MasteryToggle topicId="dk-ipv4-subnet" />}
      >
        <Ipv4RoutingLab />
      </SectionCard>

      <SectionCard
        title="The 'Whose MAC Address?' Rule (2019–2025 Finals)"
        subtitle="The exact 4-step procedure that solves every host-bridge-router header question."
        starred
        badge="Lectures 23, 25 · Tutorials 10, 11"
        rightSlot={<MasteryToggle topicId="dk-arp-mac" />}
      >
        <div className="space-y-3 text-sm text-ink-secondary leading-relaxed">
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>IPs never change end-to-end</strong> (unless a NAT box is in the path). Source IP is always the original sender; Destination IP is always the final host.
            </li>
            <li>
              <strong>Check the sender&apos;s own netmask:</strong> compute <span className="font-mono text-ink">(Src IP &amp; Mask)</span> vs <span className="font-mono text-ink">(Dst IP &amp; Mask)</span>.
              If they match, the sender thinks the destination is local and ARPs for the <strong>destination&apos;s MAC</strong>.
              If they differ, the sender sends the frame to its <strong>default gateway router&apos;s MAC</strong>.
            </li>
            <li>
              <strong>Bridge (Layer 2):</strong> completely transparent. Source MAC and Destination MAC do <strong>not</strong> change when crossing a bridge.
            </li>
            <li>
              <strong>Router (Layer 3):</strong> strips the incoming Layer-2 header, looks up Destination IP by longest prefix match, decrements TTL, and builds a <strong>new Layer-2 header</strong> with Source MAC = router&apos;s outgoing interface MAC and Destination MAC = next hop&apos;s MAC.
            </li>
          </ol>

          <Callout variant="trap" title="Exam Trap: Misconfigured Subnet Mask">
            <p>
              A host always decides &quot;local vs remote&quot; using <strong>its own configured mask</strong>, even when that mask is wrong. If the mask is too short (say <span className="font-mono">/16</span> instead of <span className="font-mono">/24</span>), the host mistakenly treats a remote subnet as local and broadcasts an ARP that the router will not forward.
            </p>
          </Callout>
        </div>
      </SectionCard>

      <SectionCard
        title="Transparent Bridging, Spanning Tree & DV vs LS Routing"
        subtitle="Remember: running Bellman-Ford or Dijkstra by hand is excluded in 2026. Know the protocols and concepts."
        badge="Lectures 22, 24"
        rightSlot={<MasteryToggle topicId="dk-bridge-route" />}
      >
        <div className="grid gap-3 md:grid-cols-2 text-sm text-ink-secondary leading-relaxed">
          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
            <p className="font-bold text-ink">Bridges &amp; Spanning Tree (STP)</p>
            <ul className="list-disc pl-4 space-y-1 text-xs">
              <li><strong>Learning:</strong> whenever a frame arrives on port P, record <span className="font-mono">(Source MAC → port P)</span> with an aging timer.</li>
              <li><strong>Forwarding:</strong> look up Destination MAC. Known on another port → forward there. Known on the same port → drop (filter). Unknown → flood all other ports.</li>
              <li><strong>Spanning Tree:</strong> physical loops cause broadcast storms. STP elects the bridge with the <strong>lowest Bridge ID</strong> as Root Bridge, picks each non-root bridge&apos;s shortest-cost <strong>Root Port</strong>, picks one <strong>Designated Port</strong> per LAN segment, and blocks all remaining ports.</li>
              <li><strong>Why flat 48-bit MACs do not scale worldwide:</strong> MAC addresses have no geographic hierarchy, so bridges cannot aggregate prefixes and every bridge would need an entry for every host on Earth.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
            <p className="font-bold text-ink">Distance Vector (RIP) vs Link State (OSPF)</p>
            <ul className="list-disc pl-4 space-y-1 text-xs">
              <li><strong>Distance Vector:</strong> each router only tells its <em>neighbors</em> its distance table periodically. Simple, but suffers slow convergence and <strong>count-to-infinity</strong> on link failures.</li>
              <li><strong>Split Horizon &amp; Poisoned Reverse:</strong> never advertise a route back to the neighbor you learned it from (or advertise cost <span className="font-mono">∞</span>). Prevents 2-node ping-pong loops, but <strong>does NOT always prevent loops</strong> when the topology has 3+ node cycles.</li>
              <li><strong>Link State:</strong> each router measures its own neighbor link costs and <strong>floods</strong> them to the whole network (with sequence numbers/timestamps). Every router holds the full topology graph and computes shortest paths locally. Faster convergence, scales via hierarchical areas (OSPF).</li>
            </ul>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
