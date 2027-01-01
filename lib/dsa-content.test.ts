import assert from "node:assert/strict";
import { test } from "node:test";
import { list, number, object } from "./check.ts";
import { parseContent } from "./dsa-content.ts";

const shape = { example: object({ values: list(number, 1) }), marks: object({}, { active: list(number) }) };
const good = {
  how: ["Look at each number."],
  costs: [["Time", "O(n)", "Every number is looked at once."]],
  example: { values: [3, 1] },
  intro: [["Start", "Here are two numbers.", { active: [0] }]],
  ending: [["Done", "That is all."]],
};
const read = (change: object, withMarks = true) =>
  parseContent(JSON.stringify({ ...good, ...change }), "a.json", withMarks ? shape : { example: shape.example });

test("a correct lesson file is accepted", () => {
  assert.deepEqual(read({}), good);
  assert.doesNotThrow(() => read({ description: "About it.", tryExample: { values: [5] } }));
});

test("a mistake in a lesson file says where it is", () => {
  assert.throws(() => read({ how: undefined }), /a\.json\.how is missing/);
  assert.throws(() => read({ hwo: [] }), /a\.json\.hwo is not a known name/);
  assert.throws(() => read({ costs: [["Time", "O(n)"]] }), /a\.json\.costs\[0\]/);
  assert.throws(() => read({ example: { value: [1] } }), /a\.json\.example\.values is missing/);
  assert.throws(() => read({ tryExample: { values: ["1"] } }), /tryExample\.values\[0\] must be a number/);
  assert.throws(() => read({ intro: [] }), /a\.json\.intro needs at least 1/);
  assert.throws(() => read({ intro: [["Start", "Text", { actve: [0] }]] }), /intro\[0\]\[2\]\.actve is not a known name/);
  assert.throws(() => read({}, false), /intro\[0\]/, "this kind of lesson has no marks");
  assert.throws(() => parseContent("{", "a.json", shape), /a\.json is not valid JSON/);
});
