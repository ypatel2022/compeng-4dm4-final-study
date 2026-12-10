import React from "react";
import { AlertTriangle, Info, Lightbulb, Scale, Star } from "lucide-react";

export function SectionCard({
  id,
  title,
  subtitle,
  starred,
  badge,
  rightSlot,
  children,
  className = "",
}: {
  id?: string;
  title: string;
  subtitle?: string;
  starred?: boolean;
  badge?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`rounded-2xl border border-border-default bg-surface shadow-[0_1px_2px_rgba(24,24,27,0.04)] ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-default px-5 py-4 sm:px-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {starred && (
              <span className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-700">
                <Star className="h-3 w-3 fill-rose-500 text-rose-600" />
                EXAM DIAGRAM ★
              </span>
            )}
            {badge && (
              <span className="inline-flex items-center rounded-md border border-border-default bg-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
                {badge}
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-ink">{title}</h2>
          {subtitle && <p className="text-sm text-ink-secondary">{subtitle}</p>}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

type CalloutVariant = "trap" | "intuition" | "ta-rule" | "disagreement";

const CALLOUT_STYLES: Record<
  CalloutVariant,
  { container: string; titleColor: string; icon: React.ComponentType<{ className?: string }>; defaultLabel: string }
> = {
  trap: {
    container: "border-rose-300 bg-rose-50/70 text-rose-950",
    titleColor: "text-rose-800",
    icon: AlertTriangle,
    defaultLabel: "Exam Trap Alert",
  },
  intuition: {
    container: "border-emerald-300 bg-emerald-50/70 text-emerald-950",
    titleColor: "text-emerald-800",
    icon: Lightbulb,
    defaultLabel: "Plain-English Intuition",
  },
  "ta-rule": {
    container: "border-blue-300 bg-blue-50/70 text-blue-950",
    titleColor: "text-blue-800",
    icon: Info,
    defaultLabel: "Official TA / Prof Exam Rule",
  },
  disagreement: {
    container: "border-amber-300 bg-amber-50/70 text-amber-950",
    titleColor: "text-amber-900",
    icon: Scale,
    defaultLabel: "Slide vs Lecture Disagreement",
  },
};

export function Callout({
  variant,
  title,
  children,
}: {
  variant: CalloutVariant;
  title?: string;
  children: React.ReactNode;
}) {
  const cfg = CALLOUT_STYLES[variant];
  const Icon = cfg.icon;
  return (
    <div className={`rounded-xl border p-4 text-sm leading-relaxed ${cfg.container}`}>
      <div className={`flex items-center gap-2 font-bold mb-1.5 ${cfg.titleColor}`}>
        <Icon className="h-4 w-4 shrink-0" />
        <span>{title ?? cfg.defaultLabel}</span>
      </div>
      <div className="space-y-1.5 text-[13.5px]">{children}</div>
    </div>
  );
}
