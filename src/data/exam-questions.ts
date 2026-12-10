export type QuestionArea = "dram-vm" | "superscalar" | "ooo" | "multiprocessor";

export interface ExamQuestion {
  id: string;
  area: QuestionArea;
  starred?: boolean;
  isTrap?: boolean;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // ================= DRAM & VM =================
  {
    id: "dram-1",
    area: "dram-vm",
    starred: true,
    prompt: "Bank 0 currently has Row 4 open in its sense amplifier. A Read arrives for Bank 0, Row 9, Col 12. What exact backend commands are required and in what order?",
    options: [
      "A (Row 9) + R (Col 12)",
      "P (Row 4) + A (Row 9) + R (Col 12)",
      "P (Row 9) + A (Row 9) + R (Col 12)",
      "R (Col 12) + P (Row 4)",
    ],
    correctIndex: 1,
    explanation:
      "Row conflict! Precharge ALWAYS acts on the OLD open row (Row 4) to write back its destructively read charge before Activating the NEW row (Row 9), then Reading Col 12.",
    source: "Topic 7 p.33–34 · L14 26:51",
  },
  {
    id: "dram-2",
    area: "dram-vm",
    prompt: "Why is Precharge physically mandatory in DRAM before opening a different row?",
    options: [
      "Because reading a DRAM row drains the cell capacitors (destructive read), so the amplified row in the sense amp must be written back or data is lost",
      "Because the column decoder must be flushed to 0 before decoding a new column",
      "Because DRAM cells are static SRAM latches that require a reset pulse",
      "Because the memory bus is unidirectional and needs turnaround cycles",
    ],
    correctIndex: 0,
    explanation:
      "Dumping charge from 1C+1FET cells onto bitlines drains the capacitors. The sense amp amplifies & latches the row, and Precharge writes those full levels back into the cells before another row uses the sense amps.",
    source: "Topic 7 p.33 · L14 09:44",
  },
  {
    id: "dram-3",
    area: "dram-vm",
    prompt: "Under a Closed-Row policy, what is the latency vs power impact of the trailing Precharge after an access?",
    options: [
      "High latency impact, zero power impact",
      "No latency impact on the current access, just power impact (and an extra Activate if re-accessed later)",
      "Eliminates the need for DRAM refresh entirely",
      "Causes row conflicts on every subsequent access",
    ],
    correctIndex: 1,
    explanation:
      "Closed-row precharges in the background after serving the request: no latency impact on that access, just power impact. It avoids conflicts on different rows, at the cost of an extra Activate if the same row is needed later.",
    source: "Topic 7 p.83 · L18 14:42",
  },
  {
    id: "dram-4",
    area: "dram-vm",
    isTrap: true,
    prompt: "Bank 0 has Row 2 open. A request arrives for Bank 1 (which is currently idle/closed), Row 9, Col 0. What case is this?",
    options: [
      "Row Conflict (P + A + R)",
      "Row Hit (R)",
      "Row Idle/Closed (A + R) — banks are independent!",
      "Page Fault",
    ],
    correctIndex: 2,
    explanation:
      "Classic trap! Each DRAM bank has its own 2D array and sense amplifier. Bank 1 being closed means A + R — Bank 0's open Row 2 does NOT conflict with Bank 1.",
    source: "Topic 7 p.28 · L14 18:28",
  },
  {
    id: "dram-5",
    area: "dram-vm",
    prompt: "How does DRAM refresh work, and what happens if rows are not refreshed every ~64 ms?",
    options: [
      "Column Read every 64 ms; otherwise cache coherence breaks",
      "Activate + Precharge every row (~64 ms); without it, capacitors leak below the sense threshold and bits flip (data lost)",
      "Write-back from L1 cache every 64 ms; otherwise segmentation fault",
      "Reset the address decoder; otherwise address bits shift",
    ],
    correctIndex: 1,
    explanation:
      "Capacitors leak charge continuously. Refresh performs Activate (read + amplify) + Precharge (restore) on every row every ~64 ms. Distributed refresh avoids the long offline pause of burst refresh.",
    source: "Topic 7 p.74–75 · L14 11:11",
  },
  {
    id: "vm-1",
    area: "dram-vm",
    starred: true,
    isTrap: true,
    prompt: "A system has an 80 B process, 8 B pages, 64 B main memory, and an explicit 8-bit memory address size. How many bits are used for Page Offset and Page Number (Review Session rule)?",
    options: [
      "3 offset bits, 4 page bits (since ceil(log2(10)) = 4)",
      "3 offset bits, 3 page bits (since 64/8 = 8 frames)",
      "3 offset bits, 5 page bits (8 - 3 = 5, holding the MSB at 0)",
      "4 offset bits, 4 page bits",
    ],
    correctIndex: 2,
    explanation:
      "RS1/RS2 rule: whenever the question gives an explicit memory address bit width (8-bit), Offset = log2(8) = 3 and Page # = 8 - 3 = 5 bits (holding MSB 0). Prof explicitly warned in RS2 (08:37) that writing 3 or 4 here is a mistake!",
    source: "RS2 08:37 · RS1/RS2 Official Solutions",
  },
  {
    id: "vm-2",
    area: "dram-vm",
    starred: true,
    prompt: "Process 0 has 10 pages (indices 0–9). Pages 0–3 are in frames; pages 4–9 are marked X. An access arrives for Page 13 (0b01101) vs Page 5 (0b00101). What are the two outcomes?",
    options: [
      "Page 13 -> Page Fault; Page 5 -> Page Fault",
      "Page 13 -> Seg Fault; Page 5 -> Page Fault",
      "Page 13 -> Seg Fault; Page 5 -> Seg Fault",
      "Page 13 -> Page Hit; Page 5 -> Page Fault",
    ],
    correctIndex: 1,
    explanation:
      "Page 13 >= 10 (not in Process 0's page table at all!) -> Seg Fault (illegal access, kills program). Page 5 IS in the page table with Frame = X (on backing store) -> Page Fault (OS swaps it in via LRU and retries).",
    source: "Topic 7+ p.35 · RS2 16:39",
  },
  {
    id: "vm-3",
    area: "dram-vm",
    isTrap: true,
    prompt: "During an LRU page-table walkthrough with two processes (P0 and P1), P0 triggers a Seg Fault (assume no crash). What happens to LRU page ages?",
    options: [
      "All pages in both P0 and P1 increment by 1",
      "All loaded pages in P0 increment by 1, P1 unchanged",
      "NO ages change on a Seg Fault; and on hits/page faults, each process maintains its own separate LRU age list",
      "The oldest page in P0 is evicted immediately",
    ],
    correctIndex: 2,
    explanation:
      "Per RS1 & RS2 official solutions: Seg Faults do NOT modify the page table or any LRU ages. And in multi-process problems, each process tracks its own ages and only evicts from its OWN frames.",
    source: "RS2 Official Solution · RS2 23:26 & 28:30",
  },
  {
    id: "vm-4",
    area: "dram-vm",
    prompt: "During paging translation of Logical Address [Page# | Offset], what happens to the Offset bits?",
    options: [
      "They are added to the Base register",
      "They are looked up in the TLB separately",
      "They are copied UNCHANGED directly to the Physical Address [Frame# | Offset]",
      "They are inverted when the page is dirty",
    ],
    correctIndex: 2,
    explanation:
      "ONLY the Page # is translated into a Frame # via the page table. The Offset bits never change!",
    source: "Topic 7+ p.21 & p.28",
  },

