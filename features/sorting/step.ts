import type { DsaContent } from "../../lib/dsa-content.ts";
import type { Questions } from "../../lib/questions.ts";

// The id stays with a number while it moves, so the page can animate it and
// tell equal numbers apart.
export type Item = { id: number; value: number };

export type SortStep = {
  items: Item[];
  active: number[]; // positions being compared or moved
  sorted: number[]; // positions in sorted order
  range: [number, number] | null; // part being worked on; null means all of it
  raised: number | null; // position of a number held above the array
  pointers: Record<string, number>; // names shown under positions
  variables: Record<string, number | null>;
  compare: { left: LabelledNumber; right: LabelledNumber } | null;
  output: { title: string; values: number[] } | null; // extra array, if one is used
  buckets: Buckets | null;
  line: number; // 1-based line in the JavaScript code
  result: string;
  reason: string;
};

export type LabelledNumber = { number: number; label: string };

export type Buckets = {
  title: string;
  columns: { label: string; values: number[]; active: boolean }[];
};

export type SortAlgorithm = {
  showTree?: boolean;
  // Explains why this algorithm cannot sort these numbers, if it cannot.
  checkInput?: (values: number[]) => string | undefined;
  createSteps: (values: number[], code: string[]) => SortStep[];
  askAbout?: (steps: SortStep[]) => Questions;
};

// What a note of "The idea" or "Remember" may highlight.
export type SortMarks = Partial<Pick<SortStep, "active" | "sorted" | "range">>;
export type SortContent = DsaContent<{ values: number[] }, SortMarks>;
