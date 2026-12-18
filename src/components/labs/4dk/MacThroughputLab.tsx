"use client";

import React, { useMemo, useState } from "react";
import { MathTex } from "@/components/ui/Math";

type TabId = "curves" | "reservation" | "timing";

export function MacThroughputLab() {
  const [tab, setTab] = useState<TabId>("curves");

  // Tab 1: ALOHA / CSMA / CSMA-CD
  const [gLoad, setGLoad] = useState(1.0);
  const [aParam, setAParam] = useState(0.05);
  const [rateMbps, setRateMbps] = useState(10);
  const [distMeters, setDistMeters] = useState(2500);

  // Tab 2: Reservation ALOHA
  const [resMode, setResMode] = useState<"slotted" | "dedicated">("slotted");
  const [miniSlots, setMiniSlots] = useState(12);
  const [dataSlots, setDataSlots] = useState(4);
  const [ratioTmTd, setRatioTmTd] = useState(0.1);
  const [reqProb, setReqProb] = useState(0.4);

  // Tab 3: Bus Timing Diagram
  const [timingProto, setTimingProto] = useState<"aloha" | "csma" | "csmacd">("csmacd");
  const [bStart, setBStart] = useState(0.6); // in units of tau (tau = 1, Tf = 4)

  // --- Tab 1 Math ---
  const pureAloha = gLoad * Math.exp(-2 * gLoad);
  const slottedAloha = gLoad * Math.exp(-gLoad);
  const nonPersCsma = (gLoad * Math.exp(-aParam * gLoad)) / (gLoad * (1 + 2 * aParam) + Math.exp(-aParam * gLoad));
  const csmaCdRho = 1 / (1 + (2 * Math.E + 1) * aParam);

  const vLight = 2e8;
  const tPropUs = (distMeters / vLight) * 1e6;
  const rttUs = 2 * tPropUs;
  const minFrameBits = Math.ceil(2 * (distMeters / vLight) * rateMbps * 1e6);
  const minFrameBytes = Math.ceil(minFrameBits / 8);

  const curvePaths = useMemo(() => {
    const w = 520;
    const h = 210;
    const padL = 44;
    const padB = 28;
    const padT = 14;
    const padR = 16;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxG = 4.0;

    const toX = (g: number) => padL + (g / maxG) * plotW;
    const toY = (s: number) => padT + (1 - Math.min(1, Math.max(0, s))) * plotH;

    const makePath = (fn: (g: number) => number) => {
      const pts: string[] = [];
      for (let i = 0; i <= 80; i++) {
        const g = (i / 80) * maxG;
        pts.push(`${i === 0 ? "M" : "L"}${toX(g).toFixed(1)},${toY(fn(g)).toFixed(1)}`);
      }
      return pts.join(" ");
    };

    return {
      w,
      h,
      padL,
      padB,
      padT,
      plotW,
      plotH,
      toX,
      toY,
      pure: makePath((g) => g * Math.exp(-2 * g)),
      slotted: makePath((g) => g * Math.exp(-g)),
      csma: makePath((g) => (g * Math.exp(-aParam * g)) / (g * (1 + 2 * aParam) + Math.exp(-aParam * g))),
    };
  }, [aParam]);

  // --- Tab 2 Math (Reservation MAC) ---
  const expectedSuccess = resMode === "slotted" ? miniSlots / Math.E : miniSlots * reqProb;
  const usedDataSlots = Math.min(expectedSuccess, dataSlots);
  const cycleLen = miniSlots * ratioTmTd + dataSlots;
  const maxEff = dataSlots / cycleLen;
  const actualEff = usedDataSlots / cycleLen;
  const bottleneck =
    Math.abs(expectedSuccess - dataSlots) < 0.15
      ? "Balanced (near optimal)"
      : expectedSuccess < dataSlots
        ? "Mini-slot bottlenecked (data slots sit idle)"
        : "Data-slot bottlenecked (successful requests get dropped)";
  const optimalD = expectedSuccess;

  // --- Tab 3 Math (Bus Timing: tau = 1, Tf = 4) ---
  const tau = 1.0;
  const tf = 4.0;
  const bSensesBusy = timingProto !== "aloha" && bStart >= tau;
  const collisionOccurs = !bSensesBusy;
  const aDetectsAt = collisionOccurs ? bStart + tau : null;
  const bDetectsAt = collisionOccurs ? tau : null;
  const aEnd =
    !collisionOccurs
      ? tf
      : timingProto === "csmacd" && aDetectsAt !== null
        ? Math.min(tf, aDetectsAt)
        : tf;
  const bEnd =
    bSensesBusy
      ? null
      : timingProto === "csmacd" && bDetectsAt !== null
        ? Math.min(bStart + tf, Math.max(bStart, bDetectsAt))
        : bStart + tf;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "curves", label: "ALOHA / CSMA / Min Frame" },
          { id: "reservation", label: "Reservation ALOHA (2020/24/25)" },
          { id: "timing", label: "Bus Timing Diagram" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabId)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              tab === t.id
                ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                : "border-border-default bg-surface text-ink-secondary hover:bg-subtle hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "curves" && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Offered Load <MathTex tex="G" /></span>
                <span className="font-mono font-bold text-ink">{gLoad.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={4}
                step={0.05}
                value={gLoad}
                onChange={(e) => setGLoad(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="flex items-center justify-between text-xs font-semibold pt-1">
                <span>Normalized Delay <MathTex tex="a = t_{\text{prop}} / (L/R)" /></span>
                <span className="font-mono font-bold text-ink">{aParam.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={1}
                step={0.01}
                value={aParam}
                onChange={(e) => setAParam(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
              <p className="text-xs text-ink-secondary">
                Drag <MathTex tex="a" /> upward toward 1.0 to watch CSMA collapse toward ALOHA. Channel sensing only helps when propagation time is much smaller than frame transmission time (<MathTex tex="a \ll 1" />).
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                <p className="font-semibold text-rose-800">Pure ALOHA</p>
                <p className="font-mono text-xl font-extrabold text-rose-950 mt-1">{(pureAloha * 100).toFixed(1)}%</p>
                <p className="text-[11px] text-rose-800 mt-0.5">Peak 18.4% at G = 0.5</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <p className="font-semibold text-amber-800">Slotted ALOHA</p>
                <p className="font-mono text-xl font-extrabold text-amber-950 mt-1">{(slottedAloha * 100).toFixed(1)}%</p>
                <p className="text-[11px] text-amber-800 mt-0.5">Peak 36.8% at G = 1.0</p>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                <p className="font-semibold text-blue-800">Non-Pers. CSMA</p>
                <p className="font-mono text-xl font-extrabold text-blue-950 mt-1">{(nonPersCsma * 100).toFixed(1)}%</p>
                <p className="text-[11px] text-blue-800 mt-0.5">At a = {aParam.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <p className="font-semibold text-emerald-800">CSMA-CD Max ρ</p>
                <p className="font-mono text-xl font-extrabold text-emerald-950 mt-1">{(csmaCdRho * 100).toFixed(1)}%</p>
                <p className="text-[11px] text-emerald-800 mt-0.5">1 / (1 + 6.44a)</p>
              </div>
            </div>
          </div>

          {/* Live SVG Throughput Plot */}
          <div className="rounded-xl border border-border-default bg-surface p-3 overflow-x-auto">
            <svg viewBox={`0 0 ${curvePaths.w} ${curvePaths.h}`} className="w-full max-w-2xl mx-auto h-auto">
              {[0, 0.25, 0.5, 0.75, 1].map((s) => (
                <g key={s}>
                  <line
                    x1={curvePaths.padL}
                    x2={curvePaths.w - 16}
                    y1={curvePaths.toY(s)}
                    y2={curvePaths.toY(s)}
                    stroke="currentColor"
                    className="text-border-default"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={curvePaths.padL - 6}
                    y={curvePaths.toY(s) + 3}
                    textAnchor="end"
                    className="fill-ink-muted text-[10px] font-mono"
                  >
                    {(s * 100).toFixed(0)}%
                  </text>
                </g>
              ))}
              {[0, 1, 2, 3, 4].map((g) => (
                <text
                  key={g}
                  x={curvePaths.toX(g)}
                  y={curvePaths.h - 8}
                  textAnchor="middle"
                  className="fill-ink-muted text-[10px] font-mono"
                >
                  G={g}
                </text>
              ))}

              <path d={curvePaths.csma} fill="none" stroke="#2563eb" strokeWidth={2.5} />
              <path d={curvePaths.slotted} fill="none" stroke="#d97706" strokeWidth={2.5} />
              <path d={curvePaths.pure} fill="none" stroke="#e11d48" strokeWidth={2.5} />

              <line
                x1={curvePaths.toX(gLoad)}
                x2={curvePaths.toX(gLoad)}
                y1={curvePaths.padT}
                y2={curvePaths.h - curvePaths.padB}
                stroke="#10b981"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <circle cx={curvePaths.toX(gLoad)} cy={curvePaths.toY(nonPersCsma)} r={4} fill="#2563eb" />
              <circle cx={curvePaths.toX(gLoad)} cy={curvePaths.toY(slottedAloha)} r={4} fill="#d97706" />
              <circle cx={curvePaths.toX(gLoad)} cy={curvePaths.toY(pureAloha)} r={4} fill="#e11d48" />
            </svg>
            <div className="mt-2 flex flex-wrap justify-center gap-4 text-[11px] font-semibold">
              <span className="text-blue-700">● Non-persistent CSMA</span>
              <span className="text-amber-700">● Slotted ALOHA</span>
              <span className="text-rose-700">● Pure ALOHA</span>
            </div>
          </div>

          {/* CSMA-CD Min Frame Calculator */}
          <div className="rounded-xl border border-border-default bg-subtle/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-ink">CSMA-CD Minimum Frame Size Calculator</p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setRateMbps(10);
                    setDistMeters(2500);
                  }}
                  className="rounded-md border border-border-strong bg-surface px-2 py-0.5 text-[11px] font-semibold hover:bg-subtle cursor-pointer"
                >
                  10 Mbps / 2.5 km
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRateMbps(100);
                    setDistMeters(250);
                  }}
                  className="rounded-md border border-border-strong bg-surface px-2 py-0.5 text-[11px] font-semibold hover:bg-subtle cursor-pointer"
                >
                  100 Mbps / 250 m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRateMbps(1000);
                    setDistMeters(25);
                  }}
                  className="rounded-md border border-border-strong bg-surface px-2 py-0.5 text-[11px] font-semibold hover:bg-subtle cursor-pointer"
                >
                  1 Gbps / 25 m
                </button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="font-semibold text-ink-secondary">Link rate R: <strong className="font-mono text-ink">{rateMbps} Mbps</strong></span>
                <input
                  type="range"
                  min={1}
                  max={1000}
                  step={1}
                  value={rateMbps}
                  onChange={(e) => setRateMbps(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-semibold text-ink-secondary">Cable length d: <strong className="font-mono text-ink">{distMeters} m</strong></span>
                <input
                  type="range"
                  min={20}
                  max={5000}
                  step={10}
                  value={distMeters}
                  onChange={(e) => setDistMeters(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </label>
            </div>
            <div className="grid gap-2 sm:grid-cols-3 text-xs font-mono">
              <div className="rounded-lg border border-border-default bg-surface p-2.5">
                <p className="text-[11px] text-ink-muted">One-way t_prop (v = 2×10⁸)</p>
                <p className="text-sm font-bold text-ink">{tPropUs.toFixed(2)} µs</p>
              </div>
              <div className="rounded-lg border border-border-default bg-surface p-2.5">
                <p className="text-[11px] text-ink-muted">Worst-case detect (2·t_prop)</p>
                <p className="text-sm font-bold text-ink">{rttUs.toFixed(2)} µs</p>
              </div>
              <div className="rounded-lg border border-emerald-300 bg-emerald-50/70 p-2.5">
                <p className="text-[11px] text-emerald-800">Min frame L ≥ 2·t_prop·R</p>
                <p className="text-sm font-bold text-emerald-950">
                  {minFrameBits} bits ({minFrameBytes} bytes)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "reservation" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-ink-secondary">Mini-slot access mode:</span>
            <button
              type="button"
              onClick={() => setResMode("slotted")}
              className={`rounded-md border px-2.5 py-1 font-bold cursor-pointer ${
                resMode === "slotted"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                  : "border-border-default bg-surface text-ink-secondary"
              }`}
            >
              Slotted ALOHA mini-slots (max M/e)
            </button>
            <button
              type="button"
              onClick={() => setResMode("dedicated")}
              className={`rounded-md border px-2.5 py-1 font-bold cursor-pointer ${
                resMode === "dedicated"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                  : "border-border-default bg-surface text-ink-secondary"
              }`}
            >
              Dedicated mini-slots (prob p)
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">Mini-slots M = <strong className="font-mono">{miniSlots}</strong></span>
              <input type="range" min={2} max={30} value={miniSlots} onChange={(e) => setMiniSlots(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">Data slots D = <strong className="font-mono">{dataSlots}</strong></span>
              <input type="range" min={1} max={15} value={dataSlots} onChange={(e) => setDataSlots(Number(e.target.value))} className="w-full accent-emerald-600" />
            </label>
            <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
              <span className="font-semibold">T_m / T_D = <strong className="font-mono">{ratioTmTd.toFixed(2)}</strong></span>
              <input type="range" min={0.02} max={0.5} step={0.02} value={ratioTmTd} onChange={(e) => setRatioTmTd(Number(e.target.value))} className="w-full accent-blue-600" />
            </label>
            {resMode === "dedicated" ? (
              <label className="rounded-xl border border-border-default bg-subtle/40 p-3 space-y-1">
                <span className="font-semibold">Request prob p = <strong className="font-mono">{reqProb.toFixed(2)}</strong></span>
                <input type="range" min={0.05} max={1} step={0.05} value={reqProb} onChange={(e) => setReqProb(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            ) : (
              <div className="rounded-xl border border-border-default bg-subtle/40 p-3 flex flex-col justify-center">
                <span className="text-ink-muted">Expected reservations</span>
                <span className="font-mono text-base font-extrabold text-ink">M / e = {expectedSuccess.toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Visual Cycle Bar */}
          <div className="rounded-xl border border-border-default bg-surface p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-ink">One Superframe Cycle = M·T_m + D·T_D = {cycleLen.toFixed(2)} T_D</span>
              <span className="rounded-md bg-amber-50 border border-amber-300 px-2 py-0.5 font-semibold text-amber-900">
                {bottleneck}
              </span>
            </div>
            <div className="flex h-10 w-full rounded-lg overflow-hidden border border-border-strong font-mono text-[11px] font-bold">
              <div
                style={{ width: `${((miniSlots * ratioTmTd) / cycleLen) * 100}%` }}
                className="bg-amber-400 text-zinc-950 flex items-center justify-center px-1 truncate border-r border-amber-600"
                title={`Reservation overhead: ${(miniSlots * ratioTmTd).toFixed(2)} T_D`}
              >
                {miniSlots}×T_m
              </div>
              <div
                style={{ width: `${(usedDataSlots / cycleLen) * 100}%` }}
                className="bg-emerald-600 text-white flex items-center justify-center px-1 truncate"
                title={`Used data slots: ${usedDataSlots.toFixed(2)}`}
              >
                Used: {usedDataSlots.toFixed(1)}
              </div>
              {dataSlots > usedDataSlots && (
                <div
                  style={{ width: `${((dataSlots - usedDataSlots) / cycleLen) * 100}%` }}
                  className="bg-subtle text-ink-muted flex items-center justify-center px-1 truncate"
                >
                  Idle
                </div>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-3 text-xs font-mono pt-1">
              <div className="rounded-lg border border-border-default bg-subtle/40 p-2.5">
                <p className="text-[11px] text-ink-muted">Actual efficiency</p>
                <p className="text-base font-extrabold text-emerald-700">{(actualEff * 100).toFixed(1)}%</p>
              </div>
              <div className="rounded-lg border border-border-default bg-subtle/40 p-2.5">
                <p className="text-[11px] text-ink-muted">Max (if all D full)</p>
                <p className="text-base font-extrabold text-ink">{(maxEff * 100).toFixed(1)}%</p>
              </div>
              <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-2.5">
                <p className="text-[11px] text-blue-800">Optimal D*</p>
                <p className="text-base font-extrabold text-blue-950">D* ≈ {optimalD.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "timing" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5 text-xs">
              {[
                { id: "aloha", label: "Pure ALOHA" },
                { id: "csma", label: "CSMA (no CD)" },
                { id: "csmacd", label: "CSMA-CD" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTimingProto(p.id as "aloha" | "csma" | "csmacd")}
                  className={`rounded-md border px-2.5 py-1 font-bold cursor-pointer ${
                    timingProto === p.id
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : "border-border-default bg-surface text-ink-secondary"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs">
              <span className="font-semibold">Station B starts at t = <strong className="font-mono">{bStart.toFixed(1)}τ</strong></span>
              <input
                type="range"
                min={0}
                max={2.5}
                step={0.1}
                value={bStart}
                onChange={(e) => setBStart(Number(e.target.value))}
                className="w-40 accent-emerald-600"
              />
            </label>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-4 space-y-3">
            <svg viewBox="0 0 520 180" className="w-full max-w-2xl mx-auto h-auto">
              {/* Station A & B timelines */}
              <text x="12" y="34" className="fill-ink text-xs font-mono font-bold">Station A</text>
              <line x1="85" y1="30" x2="500" y2="30" stroke="currentColor" className="text-border-strong" strokeWidth={2} />
              <text x="12" y="144" className="fill-ink text-xs font-mono font-bold">Station B</text>
              <line x1="85" y1="140" x2="500" y2="140" stroke="currentColor" className="text-border-strong" strokeWidth={2} />

              {/* Time ticks (0..6 tau) */}
              {[0, 1, 2, 3, 4, 5, 6].map((t) => {
                const x = 85 + (t / 6) * 405;
                return (
                  <g key={t}>
                    <line x1={x} y1="22" x2={x} y2="148" stroke="currentColor" className="text-border-default" strokeDasharray="2 3" />
                    <text x={x} y="168" textAnchor="middle" className="fill-ink-muted text-[10px] font-mono">
                      {t}τ
                    </text>
                  </g>
                );
              })}

              {/* Station A TX bar */}
              <rect
                x={85}
                y={22}
                width={(aEnd / 6) * 405}
                height={16}
                rx={3}
                fill={collisionOccurs ? "#fb7185" : "#10b981"}
              />
              {/* A leading wavefront reaching B at t = 1 tau */}
              <line x1={85} y1={38} x2={85 + (1 / 6) * 405} y2={132} stroke="#059669" strokeWidth={2} strokeDasharray="4 2" />

              {/* Station B TX bar (if it did not sense busy) */}
              {!bSensesBusy && bEnd !== null && (
                <>
                  <rect
                    x={85 + (bStart / 6) * 405}
                    y={132}
                    width={Math.max(4, ((bEnd - bStart) / 6) * 405)}
                    height={16}
                    rx={3}
                    fill="#f59e0b"
                  />
                  {/* B leading wavefront reaching A at bStart + tau */}
                  <line
                    x1={85 + (bStart / 6) * 405}
                    y1={132}
                    x2={85 + ((bStart + tau) / 6) * 405}
                    y2={38}
                    stroke="#d97706"
                    strokeWidth={2}
                    strokeDasharray="4 2"
                  />
                </>
              )}

              {/* Collision / sense markers */}
              {bSensesBusy ? (
                <text x={85 + (bStart / 6) * 405} y={122} textAnchor="middle" className="fill-emerald-700 text-[11px] font-bold">
                  B senses busy — defers!
                </text>
              ) : (
                <>
                  <circle cx={85 + (tau / 6) * 405} cy={140} r={5} fill="#dc2626" />
                  <circle cx={85 + ((bStart + tau) / 6) * 405} cy={30} r={5} fill="#dc2626" />
                </>
              )}
            </svg>

            <p className="text-xs text-ink-secondary">
              {bSensesBusy ? (
                <span>
                  <strong className="text-emerald-700">No collision:</strong> A&apos;s signal reached B at <span className="font-mono">t = 1.0τ</span>. Because B checks the channel at <span className="font-mono">t = {bStart.toFixed(1)}τ</span>, {timingProto.toUpperCase()} senses the bus busy and waits until A finishes at <span className="font-mono">t = 4.0τ</span>.
                </span>
              ) : timingProto === "csmacd" ? (
                <span>
                  <strong className="text-rose-700">Collision aborted early:</strong> B started at <span className="font-mono">{bStart.toFixed(1)}τ</span> before A&apos;s signal arrived at <span className="font-mono">1.0τ</span>. B detects the collision at <span className="font-mono">1.0τ</span> and aborts. A detects B&apos;s signal at <span className="font-mono">{(bStart + tau).toFixed(1)}τ</span> and aborts instead of wasting the full <span className="font-mono">4.0τ</span> frame.
                </span>
              ) : (
                <span>
                  <strong className="text-rose-700">Full-frame collision wasted:</strong> Without collision detection, both A (ending at <span className="font-mono">4.0τ</span>) and B (ending at <span className="font-mono">{(bStart + tf).toFixed(1)}τ</span>) keep transmitting corrupted frames to the end.
                </span>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