  // ================= SUPERSCALAR =================
  {
    id: "ss-1",
    area: "superscalar",
    starred: true,
    isTrap: true,
    prompt: "In RS2's 2-way pipeline (MX + WD ONLY — NO WX!), `add r3` is at M4/W5, `mul r2, r3` is at M5/W6. Why can't `div r4, r3, r2` execute at X5 using MX for r2?",
    options: [
      "Because div is an FPU instruction and cannot receive MX bypasses",
      "Because at X5, r3 is in add's W5 stage — which would require a WX bypass (NOT available!). Both operands must be ready in the same X, so div must fall back to WD@6",
      "Because r2 is a WAR hazard with mul",
      "Because 2-way pipelines only allow bypasses within the same pipeline",
    ],
    correctIndex: 1,
    explanation:
      "All sources must arrive in the same X! At X5, r2 could use MX from mul M5, but r3 is at add W5 (needs WX, unavailable!). At X6, r2 is at mul W6 (still needs WX!). So div MUST decode at D6 (WD from mul W6) and execute at X7.",
    source: "RS2 2:12:29–2:18:07 · RS2 Official Solution",
  },
  {
    id: "ss-2",
    area: "superscalar",
    starred: true,
    isTrap: true,
    prompt: "Why can you NEVER use an MX bypass to forward the result of a Load (`lw`) instruction to a dependent ALU instruction?",
    options: [
      "Loads don't write to the register file",
      "A load's data is only read from D$ at the END of stage M — it isn't ready at the start of M (X/M latch), so it must use WX or WD",
      "MX only works for floating-point registers",
      "Loads always stall for 3 cycles",
    ],
    correctIndex: 1,
    explanation:
      "MX taps the X/M pipeline register (the ALU result). A Load only computes the effective address in X; the actual loaded value isn't available until the end of M (the M/W register -> WX or WD).",
    source: "Topic 5 L7 · Topic 9 p.9",
  },
  {
    id: "ss-3",
    area: "superscalar",
    prompt: "For an N-wide superscalar with execute-pipeline depth P, how do Stall Dependency Checks, MX Bypass Paths, MX MUX inputs, and RF Read/Write Ports scale?",
    options: [
      "Checks: O(N), Paths: N, MUX: N, RF: N R / N W",
      "Checks: N² (N(N-1) intra + N load-use), MX Paths: N² (overall O(P·N²)), MUX: N+1, RF: 2N Read / N Write",
      "Checks: 2N, Paths: 2N, MUX: N², RF: 4N Read / 2N Write",
      "Checks: log2(N), Paths: N·log2(N), MUX: N+1, RF: N Read / 2N Write",
    ],
    correctIndex: 1,
    explanation:
      "Memorize all 4! For 4-wide: 12+4 = 16 checks (4²), 16 MX paths (4²), 5-input MUXes (4+1), 8R/4W RF ports (with RF area & latency proportional to ports²!).",
    source: "Topic 9 p.7, 13–14, 17",
  },
  {
    id: "ss-4",
    area: "superscalar",
    prompt: "Both stall logic and the bypass network scale as O(N²). Why is the BYPASS network a far worse bottleneck?",
    options: [
      "Stall logic uses 64-bit wires while bypass uses 5-bit tags",
      "Bypass carries wide 64-bit data (vs 5-bit register IDs), repeats across P levels (MX, WX...), has long capacitive wires, AND must fit inside 1 clock cycle together with the ALU",
      "Stall logic is implemented in software by the OS",
      "Bypass circuits cannot be placed on silicon",
    ],
    correctIndex: 1,
    explanation:
      "T9 p.18 classic exam question: 64-bit data vs 5-bit compares, multiple levels vs 1 level, physical wiring can't be precomputed, and 'bypass + execute' is the single-cycle critical timing loop.",
    source: "Topic 9 p.18 · L19 19:02",
  },
  {
    id: "ss-5",
    area: "superscalar",
    prompt: "A 4-wide superscalar (N=4) is split into K=2 clusters. What happens to the MX MUX inputs, bypass paths, register file, and performance trade-off?",
    options: [
      "MUX drops 5 -> 3 inputs; paths drop 16 -> 8 (4 per cluster); RF is replicated per cluster (fewer read ports, writes broadcast to all); faster clock at the cost of 1–2 cycle inter-cluster bypass penalty (slight IPC drop)",
      "Inter-cluster bypassing is removed completely, so dependent instructions across clusters crash",
      "MUX grows 5 -> 9 inputs and IPC doubles automatically",
      "RF is deleted and replaced by main memory",
    ],
    correctIndex: 0,
    explanation:
      "Formulas: MUX = (N/K)+1, paths/cluster = (N/K)², total = N²/K. Steering dependent instructions into the same cluster (compiler/HW) minimizes the 1–2 cycle inter-cluster penalty!",
    source: "Topic 9 p.19 · RS2 1:50:27",
  },
  {
    id: "ss-6",
    area: "superscalar",
    isTrap: true,
    prompt: "In an in-order pipeline diagram, where MUST data-hazard stall bubbles (*d) be written, and what happens if you insert unnecessary bubbles?",
    options: [
      "After D (D *d *d X); extra bubbles are fine for safety",
      "Between F and D (F *d *d D); unnecessary bubbles incur deductions because only ONE optimal answer is accepted on the final!",
      "After W; bubbles don't affect marks",
      "Before F only; *d is never used",
    ],
    correctIndex: 1,
    explanation:
      "RS2 2:06:18 & 1:54:41: Never write D then bubbles — always F, then *d..., then D! And prof explicitly warned: 'Anything inefficient or inserting bubbles unnecessarily will incur deductions.'",
    source: "RS2 1:54:41 & 2:07:42",
  },

