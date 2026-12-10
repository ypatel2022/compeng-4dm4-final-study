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
    prompt: "Bank 0 has Row 4 open in its sense amplifier. A Read arrives for Bank 0, Row 9, Col 12. Which backend commands run, and in what order?",
    options: [
      "`A` (Row 9) + `R` (Col 12)",
      "`P` (Row 4) + `A` (Row 9) + `R` (Col 12)",
      "`P` (Row 9) + `A` (Row 9) + `R` (Col 12)",
      "`R` (Col 12) + `P` (Row 4)",
    ],
    correctIndex: 1,
    explanation:
      "This is a row conflict. Precharge (`P`) writes back the old open row (Row 4) before Activate (`A`) opens the new row (Row 9), followed by Read (`R`) on Col 12.",
    source: "Topic 7 p.33–34 · L14 26:51",
  },
  {
    id: "dram-2",
    area: "dram-vm",
    prompt: "Why must DRAM run Precharge before opening a different row in the same bank?",
    options: [
      "Reading a row drains its cell capacitors (destructive read), so the sense amp must write the latched row back before another row uses it",
      "The column decoder must reset to 0 before decoding a new column",
      "DRAM cells are SRAM latches that require a reset pulse",
      "The memory bus is unidirectional and requires turnaround cycles",
    ],
    correctIndex: 0,
    explanation:
      "Activating a row dumps charge from the 1C+1FET cells onto the bitlines, draining the capacitors. Precharge writes the amplified levels from the sense amp back into those cells so the data is not lost.",
    source: "Topic 7 p.33 · L14 09:44",
  },
  {
    id: "dram-3",
    area: "dram-vm",
    prompt: "Under a closed-row policy, what is the latency and power impact of the trailing Precharge after an access?",
    options: [
      "High latency impact and zero power impact",
      "No latency impact on that access, only power impact (plus an extra Activate if the same row is accessed again later)",
      "Eliminates the need for DRAM refresh",
      "Causes row conflicts on every subsequent access",
    ],
    correctIndex: 1,
    explanation:
      "The trailing Precharge happens after data returns, so it adds power cost rather than latency on that access. It prevents conflicts on different rows at the cost of re-activating if the same row returns.",
    source: "Topic 7 p.83 · L18 14:42",
  },
  {
    id: "dram-4",
    area: "dram-vm",
    isTrap: true,
    prompt: "Bank 0 has Row 2 open. A request arrives for Bank 1 (currently closed), Row 9, Col 0. Which case applies?",
    options: [
      "Row conflict (`P + A + R`)",
      "Row hit (`R`)",
      "Row idle/closed (`A + R`), because banks are independent",
      "Page fault",
    ],
    correctIndex: 2,
    explanation:
      "Each bank has its own 2D array and sense amplifier. Track one open row per bank: Bank 1 is closed, so it runs `A + R` with no conflict from Bank 0.",
    source: "Topic 7 p.28 · L14 18:28",
  },
  {
    id: "dram-5",
    area: "dram-vm",
    prompt: "How does DRAM refresh operate, and what happens if rows are not refreshed every 64 ms?",
    options: [
      "Column Read every 64 ms, or cache coherence breaks",
      "Activate plus Precharge on every row (~64 ms); otherwise leaking capacitors drop below threshold and bits flip",
      "Write-back from L1 cache every 64 ms, or the OS raises a seg fault",
      "Reset the address decoder, or address bits shift",
    ],
    correctIndex: 1,
    explanation:
      "Capacitors leak charge even when untouched. Refresh runs Activate (read and amplify) plus Precharge (restore) on every row every ~64 ms. Distributed refresh avoids the long offline pause of burst refresh.",
    source: "Topic 7 p.74–75 · L14 11:11",
  },
  {
    id: "vm-1",
    area: "dram-vm",
    starred: true,
    isTrap: true,
    prompt: "A system has an 80 B process, 8 B pages, 64 B main memory, and an 8-bit memory address size. How many bits are used for page offset and page number (Review Session rule)?",
    options: [
      "$3$ offset bits and $4$ page bits, because $\\lceil\\log_2(10)\\rceil = 4$",
      "$3$ offset bits and $3$ page bits, because $64/8 = 8$ frames",
      "$3$ offset bits and $5$ page bits ($8 - 3 = 5$, holding the MSB at 0)",
      "$4$ offset bits and $4$ page bits",
    ],
    correctIndex: 2,
    explanation:
      "When the question gives an explicit address width $W$, use $\\text{Offset} = \\log_2(8) = 3$ and $\\text{Page bits} = W - \\text{Offset} = 8 - 3 = 5$ (MSB held at 0). RS2 (08:37) noted that writing 3 or 4 here loses marks.",
    source: "RS2 08:37 · RS1/RS2 Official Solutions",
  },
  {
    id: "vm-2",
    area: "dram-vm",
    starred: true,
    prompt: "Process 0 has 10 pages (indices 0 through 9). Pages 0 through 3 are in frames; pages 4 through 9 are marked `X`. What happens on accesses to Page 13 (`0b01101`) vs Page 5 (`0b00101`)?",
    options: [
      "Page 13: Page Fault; Page 5: Page Fault",
      "Page 13: Seg Fault; Page 5: Page Fault",
      "Page 13: Seg Fault; Page 5: Seg Fault",
      "Page 13: Page Hit; Page 5: Page Fault",
    ],
    correctIndex: 1,
    explanation:
      "Page $13 \\ge 10$ is outside Process 0's page table, triggering a Seg Fault. Page 5 is in the page table with Frame = `X` (in the backing store), triggering a Page Fault that swaps it in via LRU.",
    source: "Topic 7+ p.35 · RS2 16:39",
  },
  {
    id: "vm-3",
    area: "dram-vm",
    isTrap: true,
    prompt: "In a two-process LRU walkthrough (P0 and P1), P0 triggers a Seg Fault (assume no crash). What happens to the LRU page ages?",
    options: [
      "All loaded pages in both P0 and P1 increment by 1",
      "All loaded pages in P0 increment by 1; P1 stays unchanged",
      "No ages change on a Seg Fault; on hits and page faults, each process maintains its own separate LRU age list",
      "The oldest page in P0 is evicted",
    ],
    correctIndex: 2,
    explanation:
      "Per RS1 and RS2 solutions, Seg Faults leave page tables and LRU ages unchanged. With multiple processes, each process ages and evicts only within its own frames.",
    source: "RS2 Official Solution · RS2 23:26 & 28:30",
  },
  {
    id: "vm-4",
    area: "dram-vm",
    prompt: "During paging translation of a logical address `[Page# | Offset]`, what happens to the offset bits?",
    options: [
      "They are added to the Base register",
      "They are translated separately in the TLB",
      "They are copied unchanged into the physical address `[Frame# | Offset]`",
      "They are inverted when the page is dirty",
    ],
    correctIndex: 2,
    explanation:
      "Paging translates only the page number into a frame number. The offset within the page never changes.",
    source: "Topic 7+ p.21 & p.28",
  },

  // ================= SUPERSCALAR =================
  {
    id: "ss-1",
    area: "superscalar",
    starred: true,
    isTrap: true,
    prompt: "In RS2's 2-way pipeline (`MX` and `WD` only, no `WX`), `add r3` is at M4/W5 and `mul r2, r3` is at M5/W6. Why can `div r4, r3, r2` not execute at X5 using `MX` for `r2`?",
    options: [
      "`div` is an FPU instruction and cannot accept `MX` bypasses",
      "At X5, `r3` is in `add`'s W5 stage, which would require an unavailable `WX` bypass; both operands must arrive in the same X, so `div` falls back to `WD` at C6",
      "`r2` is a WAR hazard with `mul`",
      "2-way pipelines disallow cross-pipeline bypasses",
    ],
    correctIndex: 1,
    explanation:
      "Every source operand must be available at the same X cycle. At X5, `r3` needs `WX` from `add` W5; at X6, `r2` needs `WX` from `mul` W6. Because `WX` is absent, `div` decodes at D6 (`WD` from `mul` W6) and executes at X7.",
    source: "RS2 2:12:29–2:18:07 · RS2 Official Solution",
  },
  {
    id: "ss-2",
    area: "superscalar",
    starred: true,
    isTrap: true,
    prompt: "Why can `MX` never forward the result of a Load (`lw`) instruction to a dependent ALU instruction?",
    options: [
      "Loads do not write to the register file",
      "A load reads data from D$ at the end of stage M, so the value is not in the X/M latch yet and requires `WX` or `WD`",
      "`MX` only works for floating-point registers",
      "Loads always insert 3 bubbles",
    ],
    correctIndex: 1,
    explanation:
      "`MX` taps the X/M pipeline register (ALU output). A load computes its effective address in X, and the loaded data is only ready at the end of M (the M/W register, feeding `WX` or `WD`).",
    source: "Topic 5 L7 · Topic 9 p.9",
  },
  {
    id: "ss-3",
    area: "superscalar",
    prompt: "For an $N$-wide superscalar with execute-pipeline depth $P$, how do dependency checks, MX bypass paths, MX MUX inputs, and RF read/write ports scale?",
    options: [
      "Checks: $O(N)$, Paths: $N$, MUX: $N$, RF: $N\\text{ R} / N\\text{ W}$",
      "Checks: $N(N-1)+N = N^2$, MX Paths: $N^2$ (overall $O(P\\cdot N^2)$), MUX: $N+1$, RF: $2N\\text{ R} / N\\text{ W}$",
      "Checks: $2N$, Paths: $2N$, MUX: $N^2$, RF: $4N\\text{ R} / 2N\\text{ W}$",
      "Checks: $\\log_2(N)$, Paths: $N\\log_2(N)$, MUX: $N+1$, RF: $N\\text{ R} / 2N\\text{ W}$",
    ],
    correctIndex: 1,
    explanation:
      "For $N=4$: $12+4=16$ dependency checks ($4^2$), $16$ MX paths ($4^2$), $5$-input MUXes ($4+1$), and $8\\text{R}/4\\text{W}$ RF ports (area and latency scale as $\\text{ports}^2$).",
    source: "Topic 9 p.7, 13–14, 17",
  },
  {
    id: "ss-4",
    area: "superscalar",
    prompt: "Both stall logic and the bypass network scale as $O(N^2)$. Why is the bypass network the harsher bottleneck?",
    options: [
      "Stall logic uses 64-bit wires while bypass uses 5-bit tags",
      "Bypass moves 64-bit data (vs 5-bit register IDs), repeats across $P$ pipeline levels, adds capacitive wire delay, and must fit in 1 clock cycle with the ALU",
      "Stall logic runs in software inside the OS",
      "Bypass circuits cannot be synthesized on silicon",
    ],
    correctIndex: 1,
    explanation:
      "Topic 9 p.18: bypass carries 64-bit data across multiple levels (`MX`, `WX`) inside the single-cycle bypass-and-execute critical loop, and its physical wiring cannot be precomputed by the compiler.",
    source: "Topic 9 p.18 · L19 19:02",
  },
  {
    id: "ss-5",
    area: "superscalar",
    prompt: "A 4-wide superscalar ($N=4$) is split into $K=2$ clusters. How do MX MUX inputs, bypass paths, register files, and performance change?",
    options: [
      "MUX drops from $5$ to $3$ ($N/K + 1$); paths drop from $16$ to $8$ ($N^2/K$); RF is replicated per cluster with broadcast writes; faster clock vs 1 to 2 cycle inter-cluster delay",
      "Inter-cluster bypassing is removed completely, so cross-cluster dependencies fail",
      "MUX grows from $5$ to $9$ and IPC doubles",
      "The register file is replaced by main memory",
    ],
    correctIndex: 0,
    explanation:
      "Formulas: $\\text{MUX} = \\frac{N}{K} + 1$, paths per cluster $= \\left(\\frac{N}{K}\\right)^2$, total paths $= \\frac{N^2}{K}$. Compiler or hardware steering keeps dependent instructions in the same cluster to limit IPC loss.",
    source: "Topic 9 p.19 · RS2 1:50:27",
  },
  {
    id: "ss-6",
    area: "superscalar",
    isTrap: true,
    prompt: "In an in-order pipeline diagram, where do data-hazard bubbles (`*d`) belong, and how are extra bubbles graded?",
    options: [
      "After `D` (`D *d *d X`); extra bubbles are accepted",
      "Between `F` and `D` (`F *d *d D`); unnecessary bubbles incur deductions because one optimal schedule is accepted",
      "After `W`; bubbles are not graded",
      "Before `F` only; `*d` is never used",
    ],
    correctIndex: 1,
    explanation:
      "Place data-hazard bubbles between `F` and `D` (`F *d *d D`), never after `D` (RS2 2:07:42). RS2 (1:54:41) states that unnecessary bubbles incur deductions.",
    source: "RS2 1:54:41 & 2:07:42",
  },

  // ================= OUT-OF-ORDER EXECUTION =================
  {
    id: "ooo-1",
    area: "ooo",
    starred: true,
    prompt: "In Scoreboarding, at which pipeline stages are Structural, WAW, RAW, and WAR hazards checked?",
    options: [
      "Structural + RAW at `DS`; WAW at `IS`; WAR at `X`",
      "Structural + WAW at `DS`; RAW at `IS`; WAR at `W`",
      "All four hazards are checked at `IS`",
      "WAR and WAW are removed by register renaming",
    ],
    correctIndex: 1,
    explanation:
      "Scoreboarding checks Structural and WAW at `DS`, RAW at `IS`, and WAR at `W`. Because WAR is checked at `W`, a WAR-dependent instruction still issues and executes, then waits before `W` until older readers finish `IS`.",
    source: "Topic 10 p.15–17 · RS1 Rule List",
  },
  {
    id: "ooo-2",
    area: "ooo",
    starred: true,
    prompt: "How does Tomasulo's algorithm remove both WAR and WAW hazards without stalling?",
    options: [
      "It forces all instructions to retire in order using a ROB",
      "WAR: copies ready operand values into RS at `DS`. WAW: Register Status re-points to the newest `RS#`, so an older writer updates waiting RSs without overwriting the RF",
      "It stalls every instruction at `DS` until the pipeline drains",
      "It duplicates the L1 data cache per functional unit",
    ],
    correctIndex: 1,
    explanation:
      "Value-based renaming eliminates both false dependencies. Copying ready values at `DS` keeps older instructions isolated from later writes (no WAR), and overwriting Register Status with the newest `RS#` ensures only the latest writer updates the RF (no WAW).",
    source: "Topic 10 p.44–47 · L21 17:05",
  },
  {
    id: "ooo-3",
    area: "ooo",
    starred: true,
    isTrap: true,
    prompt: "Under RS2 and T11 Tomasulo/P6 rules, two instructions can Issue in the same cycle: an older instruction receiving an operand from the CDB this cycle, and a younger instruction whose operands were already ready in its RS. Which one issues?",
    options: [
      "The older instruction goes first",
      "Both issue in the same cycle",
      "The younger already-ready instruction issues; the CDB receiver waits 1 cycle due to propagation delay",
      "Neither issues",
    ],
    correctIndex: 2,
    explanation:
      "This rule drives the RS2 Cycle 8 correction (`addi` IS at 8, `divf` IS at 9) and T11 Cycles 4 and 6 (`ld` beats `mulf`; `addi r1` beats `addi r2`).",
    source: "RS2 39:56 & 1:31:37 · T11",
  },
  {
    id: "ooo-4",
    area: "ooo",
    starred: true,
    isTrap: true,
    prompt: "When is a Reservation Station (RS) freed in pure Tomasulo vs Pentium 6 (Tomasulo + ROB)?",
    options: [
      "Freed at `W` in both Tomasulo and P6",
      "Freed at `X` in Tomasulo; freed at `RT` in P6",
      "Freed at `W` in Tomasulo (`RS#` is the tag); freed at `X` in P6 (`ROB#` is the tag, so the RS can be reused that same cycle)",
      "Freed at `IS` in both",
    ],
    correctIndex: 2,
    explanation:
      "In Tomasulo, the `RS#` is the broadcast tag until `W`. In P6, tags are `ROB#`s, so an RS frees at `X` and can accept a new `DS` in that same cycle (e.g., T11 `ld` DS3 = `ldf` X3).",
    source: "Topic 10 p.84 · L23a 07:17 · T11",
  },
  {
    id: "ooo-5",
    area: "ooo",
    starred: true,
    isTrap: true,
    prompt: "Per the TA clarification (2026-11-25), how many cycles after Complete (`CM`) does the head instruction Retire (`RT`) in Pentium 6?",
    options: [
      "Same cycle as `CM` ($\\text{RT} = \\text{CM}$)",
      "1 cycle after `CM` ($\\text{RT} = \\text{CM} + 1$); slide p.92 only looked like 2 cycles because of greying lag",
      "2 cycles after `CM` ($\\text{RT} = \\text{CM} + 2$)",
      "3 cycles after `CM`",
    ],
    correctIndex: 1,
    explanation:
      "TA Ali Abbasi (2026-11-25) confirmed $\\text{RT} = \\text{CM} + 1$ when at the ROB head. On slide p.92, ROB1 was not greyed out until the cycle after the head pointer moved.",
    source: "Avenue TA Clarification 2026-11-25",
  },
  {
    id: "ooo-6",
    area: "ooo",
    prompt: "In Pentium 6 Register Status, what does `ROB#4+` indicate to a dispatching instruction?",
    options: [
      "`ROB#4` caused a page fault",
      "The value is pending; record tag `ROB#4` and wait on the CDB",
      "`ROB#4` has completed (`CM`) but not yet retired (`RT`); copy its value from `ROB#4.V`",
      "`ROB#4` has retired to the register file",
    ],
    correctIndex: 2,
    explanation:
      "Blank means read from the RF; `ROB#n` means not ready (record tag); `ROB#n+` means completed in the ROB but not yet retired, so copy `ROB#n.V` directly from the ROB.",
    source: "Topic 10 p.83 · L22 37:11 · T11 C10",
  },
  {
    id: "ooo-7",
    area: "ooo",
    prompt: "In Pentium 6, an interrupt arrives in the same cycle that `ROB#3` is retiring. How does P6 restore precise state?",
    options: [
      "Let `ROB#3` retire, then roll back `ROB#4` onward using `T_old`",
      "Count `ROB#3` as not retired (conservative rule), zero all non-retired ROB, RS, and Register Status entries, and restart from `ROB#3`",
      "Flush only the FPU reservation stations",
      "Delay the interrupt until the ROB empties",
    ],
    correctIndex: 1,
    explanation:
      "In P6, an instruction retiring during the interrupt cycle counts as not retired. Zeroing all non-retired state (ROB, RS, Register Status) leaves the RF exact up through `ROB#2`, so execution restarts cleanly at `ROB#3`.",
    source: "Topic 10 p.99–103 · L23a 33:07",
  },
  {
    id: "ooo-8",
    area: "ooo",
    prompt: "A MOB holds (oldest to youngest): `st 3->X0`, `ld X1`, `st 4->X0`, `st 5->X0`. A younger `ld X0` executes. What value does it receive?",
    options: [
      "The value from D$ (ignoring the MOB)",
      "`3` (the oldest matching store)",
      "`5` (store-to-load forwarding picks the youngest matching store that is older than the load)",
      "It stalls until all stores retire to DRAM",
    ],
    correctIndex: 2,
    explanation:
      "At Load X, the MOB and D$ are searched in parallel. On an address match, the MOB forwards from the youngest older matching store (`5`). Stores write to D$ in FIFO order at `RT`.",
    source: "Topic 10 p.131–136 · L24 16:57",
  },

  // ================= MULTIPROCESSOR & COHERENCE =================
  {
    id: "mp-1",
    area: "multiprocessor",
    prompt: "Two threads run `x = y + z` (T1) and `y = 1; z = 2` (T2) with all variables starting at 0. What are all possible final values of `x`?",
    options: [
      "Only $0$ or $3$",
      "$0, 1,$ or $3$",
      "$0, 1, 2,$ or $3$",
      "Only $3$",
    ],
    correctIndex: 2,
    explanation:
      "T1 first yields $0$; `y=1`, then T1, then `z=2` yields $1$; T1 loads `y=0`, then T2 runs both, then T1 loads `z=2` yields $2$; T2 first yields $3$. All four outcomes can occur.",
    source: "L25 09:15–16:38",
  },
  {
    id: "mp-2",
    area: "multiprocessor",
    isTrap: true,
    prompt: "With lock convention 0 = free and 1 = held, compare the branch instruction after CISC `swap $r1, 0(&lock)` vs RISC `sc $r1, 0(&lock)`:",
    options: [
      "Both spin on `bnez $r1, Acquire`",
      "`swap` spins on `bnez $r1` ($0$ = granted, $1$ = denied); `sc` spins on `beqz $r1` ($1$ = granted, $0$ = failed)",
      "`swap` spins on `beqz $r1`; `sc` spins on `bnez $r1`",
      "Neither requires a branch",
    ],
    correctIndex: 1,
    explanation:
      "`swap` returns the old lock value in `$r1` (0 means free/granted, so spin if nonzero via `bnez`). `sc` overwrites `$r1` with a boolean success flag (1 means succeeded, 0 means failed, so spin via `beqz`).",
    source: "Topic 11 p.18–23",
  },
  {
    id: "mp-3",
    area: "multiprocessor",
    prompt: "Why does RISC TTSL outperform plain TSL (`ll`/`sc` loop) when multiple cores wait on a held lock?",
    options: [
      "TTSL uses a hardware queue so threads never loop",
      "TSL issues both `ll` and `sc` (shared-bus writes) on every spin; TTSL polls with read-only `ll` + `bnez` and attempts `sc` only when the lock reads 0",
      "TTSL removes the Release store",
      "TTSL runs inside the L1 instruction cache",
    ],
    correctIndex: 1,
    explanation:
      "With $N$ waiting cores, TSL saturates the shared L2 and interconnect with continuous `ll`/`sc` attempts. TTSL spins on reads while the lock is held and fires `sc` only when the lock appears free.",
    source: "Topic 11 p.22–23 · L25 42:20–49:24",
  },
  {
    id: "mp-4",
    area: "multiprocessor",
    prompt: "How do you release a RISC LL/SC spin lock at the end of a critical section?",
    options: [
      "Another `ll`/`sc` pair writing 0",
      "A plain `sw $zero, 0(&lock)`, because only the lock holder writes to it",
      "Flush the entire L1 cache",
      "Execute `swap $zero, 0(&lock)`",
    ],
    correctIndex: 1,
    explanation:
      "Only the thread inside the critical section owns the lock, so a plain `sw $zero, 0(&lock)` releases it safely with no `ll`/`sc` wrapper.",
    source: "Topic 11 p.16, p.21",
  },
  {
    id: "mp-5",
    area: "multiprocessor",
    prompt: "Mem[A] = 10. A lock serializes P0 (`+5`) before P1 (`-2`), with no cache coherence protocol. What fails under write-back vs write-through?",
    options: [
      "Write-through solves coherence; only write-back fails",
      "Write-back ends with 3 different copies (P0=15, P1=8, Mem=10); write-through leaves a stale copy in P0 (P0=15, P1=13, Mem=13)",
      "Both produce 13 everywhere because the lock serializes access",
      "Write-back triggers a segmentation fault",
    ],
    correctIndex: 1,
    explanation:
      "Locks do not keep private caches coherent, and neither does write-through. Write-through updates memory (13) without informing P0's cache, leaving P0 with stale 15.",
    source: "Topic 11 p.32–34 · L26 26:03",
  },
  {
    id: "mp-6",
    area: "multiprocessor",
    starred: true,
    prompt: "In MSI, a cache holds block A in state `M` (Modified) and snoops a remote `LdMiss` for A. What happens?",
    options: [
      "No action; stay in `M`",
      "`Send Data` (+ `DoWB`) and transition `M` to `I`",
      "`Send Data` (+ `DoWB`) and transition `M` to `S`",
      "Broadcast `UpgMiss` and stay in `M`",
    ],
    correctIndex: 2,
    explanation:
      "The remote core only wants to read (`LdMiss`), so the `M` owner supplies the latest data (and writes back to mem/L2) and downgrades `M` to `S`. Only remote `StMiss` drops `M` to `I`.",
    source: "Topic 12 p.16 · Tut12 p.2",
  },
  {
    id: "mp-7",
    area: "multiprocessor",
    starred: true,
    prompt: "What advantage does MESI add over MSI when one core reads a private block and later writes to it?",
    options: [
      "The read enters `E` (Exclusive clean), and the later store transitions `E` to `M` silently (`Hit : / No Action`), avoiding MSI's `UpgMiss` broadcast",
      "MESI eliminates false sharing",
      "MESI allows multiple cores to hold `M` at the same time",
      "MESI removes write-backs when evicting `M` blocks",
    ],
    correctIndex: 0,
    explanation:
      "In MSI, even a sole reader starts in `S` and must broadcast `UpgMiss` on its first store. MESI enters `E` when no other cache has the block, allowing a silent `E` to `M` upgrade.",
    source: "Topic 12 p.21 · L27 42:38",
  },
  {
    id: "mp-8",
    area: "multiprocessor",
    starred: true,
    isTrap: true,
    prompt: "In a Tutorial 12 cache diagram, Frame 01 held `1010|1011 : S`, was invalidated to `I` by remote `1010 StM`, and the next local request is `0011 Ld` (different block, same frame). What is the outcome?",
    options: [
      "`Coherence Miss : / Send LdM`",
      "`Miss : / Send LdM` (regular miss, because `0010|0011` is a different block from the invalidated `1010|1011`)",
      "`Hit : / Send UpgM`",
      "`/ No Action`",
    ],
    correctIndex: 1,
    explanation:
      "Tutorial 12 Practice 1 Row 7: classify a miss as a Coherence Miss only when the local request accesses the exact block that was remotely invalidated earlier.",
    source: "Tutorial 12 p.5 Row 7",
  },
  {
    id: "mp-9",
    area: "multiprocessor",
    prompt: "Core 0 accesses only word `1100` while Core 1 writes only word `1101`. Why do coherence misses repeat, and how does block size affect this?",
    options: [
      "True sharing; larger blocks reduce it",
      "False sharing: both independent words live in block `1100|1101`, so writes invalidate the whole block; larger blocks make it worse and larger caches do not fix it",
      "Conflict misses; higher associativity eliminates it",
      "Compulsory misses; happens only once",
    ],
    correctIndex: 1,
    explanation:
      "Coherence operates per cache block, not per word. Unrelated words sharing a block cause false-sharing invalidations. Increasing cache capacity does not help, and larger blocks worsen it.",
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
    title: "P6 retire gap is $\\text{RT} = \\text{CM} + 1$ (not $+2$)",
    wrongMove: "Leaving a 2-cycle gap between `CM` and `RT` because Lecture Slide p.92 looked like 2 cycles.",
    examRule: "TA Ali Abbasi (2026-11-25): $\\text{RT} = \\text{CM} + 1$ at the ROB head. Slide p.92 greyed ROB1 one cycle late.",
    source: "Avenue TA Announcement 2026-11-25",
  },
  {
    id: "trap-wb-is",
    area: "ooo",
    title: "Same-cycle $\\text{W} \\to \\text{IS}$: Tomasulo yes, Scoreboard check the stem",
    wrongMove: "Assuming Scoreboarding always forbids or always permits same-cycle W to IS without reading the rules.",
    examRule: "Tomasulo supports same-cycle W to IS via the CDB. Scoreboarding depends on RF design, and the exam states whether it is allowed.",
    source: "Avenue TA Announcement 2026-11-13",
  },
  {
    id: "trap-cdb-tie",
    area: "ooo",
    title: "Tomasulo and P6 IS tie-break: CDB receiver waits",
    wrongMove: "Always letting the older instruction issue when two instructions become ready in the same cycle.",
    examRule: "If one instruction receives an operand from the CDB this cycle and another was already ready in its RS, the already-ready instruction issues first.",
    source: "RS2 39:56 & 1:31:37 · T11",
  },
  {
    id: "trap-rs-free",
    area: "ooo",
    title: "RS release cycle: Tomasulo at `W` vs P6 at `X`",
    wrongMove: "Waiting until `CM` to reuse a Load or Store RS in Pentium 6.",
    examRule: "Pure Tomasulo frees an RS at `W`. Pentium 6 frees an RS at `X` and allows a new `DS` into it that same cycle.",
    source: "Topic 10 p.84 · T11 C3 & C10",
  },
  {
    id: "trap-ss-mixed",
    area: "superscalar",
    title: "Superscalar mixed-operand rule (`MX` + missing `WX` falls back to `WD`)",
    wrongMove: "Aligning `X` with one producer's `M` when the other source operand sits in its producer's `W` stage and `WX` is unavailable.",
    examRule: "Verify every source operand at the candidate `X` cycle. If any operand needs an unavailable `WX`, drop back to `WD`.",
    source: "RS2 2:12:29 (div) & 2:28:30 (bne)",
  },
  {
    id: "trap-ss-bubbles",
    area: "superscalar",
    title: "Write `F *d *d D`, never `D *d`, and avoid extra bubbles",
    wrongMove: "Placing bubbles after `D`, inserting safety bubbles, or missing a `WD` alignment.",
    examRule: "Bubbles go between `F` and `D`. Only one optimal schedule is accepted; missed `WD` costs 1 mark each and bypass errors cost up to 2.",
    source: "RS2 1:54:41 & 2:07:42 · MS25",
  },
  {
    id: "trap-vm-bits",
    area: "dram-vm",
    title: "Page-number bits: explicit address width overrides $\\lceil\\log_2(\\text{pages})\\rceil$",
    wrongMove: "Using $\\lceil\\log_2(10)\\rceil = 4$ page bits when the stem specifies an 8-bit address and 8 B pages.",
    examRule: "If address width $W$ is given (RS1/RS2), page bits $= W - \\text{Offset}$ ($8 - 3 = 5$, MSB 0). Otherwise (Tutorials), use $\\lceil\\log_2(\\max(\\text{pages}, \\text{frames}))\\rceil$.",
    source: "RS2 08:37 · T07",
  },
  {
    id: "trap-dram-first",
    area: "dram-vm",
    title: "DRAM Access 1 assumption and Precharge acting on the old row",
    wrongMove: "Omitting the initial bank assumption (closed vs old data) or saying Precharge acts on the incoming row.",
    examRule: "State whether Bank 0 starts closed (`A + R/W`) or has old data (`P + A + R/W`). In a conflict, `P` closes the old row and `A` opens the new row.",
    source: "Topic 7 p.35 vs L14 36:09",
  },
  {
    id: "trap-llsc-sign",
    area: "multiprocessor",
    title: "Branch sense flip: `swap` uses `bnez`, `sc` uses `beqz`",
    wrongMove: "Writing `bnez $r1, Acquire` after `sc $r1, 0(&lock)`.",
    examRule: "`swap` returns the old lock value ($0$ = granted, spin on `bnez`). `sc` returns a success bit ($1$ = granted, $0$ = failed, spin on `beqz`). Use TTSL so the lock value is tested before `sc`.",
    source: "Topic 11 p.18–23",
  },
  {
    id: "trap-coh-miss",
    area: "multiprocessor",
    title: "Coherence miss vs regular miss, plus Tut12 Row 2 typo",
    wrongMove: "Labeling any miss into an `I` frame as a Coherence Miss, or forgetting that `M`-suffix events are remote.",
    examRule: "A Coherence Miss requires the same block to have been remotely invalidated. `LdM`/`StM`/`UpgM` are remote bus events. Note that Tut12 MESI row 2 printed `E` instead of `M` by typo.",
    source: "Tut12 p.5 & p.8 · L27 13:39",
  },
];
