import assert from "node:assert/strict";
import { test } from "node:test";
import { createBinarySearchSteps } from "./binary-search.ts";
import { loadSearchContent } from "./content.ts";
import { askWhereNext } from "./questions.ts";
import { createBinarySearchStory } from "./story.ts";

const content = loadSearchContent();
const values = [2, 5, 8, 12, 16, 23, 38, 56];

test("the answer says where the target really is", () => {
  for (const target of [...values, 1, 9, 30, 99]) {
    const steps = createBinarySearchSteps(values, target, content.code);
    for (const [step, { answer, options }] of Object.entries(askWhereNext(steps, target))) {
      const { mid } = steps[Number(step) - 1]; // on screen while the question waits
      assert.ok(mid !== null && options.includes(answer));
      const right = values[mid] === target ? "Found it" : values[mid] < target ? "Look right" : "Look left";
      assert.equal(answer, right, `${target} at step ${step}`);
      assert.equal(steps[Number(step) - 1].kind, "check");
    }
  }
});

test("the lesson itself asks", () => {
  const { steps } = createBinarySearchStory(content);
  assert.deepEqual(
    Object.values(askWhereNext(steps, content.example.target)).map(({ answer }) => answer),
    ["Look right", "Look left", "Found it"],
  );
});
