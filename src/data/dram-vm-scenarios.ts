export type DramPolicy = "open-row" | "closed-row";
export type DramCase = "Hit" | "Idle/Closed" | "Conflict";

export interface DramAccess {
  bank: number;
  row: number;
  col: number;
  op: "R" | "W";
  bufferedNextSameRow?: boolean;
  longIdleGapBefore?: boolean;
  note?: string;
}

export interface DramScenario {
  id: string;
  title: string;
  source: string;
  description: string;
  initialOpenRows: Record<number, number | null>;
  initialAssumptionNote: string;
  accesses: DramAccess[];
}

export const DRAM_SCENARIOS: DramScenario[] = [
  {
    id: "lecture-closed",
    title: "Lecture Example (Bank Initially Closed)",
    source: "L14 35:47 · Topic 7 p.34–35",
    description:
      "Classic 4-access sequence assuming nothing happened before (Bank 0 starts closed). Watch how consecutive columns in Row 0 hit the sense amp directly!",
    initialOpenRows: { 0: null },
    initialAssumptionNote: "Bank 0 starts closed/idle (lecture assumption: 'nothing happened before').",
    accesses: [
      { bank: 0, row: 0, col: 0, op: "R", note: "Bank closed -> must Activate Row 0 first, then Read Col 0." },
      { bank: 0, row: 0, col: 1, op: "R", note: "Row 0 is already open in the sense amp -> pure Row Hit (CAS only)!" },
      { bank: 0, row: 0, col: 85, op: "W", note: "Still Row 0 (different column) -> Row Hit directly in sense amp." },
      { bank: 0, row: 1, col: 0, op: "R", note: "Row 1 wanted, Row 0 open -> Row Conflict! Precharge Row 0 first, then Activate Row 1, then Read." },
    ],
  },
  {
    id: "slide-old-data",
    title: "Slide p.35 Variant (Assume Old Row Open)",
    source: "Topic 7 p.35 ('assume old data')",
    description:
      "Same 4 accesses, but assuming an old row (e.g., Row 7) is already open in the sense amp at start — notice how Access #1 changes from A+R/W to P+A+R/W!",
    initialOpenRows: { 0: 7 },
    initialAssumptionNote: "Bank 0 starts with old Row 7 open (slide p.35 assumption). Always state your assumption on the exam!",
    accesses: [
      { bank: 0, row: 0, col: 0, op: "R", note: "Old Row 7 is open -> Conflict! Must Precharge Row 7 before Activating Row 0." },
      { bank: 0, row: 0, col: 1, op: "R", note: "Row 0 is now open -> Row Hit!" },
      { bank: 0, row: 0, col: 85, op: "R", note: "Row 0 still open -> Row Hit!" },
      { bank: 0, row: 1, col: 0, op: "R", note: "Row 1 vs open Row 0 -> Row Conflict (P Row 0 + A Row 1 + R)." },
    ],
  },
  {
    id: "lecture-idle-gap",
    title: "Lecture Narrative + Long Idle Gap",
    source: "L14 27:06–38:12",
    description:
      "Prof's Row 11 / Row 13 story: shows the difference between an immediate hit, a post-idle re-open, and a forced conflict.",
    initialOpenRows: { 0: 11 },
    initialAssumptionNote: "Previous access left Row 11 (Byte 12) open in Bank 0.",
    accesses: [
      { bank: 0, row: 11, col: 13, op: "R", note: "Immediate access to Row 11, Byte 13 -> Row Hit!" },
      {
        bank: 0,
        row: 11,
        col: 14,
        op: "R",
        longIdleGapBefore: true,
        note: "After a long idle gap, controller already precharged & closed Row 11 -> Idle/Closed (A + R).",
      },
      { bank: 0, row: 13, col: 2, op: "W", note: "Immediate access to Row 13 while Row 11 is open -> Conflict (P + A + W)!" },
    ],
  },
  {
    id: "multi-bank",
    title: "Multi-Bank Interleaved Accesses (Trap Check!)",
    source: "Topic 7 p.28 · Exam Trap Drill",
    description:
      "Different banks have independent sense amplifiers! Track one open row PER bank so you don't falsely call Bank 1 a conflict with Bank 0.",
    initialOpenRows: { 0: null, 1: null },
    initialAssumptionNote: "Both Bank 0 and Bank 1 start closed.",
    accesses: [
      { bank: 0, row: 2, col: 0, op: "R", note: "Bank 0 is idle -> A + R opens Row 2 in Bank 0." },
      { bank: 1, row: 9, col: 4, op: "R", note: "Bank 1 is independent & idle -> A + R (NOT a conflict with Bank 0!)." },
      { bank: 0, row: 2, col: 8, op: "W", note: "Bank 0 STILL has Row 2 open -> Row Hit!" },
      { bank: 1, row: 4, col: 0, op: "R", note: "Bank 1 has Row 9 open -> Row Conflict in Bank 1 (P + A + R)." },
      { bank: 0, row: 2, col: 12, op: "R", note: "Bank 0 was untouched by Bank 1's conflict -> still a Row Hit!" },
    ],
  },
];

