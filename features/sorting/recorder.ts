import type { Item, SortStep } from "./step";

type NewStep = Pick<SortStep, "line" | "result" | "reason"> & Partial<SortStep>;

// Holds the array while an algorithm runs and saves a copy at each step.
export function createRecorder(values: number[]) {
  const items: Item[] = values.map((value, id) => ({ id, value }));
  const steps: SortStep[] = [];
  const sorted = new Set<number>();

  function record(step: NewStep) {
    steps.push({
      items: [...items],
      active: [],
      sorted: [...sorted],
      range: null,
      raised: null,
      pointers: {},
      variables: {},
      compare: null,
      output: null,
      buckets: null,
      ...step,
    });
  }

  function swap(a: number, b: number) {
    [items[a], items[b]] = [items[b], items[a]];
  }

  function finish(line: number) {
    items.forEach((_, index) => sorted.add(index));
    // Keep the extra visuals from the last step, so the page does not jump.
    const last = steps.at(-1);
    record({
      line,
      buckets: last?.buckets ?? null,
      output: last?.output ?? null,
      result: "Sorted",
      reason: "Every number is in its final place.",
    });
    return steps;
  }

  return { items, sorted, record, swap, finish };
}
