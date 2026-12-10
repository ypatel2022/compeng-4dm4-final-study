export type OooAlgorithm = "scoreboard" | "tomasulo" | "p6";

export interface OooInstruction {
  id: number;
  text: string;
  dest: string;
  ds: number | null;
  is: number | null;
  xCycles: number[];
  wOrCm: number | null;
  rt?: number | null; // P6 only
  order?: string;
  why?: string;
}

export interface FuRow {
  tag: string;
  fu: string;
  busy: "Y" | "N";
  op: string;
  // Scoreboard fields
  rdst?: string;
  r1?: string;
  r2?: string;
  // Tomasulo/P6 fields
  tRob?: string;
  v1?: string;
  v2?: string;
  // Shared
  t1: string;
  t2: string;
  changed?: boolean;
}

export interface RobRow {
  num: number;
  insn: string;
  dest: string;
  val: string;
  is: string;
  x: string;
  cm: string;
  state: "empty" | "active" | "complete" | "retired";
  isHead?: boolean;
  isTail?: boolean;
}

export interface OooCycleSnapshot {
  cycle: number;
  headline: string;
  events: string[];
  trapCallout?: string;
  cdb?: { tag: string; value: string } | null;
  regStatus: Record<string, string>;
  fus: FuRow[];
  rob?: RobRow[];
}

export interface OooScenario {
  id: string;
  title: string;
  algorithm: OooAlgorithm;
  source: string;
  description: string;
  assumptions: string[];
  registers: string[];
  instructions: OooInstruction[];
  cycles: OooCycleSnapshot[];
}

