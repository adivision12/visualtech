import { describeNumberProblem, parseNumberList } from "../../lib/parse-numbers.ts";

export const MAX_VALUES = 10;

export type SearchInputErrors = { values?: string; target?: string };

export type ParsedSearchInput =
  | { ok: true; values: number[]; target: number }
  // sortedText is set only when sorting is all the learner needs to do.
  | { ok: false; errors: SearchInputErrors; sortedText?: string };

// Turns what the learner typed into numbers, or explains what to fix.
export function parseSearchInput(
  valuesText: string,
  targetText: string,
): ParsedSearchInput {
  const { values, error } = parseNumberList(valuesText, MAX_VALUES);
  const errors: SearchInputErrors = { values: error };
  let sortedText: string | undefined;

  if (!error) {
    const unsortedAt = values.findIndex((value, i) => i > 0 && value < values[i - 1]);
    if (unsortedAt !== -1) {
      errors.values = `Binary search needs a sorted array, but ${values[unsortedAt]} comes after ${values[unsortedAt - 1]}.`;
      sortedText = values.toSorted((a, b) => a - b).join(", ");
    }
  }

  const targetPart = targetText.trim();
  errors.target =
    targetPart === "" ? "Enter the number to find." : describeNumberProblem(targetPart);

  if (errors.values || errors.target) return { ok: false, errors, sortedText };
  return { ok: true, values, target: Number(targetPart) };
}
