import { answerLines, type Output } from "../../lib/output.ts";
import type { Step } from "./step.ts";

// The code gives back the index, or -1 when the number is not there.
export function outputOf(values: number[], target: number, { kind, mid, reason }: Step): Output {
  return {
    input: [["Sorted array", values.join(", ")], ["Number to find", String(target)]],
    lines: answerLines(kind === "found" ? mid : -1, kind === "found" ? `${target} is at index ${mid}.` : reason),
  };
}
