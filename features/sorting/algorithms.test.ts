import assert from "node:assert/strict";
import { test } from "node:test";
import { sortAlgorithms, type SortSlug } from "./algorithms.ts";
import { loadSortContent } from "./content.ts";
import type { SortAlgorithm } from "./step";

const stepsOf = (slug: SortSlug, values: number[]) => sortAlgorithms[slug].createSteps(values, loadSortContent(slug).code);

const allInputs = [
  [5, 2, 8, 1, 9, 3],
  [1, 2, 3, 4],
  [9, 7, 5, 3, 1],
  [4, 2, 4, 1, 2, 4],
  [3, 3, 3],
  [-5, 10, 0, -99, 999],
  [2, 1],
  [7],
  [170, 45, 75, 90, 2, 24, 802, 66],
  [0, 0],
];

for (const [slug, algorithm] of Object.entries(sortAlgorithms) as [SortSlug, SortAlgorithm][]) {
  const { checkInput } = algorithm;
  const { code, example, tryExample = example } = loadSortContent(slug);
  const createSteps = (input: number[]) => algorithm.createSteps(input, code);
  const inputs = allInputs.filter((input) => !checkInput?.(input));

  test(`${slug} accepts its own examples and most inputs`, () => {
    for (const { values } of [example, tryExample]) assert.equal(checkInput?.(values), undefined);
    assert.ok(inputs.length >= allInputs.length - 2);
  });

  test(`${slug} ends with every number sorted`, () => {
    for (const input of inputs) {
      const last = createSteps(input).at(-1)!;
      assert.deepEqual(
        last.items.map((item) => item.value),
        input.toSorted((a, b) => a - b),
      );
      assert.equal(last.sorted.length, input.length);
    }
  });

  test(`${slug} never loses a number and always points at real code`, () => {
    for (const input of inputs) {
      for (const step of createSteps(input)) {
        assert.deepEqual(
          step.items.map((item) => item.id).toSorted((a, b) => a - b),
          input.map((_, id) => id),
        );
        assert.ok(code[step.line - 1]?.trim());
      }
    }
  });

  test(`${slug} only marks numbers sorted when they are in order`, () => {
    for (const input of inputs) {
      for (const { items, sorted, raised } of createSteps(input)) {
        const marked = sorted
          .toSorted((a, b) => a - b)
          .filter((position) => position !== raised)
          .map((position) => items[position].value);
        assert.deepEqual(marked, marked.toSorted((a, b) => a - b));
      }
    }
  });
}

for (const slug of [
  "bubble-sort",
  "insertion-sort",
  "merge-sort",
  "counting-sort",
  "radix-sort",
] as const) {
  test(`${slug} keeps equal numbers in their original order`, () => {
    const last = stepsOf(slug, [4, 2, 4, 1, 2, 4]).at(-1)!;
    assert.deepEqual(last.items.map((item) => item.id), [3, 1, 4, 0, 2, 5]);
  });
}

test("bubble sort stops after one pass when the array is already sorted", () => {
  const results = stepsOf("bubble-sort", [1, 2, 3]).map((step) => step.result);
  assert.deepEqual(results, ["Start a pass", "Keep", "Keep", "Stop early", "Sorted"]);
});

test("counting sort explains when the range is too wide", () => {
  const check = sortAlgorithms["counting-sort"].checkInput!;
  assert.equal(check([-4, 5]), undefined);
  assert.match(check([0, 10]) ?? "", /needs 11/);
});

test("radix sort explains why it rejects negative numbers", () => {
  assert.match(sortAlgorithms["radix-sort"].checkInput!([3, -2]) ?? "", /-2/);
});

test("heap sort has a valid heap each time it takes the top", () => {
  for (const input of allInputs) {
    const steps = stepsOf("heap-sort", input);
    steps.forEach((step, index) => {
      if (step.result !== "Take the top") return;
      const before = steps[index - 1];
      const size = step.sorted.length === 1 ? input.length : before.variables.size!;
      for (let child = 1; child < size; child++) {
        const parent = Math.floor((child - 1) / 2);
        assert.ok(before.items[parent].value >= before.items[child].value);
      }
    });
  }
});