export const OOO_SCENARIOS: OooScenario[] = [
  // =========================================================================
  // 1. REVIEW SESSION 1 — SCOREBOARDING
  // =========================================================================
  {
    id: "rs1-scoreboard",
    title: "Review Session 1 — Scoreboarding (6 Insn, 10 Cycles)",
    algorithm: "scoreboard",
    source: "Review Session 1 Official Solution",
    description:
      "Scalar scoreboard with 5 FUs (ALU, Load, Store, FPU1, FPU2), 2-cycle FPU, same-cycle W->IS and W->DS. Watch Structural + WAW at DS, RAW at IS, and scalar W precedence at Cycle 7!",
    assumptions: [
      "Scalar: max 1 instruction enters DS, IS, W per cycle (older takes precedence)",
      "All FUs = 1 cycle X, except FPU = 2 cycles X (FPUs run in parallel with other FUs)",
      "Check Structural + WAW at DS, RAW at IS, WAR at W",
      "Same-cycle W -> RAW-dependent IS and W -> structural-dependent DS allowed",
    ],
    registers: ["f0", "f1", "f2", "r0"],
    instructions: [
      { id: 1, text: "ldf  f0, 4(r0)", dest: "f0", ds: 1, is: 2, xCycles: [3], wOrCm: 4, order: "1", why: "Clean start" },
      { id: 2, text: "mulf f2, f1, f0", dest: "f2", ds: 2, is: 4, xCycles: [5, 6], wOrCm: 7, order: "2", why: "RAW on f0 -> IS in ldf's W cycle (C4)" },
      { id: 3, text: "ldf  f0, 8(r0)", dest: "f0", ds: 4, is: 5, xCycles: [6], wOrCm: 8, order: "3", why: "Structural (Load) + WAW (f0) block DS until C4; W=8 because older mulf takes W=7" },
      { id: 4, text: "divf f1, f2, f0", dest: "f1", ds: 5, is: 8, xCycles: [9, 10], wOrCm: null, why: "RAW on f2 (FPU1, W7) & f0 (Load, W8) -> IS at C8" },
      { id: 5, text: "stf  f1, 12(r0)", dest: "—", ds: 6, is: null, xCycles: [], wOrCm: null, why: "Waiting at IS for RAW on f1 (FPU2)" },
      { id: 6, text: "addi r0, r0, 32", dest: "r0", ds: 7, is: 9, xCycles: [10], wOrCm: null, why: "Older divf takes IS@8 -> addi IS@9, X@10 (then WAR-blocked at W by stf reading r0!)" },
    ],
    cycles: [
      {
        cycle: 1,
        headline: "ldf #1 dispatches into Load FU",
        events: ["ldf #1 DS -> Load FU (Busy=Y, Rdst=f0, R2=r0). Register Status[f0] = Load."],
        regStatus: { f0: "Load", f1: "—", f2: "—", r0: "—" },
        fus: [
          { tag: "1", fu: "ALU", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "Y", op: "ldf", rdst: "f0", r1: "", r2: "r0", t1: "", t2: "", changed: true },
          { tag: "3", fu: "Store", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "4", fu: "FPU1", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "5", fu: "FPU2", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 2,
        headline: "ldf #1 issues; mulf dispatches into FPU1 with T2=Load",
        events: [
          "ldf #1 IS (no RAW tags pending -> reads r0 from RF).",
          "mulf DS -> FPU1 (Rdst=f2, R1=f1, R2=f0). f0 is pending from Load, so T2 = Load. RegStatus[f2] = FPU1.",
        ],
        regStatus: { f0: "Load", f1: "—", f2: "FPU1", r0: "—" },
        fus: [
          { tag: "1", fu: "ALU", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "Y", op: "ldf", rdst: "f0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "3", fu: "Store", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "4", fu: "FPU1", busy: "Y", op: "mulf", rdst: "f2", r1: "f1", r2: "f0", t1: "", t2: "Load", changed: true },
          { tag: "5", fu: "FPU2", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 3,
        headline: "ldf #1 executes; ldf #2 stalls at DS (Structural + WAW!)",
        events: [
          "ldf #1 X (1-cycle load).",
          "mulf cannot IS (RAW on f0, T2=Load).",
          "ldf #2 STALLS at DS: BOTH Load FU is busy (Structural) AND f0 already has Tw=Load (WAW)!",
        ],
        trapCallout: "In-order Dispatch: because ldf #2 cannot DS at C3, nothing younger (divf, stf, addi) can DS either!",
        regStatus: { f0: "Load", f1: "—", f2: "FPU1", r0: "—" },
        fus: [
          { tag: "1", fu: "ALU", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "Y", op: "ldf", rdst: "f0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "3", fu: "Store", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "4", fu: "FPU1", busy: "Y", op: "mulf", rdst: "f2", r1: "f1", r2: "f0", t1: "", t2: "Load" },
          { tag: "5", fu: "FPU2", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 4,
        headline: "Busy cycle! ldf #1 W -> mulf IS (same cycle) + ldf #2 DS (same cycle)",
        events: [
          "ldf #1 W (Order #1): writes f0 to RF, clears T2=Load in FPU1, frees Load FU.",
          "mulf IS in the SAME cycle (per same-cycle W->IS assumption)!",
          "ldf #2 DS into newly freed Load FU in the SAME cycle (per same-cycle W->DS)! RegStatus[f0] stays Load.",
        ],
        trapCallout: "TA Clarification (2026-11-13): Scoreboard same-cycle W->IS depends on RF design — the exam will explicitly state whether it's allowed (RS1 says YES).",
        regStatus: { f0: "Load", f1: "—", f2: "FPU1", r0: "—" },
        fus: [
          { tag: "1", fu: "ALU", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "Y", op: "ldf", rdst: "f0", r1: "", r2: "r0", t1: "", t2: "", changed: true },
          { tag: "3", fu: "Store", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "4", fu: "FPU1", busy: "Y", op: "mulf", rdst: "f2", r1: "f1", r2: "f0", t1: "", t2: "", changed: true },
          { tag: "5", fu: "FPU2", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 5,
        headline: "mulf X(1/2); ldf #2 IS; divf DS into FPU2",
        events: [
          "mulf starts 2-cycle X (cycle 5 of 5,6).",
          "ldf #2 IS (r0 ready).",
          "divf DS -> FPU2 (Rdst=f1, R1=f2 [T1=FPU1], R2=f0 [T2=Load]). RegStatus[f1] = FPU2.",
        ],
        regStatus: { f0: "Load", f1: "FPU2", f2: "FPU1", r0: "—" },
        fus: [
          { tag: "1", fu: "ALU", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "Y", op: "ldf", rdst: "f0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "3", fu: "Store", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "4", fu: "FPU1", busy: "Y", op: "mulf", rdst: "f2", r1: "f1", r2: "f0", t1: "", t2: "" },
          { tag: "5", fu: "FPU2", busy: "Y", op: "divf", rdst: "f1", r1: "f2", r2: "f0", t1: "FPU1", t2: "Load", changed: true },
        ],
      },
      {
        cycle: 6,
        headline: "mulf X(2/2) & ldf #2 X run in parallel; stf DS into Store",
        events: [
          "mulf finishes X (cycle 6 of 5,6). ldf #2 runs X in parallel!",
          "stf DS -> Store FU (no Rdst! R1=f1 [T1=FPU2], R2=r0 ready). No RegStatus update for stores.",
        ],
        regStatus: { f0: "Load", f1: "FPU2", f2: "FPU1", r0: "—" },
        fus: [
          { tag: "1", fu: "ALU", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "Y", op: "ldf", rdst: "f0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "3", fu: "Store", busy: "Y", op: "stf", rdst: "—", r1: "f1", r2: "r0", t1: "FPU2", t2: "", changed: true },
          { tag: "4", fu: "FPU1", busy: "Y", op: "mulf", rdst: "f2", r1: "f1", r2: "f0", t1: "", t2: "" },
          { tag: "5", fu: "FPU2", busy: "Y", op: "divf", rdst: "f1", r1: "f2", r2: "f0", t1: "FPU1", t2: "Load" },
        ],
      },
      {
        cycle: 7,
        headline: "W-stage tie! Older mulf wins W@7 over ldf #2; addi DS -> ALU",
        events: [
          "BOTH mulf and ldf #2 finished X at C6! Scalar rule: only 1 W per cycle -> older mulf wins W@7 (Order #2), clears RegStatus[f2] & T1=FPU1 in FPU2, frees FPU1.",
          "ldf #2 waits 1 cycle for W@8.",
          "addi DS -> ALU (Rdst=r0, R2=r0 ready). RegStatus[r0] = ALU.",
        ],
        trapCallout: "Classic Exam Deduction: forgetting that scalar allows only ONE W per cycle! Older instruction ALWAYS wins W.",
        regStatus: { f0: "Load", f1: "FPU2", f2: "—", r0: "ALU" },
        fus: [
          { tag: "1", fu: "ALU", busy: "Y", op: "addi", rdst: "r0", r1: "", r2: "r0", t1: "", t2: "", changed: true },
          { tag: "2", fu: "Load", busy: "Y", op: "ldf", rdst: "f0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "3", fu: "Store", busy: "Y", op: "stf", rdst: "—", r1: "f1", r2: "r0", t1: "FPU2", t2: "" },
          { tag: "4", fu: "FPU1", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "", changed: true },
          { tag: "5", fu: "FPU2", busy: "Y", op: "divf", rdst: "f1", r1: "f2", r2: "f0", t1: "", t2: "Load", changed: true },
        ],
      },
      {
        cycle: 8,
        headline: "ldf #2 W@8 -> divf IS@8 (beats addi by age!)",
        events: [
          "ldf #2 W@8 (Order #3): writes f0, clears RegStatus[f0] & T2=Load in FPU2, frees Load FU.",
          "Now BOTH divf (older) and addi (younger) can IS! In Scoreboarding, older divf takes IS@8.",
        ],
        regStatus: { f0: "—", f1: "FPU2", f2: "—", r0: "ALU" },
        fus: [
          { tag: "1", fu: "ALU", busy: "Y", op: "addi", rdst: "r0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "", changed: true },
          { tag: "3", fu: "Store", busy: "Y", op: "stf", rdst: "—", r1: "f1", r2: "r0", t1: "FPU2", t2: "" },
          { tag: "4", fu: "FPU1", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "5", fu: "FPU2", busy: "Y", op: "divf", rdst: "f1", r1: "f2", r2: "f0", t1: "", t2: "", changed: true },
        ],
      },
      {
        cycle: 9,
        headline: "divf X(1/2); addi IS@9 (NOT blocked by WAR!)",
        events: [
          "divf starts 2-cycle X (cycle 9 of 9,10).",
          "addi IS@9! Remember: WAR is checked at W, NOT at IS — so addi issues and executes normally!",
        ],
        regStatus: { f0: "—", f1: "FPU2", f2: "—", r0: "ALU" },
        fus: [
          { tag: "1", fu: "ALU", busy: "Y", op: "addi", rdst: "r0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "3", fu: "Store", busy: "Y", op: "stf", rdst: "—", r1: "f1", r2: "r0", t1: "FPU2", t2: "" },
          { tag: "4", fu: "FPU1", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "5", fu: "FPU2", busy: "Y", op: "divf", rdst: "f1", r1: "f2", r2: "f0", t1: "", t2: "" },
        ],
      },
      {
        cycle: 10,
        headline: "divf X(2/2) & addi X@10 — End of 10-Cycle Window",
        events: [
          "divf finishes X(10) and addi executes X(10) in parallel.",
          "What happens at C11? divf writes W@11, stf issues IS@11 (reads old r0), and ONLY AFTER stf reads r0 can addi write W@12 (WAR cleared)!",
        ],
        trapCallout: "Compare this exact cycle 8–10 window with Review Session 2 Tomasulo: in Tomasulo, addi finishes W@10 because stf already copied [r0] into its Reservation Station at DS!",
        regStatus: { f0: "—", f1: "FPU2", f2: "—", r0: "ALU" },
        fus: [
          { tag: "1", fu: "ALU", busy: "Y", op: "addi", rdst: "r0", r1: "", r2: "r0", t1: "", t2: "" },
          { tag: "2", fu: "Load", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "3", fu: "Store", busy: "Y", op: "stf", rdst: "—", r1: "f1", r2: "r0", t1: "FPU2", t2: "" },
          { tag: "4", fu: "FPU1", busy: "N", op: "", rdst: "", r1: "", r2: "", t1: "", t2: "" },
          { tag: "5", fu: "FPU2", busy: "Y", op: "divf", rdst: "f1", r1: "f2", r2: "f0", t1: "", t2: "" },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. REVIEW SESSION 2 — TOMASULO
  // =========================================================================
  {
    id: "rs2-tomasulo",
    title: "Review Session 2 — Tomasulo's Algorithm (CDB Tie-Break!)",
    algorithm: "tomasulo",
    source: "Review Session 2 Official Solution (live corrected 1:31:37)",
    description:
      "Same 6-instruction program as RS1, now on Tomasulo! Watch the famous Cycle 8 CDB tie-break (ready addi beats CDB-receiving divf -> addi completes W@10 with ZERO WAR stall!).",
    assumptions: [
      "Tags are RS numbers (RS1=ALU, RS2=Load, RS3=Store, RS4=FPU1, RS5=FPU2)",
      "Scalar: 1 DS, 1 IS, 1 CDB broadcast (W) per cycle",
      "IS Tie-Break Rule: if two instructions can IS, the one taking a value from CDB this cycle WAITS; ready instruction goes first!",
      "Single-source op puts value in V2 (convention). RS freed at W.",
    ],
    registers: ["f0", "f1", "f2", "r0"],
    instructions: [
      { id: 1, text: "ldf  f0, 4(r0)", dest: "f0", ds: 1, is: 2, xCycles: [3], wOrCm: 4, order: "1", why: "CDB(RS2, [f0]) at C4" },
      { id: 2, text: "mulf f2, f1, f0", dest: "f2", ds: 2, is: 4, xCycles: [5, 6], wOrCm: 7, order: "2", why: "Captures CDB.V at C4 & IS same cycle; CDB(RS4, [f2]) at C7" },
      { id: 3, text: "ldf  f0, 8(r0)", dest: "f0", ds: 4, is: 5, xCycles: [6], wOrCm: 8, order: "3", why: "Structural (RS2 busy) blocks DS until C4; loses C7 CDB to older mulf -> CDB(RS2, [f0]) at C8" },
      { id: 4, text: "divf f1, f2, f0", dest: "f1", ds: 5, is: 9, xCycles: [10], wOrCm: null, why: "TRAP! At C8 gets f0 from CDB while addi is already ready -> divf WAITS -> IS@9!" },
      { id: 5, text: "stf  f1, 12(r0)", dest: "—", ds: 6, is: null, xCycles: [], wOrCm: null, why: "Copies [r0] at DS (no WAR possible!); waits on T1=RS5" },
      { id: 6, text: "addi r0, r0, 32", dest: "r0", ds: 7, is: 8, xCycles: [9], wOrCm: 10, order: "4", why: "Beats divf at C8 IS, completes W@10 with NO WAR stall (4 done vs 3 in RS1)!" },
    ],
    cycles: [
      {
        cycle: 1,
        headline: "ldf #1 DS -> RS2 (Load), copies [r0] into V2",
        events: ["ldf #1 allocates RS2 (V2=[r0]). RegStatus[f0] = RS2."],
        cdb: null,
        regStatus: { f0: "RS2", f1: "—", f2: "—", r0: "—" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "Y", op: "ldf", v1: "", v2: "[r0]", t1: "", t2: "", changed: true },
          { tag: "RS3", fu: "Store", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS5", fu: "FPU2", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 2,
        headline: "ldf #1 IS; mulf DS -> RS4 (V1=[f1], T2=RS2)",
        events: ["ldf #1 IS@2.", "mulf allocates RS4: copies [f1] into V1, records tag T2=RS2 for f0. RegStatus[f2] = RS4."],
        cdb: null,
        regStatus: { f0: "RS2", f1: "—", f2: "RS4", r0: "—" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "Y", op: "ldf", v1: "", v2: "[r0]", t1: "", t2: "" },
          { tag: "RS3", fu: "Store", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "Y", op: "mulf", v1: "[f1]", v2: "", t1: "", t2: "RS2", changed: true },
          { tag: "RS5", fu: "FPU2", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 3,
        headline: "ldf #1 X; ldf #2 stalls ONLY for Structural (RS2 busy)",
        events: ["ldf #1 X@3.", "ldf #2 stalls at DS — NOT because of WAW (Tomasulo has no WAW stalls!), purely because there is only 1 Load RS (RS2) and it's busy."],
        cdb: null,
        regStatus: { f0: "RS2", f1: "—", f2: "RS4", r0: "—" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "Y", op: "ldf", v1: "", v2: "[r0]", t1: "", t2: "" },
          { tag: "RS3", fu: "Store", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "Y", op: "mulf", v1: "[f1]", v2: "", t1: "", t2: "RS2" },
          { tag: "RS5", fu: "FPU2", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 4,
        headline: "CDB Broadcast (RS2, [f0]) -> mulf captures & IS@4; ldf #2 DS@4",
        events: [
          "ldf #1 W@4 broadcasts (RS2, [f0]) on CDB -> RS4 snoops RS2, latches V2=CDB.V, clears T2!",
          "mulf IS@4 in the SAME cycle via CDB bypass (no other ready instruction competing).",
          "ldf #2 DS@4 into newly freed RS2 (V2=[r0]). RegStatus[f0] re-points to RS2.",
        ],
        cdb: { tag: "RS2", value: "[f0]" },
        regStatus: { f0: "RS2", f1: "—", f2: "RS4", r0: "—" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "Y", op: "ldf", v1: "", v2: "[r0]", t1: "", t2: "", changed: true },
          { tag: "RS3", fu: "Store", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "Y", op: "mulf", v1: "[f1]", v2: "CDB.V", t1: "", t2: "", changed: true },
          { tag: "RS5", fu: "FPU2", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
        ],
      },
      {
        cycle: 5,
        headline: "mulf X(1/2); ldf #2 IS@5; divf DS -> RS5 (T1=RS4, T2=RS2)",
        events: ["mulf X(5).", "ldf #2 IS@5.", "divf DS@5 -> RS5 (T1=RS4, T2=RS2). RegStatus[f1] = RS5."],
        cdb: null,
        regStatus: { f0: "RS2", f1: "RS5", f2: "RS4", r0: "—" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "Y", op: "ldf", v1: "", v2: "[r0]", t1: "", t2: "" },
          { tag: "RS3", fu: "Store", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "Y", op: "mulf", v1: "[f1]", v2: "CDB.V", t1: "", t2: "" },
          { tag: "RS5", fu: "FPU2", busy: "Y", op: "divf", v1: "", v2: "", t1: "RS4", t2: "RS2", changed: true },
        ],
      },
      {
        cycle: 6,
        headline: "mulf X(2/2) & ldf #2 X@6; stf DS -> RS3 (copies [r0]!)",
        events: [
          "mulf X(6) & ldf #2 X(6) finish in parallel.",
          "stf DS@6 -> RS3: copies [r0] into V2 right now! Even if addi changes r0 later, stf already has its private copy (WAR eliminated!). T1=RS5.",
        ],
        cdb: null,
        regStatus: { f0: "RS2", f1: "RS5", f2: "RS4", r0: "—" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "Y", op: "ldf", v1: "", v2: "[r0]", t1: "", t2: "" },
          { tag: "RS3", fu: "Store", busy: "Y", op: "stf", v1: "", v2: "[r0]", t1: "RS5", t2: "", changed: true },
          { tag: "RS4", fu: "FPU1", busy: "Y", op: "mulf", v1: "[f1]", v2: "CDB.V", t1: "", t2: "" },
          { tag: "RS5", fu: "FPU2", busy: "Y", op: "divf", v1: "", v2: "", t1: "RS4", t2: "RS2" },
        ],
      },
      {
        cycle: 7,
        headline: "CDB Broadcast (RS4, [f2]) -> divf grabs V1=CDB.V; addi DS -> RS1",
        events: [
          "CDB structural conflict: older mulf beats ldf #2! mulf W@7 broadcasts (RS4, [f2]), frees RS4, clears RegStatus[f2] (next cycle).",
          "RS5 (divf) snoops RS4 -> captures V1=CDB.V, clears T1 (still waiting on T2=RS2).",
          "addi DS@7 -> RS1 (V2=[r0]). RegStatus[r0] = RS1.",
        ],
        cdb: { tag: "RS4", value: "[f2]" },
        regStatus: { f0: "RS2", f1: "RS5", f2: "RS4 (cleared)", r0: "RS1" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "Y", op: "addi", v1: "", v2: "[r0]", t1: "", t2: "", changed: true },
          { tag: "RS2", fu: "Load", busy: "Y", op: "ldf", v1: "", v2: "[r0]", t1: "", t2: "" },
          { tag: "RS3", fu: "Store", busy: "Y", op: "stf", v1: "", v2: "[r0]", t1: "RS5", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "", changed: true },
          { tag: "RS5", fu: "FPU2", busy: "Y", op: "divf", v1: "CDB.V", v2: "", t1: "", t2: "RS2", changed: true },
        ],
      },
      {
        cycle: 8,
        headline: "EXAM TRAP! CDB (RS2, [f0]) feeds divf, BUT ready addi wins IS@8!",
        events: [
          "ldf #2 W@8 broadcasts (RS2, [f0]) -> RS5 (divf) captures V2=CDB.V and clears T2; frees RS2.",
          "Both divf (just got operand from CDB) and addi (already had [r0] since C7) want IS!",
          "Prof's CDB Tie-Break Rule: the instruction taking a value from CDB THIS cycle waits (propagation delay) -> addi wins IS@8!",
        ],
        trapCallout: "Live RS2 correction (1:31:37): divf MUST wait until IS@9 because addi is already ready in RS1 without needing the CDB this cycle!",
        cdb: { tag: "RS2", value: "[f0]" },
        regStatus: { f0: "RS2 (cleared)", f1: "RS5", f2: "—", r0: "RS1" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "Y", op: "addi", v1: "", v2: "[r0]", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "", changed: true },
          { tag: "RS3", fu: "Store", busy: "Y", op: "stf", v1: "", v2: "[r0]", t1: "RS5", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS5", fu: "FPU2", busy: "Y", op: "divf", v1: "CDB.V", v2: "CDB.V", t1: "", t2: "", changed: true },
        ],
      },
      {
        cycle: 9,
        headline: "addi X@9; divf IS@9",
        events: ["addi executes X@9.", "divf (now with both CDB.V values latched) issues IS@9!"],
        cdb: null,
        regStatus: { f0: "—", f1: "RS5", f2: "—", r0: "RS1" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "Y", op: "addi", v1: "", v2: "[r0]", t1: "", t2: "" },
          { tag: "RS2", fu: "Load", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS3", fu: "Store", busy: "Y", op: "stf", v1: "", v2: "[r0]", t1: "RS5", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS5", fu: "FPU2", busy: "Y", op: "divf", v1: "CDB.V", v2: "CDB.V", t1: "", t2: "" },
        ],
      },
      {
        cycle: 10,
        headline: "addi W@10 (Order #4, NO WAR wait!); divf X(1/2)",
        events: [
          "addi W@10 broadcasts (RS1, [r0]) on CDB and writes RF[r0] immediately! stf in RS3 is completely unaffected because it already copied old [r0] at C6.",
          "divf runs X(10). Tomasulo completed 4 instructions in 10 cycles vs 3 in Scoreboarding!",
        ],
        cdb: { tag: "RS1", value: "[r0]" },
        regStatus: { f0: "—", f1: "RS5", f2: "—", r0: "RS1 (cleared)" },
        fus: [
          { tag: "RS1", fu: "ALU", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "", changed: true },
          { tag: "RS2", fu: "Load", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS3", fu: "Store", busy: "Y", op: "stf", v1: "", v2: "[r0]", t1: "RS5", t2: "" },
          { tag: "RS4", fu: "FPU1", busy: "N", op: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "RS5", fu: "FPU2", busy: "Y", op: "divf", v1: "CDB.V", v2: "CDB.V", t1: "", t2: "" },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. TUTORIAL 11 — PENTIUM 6 (TOMASULO + ROB)
  // =========================================================================
  {
    id: "t11-p6",
    title: "Tutorial 11 — Pentium 6 (Tomasulo + ROB, 13 Cycles)",
    algorithm: "p6",
    source: "Tutorial 11 Official Solution + TA Clarification (2026-11-25)",
    description:
      "Full P6 walkthrough: ROB# tags, T+ notation (ready in ROB!), RS freed at X (NOT W!), CDB tie-break at IS, and strict in-order head-pointer Retirement (RT = CM + 1).",
    assumptions: [
      "FUs: ALU1, ALU2, Load, Store, FP1 (FP = 2 cycles, others = 1 cycle)",
      "Tags = ROB# (not RS#!). Register Status: ROB#n (not ready), ROB#n+ (ready in ROB)",
      "RS is freed at X (reusable in the SAME cycle! e.g. ld DS@3 = ldf X@3)",
      "TA Rule (2026-11-25): RT is exactly 1 cycle after CM when at ROB head (1 RT per cycle, strictly in order)",
    ],
    registers: ["f1", "f2", "r1", "r2"],
    instructions: [
      { id: 1, text: "ldf  f1, X(r1)", dest: "f1", ds: 1, is: 2, xCycles: [3], wOrCm: 4, rt: 5, why: "Load RS freed at X3; CM4 sets f1=ROB#1+; RT5 moves head -> ROB#2" },
      { id: 2, text: "mulf f2, f1, f1", dest: "f2", ds: 2, is: 5, xCycles: [6, 7], wOrCm: 8, rt: 9, why: "Loses C4 IS to ready ld -> IS5; FP1 freed at X6; CM8 -> RT9" },
      { id: 3, text: "ld   r2, Y(r1)", dest: "r2", ds: 3, is: 4, xCycles: [5], wOrCm: 6, rt: 10, why: "DS3 uses Load RS freed at ldf X3! CM6, then STALLS ON RT behind mulf until RT10!" },
      { id: 4, text: "addi r2, r2, 5", dest: "r2", ds: 4, is: 7, xCycles: [8], wOrCm: 10, rt: 11, why: "Overwrites RegStatus[r2]=ROB#4; loses C6 IS to ready addi r1 -> IS7; CM10 -> RT11" },
      { id: 5, text: "addi r1, r1, 8", dest: "r1", ds: 5, is: 6, xCycles: [7], wOrCm: 9, rt: 12, why: "Beats addi r2 at C6 IS; loses C8 CDB to older mulf -> CM9 -> RT12" },
      { id: 6, text: "stf  f2, X(r1)", dest: "—", ds: 6, is: 9, xCycles: [10], wOrCm: 11, rt: 13, why: "T1=ROB#2 (f2), T2=ROB#5 (r1); Store RS freed at X10 -> CM11 -> RT13" },
      { id: 7, text: "stf  r2, Y(r1)", dest: "—", ds: 10, is: 11, xCycles: [12], wOrCm: 13, rt: 14, why: "DS10 into Store RS freed at stf6 X10! Copies r2 from ROB#4+ & r1 from ROB#5+!" },
    ],
    cycles: [
      {
        cycle: 1,
        headline: "ROB#1 ldf DS@1 (head=1, tail=1)",
        events: ["ldf allocates ROB#1 and Load RS (T_ROB=ROB#1, V2=REG[r1]). RegStatus[f1]=ROB#1."],
        cdb: null,
        regStatus: { f1: "ROB#1", f2: "—", r1: "—", r2: "—" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "Y", op: "ldf", tRob: "ROB#1", v1: "", v2: "REG[r1]", t1: "", t2: "", changed: true },
          { tag: "4", fu: "Store", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "", is: "", x: "", cm: "", state: "active", isHead: true, isTail: true },
        ],
      },
      {
        cycle: 2,
        headline: "ldf IS@2; mulf DS@2 -> ROB#2 & FP1 (T1=T2=ROB#1)",
        events: ["ldf IS@2.", "mulf allocates ROB#2 (tail=2) & FP1 (T_ROB=ROB#2, T1=ROB#1, T2=ROB#1). RegStatus[f2]=ROB#2."],
        cdb: null,
        regStatus: { f1: "ROB#1", f2: "ROB#2", r1: "—", r2: "—" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "Y", op: "ldf", tRob: "ROB#1", v1: "", v2: "REG[r1]", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "5", fu: "FP1", busy: "Y", op: "mulf", tRob: "ROB#2", v1: "", v2: "", t1: "ROB#1", t2: "ROB#1", changed: true },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "", is: "2", x: "", cm: "", state: "active", isHead: true },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 3,
        headline: "P6 SUPERPOWER! ldf X@3 frees Load RS -> ld DS@3 same cycle!",
        events: [
          "ldf enters X@3 -> in P6, RS is freed at X (NOT W!), because results are tagged by ROB#!",
          "ld r2, Y(r1) immediately reuses Load RS at DS@3 (ROB#3, V2=REG[r1]). RegStatus[r2]=ROB#3.",
        ],
        trapCallout: "Key P6 vs Tomasulo difference: Tomasulo frees RS at W (because RS# is the tag). P6 frees RS at X (because ROB# is the tag)!",
        cdb: null,
        regStatus: { f1: "ROB#1", f2: "ROB#2", r1: "—", r2: "ROB#3" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "Y", op: "ld", tRob: "ROB#3", v1: "", v2: "REG[r1]", t1: "", t2: "", changed: true },
          { tag: "4", fu: "Store", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "5", fu: "FP1", busy: "Y", op: "mulf", tRob: "ROB#2", v1: "", v2: "", t1: "ROB#1", t2: "ROB#1" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "", is: "2", x: "3", cm: "", state: "active", isHead: true },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "", is: "", x: "", cm: "", state: "active" },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 4,
        headline: "ldf CM@4 (f1 -> ROB#1+); ready ld beats CDB-receiving mulf for IS@4!",
        events: [
          "ldf CM@4 broadcasts (ROB#1, [f1]): writes ROB#1.V=[f1], adds '+' to RegStatus[f1]=ROB#1+, FP1 grabs V1=V2=CDB.V.",
          "Both mulf (just got CDB.V) and ld (already ready!) want IS -> ready ld wins IS@4!",
          "addi r2, r2, 5 DS@4 -> ROB#4 & ALU1 (T2=ROB#3). RegStatus[r2] overwrites to ROB#4.",
        ],
        cdb: { tag: "ROB#1", value: "[f1]" },
        regStatus: { f1: "ROB#1+", f2: "ROB#2", r1: "—", r2: "ROB#4" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "Y", op: "addi", tRob: "ROB#4", v1: "", v2: "", t1: "", t2: "ROB#3", changed: true },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "Y", op: "ld", tRob: "ROB#3", v1: "", v2: "REG[r1]", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "5", fu: "FP1", busy: "Y", op: "mulf", tRob: "ROB#2", v1: "CDB.V", v2: "CDB.V", t1: "", t2: "", changed: true },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "complete", isHead: true },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "", is: "", x: "", cm: "", state: "active" },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "", is: "4", x: "", cm: "", state: "active" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 5,
        headline: "ldf RT@5 (head -> ROB#2!); mulf IS@5; ld X@5 frees Load RS",
        events: [
          "TA Rule: RT = CM + 1 -> ldf retires at C5! Writes [f1] to RF, clears RegStatus[f1], advances head -> ROB#2!",
          "mulf IS@5. ld X@5 (frees Load RS).",
          "addi r1, r1, 8 DS@5 -> ROB#5 & ALU2 (V2=REG[r1]). RegStatus[r1]=ROB#5.",
        ],
        cdb: null,
        regStatus: { f1: "—", f2: "ROB#2", r1: "ROB#5", r2: "ROB#4" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "Y", op: "addi", tRob: "ROB#4", v1: "", v2: "", t1: "", t2: "ROB#3" },
          { tag: "2", fu: "ALU2", busy: "Y", op: "addi", tRob: "ROB#5", v1: "", v2: "REG[r1]", t1: "", t2: "", changed: true },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "", changed: true },
          { tag: "4", fu: "Store", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "5", fu: "FP1", busy: "Y", op: "mulf", tRob: "ROB#2", v1: "CDB.V", v2: "CDB.V", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "", is: "5", x: "", cm: "", state: "active", isHead: true },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "", is: "4", x: "5", cm: "", state: "active" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "", is: "", x: "", cm: "", state: "active" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 6,
        headline: "ld CM@6 (no '+' on r2!); ready addi r1 beats addi r2 for IS@6",
        events: [
          "ld CM@6 broadcasts (ROB#3, [r2]) -> ROB#3.V=[r2], ALU1 latches V2=CDB.V. RegStatus[r2] is ROB#4 (not ROB#3), so NO '+' added!",
          "Ready addi r1 beats CDB-receiving addi r2 -> addi r1 IS@6!",
          "mulf X(6) (frees FP1!). stf #6 DS@6 -> ROB#6 & Store (T1=ROB#2, T2=ROB#5).",
        ],
        cdb: { tag: "ROB#3", value: "[r2]" },
        regStatus: { f1: "—", f2: "ROB#2", r1: "ROB#5", r2: "ROB#4" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "Y", op: "addi", tRob: "ROB#4", v1: "", v2: "CDB.V", t1: "", t2: "", changed: true },
          { tag: "2", fu: "ALU2", busy: "Y", op: "addi", tRob: "ROB#5", v1: "", v2: "REG[r1]", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "Y", op: "stf", tRob: "ROB#6", v1: "", v2: "", t1: "ROB#2", t2: "ROB#5", changed: true },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "", changed: true },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "", is: "5", x: "6", cm: "", state: "active", isHead: true },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "complete" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "", is: "", x: "", cm: "", state: "active" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "", is: "6", x: "", cm: "", state: "active" },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 7,
        headline: "mulf X(2/2); addi r1 X@7 (frees ALU2); addi r2 IS@7; stf #7 stalls (Store busy)",
        events: [
          "mulf finishes X(7). addi r1 X@7 (frees ALU2). addi r2 IS@7.",
          "ROB#3 (ld) is complete, but STALLS ON RT because head is still ROB#2 (mulf)!",
          "stf #7 cannot DS yet (Store RS occupied by stf #6).",
        ],
        cdb: null,
        regStatus: { f1: "—", f2: "ROB#2", r1: "ROB#5", r2: "ROB#4" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "Y", op: "addi", tRob: "ROB#4", v1: "", v2: "CDB.V", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "", changed: true },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "Y", op: "stf", tRob: "ROB#6", v1: "", v2: "", t1: "ROB#2", t2: "ROB#5" },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "", is: "5", x: "6,7", cm: "", state: "active", isHead: true },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "complete" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "", is: "7", x: "", cm: "", state: "active" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "", is: "6", x: "7", cm: "", state: "active" },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 8,
        headline: "mulf wins CDB -> CM@8 (f2=ROB#2+); addi r2 X@8 (frees ALU1)",
        events: [
          "mulf (older) beats addi r1 for CDB -> CM@8! Broadcasts (ROB#2, [f2]), sets RegStatus[f2]=ROB#2+, Store RS captures V1=CDB.V.",
          "addi r2 X@8 (frees ALU1).",
        ],
        cdb: { tag: "ROB#2", value: "[f2]" },
        regStatus: { f1: "—", f2: "ROB#2+", r1: "ROB#5", r2: "ROB#4" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "", changed: true },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "Y", op: "stf", tRob: "ROB#6", v1: "CDB.V", v2: "", t1: "", t2: "ROB#5", changed: true },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "[f2]", is: "5", x: "6,7", cm: "8", state: "complete", isHead: true },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "complete" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "", is: "7", x: "8", cm: "", state: "active" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "", is: "6", x: "7", cm: "", state: "active" },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 9,
        headline: "mulf RT@9 (head -> ROB#3); addi r1 CM@9 -> stf #6 IS@9!",
        events: [
          "mulf retires at C9! Writes [f2] to RF, clears RegStatus[f2], head advances to ROB#3 (ld).",
          "addi r1 CM@9 (waited longer for CDB than addi r2): broadcasts (ROB#5, [r1]), sets RegStatus[r1]=ROB#5+, Store RS grabs V2=CDB.V -> stf #6 IS@9!",
        ],
        cdb: { tag: "ROB#5", value: "[r1]" },
        regStatus: { f1: "—", f2: "—", r1: "ROB#5+", r2: "ROB#4" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "Y", op: "stf", tRob: "ROB#6", v1: "CDB.V", v2: "CDB.V", t1: "", t2: "", changed: true },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "[f2]", is: "5", x: "6,7", cm: "8", state: "retired" },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "complete", isHead: true },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "", is: "7", x: "8", cm: "", state: "active" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "[r1]", is: "6", x: "7", cm: "9", state: "complete" },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "", is: "9", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 10,
        headline: "ld RT@10; addi r2 CM@10 (r2=ROB#4+); stf #6 X@10 frees Store -> stf #7 DS@10!",
        events: [
          "ld (ROB#3) finally retires at C10 (1 RT/cycle!). Head -> ROB#4.",
          "addi r2 CM@10 broadcasts (ROB#4, [r2]), sets RegStatus[r2]=ROB#4+.",
          "stf #6 X@10 frees Store RS -> stf #7 immediately DS@10! Because r2=ROB#4+ and r1=ROB#5+ (BOTH have '+'), stf #7 reads V1=ROB#4.V & V2=ROB#5.V directly from ROB!",
        ],
        trapCallout: "Look at how '+' works! When RegStatus has ROB#n+, a dispatching instruction copies ROB#n.V straight from the ROB (NOT from the Register File, because it hasn't retired yet!).",
        cdb: { tag: "ROB#4", value: "[r2]" },
        regStatus: { f1: "—", f2: "—", r1: "ROB#5+", r2: "ROB#4+" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "Y", op: "stf", tRob: "ROB#7", v1: "ROB#4.V", v2: "ROB#5.V", t1: "", t2: "", changed: true },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "[f2]", is: "5", x: "6,7", cm: "8", state: "retired" },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "retired" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "[r2]", is: "7", x: "8", cm: "10", state: "complete", isHead: true },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "[r1]", is: "6", x: "7", cm: "9", state: "complete" },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "", is: "9", x: "10", cm: "", state: "active" },
          { num: 7, insn: "stf r2, Y(r1)", dest: "—", val: "", is: "", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 11,
        headline: "addi r2 RT@11; stf #6 CM@11; stf #7 IS@11",
        events: ["addi r2 retires at C11 (writes RF[r2], clears RegStatus[r2], head -> ROB#5).", "stf #6 CM@11.", "stf #7 IS@11."],
        cdb: { tag: "ROB#6", value: "(store)" },
        regStatus: { f1: "—", f2: "—", r1: "ROB#5+", r2: "—" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "Y", op: "stf", tRob: "ROB#7", v1: "ROB#4.V", v2: "ROB#5.V", t1: "", t2: "" },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "[f2]", is: "5", x: "6,7", cm: "8", state: "retired" },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "retired" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "[r2]", is: "7", x: "8", cm: "10", state: "retired" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "[r1]", is: "6", x: "7", cm: "9", state: "complete", isHead: true },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "done", is: "9", x: "10", cm: "11", state: "complete" },
          { num: 7, insn: "stf r2, Y(r1)", dest: "—", val: "", is: "11", x: "", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 12,
        headline: "addi r1 RT@12 (head -> ROB#6); stf #7 X@12 (frees Store RS)",
        events: ["addi r1 retires at C12 (writes RF[r1], clears RegStatus[r1], head -> ROB#6).", "stf #7 X@12 (frees Store RS)."],
        cdb: null,
        regStatus: { f1: "—", f2: "—", r1: "—", r2: "—" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "", changed: true },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "[f2]", is: "5", x: "6,7", cm: "8", state: "retired" },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "retired" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "[r2]", is: "7", x: "8", cm: "10", state: "retired" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "[r1]", is: "6", x: "7", cm: "9", state: "retired" },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "done", is: "9", x: "10", cm: "11", state: "complete", isHead: true },
          { num: 7, insn: "stf r2, Y(r1)", dest: "—", val: "", is: "11", x: "12", cm: "", state: "active", isTail: true },
        ],
      },
      {
        cycle: 13,
        headline: "stf #6 RT@13 (MOB commits store to D$); stf #7 CM@13 -> END!",
        events: [
          "stf #6 retires at C13 -> MOB sends store to D$ in exact program order! Head -> ROB#7.",
          "stf #7 CM@13 (will retire at C14). All 7 instructions completed with 100% precise architectural state!",
        ],
        cdb: { tag: "ROB#7", value: "(store)" },
        regStatus: { f1: "—", f2: "—", r1: "—", r2: "—" },
        fus: [
          { tag: "1", fu: "ALU1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "2", fu: "ALU2", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "3", fu: "Load", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "4", fu: "Store", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
          { tag: "5", fu: "FP1", busy: "N", op: "", tRob: "", v1: "", v2: "", t1: "", t2: "" },
        ],
        rob: [
          { num: 1, insn: "ldf f1, X(r1)", dest: "f1", val: "[f1]", is: "2", x: "3", cm: "4", state: "retired" },
          { num: 2, insn: "mulf f2, f1, f1", dest: "f2", val: "[f2]", is: "5", x: "6,7", cm: "8", state: "retired" },
          { num: 3, insn: "ld r2, Y(r1)", dest: "r2", val: "[r2]", is: "4", x: "5", cm: "6", state: "retired" },
          { num: 4, insn: "addi r2, r2, 5", dest: "r2", val: "[r2]", is: "7", x: "8", cm: "10", state: "retired" },
          { num: 5, insn: "addi r1, r1, 8", dest: "r1", val: "[r1]", is: "6", x: "7", cm: "9", state: "retired" },
          { num: 6, insn: "stf f2, X(r1)", dest: "—", val: "done", is: "9", x: "10", cm: "11", state: "retired" },
          { num: 7, insn: "stf r2, Y(r1)", dest: "—", val: "done", is: "11", x: "12", cm: "13", state: "complete", isHead: true, isTail: true },
        ],
      },
    ],
  },
];

