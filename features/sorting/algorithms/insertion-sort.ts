import { findLine } from "../../../lib/find-line.ts";
import { askCompare } from "../ask-compare.ts";
import { createRecorder } from "../recorder.ts";
import type { SortAlgorithm } from "../step";

// The key is drawn above the gap it left. Shifting a number right moves the
// gap, and the key with it, one place to the left.
function createSteps(values: number[], code: string[]) {
  const { items, sorted, record, swap, finish } = createRecorder(values);
  sorted.add(0);

  for (let i = 1; i < items.length; i++) {
    const key = items[i].value;
    let j = i - 1;
    record({
      line: findLine(code, "const key"),
      active: [i],
      raised: i,
      pointers: { i },
      variables: { i, j: null, key },
      result: `Pick up ${key}`,
      reason: "Everything to its left is already in order. Find where this number fits.",
    });

    while (j >= 0) {
      const left = items[j].value;
      record({
        line: findLine(code, "while (j >= 0"),
        active: [j, j + 1],
        raised: j + 1,
        pointers: { i, j },
        variables: { i, j, key },
        compare: {
          left: { number: left, label: "left" },
          right: { number: key, label: "key" },
        },
        result: left > key ? "Shift right" : "Stop",
        reason:
          left > key
            ? `${left} is bigger, so it must come after ${key}.`
            : `${left} is not bigger, so ${key} belongs right after it.`,
      });
      if (left <= key) break;

      swap(j, j + 1);
      record({
        line: findLine(code, "values[j + 1] = values[j]"),
        active: [j, j + 1],
        raised: j,
        pointers: { i, j },
        variables: { i, j, key },
        result: "Shifted",
        reason: `${left} moved right, so the gap is now at index ${j}.`,
      });
      j--;
    }

    sorted.add(i);
    record({
      line: findLine(code, "values[j + 1] = key"),
      active: [j + 1],
      pointers: { i },
      variables: { i, j, key },
      result: `Insert ${key}`,
      reason:
        j < 0
          ? "Nothing on the left is smaller or equal, so it goes to the front."
          : `The numbers up to index ${i} are now in order.`,
    });
  }

  return finish(findLine(code, "return values"));
}

export const insertionSort: SortAlgorithm = {
  createSteps,
  askAbout: askCompare((left, right) => `${left} stands left of ${right}, the number we hold.`, ["Shift right", "Stop"]),
};
