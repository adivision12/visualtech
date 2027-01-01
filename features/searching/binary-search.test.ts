import assert from "node:assert/strict";
import { test } from "node:test";
import { createBinarySearchSteps } from "./binary-search.ts";
import { loadSearchContent } from "./content.ts";

const { code } = loadSearchContent();
const stepsOf = (values: number[], target: number) => createBinarySearchSteps(values, target, code);

const values = [2, 5, 8, 12, 16];
const kinds = (target: number, input = values) =>
  stepsOf(input, target).map((step) => step.kind);

test("records each moment of a successful search", () => {
  assert.deepEqual(kinds(12), ["start", "check", "go-right", "check", "found"]);
});

test("ends with not-found when the target is missing", () => {
  assert.deepEqual(kinds(7), [
    "start", "check", "go-left", "check", "go-right", "check", "go-right", "not-found",
  ]);
});

test("finds every value at its own index", () => {
  values.forEach((value, index) => {
    const last = stepsOf(values, value).at(-1);
    assert.equal(last?.kind, "found");
    assert.equal(last?.mid, index);
  });
});

test("handles an empty array", () => {
  assert.deepEqual(kinds(1, []), ["start", "not-found"]);
});

test("each step points at the code line it describes", () => {
  const expected = {
    start: "let high",
    check: "const mid",
    found: "=== target",
    "go-right": "low = mid + 1",
    "go-left": "high = mid - 1",
    "not-found": "return -1",
    note: "never used by the search itself",
  };
  for (const target of [2, 7, 12, 99]) {
    for (const step of stepsOf(values, target)) {
      assert.ok(code[step.line - 1].includes(expected[step.kind]));
    }
  }
});

test("each comparison step holds a value that matches its outcome", () => {
  for (const target of [2, 7, 12, 99]) {
    for (const { kind, value } of stepsOf(values, target)) {
      if (kind === "start" || kind === "not-found") assert.equal(value, null);
      else assert.ok(value !== null);
      if (kind === "go-right") assert.ok(value! < target);
      if (kind === "go-left") assert.ok(value! > target);
      if (kind === "found") assert.equal(value, target);
    }
  }
});
