import { findLine } from "../../../lib/find-line.ts";
import { askCompare } from "../ask-compare.ts";
import { createRecorder } from "../recorder.ts";
import type { SortAlgorithm } from "../step";

function createSteps(values: number[], code: string[]) {
  const { items, sorted, record, swap, finish } = createRecorder(values);

  function siftDown(start: number, size: number) {
    let parent = start;

    while (2 * parent + 1 < size) {
      let largest = parent;
      const children = [
        { name: "left", position: 2 * parent + 1 },
        { name: "right", position: 2 * parent + 2 },
      ].filter(({ position }) => position < size);

      for (const { name, position } of children) {
        const child = items[position].value;
        const best = items[largest].value;
        const bigger = child > best;
        record({
          line: findLine(code, `values[${name}] > values[largest]`),
          active: [position, largest],
          pointers: { parent, [name]: position },
          variables: { size, parent, largest },
          compare: {
            left: { number: child, label: `${name} child` },
            right: { number: best, label: largest === parent ? "parent" : "left child" },
          },
          result: bigger ? "New largest" : "Keep",
          reason: bigger
            ? `${child} is the largest so far in this group.`
            : `${best} is still the largest in this group.`,
        });
        if (bigger) largest = position;
      }

      const parentValue = items[parent].value;
      if (largest === parent) {
        record({
          line: findLine(code, "if (largest === parent) return"),
          active: [parent],
          pointers: { parent },
          variables: { size, parent, largest },
          result: "Stay",
          reason: `No child is bigger than ${parentValue}, so this group is a valid heap.`,
        });
        return;
      }

      swap(parent, largest);
      record({
        line: findLine(code, "swap(values, parent, largest)"),
        active: [parent, largest],
        pointers: { parent, largest },
        variables: { size, parent, largest },
        result: "Swapped",
        reason: `${items[parent].value} moved up and ${parentValue} moved down.`,
      });
      parent = largest;
    }
  }

  if (items.length > 1) {
    record({
      line: findLine(code, "const lastParent"),
      variables: { size: items.length, parent: null, largest: null },
      result: "Build a heap",
      reason: "Read the array as a tree. Make every parent at least as big as its children.",
    });
  }
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(i, items.length);
  }

  for (let end = items.length - 1; end > 0; end--) {
    const biggest = items[0].value;
    swap(0, end);
    sorted.add(end);
    record({
      line: findLine(code, "swap(values, 0, end)"),
      active: [0],
      variables: { size: end, parent: null, largest: null },
      result: "Take the top",
      reason: `${biggest} was the biggest number, so it moves to index ${end}. Now repair the top.`,
    });
    siftDown(0, end);
  }

  return finish(findLine(code, "  return values;"));
}

export const heapSort: SortAlgorithm = {
  showTree: true,
  createSteps,
  askAbout: askCompare((left, right) => `${left} is a child, and ${right} is the biggest so far.`, ["New largest", "Keep"]),
};
