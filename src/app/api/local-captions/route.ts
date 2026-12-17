import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const COURSE_ROOT_4DM = path.resolve(process.cwd(), "..");
const COURSE_ROOT_4DK = path.resolve(process.cwd(), "../../4dk");

type TranscriptEntry = {
  relPath: string;
  course?: "4dm" | "4dk";
};

const TRANSCRIPT_MAP: Record<string, TranscriptEntry> = {
  // COMPENG 4DM4 transcripts
  rs2: { relPath: "exam-practice/review-sessions/Review Session 2 - Advanced Virtual Memory, Tomasulo, 2Way Superscalar.txt" },
  l20: { relPath: "topics/10 - Out-of-Order Execution/transcripts/Lecture 20 - Basic OoO - Scoreboarding.txt" },
  l21: { relPath: "topics/10 - Out-of-Order Execution/transcripts/Lecture 21 - Register Renaming and Tomasulo's Algorithm.txt" },
  l22: { relPath: "topics/10 - Out-of-Order Execution/transcripts/Lecture 22 - P6 OoO Architecture - ROB and MOB.txt" },
  l23a: { relPath: "topics/10 - Out-of-Order Execution/transcripts/Lecture 23 - Pentium 6 Algorithm, Intro to MIPS R10K.txt" },
  l24: { relPath: "topics/10 - Out-of-Order Execution/transcripts/Lecture 24 - Memory Ordering Buffer (LSQ or LSB).txt" },
  l18b: { relPath: "topics/09 - Superscalar CPU Design/transcripts/Lecture 18 - Multithreading and Multicore, Superscalar Pipeline Design.txt" },
  l19: { relPath: "topics/09 - Superscalar CPU Design/transcripts/Lecture 19 - Superscalar Hardware Design Considerations, Introduction to Out-of-Order Execution.txt" },
  l25: { relPath: "topics/11 - Multi-Processor CPU Design/transcripts/Lecture 25 - Multicore Synchronization - Swap, TSL, and TTSL.txt" },
  l26: { relPath: "topics/12 - Cache Coherence/transcripts/Lecture 26 - Cache Coherence Part 1 - Basics, VI Protocol.txt" },
  l27: { relPath: "topics/12 - Cache Coherence/transcripts/Lecture 27 - MSI Procotol, Multicore Cache Diagram Analysis.txt" },
  l14: { relPath: "topics/07 - Main Memory (DRAM)/transcripts/Lecture 14 - DRAM Part I - Basics Architecture.txt" },
  l18a: { relPath: "topics/07b - Memory Management Unit/transcripts/Lecture 18 - DRAM Scheduler, Beyond Scalar Pipeline.txt" },
  l16: { relPath: "topics/07b - Memory Management Unit/transcripts/Lecture 16 - MMU Part I - Basic MMU Architecture and Paging Principles.txt" },
  l17: { relPath: "topics/07b - Memory Management Unit/transcripts/Lecture 17 - Virtual Memory, DRAM Challenges.txt" },
  t07: { relPath: "tutorials/T07 - MMU Paging/COE4DM4 Week 10 Tutorial - MMU and Paging System.txt" },

  // COMPENG 4DK4 transcripts
  "dk-1022": { relPath: "lecture-recordings/transcripts/2026-10-22.txt", course: "4dk" },
  "dk-1026": { relPath: "lecture-recordings/transcripts/2026-10-26.txt", course: "4dk" },
  "dk-1028": { relPath: "lecture-recordings/transcripts/2026-10-28.txt", course: "4dk" },
  "dk-1029": { relPath: "lecture-recordings/transcripts/2026-10-29.txt", course: "4dk" },
  "dk-1102": { relPath: "lecture-recordings/transcripts/2026-11-02.txt", course: "4dk" },
  "dk-1104": { relPath: "lecture-recordings/transcripts/2026-11-04.txt", course: "4dk" },
  "dk-1105": { relPath: "lecture-recordings/transcripts/2026-11-05.txt", course: "4dk" },
  "dk-1109": { relPath: "lecture-recordings/transcripts/2026-11-09.txt", course: "4dk" },
  "dk-1111": { relPath: "lecture-recordings/transcripts/2026-11-11.txt", course: "4dk" },
  "dk-1112": { relPath: "lecture-recordings/transcripts/2026-11-12.txt", course: "4dk" },
  "dk-1116": { relPath: "lecture-recordings/transcripts/2026-11-16.txt", course: "4dk" },
  "dk-1118": { relPath: "lecture-recordings/transcripts/2026-11-18.txt", course: "4dk" },
  "dk-1119": { relPath: "lecture-recordings/transcripts/2026-11-19.txt", course: "4dk" },
  "dk-1123": { relPath: "lecture-recordings/transcripts/2026-11-23.txt", course: "4dk" },
  "dk-1125": { relPath: "lecture-recordings/transcripts/2026-11-25.txt", course: "4dk" },
  "dk-1130": { relPath: "lecture-recordings/transcripts/2026-11-30.txt", course: "4dk" },
  "dk-1202": { relPath: "lecture-recordings/transcripts/2026-12-02.txt", course: "4dk" },
  "dk-1203": { relPath: "lecture-recordings/transcripts/2026-12-03.txt", course: "4dk" },
  "dk-1207": { relPath: "lecture-recordings/transcripts/2026-12-07.txt", course: "4dk" },
  "dk-1209": { relPath: "lecture-recordings/transcripts/2026-12-09.txt", course: "4dk" },
  "dk-1210": { relPath: "lecture-recordings/transcripts/2026-12-10.txt", course: "4dk" },
};