  // ================= OUT-OF-ORDER EXECUTION =================
  {
    id: "ooo-1",
    area: "ooo",
    starred: true,
    prompt: "In Scoreboarding, at which exact pipeline stages are Structural, WAW, RAW, and WAR hazards checked?",
    options: [
      "Structural + RAW at DS; WAW at IS; WAR at X",
      "Structural + WAW at DS; RAW at IS; WAR at W",
      "All four hazards are checked at IS",
      "WAR and WAW are eliminated by renaming in Scoreboarding",
    ],
    correctIndex: 1,
    explanation:
      "Memorize the RS1 mantra: 'Check Structural + WAW at DS, RAW at IS, and WAR at W.' Because WAR is at W, a WAR'd instruction STILL issues and executes, then pauses right before W until older readers finish IS!",
    source: "Topic 10 p.15–17 · RS1 Rule List",
  },
  {
    id: "ooo-2",
    area: "ooo",
    starred: true,
    prompt: "How does Tomasulo's algorithm eliminate BOTH WAR and WAW hazards without stalling?",
    options: [
      "It forces all instructions to retire in order using a ROB",
      "WAR: copies ready source values into Reservation Stations at DS. WAW: Register Status re-points to the newest RS# tag, so an older writer's CDB broadcast updates waiting RSs without overwriting the RF",
      "It stalls every instruction at DS until the pipeline drains",
      "It duplicates the entire L1 data cache per functional unit",
    ],
    correctIndex: 1,
    explanation:
      "Value-based renaming! Copying values into RS at DS kills WAR (older instruction keeps its private copy). Re-pointing RegStatus to the newest RS# kills WAW (only the latest tag writes the RF).",
    source: "Topic 10 p.44–47 · L21 17:05",
  },
  {
    id: "ooo-3",
    area: "ooo",
    starred: true,
    isTrap: true,
    prompt: "In Tomasulo/P6 (RS2 & T11 rules), two instructions are ready to Issue in the SAME cycle: an older instruction that is receiving its operand from the CDB THIS cycle, and a younger instruction whose operands were already ready in its RS. Who issues?",
    options: [
      "The older instruction always goes first",
      "Both issue simultaneously",
      "The YOUNGER already-ready instruction issues! The CDB-receiver must wait 1 cycle (propagation delay)",
      "Neither issues; both stall for structural hazard",
    ],
    correctIndex: 2,
    explanation:
      "This exact rule caused the live RS2 Cycle 8 correction (addi IS@8 beats divf -> IS@9) and T11 Cycle 4 & Cycle 6 (ld beats mulf; addi r1 beats addi r2)!",
    source: "RS2 39:56 & 1:31:37 · T11",
  },
  {
    id: "ooo-4",
    area: "ooo",
    starred: true,
    isTrap: true,
    prompt: "When is a Reservation Station (RS) freed in Pure Tomasulo vs Pentium 6 (Tomasulo + ROB)?",
    options: [
      "Freed at W in both Tomasulo and P6",
      "Freed at X in Tomasulo; freed at RT in P6",
      "Freed at W in Tomasulo (RS# is the tag); freed at X in P6 (ROB# is the tag, so RS can be reused that very cycle!)",
      "Freed at IS in both",
    ],
    correctIndex: 2,
    explanation:
      "In Tomasulo the RS# IS the tag until broadcast at W. In P6, tags are ROB#s, so once an instruction enters X, its RS is immediately freed and reusable in that same cycle (e.g., T11 ld DS@3 = ldf X@3)!",
    source: "Topic 10 p.84 · L23a 07:17 · T11",
  },
  {
    id: "ooo-5",
    area: "ooo",
    starred: true,
    isTrap: true,
    prompt: "Per the official TA clarification (2026-11-25), in Pentium 6, how many cycles after Complete (CM) does the head instruction Retire (RT)?",
    options: [
      "Same cycle as CM (0-cycle gap)",
      "Exactly 1 cycle after CM (the apparent 2-cycle gap on slide p.92 was just greying lag)",
      "Always 2 cycles after CM",
      "3 cycles after CM",
    ],
    correctIndex: 1,
    explanation:
      "TA Ali Abbasi (2026-11-25): RT is 1 cycle after CM (if at ROB head and prior head retired earlier). Slide p.92 only looked like 2 cycles because ROB1 wasn't greyed until the cycle after head moved.",
    source: "Avenue TA Clarification 2026-11-25",
  },
  {
    id: "ooo-6",
    area: "ooo",
    prompt: "In Pentium 6 Register Status, what does `ROB#4+` (with the plus sign) tell a newly dispatching instruction?",
    options: [
      "ROB#4 caused a page fault",
      "The value is NOT ready yet; wait on CDB for ROB#4",
      "ROB#4 has Completed (CM) but NOT yet Retired (RT) — copy its ready value directly from ROB#4.V!",
      "ROB#4 has already retired to the register file",
    ],
    correctIndex: 2,
    explanation:
      "Blank = read from RF; ROB#n = not ready (record tag ROB#n); ROB#n+ = completed in ROB, not yet in RF -> copy ROB#n.V straight from the ROB!",
    source: "Topic 10 p.83 · L22 37:11 · T11 C10",
  },
  {
    id: "ooo-7",
    area: "ooo",
    prompt: "In Pentium 6, an interrupt arrives in the SAME cycle that ROB#3 is retiring. How does P6 restore precise architectural state?",
    options: [
      "Let ROB#3 finish retiring, then roll back ROB#4..tail using Told",
      "Treat ROB#3 as NOT retired (conservative rule), wipe ALL non-retired state (ROB#3+, RS, RegStatus), and restart fetching from ROB#3",
      "Flush only the FPU reservation stations",
      "Ignore the interrupt until the ROB empties",
    ],
    correctIndex: 1,
    explanation:
      "P6 precise-state recovery is dead simple: an instruction retiring in the IRQ cycle counts as NOT retired. Wipe all non-retired entries (ROB, RS, RegStatus) and restart from that instruction!",
    source: "Topic 10 p.99–103 · L23a 33:07",
  },
  {
    id: "ooo-8",
    area: "ooo",
    prompt: "In the Memory Ordering Buffer (MOB), the queue holds (oldest -> youngest): `st 3->X0`, `ld X1`, `st 4->X0`, `st 5->X0`. Now a younger `ld X0` executes. What value does it get and why?",
    options: [
      "Value from D$ (ignoring the MOB)",
      "3 (oldest matching store)",
      "5 — store-to-load forwarding picks the YOUNGEST matching store that is OLDER than the load!",
      "It stalls until all stores retire to DRAM",
    ],
    correctIndex: 2,
    explanation:
      "Load X searches MOB and D$ in parallel. On an address match, MOB forwards from the youngest older matching store (5). Stores only commit to D$ in FIFO order at RT!",
    source: "Topic 10 p.131–136 · L24 16:57",
  },

