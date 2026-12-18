"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";

type TcpTab = "reno" | "rtt" | "nat";

interface CwndPoint {
  rtt: number;
  cwnd: number;
  ssthresh: number;
  event: string;
}

interface RttSample {
  n: number;
  tau: number;
  tRtt: number;
  dRtt: number;
  tOut: number;
}

interface NatRow {
  privateIp: string;
  privatePort: number;
  publicPort: number;
  remote: string;
  note: string;
}

const INITIAL_CWND: CwndPoint[] = [{ rtt: 0, cwnd: 1, ssthresh: 16, event: "Start: Slow Start (cwnd = 1, ssthresh = 16)" }];

export function TcpRenoLab() {
  const [tab, setTab] = useState<TcpTab>("reno");

  // Tab 1: TCP Reno stepper
  const [history, setHistory] = useState<CwndPoint[]>(INITIAL_CWND);

  // Tab 2: RTT estimator (alpha = 7/8, beta = 3/4)
  const [rttRows, setRttRows] = useState<RttSample[]>([
    { n: 0, tau: 100, tRtt: 100, dRtt: 10, tOut: 140 },
  ]);
  const [nextTau, setNextTau] = useState<number>(120);

  // Tab 3: NAT / Masquerading / Port Forwarding
  const [natTable, setNatTable] = useState<NatRow[]>([
    {
      privateIp: "192.168.1.50",
      privatePort: 8080,
      publicPort: 8080,
      remote: "Any (Static Port Forward)",
      note: "Static rule: lets external users reach an internal home server",
    },
  ]);
  const [natLog, setNatLog] = useState<string>(
    "Click a device below to send a packet through the NAT router (public IP 203.0.113.5)."
  );

  // --- TCP Reno actions ---
  const latest = history[history.length - 1];
  const inSlowStart = latest.cwnd < latest.ssthresh;

  const stepAck = () => {
    const nextRtt = latest.rtt + 1;
    let nextCwnd: number;
    let label: string;
    if (latest.cwnd < latest.ssthresh) {
      nextCwnd = Math.min(latest.ssthresh, latest.cwnd * 2);
      label = `RTT ${nextRtt}: Slow Start (doubled to ${nextCwnd} MSS)`;
    } else {
      nextCwnd = latest.cwnd + 1;
      label = `RTT ${nextRtt}: Congestion Avoidance (+1 to ${nextCwnd} MSS)`;
    }
    setHistory((prev) => [...prev.slice(-17), { rtt: nextRtt, cwnd: nextCwnd, ssthresh: latest.ssthresh, event: label }]);
  };

  const triggerDupAcks = () => {
    const nextRtt = latest.rtt + 1;
    const newThresh = Math.max(2, Math.floor(latest.cwnd / 2));
    const newCwnd = newThresh;
    setHistory((prev) => [
      ...prev.slice(-17),
      {
        rtt: nextRtt,
        cwnd: newCwnd,
        ssthresh: newThresh,
        event: `RTT ${nextRtt}: 3 Dup ACKs → Fast Retransmit & Recovery (ssthresh = ${newThresh}, cwnd = ${newCwnd})`,
      },
    ]);
  };

  const triggerTimeout = () => {
    const nextRtt = latest.rtt + 1;
    const newThresh = Math.max(2, Math.floor(latest.cwnd / 2));
    setHistory((prev) => [
      ...prev.slice(-17),
      {
        rtt: nextRtt,
        cwnd: 1,
        ssthresh: newThresh,
        event: `RTT ${nextRtt}: Timeout → ssthresh = ${newThresh}, cwnd reset to 1 MSS (Slow Start)`,
      },
    ]);
  };

  // --- RTT estimator action ---
  const addRttSample = (tauVal: number) => {
    const prev = rttRows[rttRows.length - 1];
    const tRttNew = (7 / 8) * prev.tRtt + (1 / 8) * tauVal;
    const dRttNew = (3 / 4) * prev.dRtt + (1 / 4) * Math.abs(tauVal - prev.tRtt);
    const tOutNew = tRttNew + 4 * dRttNew;
    setRttRows((r) => [...r.slice(-7), { n: prev.n + 1, tau: tauVal, tRtt: tRttNew, dRtt: dRttNew, tOut: tOutNew }]);
  };

  // --- NAT actions ---
  const sendFromHost = (hostNum: 1 | 2) => {
    const privIp = hostNum === 1 ? "192.168.1.10" : "192.168.1.11";
    const privPort = 54321; // deliberately identical local port!
    const existing = natTable.find((r) => r.privateIp === privIp && r.privatePort === privPort);
    if (existing) {
      setNatLog(
        `Laptop ${hostNum} (${privIp}:${privPort}) reuses mapped public port 203.0.113.5:${existing.publicPort} → 93.184.216.34:443. Reply returns to :${existing.publicPort}, router looks up table and forwards back to ${privIp}:${privPort}.`
      );
      return;
    }
    const pubPort = hostNum === 1 ? 61001 : 61002;
    setNatTable((prev) => [
      ...prev,
      {
        privateIp: privIp,
        privatePort: privPort,
        publicPort: pubPort,
        remote: "93.184.216.34:443",
        note: `Masqueraded Laptop ${hostNum} (same local port 54321!)`,
      },
    ]);
    setNatLog(
      `Laptop ${hostNum} sent ${privIp}:54321 → 93.184.216.34:443. Router rewrote source to 203.0.113.5:${pubPort}. When the server replies to :${pubPort}, the NAT table tells the router it belongs to Laptop ${hostNum}.`
    );
  };

  // SVG scaling for cwnd plot
  const maxCwnd = Math.max(20, ...history.map((h) => Math.max(h.cwnd, h.ssthresh))) + 2;
  const maxRtt = Math.max(10, history[history.length - 1].rtt);
  const w = 520;
  const h = 190;
  const padL = 38;
  const padB = 26;
  const padT = 14;
  const padR = 16;
  const toX = (r: number) => padL + (r / maxRtt) * (w - padL - padR);
  const toY = (c: number) => padT + (1 - c / maxCwnd) * (h - padT - padB);
  const cwndPath = history.map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.rtt).toFixed(1)},${toY(p.cwnd).toFixed(1)}`).join(" ");
  const threshPath = history.map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.rtt).toFixed(1)},${toY(p.ssthresh).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "reno", label: "TCP Reno cwnd Simulator (2024 Q6)" },
          { id: "rtt", label: "RTT & Timeout Calculator" },
          { id: "nat", label: "NAT, Masquerading & Port Forwarding" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TcpTab)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              tab === t.id
                ? "border-blue-500 bg-blue-50 text-blue-900"
                : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "reno" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={stepAck}
              className="rounded-lg bg-emerald-600 text-white px-3 py-1.5 font-bold hover:bg-emerald-700 cursor-pointer"
            >
              +1 RTT (ACKs OK)
            </button>
            <button
              type="button"
              onClick={triggerDupAcks}
              className="rounded-lg bg-amber-500 text-zinc-950 px-3 py-1.5 font-bold hover:bg-amber-400 cursor-pointer"
            >
              3 Dup ACKs (Fast Recovery)
            </button>
            <button
              type="button"
              onClick={triggerTimeout}
              className="rounded-lg bg-rose-600 text-white px-3 py-1.5 font-bold hover:bg-rose-700 cursor-pointer"
            >
              Timeout (Drop to 1 MSS)
            </button>
            <button
              type="button"
              onClick={() => setHistory(INITIAL_CWND)}
              className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 font-semibold text-ink-secondary hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-3 text-xs font-mono">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-3">
              <p className="text-[11px] text-ink-muted">Current cwnd</p>
              <p className="text-lg font-extrabold text-blue-700">{latest.cwnd} MSS</p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-3">
              <p className="text-[11px] text-ink-muted">ssthresh</p>
              <p className="text-lg font-extrabold text-amber-700">{latest.ssthresh} MSS</p>
            </div>
            <div className="rounded-xl border border-border-default bg-subtle/40 p-3">
              <p className="text-[11px] text-ink-muted">Phase</p>
              <p className="text-sm font-extrabold text-ink mt-1">
                {inSlowStart ? "Slow Start (×2 / RTT)" : "Congestion Avoidance (+1 / RTT)"}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-3 overflow-x-auto">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-2xl mx-auto h-auto">
              {[0, 8, 16, 24].filter((v) => v <= maxCwnd).map((v) => (
                <g key={v}>
                  <line x1={padL} x2={w - padR} y1={toY(v)} y2={toY(v)} stroke="currentColor" className="text-border-default" strokeDasharray="3 3" />
                  <text x={padL - 6} y={toY(v) + 3} textAnchor="end" className="fill-ink-muted text-[10px] font-mono">{v}</text>
                </g>
              ))}
              <path d={threshPath} fill="none" stroke="#d97706" strokeWidth={2} strokeDasharray="5 4" />
              <path d={cwndPath} fill="none" stroke="#2563eb" strokeWidth={2.5} />
              {history.map((p, i) => (
                <circle key={i} cx={toX(p.rtt)} cy={toY(p.cwnd)} r={3.5} fill="#2563eb" />
              ))}
            </svg>
            <p className="text-xs font-mono text-ink-secondary mt-2 text-center">{latest.event}</p>
          </div>
        </div>
      )}

      {tab === "rtt" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-2">
              <span className="font-semibold">Measured sample τ_n (ms):</span>
              <input
                type="number"
                min={10}
                max={1000}
                value={nextTau}
                onChange={(e) => setNextTau(Number(e.target.value))}
                className="w-20 rounded-md border border-border-strong bg-surface px-2 py-1 font-mono font-bold text-ink"
              />
            </label>
            <button
              type="button"
              onClick={() => addRttSample(nextTau)}
              className="rounded-lg bg-blue-600 text-white px-3 py-1.5 font-bold hover:bg-blue-700 cursor-pointer"
            >
              Add Sample
            </button>
            <button
              type="button"
              onClick={() => addRttSample(300)}
              className="rounded-lg border border-rose-300 bg-rose-50 text-rose-800 px-2.5 py-1.5 font-semibold cursor-pointer"
            >
              Simulate 300 ms Spike
            </button>
            <button
              type="button"
              onClick={() => setRttRows([{ n: 0, tau: 100, tRtt: 100, dRtt: 10, tOut: 140 }])}
              className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 font-semibold text-ink-secondary cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="rounded-xl border border-border-default bg-surface overflow-x-auto">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-subtle/70 border-b border-border-default text-[11px] text-ink-muted">
                <tr>
                  <th className="px-3 py-2">Step</th>
                  <th className="px-3 py-2">Sample τ_n</th>
                  <th className="px-3 py-2">t_RTT (α = 7/8)</th>
                  <th className="px-3 py-2">d_RTT (β = 3/4)</th>
                  <th className="px-3 py-2">t_out = t_RTT + 4·d_RTT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rttRows.map((r) => (
                  <tr key={r.n}>
                    <td className="px-3 py-2">{r.n === 0 ? "Init" : `#${r.n}`}</td>
                    <td className="px-3 py-2">{r.tau.toFixed(1)} ms</td>
                    <td className="px-3 py-2 text-blue-700 font-bold">{r.tRtt.toFixed(2)} ms</td>
                    <td className="px-3 py-2 text-amber-700">{r.dRtt.toFixed(2)} ms</td>
                    <td className="px-3 py-2 text-emerald-700 font-bold">{r.tOut.toFixed(2)} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "nat" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => sendFromHost(1)}
              className="rounded-lg bg-emerald-600 text-white px-3 py-1.5 font-bold hover:bg-emerald-700 cursor-pointer"
            >
              Laptop 1 (192.168.1.10:54321) → Web Server
            </button>
            <button
              type="button"
              onClick={() => sendFromHost(2)}
              className="rounded-lg bg-blue-600 text-white px-3 py-1.5 font-bold hover:bg-blue-700 cursor-pointer"
            >
              Laptop 2 (192.168.1.11:54321) → Same Web Server
            </button>
            <button
              type="button"
              onClick={() =>
                setNatLog(
                  "External client connects to 203.0.113.5:8080. The router matches its static Port Forwarding entry (:8080 → 192.168.1.50:8080) and rewrites the destination IP so the internal home server gets the packet."
                )
              }
              className="rounded-lg border border-amber-400 bg-amber-50 text-amber-950 px-3 py-1.5 font-bold cursor-pointer"
            >
              External User → Port Forward :8080
            </button>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-950">{natLog}</div>

          <div className="rounded-xl border border-border-default bg-surface overflow-x-auto">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-subtle/70 border-b border-border-default text-[11px] text-ink-muted">
                <tr>
                  <th className="px-3 py-2">Private (LAN)</th>
                  <th className="px-3 py-2">Public (Router 203.0.113.5)</th>
                  <th className="px-3 py-2">Remote Server</th>
                  <th className="px-3 py-2">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {natTable.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2">{row.privateIp}:{row.privatePort}</td>
                    <td className="px-3 py-2 text-emerald-700 font-bold">203.0.113.5:{row.publicPort}</td>
                    <td className="px-3 py-2">{row.remote}</td>
                    <td className="px-3 py-2 font-sans text-ink-secondary">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
