"use client";

import React from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { SectionCard, Callout } from "@/components/ui/SectionCard";
import { MasteryToggle } from "@/components/ui/MasteryToggle";
import { MathTex } from "@/components/ui/Math";
import { ArqLab } from "@/components/labs/4dk/ArqLab";

export default function ArqPage4dk() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-teal-700">
            COMPENG 4DK4 · Highest Priority (★★★)
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Error Control &amp; ARQ Protocols
          </h1>
          <p className="text-sm text-ink-secondary max-w-2xl">
            Stop-and-Wait, Go-Back-N, Selective Repeat efficiency with and without bit errors, window size bounds, and delay-bandwidth product (2012, 2020, 2025 finals).
          </p>
        </div>
        <Link
          href="/watch-4dk"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-bold text-ink hover:bg-subtle"
        >
          <PlayCircle className="h-3.5 w-3.5 text-teal-700" /> Watch Oct 28–29 &amp; Dec 10 lectures
        </Link>
      </header>

      <SectionCard
        title="Interactive ARQ Efficiency & Frame-Drop Lab"
        subtitle="Compare Stop-and-Wait, Go-Back-N, and Selective Repeat across link speed, distance, and bit error rate."
        starred
        badge="2012 · 2020 · 2025 Finals"
        rightSlot={<MasteryToggle topicId="dk-arq-sw" />}
      >
        <ArqLab />
      </SectionCard>

      <SectionCard
        title="Formulas to Memorize (Not on the Formula Sheet)"
        subtitle="Prof. Zhao expects these by heart for ARQ suitability and efficiency calculations."
        badge="Lectures 16, 17, 18 · Tutorial 7"
        rightSlot={<MasteryToggle topicId="dk-arq-gbn-sr" />}
      >
        <div className="space-y-4 text-sm text-ink-secondary leading-relaxed">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
              <p className="font-bold text-ink">1. Stop-and-Wait (W = 1)</p>
              <MathTex tex="\eta_{\text{SW}} = \frac{1 - P_f}{1 + 2a}" display />
              <p className="text-xs">
                Only 1-bit sequence numbers (0 and 1) are needed to distinguish a new frame from a duplicate after a lost ACK. Good only when <MathTex tex="a = t_{\text{prop}}/t_f \ll 1" />.
              </p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
              <p className="font-bold text-ink">2. Go-Back-N (W_r = 1)</p>
              <MathTex tex="W_s \le 2^m - 1" display />
              <p className="text-xs">
                Receiver only accepts <MathTex tex="R_{\text{next}}" /> and drops out-of-order frames. One lost frame forces retransmitting up to <MathTex tex="W_s" /> frames. Full utilization without errors needs <MathTex tex="W_s \ge 1 + 2a" />.
              </p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-2">
              <p className="font-bold text-ink">3. Selective Repeat</p>
              <MathTex tex="W_s,\; W_r \le 2^{m-1}" display />
              <p className="text-xs">
                Receiver buffers out-of-order frames and ACKs each individually, so only the lost frame is resent. Efficiency with errors stays <MathTex tex="\eta_{\text{SR}} = 1 - P_f" /> when <MathTex tex="W_s" /> fills the pipe.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-4 space-y-2">
            <p className="font-bold text-ink">Bit Error Rate &amp; Timeout Probability (2025 Q1 Pattern)</p>
            <MathTex tex="P(\text{data OK}) = (1 - p)^{n_p} \qquad P(\text{ACK OK}) = (1 - p)^{n_a} \qquad P(\text{timeout}) = 1 - (1-p)^{n_p}(1-p)^{n_a}" display />
            <p className="text-xs text-ink-secondary">
              Here <MathTex tex="n_p" /> is the total data frame size in bits (payload + header/CRC) and <MathTex tex="n_a" /> is the ACK frame size in bits. A timeout happens if either the data frame or its ACK has at least one bit error.
            </p>
          </div>

          <Callout variant="trap" title="Common ARQ Exam Questions (FinalReview.pdf)">
            <p>
              <strong>Why Layer 4 (TCP) still needs error control even if Layer 2 corrects every link error:</strong> Layer 2 only protects one hop. Routers can still drop packets from buffer overflow, reorder packets across different paths, or corrupt data inside router memory.
            </p>
            <p>
              <strong>Why GBN max window is 2^m − 1 (not 2^m):</strong> With <MathTex tex="W_s = 2^m" />, if all <MathTex tex="2^m" /> ACKs get lost, the sender resends frame 0 and the receiver cannot tell whether frame 0 is a duplicate or the next new window&apos;s frame 0. Selective Repeat needs <MathTex tex="W_s + W_r \le 2^m" /> (so <MathTex tex="W_s = W_r \le 2^{m-1}" />) for the same reason.
            </p>
          </Callout>
        </div>
      </SectionCard>
    </div>
  );
}