  // ================= MULTIPROCESSOR & COHERENCE =================
  {
    id: "mp-1",
    area: "multiprocessor",
    prompt: "Two threads run concurrently on `x = y + z` (T1) and `y = 1; z = 2` (T2), all initially 0. What are ALL possible final values of `x`?",
    options: [
      "Only 0 or 3",
      "0, 1, or 3",
      "0, 1, 2, or 3",
      "Only 3 (hardware preserves sequential order)",
    ],
    correctIndex: 2,
    explanation:
      "T1 first -> 0; y=1 then T1 then z=2 -> 1; T1 reads y=0 then T2 runs both then T1 reads z=2 -> 2; T2 first -> 3. All 4 outcomes are possible!",
    source: "L25 09:15–16:38",
  },
  {
    id: "mp-2",
    area: "multiprocessor",
    isTrap: true,
    prompt: "Compare the branch condition right after CISC `swap $r1, 0(&lock)` vs RISC `sc $r1, 0(&lock)` (with convention lock=0 free, 1 held):",
    options: [
      "Both use `bnez $r1, Acquire`",
      "Swap spins on `bnez $r1` (0 = granted, 1 = denied); SC spins on `beqz $r1` (1 = granted, 0 = denied!)",
      "Swap spins on `beqz $r1`; SC spins on `bnez $r1`",
      "Neither needs a branch instruction",
    ],
    correctIndex: 1,
    explanation:
      "Huge assembly trap! Swap puts the OLD lock value in $r1 (0 means it WAS free -> granted!). SC overwrites $r1 with a boolean success flag (1 = succeeded -> granted, 0 = failed -> spin via `beqz`)!",
    source: "Topic 11 p.18–23",
  },
  {
    id: "mp-3",
    area: "multiprocessor",
    prompt: "Why does RISC TTSL (Test-and-Test-and-Set Lock) massively outperform plain TSL (LL/SC loop) under contention?",
    options: [
      "TTSL uses a hardware queue so no thread ever loops",
      "TSL issues BOTH LL and SC (write attempts to shared L2/interconnect) on every spin iteration; TTSL spins only on read-only LL + `bnez` and only attempts SC when the lock looks free!",
      "TTSL eliminates the need for a Release store",
      "TTSL runs inside the L1 instruction cache",
    ],
    correctIndex: 1,
    explanation:
      "With N waiting cores, TSL hammers the shared interconnect with constant LL+SC traffic. TTSL spins locally on LL reads (`bnez`) until the lock reads 0, only firing SC once it looks free.",
    source: "Topic 11 p.22–23 · L25 42:20–49:24",
  },
  {
    id: "mp-4",
    area: "multiprocessor",
    prompt: "How do you release a RISC LL/SC spin lock at the end of a critical section?",
    options: [
      "Another LL/SC pair writing 0",
      "A plain `sw $zero, 0(&lock)` — no LL/SC needed because only the lock holder writes it!",
      "Flush the entire L1 cache",
      "Execute `swap $zero, 0(&lock)`",
    ],
    correctIndex: 1,
    explanation:
      "Release needs no atomicity wrapper: only the thread currently inside the critical section owns the lock, so a plain `sw $zero, 0(&lock)` releases it.",
    source: "Topic 11 p.16, p.21",
  },
  {
    id: "mp-5",
    area: "multiprocessor",
    prompt: "Mem[A]=10. P0 runs `+5`, then P1 runs `-2` (properly serialized by a lock, NO coherence protocol). What goes wrong under Write-Back vs Write-Through?",
    options: [
      "Write-Through solves coherence completely; only Write-Back fails",
      "Write-Back ends with 3 different copies (P0=15, P1=8, Mem=10); Write-Through still fails with a stale copy in P0 (P0=15, P1=13, Mem=13) because neither tells OTHER caches!",
      "Both produce 13 everywhere because the lock guarantees coherence",
      "Write-Back causes a segmentation fault",
    ],
    correctIndex: 1,
    explanation:
      "Locks do NOT fix cache coherence, and neither does Write-Through! Write-Through updates memory (13), leaving P0's private cache with a stale 15.",
    source: "Topic 11 p.32–34 · L26 26:03",
  },
  {
    id: "mp-6",
    area: "multiprocessor",
    starred: true,
    prompt: "In MSI, a cache holds block A in state M (Modified), and snoops a remote `LdMiss` for A on the bus. What does it do?",
    options: [
      "No Action, stay in M",
      "Send Data (+ DoWB) and transition M -> I",
      "Send Data (+ DoWB) and transition M -> S (NOT I!)",
      "Broadcast UpgMiss and stay in M",
    ],
    correctIndex: 2,
    explanation:
      "The other core only wants to READ (LdMiss), so you supply the latest data (and write it back to mem/L2) and downgrade M -> S so both cores now cleanly share it! (Only remote StMiss drops M -> I.)",
    source: "Topic 12 p.16 · Tut12 p.2",
  },
  {
    id: "mp-7",
    area: "multiprocessor",
    starred: true,
    prompt: "What is the exact advantage of MESI over MSI when a single core loads a private variable and then writes to it?",
    options: [
      "MESI loads it into E (Exclusive clean) and transitions E -> M SILENTLY on Store ('Hit : / No Action'), avoiding the wasted UpgMiss broadcast that MSI sends from S -> M!",
      "MESI eliminates false sharing completely",
      "MESI lets multiple cores hold M simultaneously",
      "MESI removes the need to write back dirty M blocks on eviction",
    ],
    correctIndex: 0,
    explanation:
      "In MSI, even a lone reader starts in S and must broadcast UpgMiss on its first store. MESI adds Exclusive (E) so the store transitions silently E -> M with zero bus traffic.",
    source: "Topic 12 p.21 · L27 42:38",
  },
  {
    id: "mp-8",
    area: "multiprocessor",
    starred: true,
    isTrap: true,
    prompt: "In a Tutorial 12 MSI/MESI cache diagram, Frame 01 held `1010|1011 : S`, was invalidated to `----|---- : I` by a remote `1010 StM`, and the NEXT local request is `0011 Ld` (different block, same frame). What is the outcome?",
    options: [
      "Coherence Miss : / Send LdM",
      "Miss : / Send LdM (regular Miss — NOT a Coherence Miss, because 0010|0011 is a DIFFERENT block!)",
      "Hit : / Send UpgM",
      "/ No Action",
    ],
    correctIndex: 1,
    explanation:
      "Tut12 Practice 1 Row 7 trap! It's ONLY a Coherence Miss if the local request accesses the SAME block that was invalidated by a remote StM/UpgM ('would have been a hit'). A different block is a plain Miss.",
    source: "Tutorial 12 p.5 Row 7",
  },
  {
    id: "mp-9",
    area: "multiprocessor",
    prompt: "Core 0 only reads/writes word `1100`, while Core 1 only writes word `1101`. Why do they suffer endless Coherence Misses, and how does increasing cache block size affect this?",
    options: [
      "True sharing; larger blocks reduce it",
      "False sharing — both independent words live in the same 2-word block `1100|1101`, so writes invalidate the whole block. Larger block sizes make false sharing WORSE (and larger caches don't fix it)!",
      "Conflict misses; increasing associativity eliminates it",
      "Compulsory misses; happens only once",
    ],
    correctIndex: 1,
    explanation:
      "Coherence operates at cache-block granularity! Two unrelated words in one block cause ping-pong invalidations (False Sharing). Larger caches don't help; larger blocks or more cores make it worse.",
    source: "Topic 12 p.19–20",
  },
];

