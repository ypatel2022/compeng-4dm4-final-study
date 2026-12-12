import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";

const COURSE_ROOT = path.resolve(process.cwd(), "..");

const MEDIA_MAP: Record<string, { relPath: string; contentType: string }> = {
  // Videos (MP4)
  rs2: {
    relPath: "exam-practice/review-sessions/Review Session 2 - Advanced Virtual Memory, Tomasulo, 2Way Superscalar.mp4",
    contentType: "video/mp4",
  },
  l20: {
    relPath: "topics/10 - Out-of-Order Execution/recordings/Lecture 20 - Basic OoO - Scoreboarding.mp4",
    contentType: "video/mp4",
  },
  l21: {
    relPath: "topics/10 - Out-of-Order Execution/recordings/Lecture 21 - Register Renaming and Tomasulo's Algorithm.mp4",
    contentType: "video/mp4",
  },
  l22: {
    relPath: "topics/10 - Out-of-Order Execution/recordings/Lecture 22 - P6 OoO Architecture - ROB and MOB.mp4",
    contentType: "video/mp4",
  },
  l23a: {
    relPath: "topics/10 - Out-of-Order Execution/recordings/Lecture 23 - Pentium 6 Algorithm, Intro to MIPS R10K.mp4",
    contentType: "video/mp4",
  },
  l24: {
    relPath: "topics/10 - Out-of-Order Execution/recordings/Lecture 24 - Memory Ordering Buffer (LSQ or LSB).mp4",
    contentType: "video/mp4",
  },
  l18b: {
    relPath: "topics/09 - Superscalar CPU Design/recordings/Lecture 18 - Multithreading and Multicore, Superscalar Pipeline Design.mp4",
    contentType: "video/mp4",
  },
  l19: {
    relPath: "topics/09 - Superscalar CPU Design/recordings/Lecture 19 - Superscalar Hardware Design Considerations, Introduction to Out-of-Order Execution.mp4",
    contentType: "video/mp4",
  },
  l25: {
    relPath: "topics/11 - Multi-Processor CPU Design/recordings/Lecture 25 - Multicore Synchronization - Swap, TSL, and TTSL.mp4",
    contentType: "video/mp4",
  },
  l26: {
    relPath: "topics/12 - Cache Coherence/recordings/Lecture 26 - Cache Coherence Part 1 - Basics, VI Protocol.mp4",
    contentType: "video/mp4",
  },
  l27: {
    relPath: "topics/12 - Cache Coherence/recordings/Lecture 27 - MSI Procotol, Multicore Cache Diagram Analysis.mp4",
    contentType: "video/mp4",
  },
  l14: {
    relPath: "topics/07 - Main Memory (DRAM)/recordings/Lecture 14 - DRAM Part I - Basics Architecture.mp4",
    contentType: "video/mp4",
  },
  l18a: {
    relPath: "topics/07b - Memory Management Unit/recordings/Lecture 18 - DRAM Scheduler, Beyond Scalar Pipeline.mp4",
    contentType: "video/mp4",
  },
  l16: {
    relPath: "topics/07b - Memory Management Unit/recordings/Lecture 16 - MMU Part I - Basic MMU Architecture and Paging Principles.mp4",
    contentType: "video/mp4",
  },
  l17: {
    relPath: "topics/07b - Memory Management Unit/recordings/Lecture 17 - Virtual Memory, DRAM Challenges.mp4",
    contentType: "video/mp4",
  },
  t07: {
    relPath: "tutorials/T07 - MMU Paging/COE4DM4 Week 10 Tutorial - MMU and Paging System.mp4",
    contentType: "video/mp4",
  },

  // Companion Tutorial / Review PDFs
  rs1: {
    relPath: "exam-practice/review-sessions/4DM4_review_1_answers.pdf",
    contentType: "application/pdf",
  },
  t07pdf: {
    relPath: "tutorials/T07 - MMU Paging/4DM4 Tutorial Week 10 - MMU Paging.pdf",
    contentType: "application/pdf",
  },
  t08: {
    relPath: "tutorials/T08 - OoO Processors/tutorial_08_ooo_processors.pdf",
    contentType: "application/pdf",
  },
  t10: {
    relPath: "tutorials/T10 - IO vs OoO Pipeline Diagrams/10_io_vs_ooo_pipeline_diagram_solution.pdf",
    contentType: "application/pdf",
  },
  t11: {
    relPath: "tutorials/T11 - P6 Algorithm/OoO_Tutorial_P6Alg_Solution.pdf",
    contentType: "application/pdf",
  },
  t12: {
    relPath: "tutorials/T12 - MSI and MESI Coherence/Topic 12 Supplemental - MSI and MESI Cache Coherence Practices.pdf",
    contentType: "application/pdf",
  },
};

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !MEDIA_MAP[id]) {
    return NextResponse.json({ error: "Unknown media id" }, { status: 404 });
  }

  const entry = MEDIA_MAP[id];
  const absPath = path.join(COURSE_ROOT, entry.relPath);

  if (!fs.existsSync(absPath)) {
    return NextResponse.json({ error: "Local file not found on disk" }, { status: 404 });
  }

  const stat = fs.statSync(absPath);
  const fileSize = stat.size;
  const range = request.headers.get("range");

  if (range && entry.contentType === "video/mp4") {
    const match = /bytes=(\d+)-(\d*)/.exec(range);
    if (!match) {
      return new NextResponse(null, { status: 416 });
    }

    const start = Number.parseInt(match[1], 10);
    // Stream in 2MB slices when browser requests open-ended range (fast seeks, low RAM)
    const maxChunk = 2 * 1024 * 1024;
    const requestedEnd = match[2] ? Number.parseInt(match[2], 10) : Math.min(start + maxChunk - 1, fileSize - 1);
    const end = Math.min(requestedEnd, fileSize - 1);

    if (start >= fileSize || start > end) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const nodeStream = fs.createReadStream(absPath, { start, end });
    const webStream = Readable.toWeb(nodeStream) as ReadableStream;

    return new NextResponse(webStream, {
      status: 206,
      headers: {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunkSize),
        "Content-Type": entry.contentType,
        "Cache-Control": "no-store",
      },
    });
  }

  const nodeStream = fs.createReadStream(absPath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Length": String(fileSize),
      "Content-Type": entry.contentType,
      "Accept-Ranges": "bytes",
      "Content-Disposition": `inline; filename="${path.basename(absPath)}"`,
    },
  });
}
