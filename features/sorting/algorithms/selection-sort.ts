import { findLine } from "../../../lib/find-line.ts";
import { askCompare } from "../ask-compare.ts";
import { createRecorder } from "../recorder.ts";
import type { SortAlgorithm } from "../step";

function createSteps(values: number[], code: string[]) {
  const { items, sorted, record, swap, finish } = createRecorder(values);

  for (let i = 0; i < items.length - 1; i++) {
    let min = i;
    record({
      line: findLine(code, "let min = i"),
      active: [i],
      pointers: { i, min },
      variables: { i, j: null, min },
      result: "Start a round",
      reason: `Find the smallest number for index ${i}. Begin with ${items[i].value}.`,
    });

    for (let j = i + 1; j < items.length; j++) {
      const current = items[j].value;
      const smallest = items[min].value;
      record({
        line: findLine(code, "values[j] < values[min]"),
        active: [j, min],
        pointers: { i, j, min },
        variables: { i, j, min },
        compare: {
          left: { number: current, label: "current" },
          right: { number: smallest, label: "smallest" },
        },
        result: current < smallest ? "New smallest" : "Keep",
        reason:
          current < smallest
            ? `Remember index ${j} as the smallest so far.`
            : `${smallest} is still the smallest so far.`,
      });
      if (current < smallest) min = j;
    }

    const smallest = items[min].value;
    swap(i, min);
    sorted.add(i);
    record({
      line: findLine(code, "swap(values, i, min)"),
      active: min === i ? [] : [min],
      pointers: { i, min },
      variables: { i, j: null, min },
      result: min === i ? "Already in place" : "Swapped",
      reason: `${smallest} was the smallest number left, so it belongs at index ${i}.`,
    });
  }

  return finish(findLine(code, "return values"));
}

export const selectionSort: SortAlgorithm = {
  createSteps,
  askAbout: askCompare((left, right) => `${left} is next, and ${right} is the smallest so far.`, ["New smallest", "Keep"]),
};
