import assert from "node:assert/strict";
import { test } from "node:test";
import { createStory, readingTime } from "./story.ts";

test("chapters start where their steps start", () => {
  const { steps, chapters } = createStory(["a", "b"], ["c", "d", "e"], ["f"]);
  assert.deepEqual(chapters.map(({ start }) => steps[start]), ["a", "c", "f"]);
});

test("longer comments stay longer, and short ones are never rushed", () => {
  assert.equal(readingTime("Sorted"), 2800);
  assert.ok(readingTime("word ".repeat(20)) > readingTime("word ".repeat(10)));
});
