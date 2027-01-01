import { findLine } from "../../lib/find-line.ts";
import type { Step } from "./step";

// Runs the whole search once and records each moment. `values` must be sorted.
export function createBinarySearchSteps(values: number[], target: number, code: string[]): Step[] {
  const steps: Step[] = [];
  let low = 0;
  let high = values.length - 1;

  steps.push({
    kind: "start",
    low,
    high,
    mid: null,
    value: null,
    line: findLine(code, "let high"),
    reason: "It could be anywhere, so start with the whole array.",
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const value = values[mid];

    steps.push({
      kind: "check",
      low,
      high,
      mid,
      value,
      line: findLine(code, "const mid"),
      reason: `Index ${mid} is the middle of ${low} to ${high}.`,
    });

    if (value === target) {
      steps.push({
        kind: "found",
        low,
        high,
        mid,
        value,
        line: findLine(code, "=== target"),
        reason: `${target} is at index ${mid}.`,
      });
      return steps;
    }

    if (value < target) {
      low = mid + 1;
      steps.push({
        kind: "go-right",
        low,
        high,
        mid: null,
        value,
        line: findLine(code, "low = mid + 1"),
        reason: `The array is sorted, so everything up to index ${mid} is too small.`,
      });
    } else {
      high = mid - 1;
      steps.push({
        kind: "go-left",
        low,
        high,
        mid: null,
        value,
        line: findLine(code, "high = mid - 1"),
        reason: `The array is sorted, so everything from index ${mid} onwards is too big.`,
      });
    }
  }

  steps.push({
    kind: "not-found",
    low,
    high,
    mid: null,
    value: null,
    line: findLine(code, "return -1"),
    reason: "No values are left to check, so return -1.",
  });
  return steps;
}
