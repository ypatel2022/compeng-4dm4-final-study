"use client";

import React, { useState } from "react";
import { MathTex } from "@/components/ui/Math";

type ArqTab = "calc" | "drop";
type ArqProto = "sw" | "gbn" | "sr";

export function ArqLab() {
  const [tab, setTab] = useState<ArqTab>("calc");

  // Calculator params
  const [frameBits, setFrameBits] = useState(8000);
  const [ackBits, setAckBits] = useState(200);
  const [rateMbps, setRateMbps] = useState(10);
  const [tPropMs, setTPropMs] = useState(5);
  const [berExp, setBerExp] = useState(-5); // 10^berExp, or -9 for ~0
  const [windowW, setWindowW] = useState(16);

  // Drop trace params
  const [proto, setProto] = useState<ArqProto>("gbn");
  const [droppedFrame, setDroppedFrame] = useState<number>(2);

  const ber = berExp <= -8 ? 0 : Math.pow(10, berExp);
  const tfMs = (frameBits / (rateMbps * 1e6)) * 1000;
  const tackMs = (ackBits / (rateMbps * 1e6)) * 1000;
  const aVal = tPropMs / tfMs;
  const rttOverTf = (2 * tPropMs + tackMs) / tfMs;
  const minWindowPipe = Math.ceil(1 + rttOverTf);

  const pDataOk = Math.pow(1 - ber, frameBits);
  const pAckOk = Math.pow(1 - ber, ackBits);
  const pf = 1 - pDataOk * pAckOk; // probability of timeout / retransmission

  // Standard 4DK4 efficiency formulas (idealized T_timeout = t_f + 2 t_prop + t_ack)
  const swEff = (1 - pf) / (1 + rttOverTf);
  const gbnNoErr = Math.min(1, windowW / (1 + rttOverTf));
  const gbnEff = (1 - pf) / (1 + pf * Math.max(windowW - 1, rttOverTf));
  const gbnFinal = Math.min(gbnNoErr, gbnEff);
  const srNoErr = Math.min(1, windowW / (1 + rttOverTf));
  const srFinal = srNoErr * (1 - pf);

  const seqBitsGbn = Math.ceil(Math.log2(windowW + 1));
  const seqBitsSr = Math.ceil(Math.log2(2 * windowW));

  const applyPreset = (name: "satellite" | "lan" | "noisy") => {
    if (name === "satellite") {
      setFrameBits(8000);
      setAckBits(200);
      setRateMbps(10);
      setTPropMs(125);
      setBerExp(-6);
      setWindowW(32);
    } else if (name === "lan") {
      setFrameBits(12000);
      setAckBits(200);
      setRateMbps(100);
      setTPropMs(0.05);
      setBerExp(-9);
      setWindowW(4);
    } else {
      setFrameBits(8000);
      setAckBits(200);
      setRateMbps(10);
      setTPropMs(2);
      setBerExp(-4);
      setWindowW(8);
    }
  };

  // Frame-drop trace (Frames 0..5, Window = 4)
  const dropWin = 4;
  const frames = [0, 1, 2, 3, 4, 5];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("calc")}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "calc"
              ? "border-teal-500 bg-teal-50 text-teal-900"
              : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
          }`}
        >
          ARQ Efficiency & Window Lab
        </button>
        <button
          type="button"
          onClick={() => setTab("drop")}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "drop"
              ? "border-teal-500 bg-teal-50 text-teal-900"
              : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
          }`}
        >
          Frame-Drop Visual Trace (S&W vs GBN vs SR)
        </button>
      </div>

      {tab === "calc" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-ink-secondary">Exam presets:</span>
            <button type="button" onClick={() => applyPreset("satellite")} className="rounded-md border border-border-strong bg-surface px-2.5 py-1 font-semibold hover:bg-subtle cursor-pointer">
              Satellite Link (high a)
            </button>
            <button type="button" onClick={() => applyPreset("lan")} className="rounded-md border border-border-strong bg-surface px-2.5 py-1 font-semibold hover:bg-subtle cursor-pointer">
              Fast LAN (low a)
            </button>
            <button type="button" onClick={() => applyPreset("noisy")} className="rounded-md border border-border-strong bg-surface px-2.5 py-1 font-semibold hover:bg-subtle cursor-pointer">
              Noisy Channel (high BER)
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">Frame size L = <strong className="font-mono">{frameBits} bits</strong></span>
              <input type="range" min={1000} max={24000} step={500} value={frameBits} onChange={(e) => setFrameBits(Number(e.target.value))} className="w-full accent-teal-600" />
            </label>
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">Rate R = <strong className="font-mono">{rateMbps} Mbps</strong></span>
              <input type="range" min={1} max={100} step={1} value={rateMbps} onChange={(e) => setRateMbps(Number(e.target.value))} className="w-full accent-teal-600" />
            </label>
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">One-way t_prop = <strong className="font-mono">{tPropMs} ms</strong></span>
              <input type="range" min={0.05} max={150} step={0.5} value={tPropMs} onChange={(e) => setTPropMs(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">
                Bit error rate p = <strong className="font-mono">{ber === 0 ? "0 (error-free)" : `10^${berExp}`}</strong>
              </span>
              <input type="range" min={-9} max={-3} step={1} value={berExp} onChange={(e) => setBerExp(Number(e.target.value))} className="w-full accent-rose-600" />
            </label>
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">Send window W = <strong className="font-mono">{windowW}</strong></span>
              <input type="range" min={1} max={128} step={1} value={windowW} onChange={(e) => setWindowW(Number(e.target.value))} className="w-full accent-blue-600" />
            </label>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-3 flex flex-col justify-center">
              <span className="text-ink-muted">Key ratios</span>
              <span className="font-mono font-bold text-ink">
                t_f = {tfMs.toFixed(2)} ms · a = {aVal.toFixed(2)}
              </span>
              <span className="font-mono text-[11px] text-rose-700">
                P(timeout) = {(pf * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Efficiency comparison */}
          <div className="rounded-xl border border-border-default bg-surface p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Channel Efficiency Comparison</p>
            {[
              { name: "Stop-and-Wait", val: swEff, color: "bg-rose-500", detail: "1 frame per RTT" },
              { name: `Go-Back-N (W=${windowW})`, val: gbnFinal, color: "bg-amber-500", detail: `Needs m ≥ ${seqBitsGbn} seq bits (W ≤ 2^m − 1)` },
              { name: `Selective Repeat (W=${windowW})`, val: srFinal, color: "bg-emerald-600", detail: `Needs m ≥ ${seqBitsSr} seq bits (W ≤ 2^(m−1))` },
            ].map((row) => (
              <div key={row.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-ink">{row.name}</span>
                  <span className="font-mono text-ink-secondary">
                    {row.detail} · <strong className="text-ink">{(row.val * 100).toFixed(1)}%</strong>
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-border-default overflow-hidden">
                  <div className={`h-full rounded-full ${row.color} transition-all duration-200`} style={{ width: `${Math.min(100, row.val * 100)}%` }} />
                </div>
              </div>
            ))}
            <p className="text-xs text-ink-secondary pt-1">
              To keep the link busy without errors, choose <MathTex tex={`W \\ge 1 + 2a \\approx ${minWindowPipe}`} />.
              {swEff < 0.25 ? " Stop-and-Wait wastes most of the link waiting on propagation delay." : " With a small a parameter, even Stop-and-Wait stays usable."}
            </p>
          </div>
        </div>
      )}

      {tab === "drop" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex gap-1.5">
              {[
                { id: "sw", label: "Stop-and-Wait (W=1)" },
                { id: "gbn", label: "Go-Back-N (W=4)" },
                { id: "sr", label: "Selective Repeat (W=4)" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProto(p.id as ArqProto)}
                  className={`rounded-md border px-2.5 py-1 font-bold cursor-pointer ${
                    proto === p.id
                      ? "border-teal-500 bg-teal-50 text-teal-900"
                      : "border-border-default bg-surface text-ink-secondary"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <span className="text-ink-secondary">Click a frame to drop it:</span>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {frames.map((f) => {
              const isDropped = f === droppedFrame;
              const isAfterInWin = proto !== "sw" && f > droppedFrame && f < droppedFrame + dropWin;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setDroppedFrame(f)}
                  className={`rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                    isDropped
                      ? "border-rose-500 bg-rose-50 text-rose-900"
                      : isAfterInWin && proto === "gbn"
                        ? "border-amber-400 bg-amber-50 text-amber-900"
                        : isAfterInWin && proto === "sr"
                          ? "border-blue-400 bg-blue-50 text-blue-900"
                          : "border-emerald-300 bg-emerald-50/60 text-emerald-900"
                  }`}
                >
                  <p className="font-mono text-sm font-extrabold">F{f}</p>
                  <p className="text-[10px] font-semibold mt-1">
                    {isDropped
                      ? "DROPPED"
                      : proto === "sw" && f > droppedFrame
                        ? "Waits"
                        : isAfterInWin && proto === "gbn"
                          ? "Discarded"
                          : isAfterInWin && proto === "sr"
                            ? "Buffered"
                            : "OK"}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 text-xs space-y-1.5 text-ink-secondary">
            {proto === "sw" && (
              <p>
                <strong className="text-ink">Stop-and-Wait:</strong> Sender sends <span className="font-mono">F{droppedFrame}</span> and sits idle waiting for its ACK. On timeout, it retransmits only <span className="font-mono">F{droppedFrame}</span>. Frames after it were never sent yet.
              </p>
            )}
            {proto === "gbn" && (
              <p>
                <strong className="text-ink">Go-Back-N (W = 4):</strong> Receiver expects <span className="font-mono">R_next = {droppedFrame}</span>. Every out-of-order frame that arrives after it ({frames.filter((x) => x > droppedFrame && x < droppedFrame + dropWin).map((x) => `F${x}`).join(", ") || "none"}) is <strong>discarded</strong> without buffering. When <span className="font-mono">F{droppedFrame}</span> times out, the sender goes back and retransmits the entire window starting from <span className="font-mono">F{droppedFrame}</span>.
              </p>
            )}
            {proto === "sr" && (
              <p>
                <strong className="text-ink">Selective Repeat (W = 4):</strong> Receiver stores out-of-order frames ({frames.filter((x) => x > droppedFrame && x < droppedFrame + dropWin).map((x) => `F${x}`).join(", ") || "none"}) in its receive buffer and ACKs each one individually. On timeout, the sender retransmits <strong>only <span className="font-mono">F{droppedFrame}</span></strong>, and the receiver then delivers the buffered run in order.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
