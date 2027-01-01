import type { DsaContent } from "../../lib/dsa-content.ts";

// Everything that can change on screen between two steps.
export type Step = {
  kind: "start" | "check" | "go-left" | "go-right" | "found" | "not-found" | "note";
  low: number;
  high: number;
  mid: number | null; // null until a middle is picked for the current range
  value: number | null; // the array value being compared with the target
  line: number; // 1-based line in the JavaScript code
  result?: string; // replaces the usual heading, used by notes
  reason: string;
};

// What a note of "The idea" or "Remember" may show.
export type SearchMarks = Partial<Record<"low" | "high" | "mid", number>>;
export type SearchContent = DsaContent<{ values: number[]; target: number }, SearchMarks>;
