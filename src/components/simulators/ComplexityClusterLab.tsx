"use client";

import React, { useState } from "react";
import { Cpu, GitBranch, Zap } from "lucide-react";
import { ChipBadge } from "@/components/ui/ChipBadge";
import { MathTex } from "@/components/ui/Math";

export function ComplexityClusterLab() {
  const [widthN, setWidthN] = useState<number>(4);
  const [clustersK, setClustersK] = useState<number>(1);
  const [depthP, setDepthP] = useState<number>(2); // e.g., MX + WX

  // Ensure K divides N cleanly
  const validK = [1, 2, 4].filter((k) => widthN % k === 0 && k <= widthN);
  const effectiveK = validK.includes(clustersK) ? clustersK : 1;

  const alusPerCluster = widthN / effectiveK;
  const intraChecks = widthN * (widthN - 1);
  const loadUseChecks = widthN;
  const totalChecks = intraChecks + loadUseChecks; // = N^2

  const unclusteredMxPaths = widthN * widthN;
  const unclusteredMuxInputs = widthN + 1;

  const clusteredPathsPerCluster = alusPerCluster * alusPerCluster;
  const clusteredTotalPaths = effectiveK * clusteredPathsPerCluster; // = N^2 / K
  const clusteredMuxInputs = alusPerCluster + 1;
  const totalBypassComplexity = depthP * clusteredTotalPaths;

  const rfReadPortsPerReplica = alusPerCluster * 2;
  const rfWritePorts = widthN; // writes broadcast to all replicas

  // Branch penalty slowdown (T9 p.10: 20% branches, 75% taken, 2-cycle penalty -> +0.30 CPI)
  const baseCpi = 1 / widthN;
  const branchSlowdown = (baseCpi + 0.2 * 0.75 * 2) / baseCpi;

  // SVG ALU positions
  const svgWidth = 560;
  const aluPositions = Array.from({ length: widthN }, (_, i) => {
    const clusterIdx = Math.floor(i / alusPerCluster);
    const gapBoost = effectiveK > 1 ? clusterIdx * 28 : 0;
    const totalSpan = svgWidth - 80 - (effectiveK - 1) * 28;
    const x = 40 + (totalSpan / (widthN + 1)) * (i + 1) + gapBoost;
    return { i, clusterIdx, x };
  });

  return (
    <div className="space-y-5">
      {/* Interactive Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-border-default bg-subtle/60 p-4">
        <div>
          <label className="flex items-center justify-between text-xs font-bold text-ink mb-2">
            <span>Issue Width (N-wide)</span>
            <ChipBadge tone="dark">N = {widthN}</ChipBadge>
          </label>
          <div className="flex gap-1.5">
            {[1, 2, 4, 6, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setWidthN(n)}
                className={`flex-1 rounded-lg border py-1.5 font-mono text-xs font-bold cursor-pointer ${
                  widthN === n
                    ? "bg-amber-600 text-white border-amber-700"
                    : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="flex items-center justify-between text-xs font-bold text-ink mb-2">
            <span>Clusters (K)</span>
            <ChipBadge tone={effectiveK > 1 ? "emerald" : "slate"}>
              K = {effectiveK} {effectiveK === 1 ? "(Unclustered)" : `(${alusPerCluster}/cluster)`}
            </ChipBadge>
          </label>
          <div className="flex gap-1.5">
            {[1, 2, 4].map((k) => {
              const allowed = widthN % k === 0 && k <= widthN;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={!allowed}
                  onClick={() => setClustersK(k)}
                  className={`flex-1 rounded-lg border py-1.5 font-mono text-xs font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                    effectiveK === k
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
                  }`}
                >
                  K={k}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="flex items-center justify-between text-xs font-bold text-ink mb-2">
            <span>Bypass Levels (P)</span>
            <ChipBadge tone="cobalt">P = {depthP} (e.g. MX+WX)</ChipBadge>
          </label>
          <input
            type="range"
            min={1}
            max={6}
            value={depthP}
            onChange={(e) => setDepthP(Number(e.target.value))}
            aria-label="Bypass levels P"
            className="w-full accent-amber-600 cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-ink-muted">
            <span>1 (MX)</span>
            <span>2 (MX+WX)</span>
            <span>6 (Deep)</span>
          </div>
        </div>
      </div>

      {/* Live SVG Bypass Wiring Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-border-default bg-blueprint-dots p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold text-ink">
              MX bypass wiring: {effectiveK === 1 ? "full mesh" : `${effectiveK} clusters (Highway 401 lanes)`}
            </span>
            <span className="font-mono text-xs font-bold text-rose-700">
              {clusteredTotalPaths} MX paths{" "}
              {effectiveK > 1 ? `(down from ${unclusteredMxPaths})` : <MathTex tex={`(= ${widthN}^2)`} />}
            </span>
          </div>

          <svg viewBox="0 0 560 225" className="w-full h-auto" role="img" aria-label="Superscalar MX bypass network diagram">
            {/* Cluster boundary boxes */}
            {effectiveK > 1 &&
              Array.from({ length: effectiveK }, (_, c) => {
                const members = aluPositions.filter((p) => p.clusterIdx === c);
                const minX = members[0].x - 28;
                const maxX = members[members.length - 1].x + 28;
                return (
                  <g key={c}>
                    <rect
                      x={minX}
                      y={12}
                      width={maxX - minX}
                      height={198}
                      rx={12}
                      className="fill-emerald-50/60 dark:fill-emerald-950/35"
                      stroke="#10b981"
                      strokeWidth={1.5}
                      strokeDasharray="5 4"
                    />
                    <text
                      x={(minX + maxX) / 2}
                      y={27}
                      textAnchor="middle"
                      className="fill-emerald-800 dark:fill-emerald-300"
                      fontSize="10"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      CLUSTER {c + 1} (RF Replica: {rfReadPortsPerReplica}R / {rfWritePorts}W)
                    </text>
                  </g>
                );
              })}

            {/* Bypass Feedback Wires (same cluster = full speed solid, cross-cluster = none/dashed) */}
            {aluPositions.map((src) =>
              aluPositions.map((dst) => {
                if (src.clusterIdx !== dst.clusterIdx) return null;
                const curveY = 175 + ((src.i + dst.i) % 3) * 11;
                return (
                  <path
                    key={`${src.i}-${dst.i}`}
                    d={`M ${src.x} 140 C ${src.x} ${curveY}, ${dst.x} ${curveY}, ${dst.x} 76`}
                    fill="none"
                    stroke={effectiveK > 1 ? "#059669" : "#dc2626"}
                    strokeOpacity={widthN >= 6 ? 0.35 : 0.6}
                    strokeWidth={widthN >= 6 ? 1.2 : 1.7}
                  />
                );
              })
            )}

            {/* Inter-cluster slow link indicator */}
            {effectiveK > 1 && (
              <g>
                <line
                  x1={aluPositions[alusPerCluster - 1].x + 28}
                  y1={120}
                  x2={aluPositions[alusPerCluster].x - 28}
                  y2={120}
                  stroke="#d97706"
                  strokeWidth={2.5}
                  strokeDasharray="3 3"
                />
                <text
                  x={(aluPositions[alusPerCluster - 1].x + aluPositions[alusPerCluster].x) / 2}
                  y={112}
                  textAnchor="middle"
                  fill="#b45309"
                  fontSize="8.5"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  +1-2 cyc
                </text>
              </g>
            )}

            {/* MUX + ALU blocks */}
            {aluPositions.map((p) => (
              <g key={p.i}>
                {/* MUX trapezoid */}
                <polygon
                  points={`${p.x - 20},48 ${p.x + 20},48 ${p.x + 14},74 ${p.x - 14},74`}
                  className="fill-amber-100 dark:fill-amber-950/70"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                />
                <text x={p.x} y={64} textAnchor="middle" className="fill-amber-900 dark:fill-amber-300" fontSize="9" fontWeight="800" fontFamily="monospace">
                  {clusteredMuxInputs}:1
                </text>
                {/* Wire MUX -> ALU */}
                <line x1={p.x} y1={74} x2={p.x} y2={98} stroke="var(--text-primary)" strokeWidth="1.5" />
                {/* ALU box */}
                <rect
                  x={p.x - 20}
                  y={98}
                  width={40}
                  height={42}
                  rx={6}
                  fill="#18181b"
                />
                <text x={p.x} y={118} textAnchor="middle" fill="#fcd34d" fontSize="9.5" fontWeight="800" fontFamily="monospace">
                  ALU
                </text>
                <text x={p.x} y={131} textAnchor="middle" fill="#e4e4e7" fontSize="9" fontFamily="monospace">
                  #{p.i}
                </text>
              </g>
            ))}
          </svg>

          <p className="text-[11px] text-ink-secondary mt-1">
            Each ALU input needs a{" "}
            <MathTex tex={`\\frac{${widthN}}{${effectiveK}} + 1 = ${clusteredMuxInputs}`} />-input MUX.
            {effectiveK > 1
              ? " The compiler or hardware steers dependent instructions into the same cluster to avoid the 1 to 2 cycle inter-cluster delay. Each cluster keeps a register-file replica, and all writes broadcast to every replica."
              : " Select K=2 to see how clustering cuts the bypass wiring in half."}
          </p>
        </div>

        {/* Live Exam Formulas Readout */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 content-start">
          <div className="rounded-xl border border-border-default bg-surface p-3">
            <p className="text-[10px] font-mono uppercase text-ink-muted">
              Stall Checks (<MathTex tex="N^2" />)
            </p>
            <p className="font-mono text-xl font-extrabold text-ink">{totalChecks}</p>
            <p className="text-[11px] text-ink-secondary">
              <MathTex tex={`${intraChecks} + ${loadUseChecks}`} /> (intra + ld-use)
            </p>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-3">
            <p className="text-[10px] font-mono uppercase text-ink-muted">MX MUX Size</p>
            <p className="font-mono text-xl font-extrabold text-amber-700">{clusteredMuxInputs}-input</p>
            <p className="text-[11px] text-ink-secondary">
              {effectiveK > 1 ? `was ${unclusteredMuxInputs} unclustered` : <MathTex tex="N + 1" />}
            </p>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-3">
            <p className="text-[10px] font-mono uppercase text-ink-muted">
              Bypass <MathTex tex="O(P \cdot N^2 / K)" />
            </p>
            <p className="font-mono text-xl font-extrabold text-rose-700">{totalBypassComplexity}</p>
            <p className="text-[11px] text-ink-secondary">
              <MathTex tex={`${depthP} \\times ${clusteredTotalPaths}`} /> paths
            </p>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-3">
            <p className="text-[10px] font-mono uppercase text-ink-muted">RF Ports / Replica</p>
            <p className="font-mono text-xl font-extrabold text-blue-700">
              {rfReadPortsPerReplica}R / {rfWritePorts}W
            </p>
            <p className="text-[11px] text-ink-secondary">
              Area/latency <MathTex tex="\propto (\text{ports})^2" />
            </p>
          </div>

          <div className="col-span-2 rounded-xl border border-amber-300 bg-amber-50/70 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5 text-amber-700" /> Branch-penalty amplification (T9 p.10)
              </span>
              <span className="font-mono text-sm font-extrabold text-rose-700">
                <MathTex tex={`${branchSlowdown.toFixed(2)}\\times`} />
              </span>
            </div>
            <p className="text-[11px] text-amber-900 leading-relaxed">
              Base <MathTex tex={`\\text{CPI} = \\frac{1}{${widthN}} = ${baseCpi.toFixed(2)}`} />. With 20% branches,
              75% taken, and a 2-cycle penalty (+0.30 CPI):{" "}
              <MathTex
                tex={`\\frac{${baseCpi.toFixed(2)} + 0.30}{${baseCpi.toFixed(2)}} = ${branchSlowdown.toFixed(2)}\\times`}
              />{" "}
              (1.3x at 1-wide, 1.6x at 2-wide, 2.2x at 4-wide).
            </p>
          </div>

          <div className="col-span-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-xs text-rose-950 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-rose-600" /> Why bypass hurts more than stall logic (both{" "}
              <MathTex tex="O(N^2)" />)
            </p>
            <p className="text-[11.5px] leading-relaxed">
              Bypass moves 64-bit data instead of 5-bit register IDs, repeats across <MathTex tex="P" /> pipeline
              levels, adds long capacitive wires, and must complete in one clock cycle alongside the ALU.
            </p>
          </div>
        </div>
      </div>

      {/* Sweet-Spot Note */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
        <Cpu className="h-4 w-4 text-ink-muted shrink-0" />
        <span>
          Issue width saturates around 4 to 6 (4-wide gives about 1.5 to 2 sustained IPC; 2-wide targets low power).
          Mitigations: clustering addresses <MathTex tex="N^2" /> bypass and RF ports, while VLIW/EPIC moves{" "}
          <MathTex tex="N^2" /> dependency checks to the compiler.
        </span>
      </div>
    </div>
  );
}
