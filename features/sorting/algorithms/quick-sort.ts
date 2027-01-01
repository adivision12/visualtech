import { findLine } from "../../../lib/find-line.ts";
import { askCompare } from "../ask-compare.ts";
import { createRecorder } from "../recorder.ts";
import type { SortAlgorithm } from "../step";

function createSteps(values: number[], code: string[]) {
  const { items, sorted, record, swap, finish } = createRecorder(values);

  function quickSort(low: number, high: number) {
    if (low > high) return;
    if (low === high) {
      sorted.add(low);
      record({
        line: findLine(code, "if (low >= high)"),
        range: [low, high],
        variables: { low, high, i: null, j: null, pivot: null },
        result: "One number",
        reason: `${items[low].value} is alone in its part, so it is in its final place.`,
      });
      return;
    }
    const p = partition(low, high);
    quickSort(low, p - 1);
    quickSort(p + 1, high);
  }

  function partition(low: number, high: number) {
    const pivot = items[high].value;
    const range: [number, number] = [low, high];
    let i = low;
    record({
      line: findLine(code, "const pivot"),
      range,
      active: [high],
      pointers: { pivot: high },
      variables: { low, high, i: null, j: null, pivot },
      result: `Pivot is ${pivot}`,
      reason: "Move smaller numbers to the left of the part. The pivot will go right after them.",
    });

    for (let j = low; j < high; j++) {
      const current = items[j].value;
      const smaller = current < pivot;
      record({
        line: findLine(code, "values[j] < pivot"),
        range,
        active: [j, high],
        pointers: { i, j, pivot: high },
        variables: { low, high, i, j, pivot },
        compare: {
          left: { number: current, label: "current" },
          right: { number: pivot, label: "pivot" },
        },
        result: smaller ? "Move left" : "Leave it",
        reason: smaller
          ? `${current} belongs before the pivot, so it goes to index ${i}.`
          : `${current} is not smaller, so it stays on the right side.`,
      });

      if (smaller) {
        swap(i, j);
        if (i !== j) {
          record({
            line: findLine(code, "swap(values, i, j)"),
            range,
            active: [i, j],
            pointers: { i, j, pivot: high },
            variables: { low, high, i, j, pivot },
            result: "Swapped",
            reason: `${current} is now with the smaller numbers.`,
          });
        }
        i++;
      }
    }

    swap(i, high);
    sorted.add(i);
    record({
      line: findLine(code, "swap(values, i, high)"),
      range,
      pointers: { pivot: i },
      variables: { low, high, i, j: null, pivot },
      result: "Place the pivot",
      reason: `Smaller numbers are on its left, so ${pivot} is in its final place at index ${i}.`,
    });
    return i;
  }

  quickSort(0, items.length - 1);
  return finish(findLine(code, "  return values;"));
}

export const quickSort: SortAlgorithm = {
  createSteps,
  askAbout: askCompare((left, right) => `We look at ${left}, and the pivot is ${right}.`, ["Move left", "Leave it"]),
};
