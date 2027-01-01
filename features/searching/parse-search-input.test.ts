import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_VALUES, parseSearchInput } from "./parse-search-input.ts";

function errorsFor(values: string, target: string) {
  const result = parseSearchInput(values, target);
  assert.ok(!result.ok, "expected the input to be rejected");
  return result.errors;
}

test("accepts commas, spaces, negatives, duplicates and a trailing comma", () => {
  assert.deepEqual(parseSearchInput(" -3, 0 4,4,  9, ", " 4 "), {
    ok: true,
    values: [-3, 0, 4, 4, 9],
    target: 4,
  });
});

test("reports both fields at once when both are empty", () => {
  const errors = errorsFor(" , ", " ");
  assert.match(errors.values ?? "", /at least one/);
  assert.match(errors.target ?? "", /Enter the number/);
});

test("names the part that is not a whole number", () => {
  assert.match(errorsFor("1, two, 3", "1").values ?? "", /"two"/);
  assert.match(errorsFor("1, 2.5", "1").values ?? "", /"2.5"/);
  assert.match(errorsFor("1, 2", "1e2").target ?? "", /"1e2"/);
});

test("rejects numbers outside the allowed range", () => {
  assert.match(errorsFor("1, 1000", "1").values ?? "", /1000 is out of range/);
  assert.match(errorsFor("1", "-100").target ?? "", /-100 is out of range/);
});

test("allows the maximum number of values and rejects one more", () => {
  const list = (length: number) => Array.from({ length }, (_, i) => i).join(",");
  assert.ok(parseSearchInput(list(MAX_VALUES), "1").ok);
  assert.match(errorsFor(list(MAX_VALUES + 1), "1").values ?? "", /11 numbers/);
});

test("explains unsorted input and offers it sorted as numbers, not text", () => {
  const result = parseSearchInput("5, 100, 20", "5");
  assert.ok(!result.ok);
  assert.match(result.errors.values ?? "", /20 comes after 100/);
  assert.equal(result.sortedText, "5, 20, 100");
});
