export interface VideoSegment {
  label: string;
  range: string;
  startSec: number;
  endSec: number;
}

export interface WatchEntry {
  id: string;
  title: string;
  watchPart: string;
  minutes: number;
  hasVideo: boolean;
  pdfId?: string;
  segments?: VideoSegment[];
  note?: string;
}

export interface WatchGroup {
  id: string;
  heading: string;
  items: WatchEntry[];
}

export const WATCH_GROUPS: WatchGroup[] = [
  {
    id: "dram-vm",
    heading: "1. DRAM & virtual memory (start here after midterm)",
    items: [
      {
        id: "l14",
        title: "Lecture 14 — DRAM Cell, Bank & ACT/R-W/PRE",
        watchPart: "03:17–12:00, 24:32–45:01",
        minutes: 29,
        hasVideo: true,
        segments: [
          { label: "Cell, sense amp & refresh", range: "03:17–12:00", startSec: 197, endSec: 720 },
          { label: "ACT / R-W / PRE & latency spread", range: "24:32–45:01", startSec: 1472, endSec: 2701 },
        ],
        note: "Slides: Topic 7 p.27–35, p.74–75",
      },
      {
        id: "l18a",
        title: "Lecture 18 (Topic 7b folder) — Open vs Closed Row Policy",
        watchPart: "14:42–21:37 only",
        minutes: 7,
        hasVideo: true,
        segments: [{ label: "Open vs closed row policy", range: "14:42–21:37", startSec: 882, endSec: 1297 }],
        note: "Slides: Topic 7 p.82–83 (skip FR-FCFS)",
      },
      {
        id: "l16",
        title: "Lecture 16 — MMU Relocation & Paging",
        watchPart: "12:05–21:34, 30:47–48:03",
        minutes: 27,
        hasVideo: true,
        segments: [
          { label: "Base/limit relocation & seg fault", range: "12:05–21:34", startSec: 725, endSec: 1294 },
          { label: "Paging & binary translation", range: "30:47–48:03", startSec: 1847, endSec: 2883 },
        ],
        note: "Slides: Topic 7+ p.5–28",
      },
      {
        id: "l17",
        title: "Lecture 17 — Virtual Memory, Page Faults & TLB",
        watchPart: "07:39–35:53",
        minutes: 28,
        hasVideo: true,
        segments: [
          { label: "Page faults, LRU swap & example", range: "07:39–27:19", startSec: 459, endSec: 1639 },
          { label: "TLB & one MMU per core", range: "28:15–35:53", startSec: 1695, endSec: 2153 },
        ],
        note: "Slides: Topic 7+ p.30–52",
      },
      {
        id: "t07",
        title: "Tutorial 7 Video (Week 10) — MMU Paging & LRU Practice",
        watchPart: "01:53–47:06",
        minutes: 45,
        hasVideo: true,
        pdfId: "t07pdf",
        segments: [
          { label: "Q1: 64 B paging basics", range: "01:53–18:40", startSec: 113, endSec: 1120 },
          { label: "Q2: 192 B VM & LRU swaps", range: "18:47–47:06", startSec: 1127, endSec: 2826 },
        ],
        note: "4DM4 Tutorial Week 10 - MMU Paging.pdf",
      },
    ],
  },
  {
    id: "superscalar",
    heading: "2. Superscalar CPU design",
    items: [
      {
        id: "l18b",
        title: "Lecture 18 (Topic 9 folder) — 2-Way Superscalar Diagrams",
        watchPart: "26:38–39:26, 45:00–47:48",
        minutes: 16,
        hasVideo: true,
        pdfId: "t10",
        segments: [
          { label: "2-wide diagram & branch penalty", range: "26:38–39:26", startSec: 1598, endSec: 2366 },
          { label: "Bypass O(P·N²) intro", range: "45:00–47:48", startSec: 2700, endSec: 2868 },
        ],
        note: "Slides: Topic 9 p.1–12 · Tutorial 10 PDF",
      },
      {
        id: "l19",
        title: "Lecture 19 — Bypass N² Complexity, Clustering & OoO Intro",
        watchPart: "02:07–07:48, 15:23–23:30, 45:35–50:40",
        minutes: 19,
        hasVideo: true,
        segments: [
          { label: "Width saturation & RF ports", range: "02:07–07:48", startSec: 127, endSec: 468 },
          { label: "Bypass N² & clustering", range: "15:23–23:30", startSec: 923, endSec: 1410 },
          { label: "DS/IS split (OoO lead-in)", range: "45:35–50:40", startSec: 2735, endSec: 3040 },
        ],
        note: "Slides: Topic 9 p.13–28 · Topic 8 p.34–35 (VLIW/EPIC, no video)",
      },
    ],
  },
  {
    id: "ooo",
    heading: "3. Out-of-order execution (heaviest on final)",
    items: [
      {
        id: "l20",
        title: "Lecture 20 — Scoreboarding",
        watchPart: "00:00–45:45",
        minutes: 45,
        hasVideo: true,
        pdfId: "t08",
        segments: [
          { label: "Tables & rules", range: "00:00–16:15", startSec: 0, endSec: 975 },
          { label: "SAX 10-cycle walkthrough", range: "16:17–45:45", startSec: 977, endSec: 2745 },
        ],
        note: "Slides: Topic 10 p.10–35 · Tutorial 8 (2026 PDF)",
      },
      {
        id: "l21",
        title: "Lecture 21 — Tomasulo's Algorithm",
        watchPart: "12:40–44:46",
        minutes: 32,
        hasVideo: true,
        pdfId: "t08",
        segments: [
          { label: "RS, CDB & renaming", range: "12:40–24:50", startSec: 760, endSec: 1490 },
          { label: "SAX Tomasulo walkthrough", range: "24:54–44:46", startSec: 1494, endSec: 2686 },
        ],
        note: "Slides: Topic 10 p.37–68 · Tutorial 8 (2026 PDF)",
      },
      {
        id: "l22",
        title: "Lecture 22 — ROB & Pentium 6 Setup",
        watchPart: "09:47–48:14",
        minutes: 38,
        hasVideo: true,
        segments: [
          { label: "Precise state & ROB", range: "09:47–30:25", startSec: 587, endSec: 1825 },
          { label: "P6 tables & T+ notation", range: "31:04–48:14", startSec: 1864, endSec: 2894 },
        ],
        note: "Slides: Topic 10 p.70–86",
      },
      {
        id: "l23a",
        title: "Lecture 23 (Pentium 6 Algorithm) — stop at 44:19",
        watchPart: "00:00–44:19 (skip R10K after 44:20)",
        minutes: 44,
        hasVideo: true,
        pdfId: "t11",
        segments: [
          { label: "P6 walkthrough (SAX)", range: "00:00–32:25", startSec: 0, endSec: 1945 },
          { label: "IRQ precise-state wipe", range: "32:25–44:19", startSec: 1945, endSec: 2659 },
        ],
        note: "Tutorial 11 PDF (13-cycle P6 solution) · TA rule: RT = CM + 1",
      },
      {
        id: "l24",
        title: "Lecture 24 — Memory Ordering Buffer (MOB)",
        watchPart: "04:05–12:59, 16:57–31:00",
        minutes: 23,
        hasVideo: true,
        segments: [
          { label: "Why MOB is needed", range: "04:05–12:59", startSec: 245, endSec: 779 },
          { label: "Store-to-load forwarding", range: "16:57–31:00", startSec: 1017, endSec: 1860 },
        ],
        note: "Slides: Topic 10 p.131–138",
      },
    ],
  },
  {
    id: "multiprocessor",
    heading: "4. Multiprocessor & cache coherence",
    items: [
      {
        id: "l25",
        title: "Lecture 25 — Races & Spin Locks (Swap, LL/SC, TTSL)",
        watchPart: "09:15–22:30, 29:01–49:24",
        minutes: 34,
        hasVideo: true,
        segments: [
          { label: "Race interleavings", range: "09:15–22:30", startSec: 555, endSec: 1350 },
          { label: "Naive, Swap, LL/SC & TTSL", range: "29:01–49:24", startSec: 1741, endSec: 2964 },
        ],
        note: "Slides: Topic 11 p.4–26",
      },
      {
        id: "l26",
        title: "Lecture 26 — Why Coherence & VI Protocol",
        watchPart: "19:22–33:45, 38:58–50:55",
        minutes: 26,
        hasVideo: true,
        segments: [
          { label: "Why WB & WT fail", range: "19:22–33:45", startSec: 1162, endSec: 2025 },
          { label: "Snooping bus & VI protocol", range: "38:58–50:55", startSec: 2338, endSec: 3055 },
        ],
        note: "Slides: Topic 12 p.4–13",
      },
      {
        id: "l27",
        title: "Lecture 27 — MSI Protocol & Cache Diagrams",
        watchPart: "05:51–44:51",
        minutes: 39,
        hasVideo: true,
        pdfId: "t12",
        segments: [
          { label: "MSI states & table", range: "05:51–16:50", startSec: 351, endSec: 1010 },
          { label: "2-core trace & shared L2", range: "20:32–31:05", startSec: 1232, endSec: 1865 },
          { label: "Cache diagram & false sharing", range: "31:14–44:51", startSec: 1874, endSec: 2691 },
        ],
        note: "Slides: Topic 12 p.14–34",
      },
      {
        id: "t12",
        title: "Tutorial 12 PDF — MSI & MESI Practice (no MESI video exists)",
        watchPart: "Read Slides 2–8 + Topic 12 p.21–22",
        minutes: 20,
        hasVideo: false,
        pdfId: "t12",
        note: "Only place MESI is covered",
      },
    ],
  },
  {
    id: "review",
    heading: "5. Final review sessions (do last for exam practice)",
    items: [
      {
        id: "rs1",
        title: "Review Session 1 — Single-Process VM, Scoreboarding",
        watchPart: "PDFs only (video is Brightspace-only)",
        minutes: 25,
        hasVideo: false,
        pdfId: "rs1",
        note: "4DM4_review_1_answers.pdf + Review_1_OneNote.pdf",
      },
      {
        id: "rs2",
        title: "Review Session 2 — VM, Tomasulo, 2-Way Superscalar",
        watchPart: "01:11–29:51 (VM), 39:56–1:33:00 (Tomasulo), 1:40:07–2:32:13 (Scope + 2-Way)",
        minutes: 135,
        hasVideo: true,
        segments: [
          { label: "Two-process VM & LRU", range: "01:11–29:51", startSec: 71, endSec: 1791 },
          { label: "Tomasulo walkthrough", range: "39:56–1:33:00", startSec: 2396, endSec: 5580 },
          { label: "Final scope & clustering", range: "1:40:07–1:54:00", startSec: 6007, endSec: 6840 },
          { label: "2-way superscalar diagram", range: "1:54:02–2:32:13", startSec: 6842, endSec: 9133 },
        ],
        note: "Pair with RS2 Solutions doc",
      },
    ],
  },
];

export const SKIPPED_VIDEOS = [
  "Lecture 13 Part II & Lecture 15 (DIMMs, ranks, interleaving — out of scope per RS2 1:47)",
  "Lecture 23 — MIPS R10K (not tested as a walkthrough per L23b 48:11)",
  "Lecture 28 — Directory-Based MSI (not on 2026-12-05 scope list)",
  "OoO Lecture 1 & Week 13 MOB (duplicate F25 backup recordings of L20 & L24)",
];
