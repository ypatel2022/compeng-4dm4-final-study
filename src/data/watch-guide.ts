export interface WatchEntry {
  id: string;
  title: string;
  watchPart: string; // "Full video" or exact timestamps to watch
  minutes: number;
  note?: string; // brief tutorial/slide tie-in only when useful
}

export interface WatchGroup {
  id: string;
  heading: string;
  items: WatchEntry[];
}

export const WATCH_GROUPS: WatchGroup[] = [
  {
    id: "review",
    heading: "Start here: Review sessions",
    items: [
      {
        id: "rs2",
        title: "Review Session 2 — VM, Tomasulo, 2-Way Superscalar",
        watchPart: "01:11–29:51 (VM), 39:56–1:33:00 (Tomasulo), 1:40:07–2:32:13 (Scope + 2-Way)",
        minutes: 135,
        note: "Pair with RS2 Solutions doc",
      },
      {
        id: "rs1",
        title: "Review Session 1 — Single-Process VM, Scoreboarding",
        watchPart: "PDFs only (video is Brightspace-only)",
        minutes: 25,
        note: "4DM4_review_1_answers.pdf + Review_1_OneNote.pdf",
      },
    ],
  },
  {
    id: "ooo",
    heading: "Out-of-order execution (heaviest)",
    items: [
      {
        id: "l20",
        title: "Lecture 20 — Scoreboarding",
        watchPart: "00:00–45:45",
        minutes: 45,
        note: "Slides: Topic 10 p.10–35 · Tutorial 8 (2026 PDF)",
      },
      {
        id: "l21",
        title: "Lecture 21 — Tomasulo's Algorithm",
        watchPart: "12:40–44:46",
        minutes: 32,
        note: "Slides: Topic 10 p.37–68 · Tutorial 8 (2026 PDF)",
      },
      {
        id: "l22",
        title: "Lecture 22 — ROB & Pentium 6 Setup",
        watchPart: "09:47–48:14",
        minutes: 38,
        note: "Slides: Topic 10 p.70–86",
      },
      {
        id: "l23a",
        title: "Lecture 23 (Pentium 6 Algorithm) — stop at 44:19",
        watchPart: "00:00–44:19 (skip R10K after 44:20)",
        minutes: 44,
        note: "Tutorial 11 PDF (13-cycle P6 solution) · TA rule: RT = CM + 1",
      },
      {
        id: "l24",
        title: "Lecture 24 — Memory Ordering Buffer (MOB)",
        watchPart: "04:05–12:59, 16:57–31:00",
        minutes: 23,
        note: "Slides: Topic 10 p.131–138",
      },
    ],
  },
  {
    id: "superscalar",
    heading: "Superscalar CPU design",
    items: [
      {
        id: "l18b",
        title: "Lecture 18 (Topic 9 folder) — 2-Way Superscalar Diagrams",
        watchPart: "26:38–39:26, 45:00–47:48",
        minutes: 16,
        note: "Slides: Topic 9 p.1–12 · Tutorial 10 PDF",
      },
      {
        id: "l19",
        title: "Lecture 19 — Bypass N² Complexity & Clustering",
        watchPart: "02:07–07:48, 15:23–23:30",
        minutes: 14,
        note: "Slides: Topic 9 p.13–28 · Topic 8 p.34–35 (VLIW/EPIC, no video)",
      },
    ],
  },
  {
    id: "multiprocessor",
    heading: "Multiprocessor & cache coherence",
    items: [
      {
        id: "l25",
        title: "Lecture 25 — Races & Spin Locks (Swap, LL/SC, TTSL)",
        watchPart: "09:15–22:30, 29:01–49:24",
        minutes: 34,
        note: "Slides: Topic 11 p.4–26",
      },
      {
        id: "l26",
        title: "Lecture 26 — Why Coherence & VI Protocol",
        watchPart: "19:22–33:45, 38:58–50:55",
        minutes: 26,
        note: "Slides: Topic 12 p.4–13",
      },
      {
        id: "l27",
        title: "Lecture 27 — MSI Protocol & Cache Diagrams",
        watchPart: "05:51–44:51",
        minutes: 39,
        note: "Slides: Topic 12 p.14–34",
      },
      {
        id: "t12",
        title: "Tutorial 12 PDF — MSI & MESI Practice (no MESI video exists)",
        watchPart: "Read Slides 2–8 + Topic 12 p.21–22",
        minutes: 20,
        note: "Only place MESI is covered",
      },
    ],
  },
  {
    id: "dram-vm",
    heading: "DRAM & virtual memory",
    items: [
      {
        id: "l14",
        title: "Lecture 14 — DRAM Cell, Bank & ACT/R-W/PRE",
        watchPart: "03:17–12:00, 24:32–45:01",
        minutes: 29,
        note: "Slides: Topic 7 p.27–35, p.74–75",
      },
      {
        id: "l18a",
        title: "Lecture 18 (Topic 7b folder) — Open vs Closed Row Policy",
        watchPart: "14:42–21:37 only",
        minutes: 7,
        note: "Slides: Topic 7 p.82–83 (skip FR-FCFS)",
      },
      {
        id: "l16",
        title: "Lecture 16 — MMU Relocation & Paging",
        watchPart: "12:05–21:34, 30:47–48:03",
        minutes: 27,
        note: "Slides: Topic 7+ p.5–28",
      },
      {
        id: "l17",
        title: "Lecture 17 — Virtual Memory, Page Faults & TLB",
        watchPart: "07:39–35:53",
        minutes: 28,
        note: "Slides: Topic 7+ p.30–52",
      },
      {
        id: "t07",
        title: "Tutorial 7 Video (Week 10) — MMU Paging & LRU Walkthrough",
        watchPart: "01:53–47:06 (optional if RS2 VM already clicked)",
        minutes: 45,
        note: "4DM4 Tutorial Week 10 - MMU Paging.pdf",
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
