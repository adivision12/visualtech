import assert from "node:assert/strict";
import { test } from "node:test";
import { bubbleSort } from "./algorithms/bubble-sort.ts";
import { sortAlgorithms, type SortSlug } from "./algorithms.ts";
import { loadSortContent } from "./content.ts";
import type { SortAlgorithm } from "./step.ts";

const { code } = loadSortContent("bubble-sort");

test("bubble sort: the answer is what the next step does", () => {
  for (const values of [[5, 2, 8, 1], [1, 2, 3, 4], [9, 7, 5, 3, 1], [3, 3, 3], [4, 2, 4, 1, 2, 4, 0, -9]]) {
    const steps = bubbleSort.createSteps(values, code);
    const questions = Object.entries(bubbleSort.askAbout!(steps));
    assert.ok(questions.length > 0 && questions.length <= 4, `${values}`);
    for (const [step, { answer, options, bubble }] of questions) {
      const [now, next] = [steps[Number(step)], steps[Number(step) + 1]];
      const moved = now.items.some(({ id }, i) => next.items[i].id !== id);
      assert.equal(answer, moved ? "Swap" : "Keep", `${values} at step ${step}`);
      assert.ok(options.includes(answer));
      assert.ok(!/swap|keep/i.test(bubble!), "the picture must not give the answer away");
    }
  }
});

test("bubble sort: one pair leaves nothing to ask", () => {
  for (const values of [[7], [2, 1]]) assert.deepEqual(bubbleSort.askAbout!(bubbleSort.createSteps(values, code)), {});
});

// What the two numbers of a question lead to, written down apart from the algorithms.
const rules: Partial<Record<SortSlug, (left: number, right: number) => string>> = {
  "selection-sort": (left, right) => (left < right ? "New smallest" : "Keep"),
  "insertion-sort": (left, right) => (left > right ? "Shift right" : "Stop"),
  "quick-sort": (left, right) => (left < right ? "Move left" : "Leave it"),
  "heap-sort": (left, right) => (left > right ? "New largest" : "Keep"),
  "merge-sort": (left, right) => String(Math.min(left, right)),
};
const arrays = [[5, 2, 8, 1], [1, 2, 3, 4, 5], [9, 7, 5, 3, 1], [4, 2, 4, 1, 2, 4, 0, 9], [45, 120, 7, 33, 208]];

for (const slug of Object.keys(sortAlgorithms) as SortSlug[]) {
  const { createSteps, askAbout }: SortAlgorithm = sortAlgorithms[slug];
  const content = loadSortContent(slug);
  const rule = rules[slug];

  if (rule) {
    test(`${slug}: the answers are right`, () => {
      for (const values of [content.example.values, ...arrays]) {
        const questions = Object.entries(askAbout!(createSteps(values, content.code)));
        assert.ok(questions.length > 0 && questions.length <= 4, `${values}`);
        for (const [step, { text, answer, options }] of questions) {
          const [left, right] = text.match(/\d+/g)!.map(Number);
          assert.equal(answer, rule(left, right), `${text} ${values}`);
          assert.ok(Number(step) > 0 && options.includes(answer));
        }
      }
    });
  }
}

test("radix-sort: the bucket is the digit", () => {
  const { code } = loadSortContent("radix-sort");
  for (const values of arrays) {
    for (const { text, answer, options } of Object.values(sortAlgorithms["radix-sort"].askAbout!(sortAlgorithms["radix-sort"].createSteps(values, code)))) {
      const [, place, number] = /the (\w+) digit of (\d+)/.exec(text)!;
      const fromRight = ["ones", "tens", "hundreds"].indexOf(place);
      assert.equal(answer, number.at(-1 - fromRight) ?? "0", text);
      assert.ok(options.includes(answer));
    }
  }
});
