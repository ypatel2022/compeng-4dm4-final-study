"use client";

import React from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { MathTex } from "@/components/ui/Math";
import { MacThroughputLab } from "@/components/labs/4dk/MacThroughputLab";

export default function MacPage4dk() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
            COMPENG 4DK4 · Highest Priority (★★★)
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Random Access MAC, CSMA-CD &amp; WLAN
          </h1>
          <p className="text-sm text-ink-secondary max-w-2xl">
            ALOHA, Slotted ALOHA, Reservation MAC throughput derivations (2020, 2024, 2025 finals), CSMA-CD timing diagrams, Ethernet, and 802.11 wireless LANs.
          </p>
        </div>
        <Link
          href="/watch-4dk"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink hover:bg-subtle"
        >
          <PlayCircle className="h-3.5 w-3.5 text-teal-700" /> Watch Oct 21–Nov 5 lectures
        </Link>
      </header>

      {/* Interactive Lab */}
      <SectionCard
        title="Interactive MAC, Reservation & Bus Timing Lab"
        subtitle="Test S-vs-G curves, the a parameter, Reservation ALOHA bottlenecks, and CSMA-CD collision aborts."
        starred
        badge="2019 · 2020 · 2024 · 2025 Finals"
        rightSlot={<MasteryToggle topicId="dk-aloha-res" />}
      >
        <MacThroughputLab />
      </SectionCard>

      {/* Pure, Slotted & Reservation ALOHA */}
      <SectionCard
        title="ALOHA, Slotted ALOHA & Reservation MAC"
        subtitle="What the formula sheet gives you, what you must memorize, and how to derive reservation efficiency."
        badge="Lectures 12, 14, 21"
      >
        <div className="space-y-4 text-sm text-ink-secondary leading-relaxed">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-1.5">
              <p className="font-bold text-ink">Pure ALOHA</p>
              <MathTex tex="S = G e^{-2G}" display />
              <p className="text-xs">
                Send whenever a frame arrives. Vulnerable period is <MathTex tex="2T_f" /> because any overlap ruins both frames. Peaks at <strong>18.4%</strong> (<MathTex tex="1/(2e)" />) when <MathTex tex="G = 0.5" />.
              </p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-1.5">
              <p className="font-bold text-ink">Slotted ALOHA</p>
              <MathTex tex="S = G e^{-G}" display />
              <p className="text-xs">
                Stations only start at slot boundaries. Vulnerable period drops in half to <MathTex tex="T_f" />. Peaks at <strong>36.8%</strong> (<MathTex tex="1/e" />) when <MathTex tex="G = 1" />.
              </p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-1.5">
              <p className="font-bold text-ink">Stability Issue</p>
              <p className="text-xs pt-1">
                Past the peak, higher load <MathTex tex="G" /> causes more collisions, which generates more retransmissions, which pushes <MathTex tex="G" /> even higher and drives throughput <MathTex tex="S" /> toward zero while delay blows up.
              </p>
            </div>
          </div>

          <Callout variant="intuition" title="Reservation MAC Derivation Playbook (2020, 2024, 2025 Finals)">
            <p>
              Each cycle has <MathTex tex="M" /> reservation mini-slots of length <MathTex tex="T_m" /> followed by <MathTex tex="D" /> data slots of length <MathTex tex="T_D" />, so cycle length is <MathTex tex="M T_m + D T_D" />.
            </p>
            <MathTex tex="\eta_{\max} = \frac{D \cdot T_D}{M T_m + D T_D} \qquad \eta_{\text{actual}} = \frac{\min(\text{expected successes},\, D) \cdot T_D}{M T_m + D T_D}" display />
            <p>
              For dedicated mini-slots with request probability <MathTex tex="p" />, expected successes equal <MathTex tex="Mp" />. For slotted ALOHA mini-slots, at most <MathTex tex="M/e" /> requests succeed per cycle. Set <MathTex tex="D" /> equal to expected successes so neither mini-slots nor data slots bottleneck the cycle.
            </p>
          </Callout>
        </div>
      </SectionCard>

      {/* CSMA & CSMA-CD */}
      <SectionCard
        title="CSMA, CSMA-CD & The 'a' Parameter"
        subtitle="Listen before sending (CSMA), listen while sending (CSMA-CD), and why high data rates shrink cable length."
        starred
        badge="Lectures 15, 19"
        rightSlot={<MasteryToggle topicId="dk-csma-cd" />}
      >
        <div className="space-y-4 text-sm text-ink-secondary leading-relaxed">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
              <p className="font-bold text-ink">The a Parameter (Memorize)</p>
              <MathTex tex="a = \frac{t_{\text{prop}}}{L / R} = \frac{d / v}{L / R} = \frac{R d}{v L}" display />
              <p className="text-xs">
                Small <MathTex tex="a" /> means your signal reaches everyone long before your frame finishes, so carrier sensing works well. When <MathTex tex="R" /> increases (say 10 Mbps to 1 Gbps), <MathTex tex="L/R" /> shrinks, <MathTex tex="a" /> grows, and CSMA-CD efficiency <MathTex tex="\rho_{\max} = 1/(1+(2e+1)a)" /> drops unless you shorten the cable <MathTex tex="d" /> or enlarge the frame <MathTex tex="L" />.
              </p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
              <p className="font-bold text-ink">Minimum Frame Size &amp; Backoff</p>
              <MathTex tex="L_{\min} \ge 2 t_{\text{prop}} R" display />
              <p className="text-xs">
                A sender must still be transmitting when a collision wave returns from the far end (<MathTex tex="2t_{\text{prop}}" /> worst case). After the <MathTex tex="k" />-th collision, truncated binary exponential backoff picks a random wait from <MathTex tex="\{0, 1, \dots, 2^{\min(k,10)}-1\}" /> slots. Under heavy load this favors new arrivals over stations that already collided (capture effect).
              </p>
            </div>
          </div>

          <Callout variant="trap" title="Why CSMA-CD Does Not Work in Wireless (802.11)">
            <p>
              1. A wireless radio cannot receive while transmitting because its own outgoing signal drowns out any weak incoming signal from another node.
            </p>
            <p>
              2. Even if it could listen, the <strong>hidden terminal problem</strong> means two senders out of range of each other can both collide at the receiver without ever hearing each other.
            </p>
          </Callout>
        </div>
      </SectionCard>

      {/* Ethernet & 802.11 WLAN */}
      <SectionCard
        title="Ethernet (Hubs vs Switches) & 802.11 WLAN"
        subtitle="Concept bank questions from FinalReview.pdf."
        badge="Lectures 19, 20"
        rightSlot={<MasteryToggle topicId="dk-eth-wlan" />}
      >
        <div className="grid gap-3 md:grid-cols-2 text-sm text-ink-secondary leading-relaxed">
          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
            <p className="font-bold text-ink">Hubs vs Switches</p>
            <ul className="list-disc pl-4 space-y-1 text-xs">
              <li><strong>Hub (Layer 1 repeater):</strong> copies every bit out of every port. All hosts share one collision domain and one bandwidth pool, so CSMA-CD is required.</li>
              <li><strong>Switch (Layer 2 bridge):</strong> reads destination MAC addresses, buffers frames, and forwards only to the target port. Every link is its own collision domain and can run full-duplex with zero collisions.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
            <p className="font-bold text-ink">802.11 DCF, RTS/CTS, IFS &amp; NAV</p>
            <ul className="list-disc pl-4 space-y-1 text-xs">
              <li><strong>IFS priority:</strong> SIFS (shortest: ACKs, CTS) beats PIFS (PCF polling) which beats DIFS (regular DCF data). Shorter wait = higher priority.</li>
              <li><strong>RTS/CTS:</strong> short control handshake reserves the channel around the receiver to fight hidden terminals. Worth the overhead only when data frames are much longer than RTS/CTS.</li>
              <li><strong>Virtual Carrier Sensing (NAV):</strong> RTS, CTS, and DATA headers carry a duration value. Overhearing nodes set their Network Allocation Vector countdown timer and stay silent without even checking the radio channel.</li>
            </ul>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