interface CaptionCue {
  start: number;
  end: number;
  text: string;
}

function parseTimestamp(ts: string): number {
  const parts = ts.split(":").map((p) => Number.parseInt(p, 10));
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

function isSilenceHallucination(text: string): boolean {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length >= 12) {
    const uniqueRatio = new Set(words).size / words.length;
    if (uniqueRatio < 0.28) return true;
  }
  return false;
}

function cleanAsrTerms(text: string, course: "4dm" | "4dk"): string {
  if (course === "4dk") {
    return text
      .replace(/\bslugged Aloha\b/gi, "Slotted ALOHA")
      .replace(/\bSlot Aloha\b/gi, "Slotted ALOHA")
      .replace(/\b(?:CSME|CN7|CSMA)\s*CD\b/gi, "CSMA/CD")
      .replace(/\bCSMA\s*CA\b/gi, "CSMA/CA")
      .replace(/\bwireless (?:lamp|land)\b/gi, "wireless LAN")
      .replace(/\b(?:air queue|ERQ|AR key)\b/gi, "ARQ")
      .replace(/\bADU to eleven\b/gi, "802.11")
      .replace(/\b822\.11\b/g, "802.11")
      .replace(/\bpoint in the reverse\b/gi, "poisoned reverse")
      .replace(/\bDAX2\b/g, "Dijkstra")
      .replace(/\bairline B\b/gi, "Erlang-B")
      .trim();
  }
  return text
    .replace(/\bThomas Soule\b/gi, "Tomasulo")
    .replace(/\bTomasula\b/gi, "Tomasulo")
    .replace(/\bschool boarding\b/gi, "scoreboarding")
    .replace(/\bCBD\.V\b/gi, "CDB.V")
    .replace(/\bPSYS\b/g, "P6")
    .trim();
}

function splitLongCue(start: number, end: number, text: string): CaptionCue[] {
  const span = end - start;
  if (span <= 10 && text.length <= 130) {
    return [{ start, end, text }];
  }

  // Split multi-sentence 25-30s chunks into readable subtitle segments
  const rawSentences = text.split(/(?<=[.?!])\s+/).filter(Boolean);
  const chunks: string[] = [];

  for (const s of rawSentences) {
    if (s.length <= 125) {
      if (chunks.length > 0 && chunks[chunks.length - 1].length + s.length + 1 <= 115) {
        chunks[chunks.length - 1] += ` ${s}`;
      } else {
        chunks.push(s);
      }
    } else {
      // Break very long run-on sentences into ~16-word pieces
      const words = s.split(/\s+/);
      for (let i = 0; i < words.length; i += 16) {
        chunks.push(words.slice(i, i + 16).join(" "));
      }
    }
  }

  if (chunks.length <= 1) {
    return [{ start, end: Math.min(end, start + 12), text }];
  }

  const totalChars = chunks.reduce((sum, c) => sum + Math.max(c.length, 10), 0);
  const cues: CaptionCue[] = [];
  let cursor = start;

  for (let i = 0; i < chunks.length; i++) {
    const weight = Math.max(chunks[i].length, 10) / totalChars;
    const nextCursor = i === chunks.length - 1 ? end : cursor + span * weight;
    cues.push({ start: cursor, end: nextCursor, text: chunks[i] });
    cursor = nextCursor;
  }

  return cues;
}

function parseTranscriptToCues(raw: string, course: "4dm" | "4dk"): CaptionCue[] {
  const lines = raw.split(/\r?\n/);
  const parsed: { start: number; text: string }[] = [];

  for (const line of lines) {
    const m = /^\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*(.+)$/.exec(line.trim());
    if (!m) continue;
    const cleaned = cleanAsrTerms(m[2], course);
    if (!cleaned || isSilenceHallucination(cleaned)) continue;
    parsed.push({ start: parseTimestamp(m[1]), text: cleaned });
  }

  const cues: CaptionCue[] = [];
  const maxGap = course === "4dk" ? 34 : 10;

  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i];
    const nextStart = i + 1 < parsed.length ? parsed[i + 1].start : item.start + 8;
    const end = Math.max(item.start + 1.5, Math.min(nextStart, item.start + maxGap));
    if (course === "4dk") {
      cues.push(...splitLongCue(item.start, end, item.text));
    } else {
      cues.push({ start: item.start, end, text: item.text });
    }
  }

  return cues;
}

function formatVttTime(sec: number): string {
  const totalMs = Math.floor(sec * 1000);
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !TRANSCRIPT_MAP[id]) {
    return NextResponse.json({ cues: [] }, { status: 404 });
  }

  const entry = TRANSCRIPT_MAP[id];
  const course = entry.course ?? "4dm";
  const root = course === "4dk" ? COURSE_ROOT_4DK : COURSE_ROOT_4DM;
  const absPath = path.join(root, entry.relPath);
  if (!fs.existsSync(absPath)) {
    return NextResponse.json({ cues: [] }, { status: 404 });
  }

  const raw = fs.readFileSync(absPath, "utf8");
  const cues = parseTranscriptToCues(raw, course);

  if (request.nextUrl.searchParams.get("format") === "vtt") {
    const vtt = [
      "WEBVTT",
      "",
      ...cues.map((c) => `${formatVttTime(c.start)} --> ${formatVttTime(c.end)}\n${c.text}\n`),
    ].join("\n");
    return new NextResponse(vtt, {
      status: 200,
      headers: {
        "Content-Type": "text/vtt; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({ cues }, { headers: { "Cache-Control": "no-store" } });
}