// Compact side-by-side SAX Lecture Comparison (Scoreboard vs Tomasulo)
export const SAX_COMPARISON = [
  {
    insn: "ldf  f0, X(r1)",
    sb: { ds: "1", is: "2", x: "3", w: "4" },
    tom: { ds: "1", is: "2", x: "3", w: "4" },
    diff: "Identical start.",
  },
  {
    insn: "mulf f4, f0, f2",
    sb: { ds: "2", is: "4", x: "5(3)", w: "8" },
    tom: { ds: "2", is: "4", x: "5(3)", w: "8" },
    diff: "Tomasulo: at W8, RegStatus[f4] is already RS#5, so mulf1 does NOT write RF[f4] (only feeds store RS)!",
  },
  {
    insn: "stf  f4, Z(r1)",
    sb: { ds: "3", is: "8", x: "9", w: "10" },
    tom: { ds: "3", is: "8", x: "9", w: "10" },
    diff: "Tomasulo copied REG[r1] at DS3, freeing addi from WAR.",
  },
  {
    insn: "addi r1, r1, #4",
    sb: { ds: "4", is: "5", x: "6", w: "9 (WAR!)" },
    tom: { ds: "4", is: "5", x: "6", w: "7 (NO WAR!)" },
    diff: "Scoreboard stalls addi at W until stf reads r1 (IS8 -> W9). Tomasulo finishes W7 — saves 2 cycles!",
  },
  {
    insn: "ldf  f0, X(r1)",
    sb: { ds: "5", is: "9", x: "10", w: "—" },
    tom: { ds: "5", is: "7", x: "8", w: "9" },
    diff: "Because addi finished W7, Tomasulo's 2nd ldf completes W9!",
  },
  {
    insn: "mulf f4, f0, f2",
    sb: { ds: "8 (WAW!)", is: "—", x: "—", w: "—" },
    tom: { ds: "6 (NO WAW!)", is: "9", x: "10", w: "—" },
    diff: "Scoreboard stalls DS until mulf1 W8 (WAW on f4). Tomasulo re-points f4 -> RS#5 at DS6!",
  },
  {
    insn: "stf  f4, Z(r1)",
    sb: { ds: "10", is: "—", x: "—", w: "—" },
    tom: { ds: "10", is: "—", x: "—", w: "—" },
    diff: "Store RS structural limit (P6 frees Store RS at stf1 X9, so P6 gets DS9!).",
  },
];
