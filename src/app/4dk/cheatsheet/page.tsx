"use client";

import React from "react";
import { SectionCard } from "@/components/ui/SectionCard";
import { MathTex } from "@/components/ui/Math";

export default function Cheatsheet4dkPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-teal-700">
          COMPENG 4DK4 · Quick Reference
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          Formula Sheet vs Must Memorize
        </h1>
        <p className="text-sm text-ink-secondary">
          Exact 2026 handed-out formula sheet on the left, plus every high-yield formula you must remember by heart.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Given on the 2026 Formula Sheet" badge="HANDED OUT">
          <div className="space-y-3 text-xs text-ink-secondary">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-3">
              <p className="font-bold text-ink mb-1">Light Speed &amp; Erlang-B</p>
              <MathTex tex="C = 2 \times 10^8\text{ m/s}" display />
              <MathTex tex="P_b = \frac{A^c / c!}{\sum_{i=0}^{c} A^i / i!}" display />
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-3">
              <p className="font-bold text-ink mb-1">MAC Protocols</p>
              <MathTex tex="S = G e^{-2G} \text{ (Pure ALOHA)} \qquad S = G e^{-G} \text{ (Slotted ALOHA)}" display />
              <MathTex tex="S = \frac{G e^{-aG}}{G(1 + 2a) + e^{-aG}} \text{ (Non-persistent CSMA)}" display />
              <MathTex tex="\rho_{\max} = \frac{1}{1 + (2e+1)a} = \frac{1}{1 + (2e+1)\frac{R d}{v L}} \text{ (CSMA-CD)}" display />
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-3">
              <p className="font-bold text-ink mb-1">Classful Leading Bits &amp; TCP RTT</p>
              <p className="font-mono text-ink mb-1">Class A: 0 · Class B: 10 · Class C: 110</p>
              <MathTex tex="t_{\text{RTT}}(\text{new}) = \frac{7}{8} t_{\text{RTT}}(\text{old}) + \frac{1}{8}\tau_n" display />
              <MathTex tex="d_{\text{RTT}}(\text{new}) = \frac{3}{4} d_{\text{RTT}}(\text{old}) + \frac{1}{4}|\tau_n - t_{\text{RTT}}| \qquad t_{\text{out}} = t_{\text{RTT}} + 4 d_{\text{RTT}}" display />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="NOT on the Sheet — Memorize Cold" badge="MUST KNOW" starred>
          <div className="space-y-3 text-xs text-ink-secondary">
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 space-y-1">
              <p className="font-bold text-rose-900">MAC Peaks, a Parameter &amp; Min Frame</p>
              <MathTex tex="a = \frac{t_{\text{prop}}}{L/R} \qquad L_{\min} \ge 2 t_{\text{prop}} R" display />
              <p className="text-rose-950">
                Pure ALOHA peak: <strong>18.4%</strong> at <MathTex tex="G = 0.5" />. Slotted ALOHA peak: <strong>36.8%</strong> at <MathTex tex="G = 1" />.
              </p>
              <MathTex tex="\eta_{\text{res}} = \frac{\min(M/e,\, D)\, T_D}{M T_m + D T_D} \quad (\text{or } \min(Mp, D))" display />
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 space-y-1">
              <p className="font-bold text-amber-950">ARQ Efficiency, BER &amp; Windows</p>
              <MathTex tex="P(\text{frame OK}) = (1-p)^n \qquad P(\text{timeout}) = 1 - (1-p)^{n_p}(1-p)^{n_a}" display />
              <MathTex tex="\eta_{\text{SW}} = \frac{1-P_f}{1+2a} \qquad W_{\text{pipe}} \ge 1 + 2a" display />
              <MathTex tex="\text{GBN: } W_s \le 2^m - 1 \qquad \text{SR: } W_s, W_r \le 2^{m-1}" display />
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 space-y-1">
              <p className="font-bold text-blue-950">Subnetting &amp; TCP Reno</p>
              <p className="text-blue-950">
                Usable hosts = <MathTex tex="2^h - 2" />. Allocate largest subnet first. Bridge = transparent MACs; Router = rewrites MACs, keeps IPs.
              </p>
              <p className="text-blue-950">
                TCP Reno: <strong>3 dup ACKs</strong> → <MathTex tex="\text{ssthresh}=\text{cwnd}/2,\; \text{cwnd}=\text{ssthresh}" />. <strong>Timeout</strong> → <MathTex tex="\text{ssthresh}=\text{cwnd}/2,\; \text{cwnd}=1" />.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="8 Repeating Final Exam Playbooks">
        <ol className="list-decimal pl-5 space-y-2 text-xs text-ink-secondary leading-relaxed">
          <li><strong>Reservation MAC throughput:</strong> write cycle = <MathTex tex="M T_m + D T_D" />, find expected successful requests (<MathTex tex="Mp" /> or <MathTex tex="M/e" />), put <MathTex tex="\min(\text{requests}, D) T_D" /> on top, set <MathTex tex="D^* = \text{requests}" />.</li>
          <li><strong>Bus timing diagram (ALOHA vs CSMA vs CSMA-CD):</strong> draw diagonal wavefronts at slope <MathTex tex="\tau" />. CSMA defers if busy at arrival; CSMA-CD aborts at <MathTex tex="t + \tau" /> on collision.</li>
          <li><strong>Whose MAC address?:</strong> apply sender&apos;s own netmask to Dst IP. Same subnet → ARP for Dst MAC. Different subnet → Gateway MAC. Bridge keeps MACs; Router swaps MACs.</li>
          <li><strong>Subnetting a /24:</strong> sort subnets largest-to-smallest, pick smallest <MathTex tex="h" /> with <MathTex tex="2^h - 2 \ge \text{hosts}" />, prefix = <MathTex tex="32 - h" />, check aligned boundaries.</li>
          <li><strong>Routing table lookup:</strong> AND destination IP with every mask, pick longest matching prefix. Check <span className="font-mono">G</span> flag (indirect via gateway) vs direct <span className="font-mono">I/F</span>.</li>
          <li><strong>ARQ suitability:</strong> compute <MathTex tex="a = t_{\text{prop}}/t_f" /> and <MathTex tex="\eta_{\text{SW}} \approx (1-P_f)/(1+2a)" />. If <MathTex tex="a" /> is large, switch to GBN/SR with <MathTex tex="W \ge 1 + 2a" />.</li>
          <li><strong>TCP cwnd graph:</strong> exponential climb = Slow Start; linear +1/RTT = Congestion Avoidance; halve = 3 dup ACKs; drop to 1 = Timeout; higher later peak = competing flows left.</li>
          <li><strong>Spanning Tree &amp; NAT:</strong> lowest Bridge ID = Root Bridge; shortest path port = Root Port. NAT masquerading rewrites source IP + port so one public IP serves many private devices.</li>
        </ol>
      </SectionCard>
    </div>
  );
}