export interface TrapItem {
  id: string;
  area: QuestionArea;
  title: string;
  wrongMove: string;
  examRule: string;
  source: string;
}

export const EXAM_TRAPS: TrapItem[] = [
  {
    id: "trap-p6-rt",
    area: "ooo",
    title: "P6 Retire Gap: 1 Cycle After CM (NOT 2!)",
    wrongMove: "Leaving a 2-cycle gap between CM and RT because Lecture Slide p.92 looked like 2 cycles.",
    examRule: "TA Ali Abbasi (2026-11-25): RT is ALWAYS 1 cycle after CM (when at head). Slide p.92 only greyed ROB1 one cycle late.",
    source: "Avenue TA Announcement 2026-11-25",
  },
  {
    id: "trap-wb-is",
    area: "ooo",
    title: "Same-Cycle W -> IS: Tomasulo Free, Scoreboard Check Stem!",
    wrongMove: "Assuming Scoreboard never allows same-cycle W->IS (like T08) or always does without checking.",
    examRule: "Tomasulo gets W->IS same-cycle for free via CDB. For Scoreboarding it depends on RF design — READ THE EXAM QUESTION (it will explicitly state it).",
    source: "Avenue TA Announcement 2026-11-13",
  },
  {
    id: "trap-cdb-tie",
    area: "ooo",
    title: "Tomasulo/P6 IS Tie-Break: CDB-Receiver Waits!",
    wrongMove: "Always letting the older instruction Issue when two instructions are ready in the same cycle.",
    examRule: "If one instruction gets its operand from the CDB THIS cycle and another was already ready in its RS, the ALREADY-READY instruction issues first (CDB propagation delay).",
    source: "RS2 39:56 & 1:31:37 · T11",
  },
  {
    id: "trap-rs-free",
    area: "ooo",
    title: "When RS Frees: Tomasulo at W vs P6 at X",
    wrongMove: "Waiting until CM to reuse a Load or Store RS in Pentium 6.",
    examRule: "In Pure Tomasulo, RS is freed at W. In P6, RS is freed at X and reusable in that SAME cycle!",
    source: "Topic 10 p.84 · T11 C3 & C10",
  },
  {
    id: "trap-ss-mixed",
    area: "superscalar",
    title: "Superscalar Mixed-Operand Trap (MX + Missing WX -> WD!)",
    wrongMove: "Aligning X with one producer's M for MX when the OTHER source register is in its producer's W stage (and WX isn't given).",
    examRule: "Check EVERY operand at the candidate X cycle. If any operand would need an unavailable WX, drop back to WD!",
    source: "RS2 2:12:29 (div) & 2:28:30 (bne)",
  },
  {
    id: "trap-ss-bubbles",
    area: "superscalar",
    title: "Never Write 'D *d' and Never Over-Stall",
    wrongMove: "Writing D before bubbles, or putting extra safety bubbles / forgetting WD bypass.",
    examRule: "Bubbles ALWAYS go between F and D (F *d *d D). Only ONE optimal answer is accepted on the final; missed WD = -1 each, bypass error = up to -2.",
    source: "RS2 1:54:41 & 2:07:42 · MS25",
  },
  {
    id: "trap-vm-bits",
    area: "dram-vm",
    title: "Page-Number Bits: Explicit Address Width Wins!",
    wrongMove: "Computing ceil(log2(10)) = 4 page bits when the problem explicitly specifies an 8-bit address and 8 B pages.",
    examRule: "If address width is given (RS1/RS2), Page Bits = Address Width - Offset Bits (8 - 3 = 5, MSB held 0). If not given (Tutorials), use ceil(log2(max(pages, frames))).",
    source: "RS2 08:37 · T07",
  },
  {
    id: "trap-dram-first",
    area: "dram-vm",
    title: "DRAM Access #1 Assumption + Precharge Acts on OLD Row",
    wrongMove: "Forgetting to state whether Bank 0 starts closed (A+R/W) or has old data (P+A+R/W), or writing 'Precharge new row'.",
    examRule: "Always state initial bank state! And remember: in a conflict, P writes back the OLD open row, then A opens the NEW row.",
    source: "Topic 7 p.35 vs L14 36:09",
  },
  {
    id: "trap-llsc-sign",
    area: "multiprocessor",
    title: "Swap (`bnez`) vs SC (`beqz`) Sense Flip!",
    wrongMove: "Writing `bnez $r1, Acquire` after `sc $r1, 0(&lock)`.",
    examRule: "Swap returns old lock value (0 = granted -> spin on `bnez`). SC returns success flag (1 = granted, 0 = failed -> spin on `beqz`)! Also use TTSL so you actually test the lock value before SC.",
    source: "Topic 11 p.18–23",
  },
  {
    id: "trap-coh-miss",
    area: "multiprocessor",
    title: "Coherence Miss vs Regular Miss + Tut12 Row 2 Typo",
    wrongMove: "Calling any miss into an Invalid frame a Coherence Miss, or forgetting 'Miss' in event name = Remote.",
    examRule: "Coherence Miss ONLY if the SAME block was remotely invalidated. Event with 'Miss' (LdM/StM/UpgM) = Remote from bus; no 'Miss' (Ld/St) = Local. Note: Tut12 MESI row 2 printed E instead of M (typo — Store on E goes to M!).",
    source: "Tut12 p.5 & p.8 · L27 13:39",
  },
];
