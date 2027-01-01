import { findLine } from "../../../lib/find-line.ts";
import { createRecorder } from "../recorder.ts";
import type { SortAlgorithm } from "../step";

const MAX_COUNTERS = 10;

function createSteps(values: number[], code: string[]) {
  const { items, record, finish } = createRecorder(values);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const counts: number[] = new Array(max - min + 1).fill(0);
  const result: number[] = [];

  const buckets = (activeCounter: number | null) => ({
    title: "How many of each number",
    columns: counts.map((count, c) => ({
      label: String(c + min),
      values: [count],
      active: c === activeCounter,
    })),
  });
  const output = () => ({ title: "Result", values: [...result] });

  record({
    line: findLine(code, "const counts"),
    variables: { min, max },
    buckets: buckets(null),
    output: output(),
    result: "Set up counters",
    reason: `Make one counter for every number from ${min} to ${max}. All start at 0.`,
  });

  items.forEach(({ value }, position) => {
    counts[value - min]++;
    const count = counts[value - min];
    record({
      line: findLine(code, "counts[value - min]++"),
      active: [position],
      variables: { min, max, value },
      buckets: buckets(value - min),
      output: output(),
      result: `Count ${value}`,
      reason: `We have now seen ${value} ${count === 1 ? "once" : `${count} times`}. No comparison is needed.`,
    });
  });

  counts.forEach((count, c) => {
    const value = c + min;
    for (let n = 0; n < count; n++) result.push(value);
    record({
      line: findLine(code, count === 0 ? "n < counts[c]" : "result.push"),
      variables: { min, max, c },
      buckets: buckets(c),
      output: output(),
      result: count === 0 ? `Skip ${value}` : `Write ${value}`,
      reason:
        count === 0
          ? `The counter for ${value} is 0, so it is not in the array.`
          : `The counter for ${value} is ${count}, so write it ${count === 1 ? "once" : `${count} times`}.`,
    });
  });

  items.sort((a, b) => a.value - b.value);
  record({
    line: findLine(code, "result.forEach"),
    variables: { min, max },
    buckets: buckets(null),
    output: output(),
    result: "Copy back",
    reason: "The result is in order, so copy it into the array.",
  });
  return finish(findLine(code, "return values"));
}

export const countingSort: SortAlgorithm = {
  checkInput(values) {
    const range = Math.max(...values) - Math.min(...values) + 1;
    if (range > MAX_COUNTERS) {
      return `Counting sort needs a counter for every number in the range. Yours needs ${range}; keep it to ${MAX_COUNTERS} or fewer, for example 0 to 9.`;
    }
  },
  createSteps,
};
