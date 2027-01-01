import { ask, collectQuestions } from "../../../lib/questions.ts";
import { findLine } from "../../../lib/find-line.ts";
import { createRecorder } from "../recorder.ts";
import type { Item, SortAlgorithm } from "../step";

function createSteps(values: number[], code: string[]) {
  const { items, record, finish } = createRecorder(values);

  function mergeSort(start: number, end: number) {
    if (start >= end) return;
    const mid = Math.floor((start + end) / 2);
    record({
      line: findLine(code, "const mid"),
      range: [start, end],
      pointers: { start, mid, end },
      variables: { start, mid, end, i: null, j: null },
      result: "Split",
      reason: `Sort index ${start} to ${mid} and index ${mid + 1} to ${end} separately, then merge them.`,
    });
    mergeSort(start, mid);
    mergeSort(mid + 1, end);
    merge(start, mid, end);
  }

  function merge(start: number, mid: number, end: number) {
    const merged: Item[] = [];
    const output = () => ({
      title: "Merged",
      values: merged.map((item) => item.value),
    });
    const range: [number, number] = [start, end];
    let i = start;
    let j = mid + 1;

    while (i <= mid && j <= end) {
      const left = items[i].value;
      const right = items[j].value;
      const takeLeft = left <= right;
      merged.push(takeLeft ? items[i] : items[j]);
      record({
        line: findLine(code, takeLeft ? "values[i] <= values[j]" : "else merged.push"),
        range,
        active: [i, j],
        pointers: { i, j },
        variables: { start, mid, end, i, j },
        compare: {
          left: { number: left, label: "left half" },
          right: { number: right, label: "right half" },
        },
        output: output(),
        result: takeLeft ? "Take left" : "Take right",
        reason: `Both halves are in order, so ${takeLeft ? left : right} is the next number to take.`,
      });
      if (takeLeft) i++;
      else j++;
    }

    const leftRemains = i <= mid;
    const from = leftRemains ? i : j;
    const to = leftRemains ? mid : end;
    const rest = items.slice(from, to + 1);
    merged.push(...rest);
    record({
      line: findLine(code, leftRemains ? "while (i <= mid) " : "while (j <= end) "),
      range,
      active: rest.map((_, offset) => from + offset),
      variables: { start, mid, end, i, j },
      output: output(),
      result: "Take the rest",
      reason: `The ${leftRemains ? "right" : "left"} half is used up. What remains is already in order.`,
    });

    merged.forEach((item, k) => (items[start + k] = item));
    record({
      line: findLine(code, "merged.forEach"),
      range,
      variables: { start, mid, end, i: null, j: null },
      output: output(),
      result: "Copy back",
      reason: `Index ${start} to ${end} is now in order.`,
    });
  }

  mergeSort(0, items.length - 1);
  return finish(findLine(code, "  return values;"));
}

export const mergeSort: SortAlgorithm = {
  createSteps,
  askAbout: (steps) =>
    collectQuestions(
      steps.map(({ compare, result }) => {
        if (!compare) return {};
        const [left, right] = [compare.left.number, compare.right.number];
        return { ask: ask(`The two halves start with ${left} and ${right}. Which one comes next?`, [left, right], result === "Take left" ? left : right) };
      }),
    ),
};
