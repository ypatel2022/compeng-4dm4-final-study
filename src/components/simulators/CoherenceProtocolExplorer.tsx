"use client";

import React, { useState } from "react";
import { Radio, ArrowRight } from "lucide-react";
import {
  COHERENCE_PROTOCOLS,
  CoherenceProtocol,
  TWO_CORE_TRACES,
} from "@/data/coherence-scenarios";
import { ChipBadge } from "@/components/ui/ChipBadge";

function stateBadgeTone(code: string): "crimson" | "teal" | "cobalt" | "emerald" | "slate" {
  if (code === "M") return "crimson";
  if (code === "E") return "teal";
  if (code === "S") return "cobalt";
  if (code === "V") return "emerald";
  return "slate";
}

export function CoherenceProtocolExplorer() {
  const [protocol, setProtocol] = useState<CoherenceProtocol>("MESI");
  const [selectedState, setSelectedState] = useState<string>("E");
  const [selectedEvent, setSelectedEvent] = useState<string>("Store");

  const def = COHERENCE_PROTOCOLS[protocol];

  const handleProtocolChange = (p: CoherenceProtocol) => {
    setProtocol(p);
    if (p === "VI") {
      setSelectedState("V");
      setSelectedEvent("LdMiss");
    } else if (p === "MSI") {
      setSelectedState("M");
      setSelectedEvent("LdMiss");
    } else {
      setSelectedState("E");
      setSelectedEvent("Store");
    }
  };

  const cell = def.table[selectedState]?.[selectedEvent];
  const trace = TWO_CORE_TRACES[protocol];

  return (
    <div className="space-y-5">
      {/* Protocol Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["VI", "MSI", "MESI"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleProtocolChange(p)}
              className={`rounded-lg border px-4 py-2 text-xs font-extrabold cursor-pointer chip-keycap ${
                protocol === p
                  ? "bg-teal-700 text-white border-teal-800"
                  : "bg-surface text-ink-secondary border-border-default hover:bg-subtle"
              }`}
            >
              {p} Protocol
            </button>
          ))}
        </div>
        <span className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950">
          Golden Rule: &ldquo;Miss&rdquo; in event name = Remote (from bus) · No &ldquo;Miss&rdquo; = Local!
        </span>
      </div>

      {/* State Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {def.states.map((st) => (
          <div key={st.code} className="rounded-xl border border-border-default bg-surface p-3 space-y-1">
            <div className="flex items-center gap-2">
              <ChipBadge tone={stateBadgeTone(st.code)}>{st.code}</ChipBadge>
              <span className="text-xs font-extrabold text-ink">{st.name}</span>
            </div>
            <p className="text-[11.5px] text-ink-secondary leading-snug">{st.summary}</p>
          </div>
        ))}
      </div>

      {/* Interactive Click-Any-Cell Transition Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold text-ink">
            Click ANY Cell in the {protocol} Transition Table (Prof L27 16:43: &ldquo;Essential — you will need this table!&rdquo;)
          </p>
        </div>

        <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default bg-surface">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-subtle border-b border-border-default font-mono text-[11px]">
                <th className="py-2.5 px-3 text-ink-muted">Current State</th>
                {def.events.map((ev) => (
                  <th
                    key={ev.id}
                    className={`py-2.5 px-3 ${
                      ev.kind === "local" ? "text-emerald-800 bg-emerald-50/40" : "text-amber-900 bg-amber-50/40"
                    }`}
                  >
                    {ev.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default font-mono">
              {def.states.map((st) => (
                <tr key={st.code}>
                  <td className="py-2.5 px-3 font-bold whitespace-nowrap bg-subtle/30">
                    <ChipBadge tone={stateBadgeTone(st.code)}>{st.code}</ChipBadge>{" "}
                    <span className="font-sans text-xs text-ink ml-1">{st.name}</span>
                  </td>
                  {def.events.map((ev) => {
                    const c = def.table[st.code][ev.id];
                    const isSelected = selectedState === st.code && selectedEvent === ev.id;
                    return (
                      <td key={ev.id} className="p-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedState(st.code);
                            setSelectedEvent(ev.id);
                          }}
                          className={`w-full text-left rounded-lg border px-2.5 py-2 transition-all cursor-pointer ${
                            isSelected
                              ? "border-teal-600 bg-teal-50 ring-2 ring-teal-400 font-extrabold text-teal-950"
                              : "border-transparent hover:border-border-strong hover:bg-subtle text-ink"
                          }`}
                        >
                          <div className="font-bold">{c.action}</div>
                          {c.busMsg && (
                            <div className="text-[10px] text-ink-muted font-sans mt-0.5">{c.busMsg}</div>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Transition Spotlight */}
      {cell && (
        <div className="rounded-xl border border-teal-300 bg-blueprint-dots p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-extrabold">
              <ChipBadge tone={stateBadgeTone(selectedState)}>{selectedState}</ChipBadge>
              <span>+</span>
              <ChipBadge tone="dark">{selectedEvent}</ChipBadge>
              <ArrowRight className="h-4 w-4 text-ink-muted" />
              <ChipBadge tone={stateBadgeTone(cell.nextState[0])}>{cell.nextState}</ChipBadge>
              {cell.busMsg && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-900">
                  <Radio className="h-3 w-3" /> Bus: {cell.busMsg}
                </span>
              )}
            </div>
            <p className="text-sm text-ink font-medium">{cell.explanation}</p>
          </div>
        </div>
      )}

      {/* Running 2-Core Trace Comparison (P0 / P1 / Mem) */}
      <div className="space-y-2">
        <h3 className="text-sm font-extrabold text-ink">
          Running 2-Core Example under {protocol} (Mem = 10 · P0 runs <code className="font-mono">-2</code>, then P1 runs <code className="font-mono">+5</code>)
        </h3>
        <div className="overflow-x-auto hw-scroll rounded-xl border border-border-default bg-surface">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-subtle border-b border-border-default font-mono text-[11px] uppercase text-ink-muted">
                <th className="py-2 px-3">Step</th>
                <th className="py-2 px-3">P0 Cache</th>
                <th className="py-2 px-3">P1 Cache</th>
                <th className="py-2 px-3">Mem</th>
                <th className="py-2 px-3">Bus Traffic</th>
                <th className="py-2 px-3">Why</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {trace.map((row, idx) => (
                <tr key={idx} className="hover:bg-subtle/40">
                  <td className="py-2 px-3 font-mono font-bold text-ink whitespace-nowrap">{row.step}</td>
                  <td className="py-2 px-3 font-mono font-bold text-blue-800 whitespace-nowrap">{row.p0}</td>
                  <td className="py-2 px-3 font-mono font-bold text-teal-800 whitespace-nowrap">{row.p1}</td>
                  <td className="py-2 px-3 font-mono font-bold text-ink">{row.mem}</td>
                  <td className="py-2 px-3 font-mono text-amber-900 font-semibold whitespace-nowrap">{row.bus}</td>
                  <td className="py-2 px-3 text-ink-secondary">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
