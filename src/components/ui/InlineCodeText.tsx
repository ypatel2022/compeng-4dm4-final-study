import React from "react";
import { MathTex } from "./Math";

/**
 * Renders plain text containing inline code (`code`) and inline LaTeX ($...$).
 * Keeps data strings clean while rendering real KaTeX equations and monospace tokens.
 */
export function InlineCodeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded bg-subtle border border-border-default px-1 py-0.5 font-mono text-[0.9em] font-semibold text-ink"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          return <MathTex key={idx} tex={part.slice(1, -1)} />;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
