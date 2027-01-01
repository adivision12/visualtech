import assert from "node:assert/strict";
import { test } from "node:test";
import type { Story } from "../lib/story.ts";
import { createLinkedListStory } from "./linked-list/story.ts";
import { loadLinkedListContent } from "./linked-list/content.ts";
import { readList } from "./linked-list/linked-list.ts";
import { loadSearchContent } from "./searching/content.ts";
import { createBinarySearchStory } from "./searching/story.ts";
import { sortAlgorithms, type SortSlug } from "./sorting/algorithms.ts";
import { loadSortContent } from "./sorting/content.ts";
import { createSortStory } from "./sorting/story.ts";
import { loadStructureContent } from "./stack-queue/content.ts";
import { createStructureStory } from "./stack-queue/story.ts";

// Every automatic explanation needs an idea, a run and an ending, all with text.
function checkStory(story: Story<{ reason: string }>) {
  const starts = story.chapters.map(({ start }) => start);
  const lengths = starts.map((start, i) => (starts[i + 1] ?? story.steps.length) - start);
  assert.ok(lengths.every((length) => length > 0));
  assert.ok(story.steps.every(({ reason }) => reason.length > 0));
  assert.ok(story.steps.length <= 26, "too long to watch in one go");
}

for (const slug of Object.keys(sortAlgorithms) as SortSlug[]) {
  test(`${slug}: starts with the example and ends sorted`, () => {
    const content = loadSortContent(slug);
    const story = createSortStory(slug, content);
    checkStory(story);
    const valuesAt = (i: number) => story.steps.at(i)!.items.map((item) => item.value);
    const numbers = content.example.values;
    assert.deepEqual(valuesAt(0), numbers);
    assert.deepEqual(valuesAt(-1), numbers.toSorted((a, b) => a - b));
    assert.deepEqual(story.steps[0].sorted, []);
    assert.equal(story.steps.at(-1)!.sorted.length, numbers.length);
  });
}

test("binary search: finds the target in the three checks it promises", () => {
  const content = loadSearchContent();
  const { example } = content;
  const story = createBinarySearchStory(content);
  checkStory(story);
  assert.equal(story.steps.filter(({ kind }) => kind === "check").length, 3);
  assert.equal(example.values.indexOf(example.target) + 1, 5);
});

test("stack and queue: numbers leave in the order the ending describes", () => {
  const removed = (name: "stack" | "queue") => {
    const story = createStructureStory(name, loadStructureContent(name));
    checkStory(story);
    return story.steps
      .filter(({ touched, touchedLabel }) => touched && touchedLabel === "removed")
      .map(({ touched }) => touched!.value);
  };
  assert.deepEqual(removed("stack"), [5, 9, 8]);
  assert.deepEqual(removed("queue"), [3, 8, 5]);
});

test("linked list: ends with 7 added and 8 removed", () => {
  const story = createLinkedListStory(loadLinkedListContent());
  checkStory(story);
  assert.deepEqual(readList(story.steps.at(-1)!).map(({ value }) => value), [3, 7, 5]);
});
