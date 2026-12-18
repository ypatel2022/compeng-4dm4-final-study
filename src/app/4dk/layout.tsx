import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "COMPENG 4DK4 — Fall 2026 Final Studio",
  description: "Interactive labs, lecture watch checklist, and exam drill for COMPENG 4DK4 Computer Networks.",
};

export default function Layout4dk({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
