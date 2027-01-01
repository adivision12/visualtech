import assert from "node:assert/strict";
import { test } from "node:test";
import { createBinarySearchSteps } from "../features/searching/binary-search.ts";
import { loadSearchContent } from "../features/searching/content.ts";
import { outputOf as searchOutput } from "../features/searching/output.ts";
import { sortAlgorithms, type SortSlug } from "../features/sorting/algorithms.ts";
import { loadSortContent } from "../features/sorting/content.ts";
import { outputOf as sortOutput } from "../features/sorting/scenes.ts";
import { createSortStory } from "../features/sorting/story.ts";
import { allTraceLessons } from "../features/trace/find-lesson.ts";
import { exampleOutput } from "../features/trace/output.ts";
import { answerLines, formatValue } from "./output.ts";

test("values are written as in code, and trees level by level", () => {
  assert.equal(formatValue([[1, 2], ["a"]]), '[[1, 2], ["a"]]');
  assert.equal(formatValue(Infinity), "Infinity");
  assert.equal(formatValue([4, [2, null, [3, null, null]], null]), "[4, 2, null, null, 3]");
  assert.deepEqual(answerLines({ a: [1], b: 2 }, "Why."), [{ text: "a: [1]", note: "Why." }, { text: "b: 2", note: "" }]);
});

test("every algorithm shows its input, its output and a reason", () => {
  for (const [slug, lesson] of Object.entries(allTraceLessons())) {
    const { input, lines } = exampleOutput(lesson);
    assert.ok(input!.every(([label, value]) => label && value), slug);
    for (const { text } of lines) assert.doesNotMatch(text, /undefined|NaN|\[object/, slug);
    assert.match(lines[0].note, /[.0-9]$/, slug);
  }
});

test("every sort shows the sorted numbers", () => {
  for (const slug of Object.keys(sortAlgorithms) as SortSlug[]) {
    const content = loadSortContent(slug);
    const { values } = content.example;
    const { input, lines } = sortOutput(createSortStory(slug, content).steps);
    assert.equal(input![0][1], values.join(", "), slug);
    assert.equal(lines[0].text, formatValue(values.toSorted((a, b) => a - b)), slug);
  }
});

test("binary search shows what its code gives back", () => {
  const { code } = loadSearchContent();
  const search = new Function(`${code.join("\n")}\nreturn ${/function (\w+)/.exec(code.join("\n"))![1]};`)();
  const values = [1, 4, 6, 9];
  for (let target = 0; target < 11; target++) {
    const last = createBinarySearchSteps(values, target, code).at(-1)!;
    assert.equal(searchOutput(values, target, last).lines[0].text, String(search(values, target)));
  }
});
