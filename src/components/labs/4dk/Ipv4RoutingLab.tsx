"use client";

import React, { useMemo, useState } from "react";

type NetTab = "subnet" | "mac-hop" | "lpm";

function ipToInt(ip: string): number {
  const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return 0;
  return (((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + parts[3]) >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");
}

function prefixToMaskInt(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

interface SubnetReq {
  label: string;
  hosts: number;
}

const SUBNET_PRESETS: Record<string, { base: string; reqs: SubnetReq[] }> = {
  "2024 Final": {
    base: "192.168.10.0",
    reqs: [
      { label: "Big LAN (118 hosts)", hosts: 118 },
      { label: "Small LAN 1 (45 hosts)", hosts: 45 },
      { label: "Small LAN 2 (45 hosts)", hosts: 45 },
    ],
  },
  "7×24 Hosts (Exercises)": {
    base: "192.168.50.0",
    reqs: Array.from({ length: 7 }, (_, i) => ({ label: `Subnet ${i + 1} (24 hosts)`, hosts: 24 })),
  },
  "4 Equal /26": {
    base: "10.0.4.0",
    reqs: Array.from({ length: 4 }, (_, i) => ({ label: `Dept ${i + 1} (50 hosts)`, hosts: 50 })),
  },
};

const LPM_TABLE = [
  { dest: "128.96.39.0", mask: "255.255.255.128", prefix: 25, gateway: "—", flags: "U", iface: "eth0" },
  { dest: "128.96.39.128", mask: "255.255.255.128", prefix: 25, gateway: "—", flags: "U", iface: "eth1" },
  { dest: "128.96.40.0", mask: "255.255.255.128", prefix: 25, gateway: "128.96.39.10", flags: "UG", iface: "eth0" },
  { dest: "192.4.153.0", mask: "255.255.255.192", prefix: 26, gateway: "128.96.39.130", flags: "UG", iface: "eth1" },
  { dest: "0.0.0.0", mask: "0.0.0.0", prefix: 0, gateway: "128.96.40.1", flags: "UG", iface: "eth2 (default)" },
];

function computeSubnetPlan(presetKey: string) {
  const preset = SUBNET_PRESETS[presetKey];
  const baseInt = ipToInt(preset.base) & 0xffffff00;
  let cursor = baseInt;
  const rows = [];

  for (const req of preset.reqs) {
    const hostBits = Math.ceil(Math.log2(req.hosts + 2));
    const prefix = 32 - hostBits;
    const blockSize = Math.pow(2, hostBits);
    if (cursor % blockSize !== 0) {
      cursor = cursor + (blockSize - (cursor % blockSize));
    }
    const net = cursor;
    const bcast = cursor + blockSize - 1;
    const fits = bcast <= baseInt + 255;
    cursor = bcast + 1;
    rows.push({
      label: req.label,
      hosts: req.hosts,
      prefix,
      mask: intToIp(prefixToMaskInt(prefix)),
      network: intToIp(net),
      range: `${intToIp(net + 1)} – ${intToIp(bcast - 1)}`,
      broadcast: intToIp(bcast),
      usable: blockSize - 2,
      fits,
    });
  }
  const remaining = Math.max(0, baseInt + 256 - cursor);
  return { base: preset.base, rows, remaining };
}

export function Ipv4RoutingLab() {
  const [tab, setTab] = useState<NetTab>("subnet");

  // Tab 1: Subnetting
  const [presetKey, setPresetKey] = useState<string>("2024 Final");

  // Tab 2: Whose MAC?
  const [destChoice, setDestChoice] = useState<"hostB" | "hostC" | "internet">("hostC");
  const [hostAMask, setHostAMask] = useState<"/24" | "/16">("/24");

  // Tab 3: LPM lookup
  const [testIp, setTestIp] = useState<string>("128.96.39.10");

  const subnetPlan = useMemo(() => computeSubnetPlan(presetKey), [presetKey]);

  // Tab 2: Hop trace
  // Topology: Host A (192.168.1.10, MAC AA) -- Bridge B1 -- Router R1 (LAN1: 192.168.1.1 MAC R1a | LAN2: 192.168.2.1 MAC R1b) -- Host C (192.168.2.50, MAC CC)
  // Host B (192.168.1.20, MAC BB) sits on the far side of Bridge B1 (same LAN1 subnet)
  const targetMeta = {
    hostB: { name: "Host B (same subnet, behind Bridge B1)", ip: "192.168.1.20", mac: "BB" },
    hostC: { name: "Host C (192.168.2.50, across Router R1)", ip: "192.168.2.50", mac: "CC" },
    internet: { name: "External server (8.8.8.8, via R1 default route)", ip: "8.8.8.8", mac: "ISP" },
  }[destChoice];

  const hostAPrefix = hostAMask === "/24" ? 24 : 16;
  const hostAMaskInt = prefixToMaskInt(hostAPrefix);
  const sameSubnetByMask = (ipToInt("192.168.1.10") & hostAMaskInt) === (ipToInt(targetMeta.ip) & hostAMaskInt);
  const wrongMaskTrap = destChoice === "hostC" && hostAMask === "/16";

  // Tab 3: LPM rows
  const testInt = ipToInt(testIp);
  const lpmRows = LPM_TABLE.map((row) => {
    const maskInt = prefixToMaskInt(row.prefix);
    const masked = (testInt & maskInt) >>> 0;
    const match = masked === ipToInt(row.dest);
    return { ...row, maskedIp: intToIp(masked), match };
  });
  const winnerIdx = lpmRows.reduce((best, r, idx) => {
    if (!r.match) return best;
    if (best === -1 || r.prefix > lpmRows[best].prefix) return idx;
    return best;
  }, -1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "subnet", label: "Subnetting & CIDR (2024 Final)" },
          { id: "mac-hop", label: "Whose MAC? Bridge vs Router (Every Year)" },
          { id: "lpm", label: "Routing Table & Longest Prefix Match" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as NetTab)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              tab === t.id
                ? "border-amber-500 bg-amber-50 text-amber-950"
                : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "subnet" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-ink-secondary">Exam presets:</span>
            {Object.keys(SUBNET_PRESETS).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setPresetKey(k)}
                className={`rounded-md border px-2.5 py-1 font-bold cursor-pointer ${
                  presetKey === k
                    ? "border-amber-500 bg-amber-50 text-amber-950"
                    : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-border-default bg-surface overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-subtle/70 border-b border-border-default font-mono text-[11px] text-ink-muted">
                <tr>
                  <th className="px-3 py-2">Subnet</th>
                  <th className="px-3 py-2">Prefix</th>
                  <th className="px-3 py-2">Netmask</th>
                  <th className="px-3 py-2">Network ID</th>
                  <th className="px-3 py-2">Usable Range</th>
                  <th className="px-3 py-2">Broadcast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default font-mono">
                {subnetPlan.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 font-sans font-semibold text-ink">{r.label}</td>
                    <td className="px-3 py-2 font-bold text-emerald-700">/{r.prefix}</td>
                    <td className="px-3 py-2">{r.mask}</td>
                    <td className="px-3 py-2">{r.network}</td>
                    <td className="px-3 py-2 text-ink-secondary">{r.range}</td>
                    <td className="px-3 py-2 text-rose-700">{r.broadcast}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-secondary">
            Always allocate the <strong>largest</strong> subnet first so block boundaries stay aligned. Each subnet needs <span className="font-mono">2^h − 2 ≥ hosts</span> (subtract 2 for the all-zeros network address and all-ones broadcast address). Free addresses left in this <span className="font-mono">/24</span>: <strong className="font-mono text-ink">{subnetPlan.remaining}</strong>.
          </p>
        </div>
      )}

      {tab === "mac-hop" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-border-default bg-subtle/40 p-3 font-mono text-[11px] sm:text-xs text-center text-ink">
            [Host A: 192.168.1.10 · MAC AA] ── [Bridge B1] ── [Host B: 192.168.1.20 · MAC BB] ── [Router R1: .1.1 (R1a) | .2.1 (R1b)] ── [Host C: 192.168.2.50 · MAC CC]
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {(["hostB", "hostC", "internet"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDestChoice(d)}
                  className={`rounded-md border px-2.5 py-1 font-bold cursor-pointer ${
                    destChoice === d
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : "border-border-default bg-surface text-ink-secondary"
                  }`}
                >
                  {d === "hostB" ? "Send to Host B (.1.20)" : d === "hostC" ? "Send to Host C (.2.50)" : "Send to 8.8.8.8"}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-ink-secondary">Host A mask:</span>
              {(["/24", "/16"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setHostAMask(m)}
                  className={`rounded-md border px-2 py-1 font-mono font-bold cursor-pointer ${
                    hostAMask === m
                      ? m === "/16"
                        ? "border-rose-500 bg-rose-50 text-rose-800"
                        : "border-blue-500 bg-blue-50 text-blue-800"
                      : "border-border-default bg-surface text-ink-secondary"
                  }`}
                >
                  {m} {m === "/16" ? "(misconfigured)" : "(correct)"}
                </button>
              ))}
            </div>
          </div>

          {wrongMaskTrap ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50/70 p-4 text-xs text-rose-950 space-y-1.5">
              <p className="font-bold text-rose-800">Wrong Netmask Trap Triggered!</p>
              <p>
                With a <span className="font-mono">/16</span> mask (<span className="font-mono">255.255.0.0</span>), Host A thinks <span className="font-mono">192.168.2.50</span> is on its own local subnet (<span className="font-mono">192.168.0.0/16</span>). Host A broadcasts an <strong>ARP request for 192.168.2.50</strong> instead of sending the frame to Router R1&apos;s MAC <span className="font-mono">R1a</span>. Because routers do not forward broadcast ARPs, the ARP fails and the packet never leaves LAN 1 (unless R1 runs Proxy ARP).
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-border-default bg-surface overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-subtle/70 border-b border-border-default font-mono text-[11px] text-ink-muted">
                  <tr>
                    <th className="px-3 py-2">Hop</th>
                    <th className="px-3 py-2">Src IP</th>
                    <th className="px-3 py-2">Dst IP</th>
                    <th className="px-3 py-2">Src MAC</th>
                    <th className="px-3 py-2">Dst MAC</th>
                    <th className="px-3 py-2">Why</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default font-mono">
                  <tr>
                    <td className="px-3 py-2 font-sans font-bold text-ink">1. Host A → Bridge B1</td>
                    <td className="px-3 py-2">192.168.1.10</td>
                    <td className="px-3 py-2">{targetMeta.ip}</td>
                    <td className="px-3 py-2 text-blue-700 font-bold">AA</td>
                    <td className="px-3 py-2 text-emerald-700 font-bold">{sameSubnetByMask ? targetMeta.mac : "R1a"}</td>
                    <td className="px-3 py-2 font-sans text-ink-secondary">
                      {sameSubnetByMask ? "Same subnet → ARP for Host B" : "Different subnet → send to gateway R1a"}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-sans font-bold text-ink">2. Bridge B1 → {sameSubnetByMask ? "Host B" : "Router R1"}</td>
                    <td className="px-3 py-2">192.168.1.10</td>
                    <td className="px-3 py-2">{targetMeta.ip}</td>
                    <td className="px-3 py-2 text-blue-700 font-bold">AA</td>
                    <td className="px-3 py-2 text-emerald-700 font-bold">{sameSubnetByMask ? targetMeta.mac : "R1a"}</td>
                    <td className="px-3 py-2 font-sans text-ink-secondary">
                      Bridges are transparent: Layer-2 MAC headers stay identical
                    </td>
                  </tr>
                  {!sameSubnetByMask && (
                    <tr>
                      <td className="px-3 py-2 font-sans font-bold text-ink">3. Router R1 → {destChoice === "hostC" ? "Host C" : "ISP Gateway"}</td>
                      <td className="px-3 py-2">192.168.1.10</td>
                      <td className="px-3 py-2">{targetMeta.ip}</td>
                      <td className="px-3 py-2 text-rose-700 font-bold">R1b</td>
                      <td className="px-3 py-2 text-rose-700 font-bold">{targetMeta.mac}</td>
                      <td className="px-3 py-2 font-sans text-ink-secondary">
                        Router rewrites Layer-2 MACs for the next hop; IPs stay unchanged
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "lpm" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-ink-secondary">Test destination IP:</span>
            {["128.96.39.10", "128.96.39.140", "128.96.40.12", "192.4.153.17", "128.96.40.151"].map((ip) => (
              <button
                key={ip}
                type="button"
                onClick={() => setTestIp(ip)}
                className={`rounded-md border px-2.5 py-1 font-mono font-bold cursor-pointer ${
                  testIp === ip
                    ? "border-amber-500 bg-amber-50 text-amber-950"
                    : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
                }`}
              >
                {ip}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-border-default bg-surface overflow-x-auto">
            <table className="w-full text-xs text-left font-mono">
              <thead className="bg-subtle/70 border-b border-border-default text-[11px] text-ink-muted">
                <tr>
                  <th className="px-3 py-2">Destination</th>
                  <th className="px-3 py-2">Mask (Prefix)</th>
                  <th className="px-3 py-2">IP &amp; Mask</th>
                  <th className="px-3 py-2">Gateway</th>
                  <th className="px-3 py-2">Flags</th>
                  <th className="px-3 py-2">I/F</th>
                  <th className="px-3 py-2">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {lpmRows.map((row, idx) => {
                  const isWinner = idx === winnerIdx;
                  return (
                    <tr key={idx} className={isWinner ? "bg-emerald-50/70 font-bold" : ""}>
                      <td className="px-3 py-2">{row.dest}</td>
                      <td className="px-3 py-2">{row.mask} (/{row.prefix})</td>
                      <td className="px-3 py-2 text-ink-secondary">{row.maskedIp}</td>
                      <td className="px-3 py-2">{row.gateway}</td>
                      <td className="px-3 py-2">{row.flags}</td>
                      <td className="px-3 py-2">{row.iface}</td>
                      <td className="px-3 py-2 font-sans">
                        {isWinner ? (
                          <span className="rounded bg-emerald-600 text-white px-2 py-0.5 text-[11px]">SELECTED (LPM)</span>
                        ) : row.match ? (
                          <span className="text-amber-700 text-[11px]">Matches (shorter)</span>
                        ) : (
                          <span className="text-ink-muted text-[11px]">No match</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-secondary">
            <strong>Flags:</strong> <span className="font-mono">U</span> = route is up; <span className="font-mono">G</span> = indirect route through a Gateway router (ARP for the gateway IP, not the destination IP). When <span className="font-mono">G</span> is absent, the destination is directly attached on that <span className="font-mono">I/F</span>.
          </p>
        </div>
      )}
    </div>
  );
}
