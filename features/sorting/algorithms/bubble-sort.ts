import { findLine } from "../../../lib/find-line.ts";
import { askCompare } from "../ask-compare.ts";
import { createRecorder } from "../recorder.ts";
import type { SortAlgorithm } from "../step";

function createSteps(values: number[], code: string[]) {
  const { items, sorted, record, swap, finish } = createRecorder(values);

  for (let end = items.length - 1; end > 0; end--) {
    let swapped = false;
    record({
      line: findLine(code, "let end"),
      variables: { end, j: null },
      result: "Start a pass",
      reason: `Compare neighbours up to index ${end}. The biggest number will move to the end.`,
    });

    for (let j = 0; j < end; j++) {
      const left = items[j].value;
      const right = items[j + 1].value;
      const shared = {
        active: [j, j + 1],
        pointers: { j, "j + 1": j + 1 },
        variables: { end, j },
      };
      record({
        ...shared,
        line: findLine(code, "values[j] > values[j + 1]"),
        compare: {
          left: { number: left, label: "left" },
          right: { number: right, label: "right" },
        },
        result: left > right ? "Swap" : "Keep",
        reason:
          left > right
            ? "The bigger number is on the left, so they are in the wrong order."
            : "These two are already in the right order.",
      });

      if (left > right) {
        swap(j, j + 1);
        swapped = true;
        record({
          ...shared,
          line: findLine(code, "swap(values, j, j + 1)"),
          result: "Swapped",
          reason: `${left} moved one place to the right.`,
        });
      }
    }

    if (!swapped) {
      record({
        line: findLine(code, "if (!swapped) break"),
        variables: { end, j: null },
        result: "Stop early",
        reason: "A full pass made no swaps, so everything is in order.",
      });
      break;
    }

    sorted.add(end);
    record({
      line: findLine(code, "let end"),
      variables: { end, j: null },
      result: "Pass finished",
      reason: `${items[end].value} was the biggest number left, so it stays at index ${end}.`,
    });
  }

  return finish(findLine(code, "return values"));
}

export const bubbleSort: SortAlgorithm = {
  createSteps,
  askAbout: askCompare((left, right) => `${left} is left of ${right}.`, ["Swap", "Keep"]),
};
