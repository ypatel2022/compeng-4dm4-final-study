export interface HazardRow {
  insn: string;
  pipe: "pipe 0" | "pipe 1" | "scalar";
  pair: number;
  rawReg: string;
  rawInsn: string;
  wawReg: string;
  wawInsn: string;
  bypassUsed: string;
  structural: string;
  note: string;
}

export interface BypassArrow {
  fromRow: number; // 0-indexed instruction
  toRow: number;
  cycle: number; // 1-indexed cycle column
  type: "MX" | "WX";
  reg: string;
}

export interface PipelineRow {
  insn: string;
  pipe: "pipe 0" | "pipe 1" | "scalar";
  pair: number;
  /** Map of 1-indexed cycle -> stage string (F, D, X, M, W, *d, *F, *p, *m, P0..P3) */
  cells: Record<number, string>;
  wdCycle?: number;
  explanation: string;
}

export interface SuperscalarScenario {
  id: string;
  title: string;
  source: string;
  summary: string;
  totalCycles: number;
  assumptions: string[];
  rows: PipelineRow[];
  hazards: HazardRow[];
  arrows: BypassArrow[];
  keyTakeaway: string;
}

export const SUPERSCALAR_SCENARIOS: SuperscalarScenario[] = [
  {
    id: "rs2-2way",
    title: "Review Session 2 — 2-Way In-Order (Official Exam Format)",
    source: "RS2 Official Solution (1:54:02–2:32:13)",
    summary:
      "THE exact template expected on the final exam: fetch pairs together, MX + WD only (NO WX!), 1 shared FPU, and strict '*F' fetch-stall rule.",
    totalCycles: 13,
    assumptions: [
      "2-way in-order: fetch 2 instructions together (pipe 0 & pipe 1)",
      "2 D$ ports (2 simultaneous M) · 2 RF write ports (2 simultaneous W)",
      "1 shared FPU (1-cycle latency for all FUs)",
      "MX and WD bypasses ONLY (NO WX, NO WM)",
      "Always stall at Fetch (*F) until at least one instruction in the pair can enter Decode",
      "Cross-pair strictly in order; independent instructions within a pair may finish out of order",
    ],
    rows: [
      {
        insn: "add  r3, r4, r5",
        pipe: "pipe 0",
        pair: 1,
        cells: { 1: "F", 2: "D", 3: "X", 4: "M", 5: "W" },
        explanation: "Pair 1 (pipe 0). No hazards. Produces r3 at end of X (cycle 3), available via MX at M (cycle 4).",
      },
      {
        insn: "mul  r2, r3, r4",
        pipe: "pipe 1",
        pair: 1,
        cells: { 1: "F", 2: "*d", 3: "D", 4: "X", 5: "M", 6: "W" },
        explanation:
          "RAW on r3 from add. Stalls 1 cycle (*d at C2) so its X aligns with add's M at cycle 4 (MX bypass!).",
      },
      {
        insn: "addi r1, r1, 32",
        pipe: "pipe 0",
        pair: 2,
        cells: { 2: "F", 3: "D", 4: "X", 5: "M", 6: "W" },
        explanation:
          "Pair 2 fetches at C2 (since addi can decode at C3 alongside mul's D3 — same cycle is OK for cross-pair!).",
      },
      {
        insn: "div  r4, r3, r2",
        pipe: "pipe 1",
        pair: 2,
        cells: { 2: "F", 3: "*d", 4: "*d", 5: "*d", 6: "D", 7: "X", 8: "M", 9: "W" },
        wdCycle: 6,
        explanation:
          "TRAP! Needs BOTH r3 (add W5) and r2 (mul M5/W6). Can't X at C5 (r3 would need WX, which isn't available!). Can't X at C6 either (r2 from mul W6 would need WX!). Must fall back to WD at C6 (mul W6, r3 already in RF).",
      },
      {
        insn: "sw   r4, 4(r1)",
        pipe: "pipe 0",
        pair: 3,
        cells: { 3: "*F", 4: "*F", 5: "*F", 6: "F", 7: "D", 8: "X", 9: "M", 10: "W" },
        explanation:
          "Neither sw nor addi r2 can decode until C7 (sw needs div's r4; addi r2 cannot pass div in pipe 1). Therefore Pair 3 stalls at *F in C3–C5, fetches C6, and takes MX@8 from div M8!",
      },
      {
        insn: "addi r2, r2, 8",
        pipe: "pipe 1",
        pair: 3,
        cells: { 3: "*F", 4: "*F", 5: "*F", 6: "F", 7: "D", 8: "X", 9: "M", 10: "W" },
        explanation:
          "Structural hazard on Pipeline 1 (div occupies D6) + cross-pair in-order rule: CANNOT jump ahead of div even though r2 was ready at C6!",
      },
      {
        insn: "sw   r2, 8(r1)",
        pipe: "pipe 0",
        pair: 4,
        cells: { 7: "F", 8: "D", 9: "X", 10: "M", 11: "W" },
        explanation:
          "Fetches C7 right after Pair 3's F6. RAW on r2 from addi r2 -> uses MX@9 (addi r2 M9 -> sw X9)!",
      },
      {
        insn: "bne  r2, r2, r4",
        pipe: "pipe 1",
        pair: 4,
        cells: { 7: "F", 8: "*d", 9: "*d", 10: "D", 11: "X", 12: "M", 13: "W" },
        wdCycle: 10,
        explanation:
          "TRAP! Needs r2 (addi M9/W10) and r4 (div W9). Can't X at C9 because r4 would need WX from div W9 (no WX!). Falls back to WD@10 (addi W10). Finishes at cycle 13.",
      },
    ],
    hazards: [
      { insn: "add r3, r4, r5", pipe: "pipe 0", pair: 1, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "—", note: "Clean start" },
      { insn: "mul r2, r3, r4", pipe: "pipe 1", pair: 1, rawReg: "r3", rawInsn: "add", wawReg: "—", wawInsn: "—", bypassUsed: "MX @ C4", structural: "—", note: "Intra-pair RAW forces *d at C2" },
      { insn: "addi r1, r1, 32", pipe: "pipe 0", pair: 2, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "—", note: "Independent" },
      { insn: "div r4, r3, r2", pipe: "pipe 1", pair: 2, rawReg: "r3, r2", rawInsn: "add, mul", wawReg: "—", wawInsn: "—", bypassUsed: "WD @ C6", structural: "FPU (suspected)", note: "Mixed MX+missing WX -> WD@6" },
      { insn: "sw r4, 4(r1)", pipe: "pipe 0", pair: 3, rawReg: "r4, r1", rawInsn: "div, addi1", wawReg: "—", wawInsn: "—", bypassUsed: "MX @ C8", structural: "—", note: "Pair 3 waits with *F until C6" },
      { insn: "addi r2, r2, 8", pipe: "pipe 1", pair: 3, rawReg: "r2", rawInsn: "mul", wawReg: "r2", wawInsn: "mul", bypassUsed: "—", structural: "Pipeline 1", note: "Blocked behind div in pipe 1" },
      { insn: "sw r2, 8(r1)", pipe: "pipe 0", pair: 4, rawReg: "r2, r1", rawInsn: "addi2, addi1", wawReg: "—", wawInsn: "—", bypassUsed: "MX @ C9", structural: "—", note: "Cross-pipe MX from pipe 1 to pipe 0" },
      { insn: "bne r2, r2, r4", pipe: "pipe 1", pair: 4, rawReg: "r2, r4", rawInsn: "addi2, div", wawReg: "—", wawInsn: "—", bypassUsed: "WD @ C10", structural: "—", note: "No WX -> must use WD@10" },
    ],
    arrows: [
      { fromRow: 0, toRow: 1, cycle: 4, type: "MX", reg: "r3" },
      { fromRow: 3, toRow: 4, cycle: 8, type: "MX", reg: "r4" },
      { fromRow: 5, toRow: 6, cycle: 9, type: "MX", reg: "r2" },
    ],
    keyTakeaway:
      "Never forget the 'All Operands in Same X' rule: if operand A can use MX at cycle c, check whether operand B is ACTUALLY in the RF or available via an allowed bypass at cycle c! If operand B needs a missing WX, you must drop back to WD.",
  },
  {
    id: "t9-realistic",
    title: "Lecture Slide T9 p.9 — 'Realistic' 2-Wide (Only Saves 1 Cycle!)",
    source: "Topic 9 p.8–9 · L18 35:42–36:22",
    summary:
      "The prof's classic lecture diagram showing why 2-wide in-order achieves nowhere near 2× speedup: 11 cycles vs 12 cycles on scalar!",
    totalCycles: 11,
    assumptions: [
      "2-way in-order with full MX + WX + WD bypassing",
      "Single D$ load port (only 1 M stage per cycle -> causes *p / *m structural holds)",
      "Cross-pair strictly in-order (add $7 cannot pass stalled add $6)",
    ],
    rows: [
      {
        insn: "lw  $2, 0($1)",
        pipe: "pipe 0",
        pair: 1,
        cells: { 1: "F", 2: "D", 3: "X", 4: "M", 5: "W" },
        explanation: "Takes the single D$ port at M4.",
      },
      {
        insn: "lw  $3, 4($1)",
        pipe: "pipe 1",
        pair: 1,
        cells: { 1: "F", 2: "D", 3: "*p", 4: "X", 5: "M", 6: "W" },
        explanation: "Single load port! Holds 1 cycle (*p) so M lands at C5 instead of colliding at C4.",
      },
      {
        insn: "lw  $4, 8($1)",
        pipe: "pipe 0",
        pair: 2,
        cells: { 2: "F", 3: "D", 4: "X", 5: "*m", 6: "M", 7: "W" },
        explanation: "Load port busy at C5 (lw $3) -> holds (*m) until M6. Produces $4 after M6 (WX at W7).",
      },
      {
        insn: "add $6, $4, $15",
        pipe: "pipe 1",
        pair: 2,
        cells: { 2: "F", 3: "*d", 4: "*d", 5: "*d", 6: "D", 7: "X", 8: "M", 9: "W" },
        explanation: "Load-use RAW on $4! Cannot use MX on a load -> takes WX@7 from lw $4 W7.",
      },
      {
        insn: "add $7, $12, $13",
        pipe: "pipe 0",
        pair: 3,
        cells: { 3: "F", 4: "*d", 5: "*d", 6: "D", 7: "X", 8: "M", 9: "W" },
        explanation: "100% independent, YET stalls 2 cycles (*d) because in-order forbids passing add $6!",
      },
      {
        insn: "add $8, $17, $16",
        pipe: "pipe 0",
        pair: 4,
        cells: { 6: "F", 7: "D", 8: "X", 9: "M", 10: "W" },
        explanation: "Independent. Produces $8 at M9 for its pair-mate lw $9.",
      },
      {
        insn: "lw  $9, 0($8)",
        pipe: "pipe 1",
        pair: 4,
        cells: { 6: "F", 7: "*d", 8: "D", 9: "X", 10: "M", 11: "W" },
        explanation: "Intra-pair RAW on $8 -> stalls 1 cycle (*d) then takes MX@9 from add $8 M9! Total = 11 cycles.",
      },
    ],
    hazards: [
      { insn: "lw $2, 0($1)", pipe: "pipe 0", pair: 1, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "—", note: "First load" },
      { insn: "lw $3, 4($1)", pipe: "pipe 1", pair: 1, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "D$ port (*p)", note: "Only 1 load/cycle" },
      { insn: "lw $4, 8($1)", pipe: "pipe 0", pair: 2, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "D$ port (*m)", note: "Waits for lw $3 M5" },
      { insn: "add $6, $4, $15", pipe: "pipe 1", pair: 2, rawReg: "$4", rawInsn: "lw $4", wawReg: "—", wawInsn: "—", bypassUsed: "WX @ C7", structural: "—", note: "Load needs WX (not MX)" },
      { insn: "add $7, $12, $13", pipe: "pipe 0", pair: 3, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "In-order lock", note: "Independent but blocked by add $6" },
      { insn: "add $8, $17, $16", pipe: "pipe 0", pair: 4, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "—", note: "Clean" },
      { insn: "lw $9, 0($8)", pipe: "pipe 1", pair: 4, rawReg: "$8", rawInsn: "add $8", wawReg: "—", wawInsn: "—", bypassUsed: "MX @ C9", structural: "—", note: "Intra-pair RAW" },
    ],
    arrows: [
      { fromRow: 2, toRow: 3, cycle: 7, type: "WX", reg: "$4" },
      { fromRow: 5, toRow: 6, cycle: 9, type: "MX", reg: "$8" },
    ],
    keyTakeaway:
      "Scalar takes 12 cycles; 2-wide takes 11 cycles — we only save 1 cycle! This motivates Out-of-Order execution so independent instructions like add $7 don't sit idle behind stalled older instructions.",
  },
  {
    id: "mt25-scalar",
    title: "Midterm Marking Scheme — Scalar 'Only Correct For Final'",
    source: "MS25 Part B ('Only Correct for Final') · 4-Stage Multiplier",
    summary:
      "Demonstrates the exact scalar final-exam convention: delay F (place next F directly beneath previous D), multi-cycle P0–P3 stages, MX + WX + WD.",
    totalCycles: 14,
    assumptions: [
      "Scalar 5-stage pipeline (1 instruction per stage per cycle)",
      "4-stage pipelined multiplier: P0, P1, P2, P3 (replaces X + M)",
      "MX + WX + WD bypassing available (no WM)",
      "Final convention: delay F so next F aligns with previous D (no stalling after F on an empty pipe!)",
    ],
    rows: [
      {
        insn: "lw   $3, 4($2)",
        pipe: "scalar",
        pair: 1,
        cells: { 1: "F", 2: "D", 3: "X", 4: "M", 5: "W" },
        explanation: "Produces $3 at end of M4 -> available via WX at W5.",
      },
      {
        insn: "add  $1, $3, $4",
        pipe: "scalar",
        pair: 2,
        cells: { 2: "F", 3: "*d", 4: "D", 5: "X", 6: "M", 7: "W" },
        explanation: "Load-use RAW on $3 -> 1 bubble (*d at C3), then WX@5 from lw W5!",
      },
      {
        insn: "sw   $4, 10($3)",
        pipe: "scalar",
        pair: 3,
        cells: { 4: "F", 5: "D", 6: "X", 7: "M", 8: "W" },
        explanation: "F delayed to C4 (aligned with add's D4!). $3 is already written at W5 -> WD@5!",
        wdCycle: 5,
      },
      {
        insn: "mul  $4, $1, $2",
        pipe: "scalar",
        pair: 4,
        cells: { 5: "F", 6: "D", 7: "P0", 8: "P1", 9: "P2", 10: "P3", 11: "W" },
        explanation: "RAW on $1 from add -> WX@7 (add W7 -> mul P0 at C7). 4 multiplier stages P0–P3.",
      },
      {
        insn: "addi $3, $4, 8",
        pipe: "scalar",
        pair: 5,
        cells: { 6: "F", 7: "*d", 8: "*d", 9: "*d", 10: "D", 11: "X", 12: "M", 13: "W" },
        explanation: "RAW on $4 from mul -> waits 3 bubbles (*d) until WX@11 from mul W11!",
      },
      {
        insn: "bre  $2, $3, $4",
        pipe: "scalar",
        pair: 6,
        cells: { 10: "F", 11: "D", 12: "X", 13: "M", 14: "W" },
        explanation: "F delayed to C10 (aligned with addi D10). Uses WD@11 for $4 and MX@12 from addi M12 for $3!",
        wdCycle: 11,
      },
    ],
    hazards: [
      { insn: "lw $3, 4($2)", pipe: "scalar", pair: 1, rawReg: "—", rawInsn: "—", wawReg: "—", wawInsn: "—", bypassUsed: "—", structural: "—", note: "Produces $3 after M4" },
      { insn: "add $1, $3, $4", pipe: "scalar", pair: 2, rawReg: "$3", rawInsn: "lw", wawReg: "—", wawInsn: "—", bypassUsed: "WX @ C5", structural: "—", note: "Saves 1 cycle over WD" },
      { insn: "sw $4, 10($3)", pipe: "scalar", pair: 3, rawReg: "$3", rawInsn: "lw", wawReg: "—", wawInsn: "—", bypassUsed: "WD @ C5", structural: "F stage @ C3", note: "WAR $4 is NOT a hazard" },
      { insn: "mul $4, $1, $2", pipe: "scalar", pair: 4, rawReg: "$1", rawInsn: "add", wawReg: "—", wawInsn: "—", bypassUsed: "WX @ C7", structural: "—", note: "P0–P3 replaces X/M" },
      { insn: "addi $3, $4, 8", pipe: "scalar", pair: 5, rawReg: "$4", rawInsn: "mul", wawReg: "—", wawInsn: "—", bypassUsed: "WX @ C11", structural: "—", note: "WX from mul W11 -> X11" },
      { insn: "bre $2, $3, $4", pipe: "scalar", pair: 6, rawReg: "$3, $4", rawInsn: "addi, mul", wawReg: "—", wawInsn: "—", bypassUsed: "MX @ C12, WD @ C11", structural: "F stage @ C7–9", note: "Saves 2 cycles via MX" },
    ],
    arrows: [
      { fromRow: 0, toRow: 1, cycle: 5, type: "WX", reg: "$3" },
      { fromRow: 1, toRow: 3, cycle: 7, type: "WX", reg: "$1" },
      { fromRow: 3, toRow: 4, cycle: 11, type: "WX", reg: "$4" },
      { fromRow: 4, toRow: 5, cycle: 12, type: "MX", reg: "$3" },
    ],
    keyTakeaway:
      "Marking scheme deductions: -1 for each missed WD bypass, up to -2 for bypass mistakes, up to -3 for wrong P0–P3 stages, and don't forget to list structural F-stage hazards on scalar diagrams!",
  },
];
