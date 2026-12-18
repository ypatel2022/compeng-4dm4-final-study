"use client";

import React from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { MathTex } from "@/components/ui/Math";
import { TcpRenoLab } from "@/components/labs/4dk/TcpRenoLab";

export default function TcpNatPage4dk() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-blue-700">
            COMPENG 4DK4 · High Priority (★★) + New Review Topic
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            TCP Reno, RTT Estimation &amp; NAT / Port Forwarding
          </h1>
          <p className="text-sm text-ink-secondary max-w-2xl">
            Slow start, congestion avoidance, 3 duplicate ACKs vs timeout, RTT timeout estimation (2024 Q6), plus NAT, IP masquerading, and port forwarding.
          </p>
        </div>
        <Link
          href="/watch-4dk"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink hover:bg-subtle"
        >
          <PlayCircle className="h-3.5 w-3.5 text-teal-700" /> Watch Nov 26–Dec 7 lectures
        </Link>
      </header>

      <SectionCard
        title="Interactive TCP Reno, RTT & NAT Lab"
        subtitle="Step through Slow Start, Fast Recovery, Timeouts, EWMA RTT calculations, and multi-device NAT port mapping."
        starred
        badge="2024 Q6 · 2026 Review List"
        rightSlot={<MasteryToggle topicId="dk-tcp-reno" />}
      >
        <TcpRenoLab />
      </SectionCard>

      <SectionCard
        title="TCP Reno Rules (All 17 Review Questions Covered)"
        subtitle="What changes cwnd, what changes ssthresh, and how flow control differs from congestion control."
        badge="Lecture 27"
      >
        <div className="space-y-4 text-sm text-ink-secondary leading-relaxed">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
              <p className="font-bold text-ink">Flow Control vs Congestion Control</p>
              <ul className="list-disc pl-4 space-y-1 text-xs">
                <li><strong>Flow control (rwnd / advertised window):</strong> protects the <em>receiver</em> from buffer overflow. The receiver puts its remaining buffer space in every ACK header.</li>
                <li><strong>Congestion control (cwnd):</strong> protects the <em>network</em> (routers) from overload. Sender caps in-flight data at <MathTex tex="\min(\text{cwnd}, \text{rwnd})" />.</li>
                <li><strong>Byte stream:</strong> TCP numbers every <em>byte</em> (not packet). Sequence number = first byte in the segment; ACK number = next byte expected (cumulative). Initial sequence numbers are chosen randomly so stale packets from an old closed connection cannot corrupt a new one on the same ports.</li>
              </ul>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
              <p className="font-bold text-ink">3 Duplicate ACKs vs Timeout</p>
              <ul className="list-disc pl-4 space-y-1 text-xs">
                <li><strong>Why 3 dup ACKs happen:</strong> one segment was lost, so later segments still arrive and trigger the receiver to repeat the same cumulative ACK. That proves the network is still delivering packets.</li>
                <li><strong>On 3 dup ACKs (Fast Retransmit + Fast Recovery):</strong> resend the missing segment immediately without waiting for timeout, set <MathTex tex="\text{ssthresh} = \text{cwnd}/2" />, and halve <MathTex tex="\text{cwnd} = \text{ssthresh}" /> (linear growth from there).</li>
                <li><strong>On Timeout (severe congestion):</strong> set <MathTex tex="\text{ssthresh} = \text{cwnd}/2" /> and drop <MathTex tex="\text{cwnd} = 1\text{ MSS}" /> back to Slow Start.</li>
                <li><strong>Why a later cwnd peak can be higher:</strong> competing flows sharing the bottleneck link may have finished or backed off, freeing more bandwidth.</li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-4 space-y-1.5">
            <p className="font-bold text-ink">TCP RTT &amp; Timeout Estimator (Given on Formula Sheet)</p>
            <MathTex
              tex="t_{\text{RTT}}(\text{new}) = \frac{7}{8} t_{\text{RTT}}(\text{old}) + \frac{1}{8}\tau_n \qquad d_{\text{RTT}}(\text{new}) = \frac{3}{4} d_{\text{RTT}}(\text{old}) + \frac{1}{4}|\tau_n - t_{\text{RTT}}| \qquad t_{\text{out}} = t_{\text{RTT}} + 4 d_{\text{RTT}}"
              display
            />
            <p className="text-xs text-ink-secondary">
              Setting a fixed timeout fails because Internet paths change delay with queueing and routing. The <MathTex tex="4 d_{\text{RTT}}" /> margin adds extra safety when RTT varies wildly so TCP avoids false timeouts.
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="NAT, IP Masquerading & Port Forwarding"
        subtitle="New in 2026 with 4 dedicated questions on Prof. Zhao's Final Review list."
        badge="Lecture 31"
        rightSlot={<MasteryToggle topicId="dk-nat-port" />}
      >
        <div className="space-y-3 text-sm text-ink-secondary leading-relaxed">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-1.5">
              <p className="font-bold text-ink">Basic NAT (Pool of Public IPs)</p>
              <p className="text-xs">
                Internal hosts use private IPv4 addresses (like <span className="font-mono">192.168.x.x</span> or <span className="font-mono">10.x.x.x</span>) that public routers drop. The NAT router replaces the private source IP with an unused IP from its public pool, saves the mapping, and translates replies back.
              </p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-1.5">
              <p className="font-bold text-ink">IP Masquerading (PAT / NAPT)</p>
              <p className="text-xs">
                Many private devices share <strong>one</strong> public IP address. The router rewrites both the source IP <em>and</em> the source port number into unique public ports. When two laptops hit the same web server, the destination port on each returning reply tells the router which private laptop owns it.
              </p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-1.5">
              <p className="font-bold text-ink">Port Forwarding</p>
              <p className="text-xs">
                Normal NAT only allows connections started from <em>inside</em> the private network. If you run a server inside your home LAN, an outside client only knows your router&apos;s public IP. A static port forwarding rule maps an incoming public port (e.g. <span className="font-mono">:8080</span>) to a fixed private <span className="font-mono">IP:port</span>.
              </p>
            </div>
          </div>

          <Callout variant="intuition" title="Why TCP 3-Way Handshake & 2·MSL TIME_WAIT Matter">
            <p>
              TCP opens with <strong>SYN → SYN-ACK → ACK</strong> so both sides sync initial sequence numbers. Closing sends <strong>FIN / ACK</strong> in each direction; the side that closes last waits <strong>2 × MSL</strong> before reusing the port pair so delayed stray segments from the old connection die out before a new connection uses the same socket.
            </p>
          </Callout>
        </div>
      </SectionCard>
    </div>
  );
}
