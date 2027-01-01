import assert from "node:assert/strict";
import { test } from "node:test";
import { pickQuestions, type Question } from "./questions.ts";

const some = (count: number) =>
  Array.from({ length: count }, (_, i): [number, Question] => [i * 2, { text: `${i}`, options: ["a", "b"], answer: "a" }]);

test("a few questions all stay", () => {
  assert.deepEqual(pickQuestions([]), {});
  assert.deepEqual(Object.keys(pickQuestions(some(3))), ["0", "2", "4"]);
});

test("of many questions, four stay, from the first to the last", () => {
  for (const count of [5, 6, 28]) {
    const steps = Object.keys(pickQuestions(some(count))).map(Number);
    assert.equal(steps.length, 4, `${count}`);
    assert.equal(steps[0], 0);
    assert.equal(steps[3], (count - 1) * 2);
  }
});