export interface VmProcessConfig {
  id: string;
  name: string;
  sizeBytes: number;
  initialLoadedPages: number[]; // page numbers loaded initially
  initialFrames: Record<number, number>; // page -> frame
}

export interface VmAccessStep {
  processId: string;
  logicalBinary: string;
  note?: string;
}

export interface VmScenario {
  id: string;
  title: string;
  source: string;
  description: string;
  pageSizeBytes: number;
  mainMemoryBytes: number;
  addressBitWidth: number | null; // null = tutorial rule ceil(log2(max(pages, frames)))
  pageBits: number;
  offsetBits: number;
  takenFrames: number[];
  processes: VmProcessConfig[];
  accesses: VmAccessStep[];
  bitWidthRuleNote: string;
}

export const VM_SCENARIOS: VmScenario[] = [
  {
    id: "rs2-two-proc",
    title: "Review Session 2 — Two Processes (P0 & P1)",
    source: "RS2 Official Solution (16:39–28:30)",
    description:
      "The gold-standard exam problem! 8-bit address forces 5 page bits (MSB held 0). Separate LRU age lists per process; seg faults do not age pages.",
    pageSizeBytes: 8,
    mainMemoryBytes: 64,
    addressBitWidth: 8,
    pageBits: 5,
    offsetBits: 3,
    takenFrames: [2, 4],
    bitWidthRuleNote:
      "Address width is 8 bits, so offset = $\\log_2(8) = 3$ bits and page number = $8 - 3 = 5$ bits (even though $\\lceil\\log_2(10)\\rceil = 4$, the MSB stays 0).",
    processes: [
      {
        id: "P0",
        name: "Process 0 (80 B = 10 pages)",
        sizeBytes: 80,
        initialLoadedPages: [0, 1, 2, 3],
        initialFrames: { 0: 0, 1: 1, 2: 3, 3: 5 },
      },
      {
        id: "P1",
        name: "Process 1 (64 B = 8 pages)",
        sizeBytes: 64,
        initialLoadedPages: [0, 1],
        initialFrames: { 0: 6, 1: 7 },
      },
    ],
    accesses: [
      { processId: "P0", logicalBinary: "00011011", note: "P0 page 3 -> Frame 5 (Hit)" },
      { processId: "P0", logicalBinary: "00000111", note: "P0 page 0 -> Frame 0 (Hit)" },
      { processId: "P1", logicalBinary: "00000110", note: "P1 page 0 -> Frame 6 (Hit)" },
      { processId: "P0", logicalBinary: "00010001", note: "P0 page 2 -> Frame 3 (Hit)" },
      { processId: "P1", logicalBinary: "00001011", note: "P1 page 1 -> Frame 7 (Hit)" },
      { processId: "P0", logicalBinary: "01101101", note: "P0 page 13 >= 10 pages -> Seg Fault! Ages unchanged." },
      { processId: "P1", logicalBinary: "01000110", note: "P1 page 8 >= 8 pages -> Seg Fault! Ages unchanged." },
      { processId: "P0", logicalBinary: "00101011", note: "P0 page 5 = X -> Page Fault! Evict P0's LRU (P01, age 3, Frame 1)." },
      { processId: "P1", logicalBinary: "00011010", note: "P1 page 3 = X -> Page Fault! Evict P1's LRU (P10, age 1, Frame 6)." },
    ],
  },
  {
    id: "rs1-single",
    title: "Review Session 1 — Single Process (80 B)",
    source: "RS1 Official Answers",
    description:
      "Process 0 loads as many pages as possible (6 free frames out of 8, skipping taken frames 2 & 4). Watch P02 and P03 get swapped out.",
    pageSizeBytes: 8,
    mainMemoryBytes: 64,
    addressBitWidth: 8,
    pageBits: 5,
    offsetBits: 3,
    takenFrames: [2, 4],
    bitWidthRuleNote:
      "Address width is 8 bits, so offset = $3$ bits and page number = $8 - 3 = 5$ bits (MSB stays 0).",
    processes: [
      {
        id: "P0",
        name: "Process 0 (80 B = 10 pages)",
        sizeBytes: 80,
        initialLoadedPages: [0, 1, 2, 3, 4, 5],
        initialFrames: { 0: 0, 1: 1, 2: 3, 3: 5, 4: 6, 5: 7 },
      },
    ],
    accesses: [
      { processId: "P0", logicalBinary: "00011011", note: "Page 3 -> Frame 5 (Hit)" },
      { processId: "P0", logicalBinary: "00100111", note: "Page 4 -> Frame 6 (Hit)" },
      { processId: "P0", logicalBinary: "00000110", note: "Page 0 -> Frame 0 (Hit)" },
      { processId: "P0", logicalBinary: "01010011", note: "Page 10 >= 10 -> Seg Fault! Ages untouched." },
      { processId: "P0", logicalBinary: "00001101", note: "Page 1 -> Frame 1 (Hit)" },
      { processId: "P0", logicalBinary: "00101010", note: "Page 5 -> Frame 7 (Hit). Ages now: P0=2, P1=1, P2=5(oldest!), P3=4, P4=3, P5=0." },
      { processId: "P0", logicalBinary: "01001011", note: "Page 9 = X -> Page Fault! Evict P2 (age 5, Frame 3)." },
      { processId: "P0", logicalBinary: "00111011", note: "Page 7 = X -> Page Fault! Evict P3 (age 5, Frame 5)." },
    ],
  },
  {
    id: "tut7-q2",
    title: "Tutorial 7 Q2 — 8-Bit Logical vs 7-Bit Physical",
    source: "Tutorial 7 p.8–13 · T07 18:47",
    description:
      "192 B process (12 pages) in 96 B memory (6 frames, Frame 2 taken). Demonstrates Virtual Memory letting a larger process run in smaller RAM!",
    pageSizeBytes: 16,
    mainMemoryBytes: 96,
    addressBitWidth: null,
    pageBits: 4,
    offsetBits: 4,
    takenFrames: [2],
    bitWidthRuleNote:
      "No fixed address width given: offset = $\\log_2(16) = 4$ bits, page bits = $\\lceil\\log_2(\\max(12, 6))\\rceil = 4$ bits, giving an 8-bit logical space vs a 7-bit physical space ($\\lceil\\log_2(96)\\rceil = 7$).",
    processes: [
      {
        id: "P0",
        name: "Process (192 B = 12 pages)",
        sizeBytes: 192,
        initialLoadedPages: [0, 1, 2, 3, 4],
        initialFrames: { 0: 0, 1: 1, 2: 3, 3: 4, 4: 5 },
      },
    ],
    accesses: [
      { processId: "P0", logicalBinary: "00100011", note: "Page 2 -> Frame 3 (0011) -> Phys 00110011" },
      { processId: "P0", logicalBinary: "00000100", note: "Page 0 -> Frame 0 (0000) -> Phys 00000100" },
      { processId: "P0", logicalBinary: "00111110", note: "Page 3 -> Frame 4 (0100) -> Phys 01001110" },
      { processId: "P0", logicalBinary: "01001101", note: "Page 4 -> Frame 5 (0101) -> Phys 01011101" },
      { processId: "P0", logicalBinary: "10100111", note: "Page 10 = X -> Page Fault! Evict P1 (age 4, Frame 1) -> Phys 00010111" },
      { processId: "P0", logicalBinary: "01101010", note: "Page 6 = X -> Page Fault! Evict P2 (age 4, Frame 3) -> Phys 00111010" },
      { processId: "P0", logicalBinary: "11010001", note: "Page 13 >= 12 -> Seg Fault!" },
    ],
  },
  {
    id: "lecture-vm-mini",
    title: "Lecture Exam-Flagged Mini Example",
    source: "Topic 7+ p.42–47 · L17 21:26 ('may show up on final')",
    description:
      "Compact 32 B RAM, 4 B frames, 16 B program (4 pages). Only Frames 1 and 5 are free; OS loads P0 and P3.",
    pageSizeBytes: 4,
    mainMemoryBytes: 32,
    addressBitWidth: 5,
    pageBits: 3,
    offsetBits: 2,
    takenFrames: [0, 2, 3, 4, 6, 7],
    bitWidthRuleNote: "5-bit address: 3-bit page/frame number ($\\log_2(8) = 3$) and 2-bit offset ($\\log_2(4) = 2$).",
    processes: [
      {
        id: "P0",
        name: "Program (16 B = 4 pages)",
        sizeBytes: 16,
        initialLoadedPages: [0, 3],
        initialFrames: { 0: 1, 3: 5 },
      },
    ],
    accesses: [
      { processId: "P0", logicalBinary: "00001", note: "Page 0, Offset 01 -> Frame 001 -> Phys 00101 (Byte 'B')" },
      { processId: "P0", logicalBinary: "01010", note: "Page 2 = X -> Page Fault! P0 was just used so P3 (Frame 101) is LRU -> Phys 10110 (Byte 'K')" },
      { processId: "P0", logicalBinary: "10011", note: "Page 4 >= 4 -> Seg Fault! Not in page table." },
    ],
  },
];
